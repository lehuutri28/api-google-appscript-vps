# WIREFRAME — BPM Approval Engine

**Author:** C14 Opus MAX QA  
**Date:** 2026-05-05  
**Fix:** BUG #5 (audit log CASCADE) — ADR-0035  
**Effort:** ~30h Sonnet (4 ngày)

---

## 1. Mục tiêu

Thay 3 approval flow rời rạc (refund / payment-request / stock-transfer) bằng **1 BPM engine** dùng chung:
- Workflow định nghĩa N step → assign role/user → approve/reject → audit **immutable**
- Fix BUG #5: `approval_step_logs` KHÔNG `ON DELETE CASCADE` — giữ audit kể cả khi parent xoá

---

## 2. Migration `0040_bpm_approval_engine.sql`

```sql
CREATE TABLE approval_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  workflow_name VARCHAR(100) NOT NULL,
  display_name VARCHAR(255) NOT NULL,
  target_module VARCHAR(50) NOT NULL,
  trigger_event VARCHAR(50) DEFAULT 'on_create',
  version INT DEFAULT 1,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, workflow_name, version)
);

CREATE TABLE approval_workflow_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID NOT NULL REFERENCES approval_workflows(id) ON DELETE CASCADE,
  step_order INT NOT NULL,
  step_name VARCHAR(100) NOT NULL,
  approver_type VARCHAR(20) NOT NULL CHECK (approver_type IN ('role','user','manager_of')),
  approver_value VARCHAR(100) NOT NULL,
  is_optional BOOLEAN DEFAULT false,
  sla_hours INT DEFAULT 24,
  on_reject_action VARCHAR(20) DEFAULT 'stop' CHECK (on_reject_action IN ('stop','go_back','skip')),
  UNIQUE(workflow_id, step_order)
);

CREATE TABLE approval_instances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  workflow_id UUID NOT NULL,
  workflow_version INT NOT NULL,           -- snapshot version, tránh đổi giữa chừng
  target_type VARCHAR(50) NOT NULL,
  target_id UUID NOT NULL,
  current_step INT DEFAULT 1,
  status VARCHAR(20) DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected','expired','cancelled')),
  initiated_by UUID NOT NULL,
  initiated_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  expected_completion TIMESTAMPTZ,
  metadata JSONB
);

-- IMMUTABLE audit — KHÔNG CASCADE (fix BUG #5)
CREATE TABLE approval_step_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  instance_id UUID NOT NULL,               -- KHÔNG REFERENCES ... ON DELETE CASCADE
  target_type VARCHAR(50) NOT NULL,        -- denorm để audit kể cả khi instance bị xoá
  target_id UUID NOT NULL,                 -- denorm
  step_order INT NOT NULL,
  step_name VARCHAR(100),
  approver_user_id UUID NOT NULL,
  approver_role VARCHAR(100),
  action VARCHAR(20) NOT NULL
    CHECK (action IN ('approved','rejected','reassigned','commented','expired','bypassed')),
  comment TEXT,
  decided_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT
);

-- Trigger chống UPDATE/DELETE trên audit log
CREATE OR REPLACE FUNCTION prevent_audit_mutation() RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'approval_step_logs is immutable (audit trail)';
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER no_update_audit BEFORE UPDATE ON approval_step_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();
CREATE TRIGGER no_delete_audit BEFORE DELETE ON approval_step_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();

CREATE INDEX idx_approval_instance_pending
  ON approval_instances(tenant_id, status, target_type, current_step)
  WHERE status = 'pending';
CREATE INDEX idx_approval_instance_target
  ON approval_instances(target_type, target_id);
CREATE INDEX idx_step_logs_instance ON approval_step_logs(instance_id, step_order);
CREATE INDEX idx_step_logs_target ON approval_step_logs(target_type, target_id);
CREATE INDEX idx_step_logs_approver ON approval_step_logs(approver_user_id, decided_at DESC);
```

---

## 3. Module BE

`apps/api/src/modules/_platform/approval-engine/`:

```
approval-engine/
├── controllers/
│   ├── workflows.controller.ts        # CRUD workflow definition (admin only)
│   └── instances.controller.ts        # list pending / approve / reject / reassign
├── services/
│   ├── approval.service.ts            # initiate / decide / advance / cancel
│   ├── approver-resolver.service.ts   # resolve role|user|manager_of → user_id[]
│   └── sla-checker.service.ts         # cron daily expire check
├── events/
│   └── approval.events.ts             # ApprovalInitiated/Decided/Completed/Expired
├── dto/
└── approval-engine.module.ts
```

### API contract

| Method | Path | Mô tả |
|---|---|---|
| POST | `/workflows` | tạo workflow + steps (admin) |
| GET | `/workflows?module=refund` | list templates |
| PUT | `/workflows/:id` | bump version (active=false bản cũ) |
| POST | `/instances` | initiate (internal call từ refund/payment service) |
| GET | `/instances/my-pending` | list cần tôi duyệt |
| GET | `/instances/:id` | detail + step logs |
| POST | `/instances/:id/decide` | `{action: 'approve'\|'reject', comment}` |
| POST | `/instances/:id/reassign` | `{to_user_id, reason}` |
| POST | `/instances/:id/comment` | comment không quyết định |

### Service core logic

```ts
async initiate(workflowName, targetType, targetId, initiatedBy, metadata) {
  const wf = await this.getActiveWorkflow(workflowName);
  const instance = await db.insert(approvalInstances).values({
    workflowId: wf.id,
    workflowVersion: wf.version,        // snapshot
    targetType, targetId,
    initiatedBy,
    expectedCompletion: calcSLA(wf.steps),
    metadata,
  });
  await this.notifyStepApprovers(instance, 1);
  this.events.emit('approval.initiated', { instance });
  return instance;
}

async decide(instanceId, userId, action, comment, req) {
  const instance = await this.lockInstance(instanceId);
  this.assertCanApprove(instance, userId);   // role check + bypass scope=all
  
  // INSERT log TRƯỚC (immutable, không rollback nếu fail sau)
  await db.insert(approvalStepLogs).values({
    instanceId, targetType: instance.targetType, targetId: instance.targetId,
    stepOrder: instance.currentStep, approverUserId: userId,
    action, comment, ipAddress: req.ip, userAgent: req.ua,
  });

  if (action === 'reject') {
    await this.rejectInstance(instance);
  } else {
    const nextStep = instance.currentStep + 1;
    const totalSteps = await this.countSteps(instance.workflowId);
    if (nextStep > totalSteps) {
      await this.completeInstance(instance);
      this.events.emit('approval.completed', { instance });
    } else {
      await this.advanceStep(instance, nextStep);
      await this.notifyStepApprovers(instance, nextStep);
    }
  }
}
```

### Hook integration (existing modules)

- `refund.service.create()` → emit event → engine `initiate('refund_approval', 'refund', refund.id)`
- `payment-request.service.create()` → `initiate('payment_request', ...)`
- `stock-transfer.service.create()` → `initiate('stock_transfer', ...)`
- Listen `approval.completed` → set target status = `approved` → side effect (mark paid / release stock)
- Listen `approval.rejected` → set target status = `rejected` + notify initiator

---

## 4. UI Wireframe

### 4.1 `/admin/workflows/page.tsx` — list templates

```
┌─ Workflow phê duyệt ─────────────────────────────[+ Tạo mới]┐
│ Name              Module          Steps  Active  Updated     │
│ ─────────────────────────────────────────────────────────── │
│ refund_approval   Hoàn tiền       3      ✓       2026-04-12 │
│ payment_request   Đề nghị chi     3      ✓       2026-04-15 │
│ stock_transfer    Chuyển kho      1      ✓       2026-05-01 │
│ [Edit] [Clone] [Deactivate] [History]                        │
└──────────────────────────────────────────────────────────────┘
```

### 4.2 `/admin/workflows/new` — wizard 3 step

**Step 1 — Thông tin chung:**
```
Tên workflow: [refund_approval________]
Tên hiển thị: [Duyệt hoàn tiền_________]
Module áp dụng: [Hoàn tiền ▼]
Trigger: (•) Tự động khi tạo  ( ) Thủ công
[Tiếp →]
```

**Step 2 — Step builder (drag-drop):**
```
┌─ Các bước duyệt ─────────────────────────[+ Thêm bước]──┐
│ ⋮⋮ 1. KTT duyệt          [Role: accountant_chief ▼]    │
│      SLA: 24h    On reject: [Stop ▼]    [✕]            │
│ ⋮⋮ 2. PGĐ duyệt          [Role: deputy_director ▼]     │
│      SLA: 48h    On reject: [Go back ▼] [✕]            │
│ ⋮⋮ 3. Thủ quỹ chi        [Role: cashier ▼]             │
│      SLA: 24h    On reject: [Stop ▼]    [✕]            │
└──────────────────────────────────────────────────────────┘
[← Lại]                                      [Tiếp →]
```

**Step 3 — Review + Activate:**
```
Tổng SLA: 96h (4 ngày)
Steps: 3
[Tạo phiên bản v2 (deactivate v1)]   [Lưu nháp]
```

### 4.3 `/inbox` (My Approvals) — NV duyệt việc

```
┌─ Việc cần duyệt ────────────────────────────────────────┐
│ [Chờ tôi (5)] [Đã duyệt] [Đã từ chối] [Tất cả]          │
├──────────────────────────────────────────────────────────┤
│ ⏰ Còn 4h │ Hoàn tiền RF-0231 — 1.2tr                    │
│           │ Initiator: NV Lan │ Step 1/3 (KTT duyệt)    │
│           │ [Xem][Duyệt nhanh][Từ chối]                  │
├──────────────────────────────────────────────────────────┤
│ ⚠ Quá hạn │ Đề nghị chi PR-0119 — 5.5tr                  │
│           │ Initiator: NV Bình │ Step 2/3 (PGĐ duyệt)   │
│           │ [Xem][Duyệt][Từ chối][Reassign]              │
└──────────────────────────────────────────────────────────┘
```

### 4.4 `/admin/approval-instances/[id]` — detail

```
Hoàn tiền RF-0231 — 1.200.000đ
Initiator: NV Lan │ Tạo: 2026-05-04 10:23 │ Hết hạn: 2026-05-08

┌─ Tiến độ ────────────────────────────────────────────────┐
│  ●━━━━━━━━━●━━━━━━━━━○━━━━━━━━━○                          │
│  Step 1 ✓   Step 2 ⏳   Step 3      Done                  │
│  KTT        PGĐ         Thủ quỹ                            │
│  Anh Tâm    Bạn         —                                  │
│  duyệt      pending     —                                  │
│  04/05      —           —                                  │
└──────────────────────────────────────────────────────────┘

┌─ Lịch sử ────────────────────────────────────────────────┐
│ 04/05 10:23 │ NV Lan         │ Khởi tạo                  │
│ 04/05 14:15 │ Anh Tâm (KTT)  │ ✓ Duyệt: "OK đã check"    │
│ 04/05 14:30 │ Bạn (PGĐ)      │ ⏳ Đang chờ                │
└──────────────────────────────────────────────────────────┘

[Comment: ____________________________]
[✓ Duyệt]  [✕ Từ chối]  [↻ Reassign]
```

---

## 5. Notification

| Event | To | Channel |
|---|---|---|
| `initiated` | approver step 1 | email + in-app + (Zalo OA optional) |
| `decided.approve` | approver next step | email + in-app |
| `decided.reject` | initiator | email + in-app |
| `expired` | admin + initiator | email + in-app + Zalo |
| `completed` | initiator + finance | in-app |

Cron `sla-checker` chạy `0 */1 * * *` (mỗi giờ) check `expected_completion < NOW()` AND `status='pending'` → set `expired` + notify.

---

## 6. Seed default 3 workflow

```sql
-- 1. refund_approval
INSERT workflow + 3 steps:
  1. KTT (role=accountant_chief, sla=24h)
  2. PGĐ (role=deputy_director, sla=48h, on_reject=go_back)
  3. Mark paid (role=cashier, sla=24h)

-- 2. payment_request
INSERT workflow + 3 steps:
  1. KTT (role=accountant_chief, sla=24h)
  2. PGĐ (role=deputy_director, sla=24h)
  3. Thủ quỹ chi (role=cashier, sla=48h)

-- 3. stock_transfer
INSERT workflow + 1 step:
  1. Manager NMVAT (role=warehouse_manager_nmvat, sla=24h)
```

---

## 7. Edge cases

| Case | Xử lý |
|---|---|
| Workflow active đổi giữa chừng | Instance giữ `workflow_version` snapshot, KHÔNG follow bản mới |
| Approver nghỉ việc (user inactive) | Auto reassign cho `manager_of` (chuỗi quản lý). Fallback admin |
| Bypass — Letri scope='all' | Có quyền approve mọi step, log `action='bypassed'` để audit |
| Initiator approve chính mình | BLOCK — `assertCanApprove` check `userId !== initiated_by` |
| Target record bị xoá | Instance set `cancelled`, log vẫn còn (denorm `target_type/id`) |
| Step optional skip | `is_optional=true` + initiator nhấn Skip → log `action='skipped'` advance |

---

## 8. Task decomposition cho Sonnet

- [ ] **Sonnet — 4h:** Migration `0040_bpm_approval_engine.sql` (4 table + 2 trigger + 5 index) + seed
- [ ] **Sonnet — 4h:** Drizzle schema `approval-engine.schema.ts` + DTO Zod
- [ ] **Sonnet — 6h:** `approval.service.ts` (initiate / decide / advance / expire) + `approver-resolver.service.ts`
- [ ] **Sonnet — 3h:** Controllers `workflows.controller.ts` + `instances.controller.ts` + RBAC guard
- [ ] **Sonnet — 3h:** Hook integration refund + payment-request + stock-transfer (emit event + listen completed/rejected)
- [ ] **Sonnet — 2h:** Cron `sla-checker.service.ts` + notification dispatch
- [ ] **Sonnet — 5h:** UI `/admin/workflows` (list + wizard 3 step) + `/inbox` + `/admin/approval-instances/[id]` stepper
- [ ] **Sonnet — 2h:** Migrate dữ liệu cũ refund_audit_log → approval_step_logs (denorm target_type)
- [ ] **Haiku — 1h:** Sinh enum constants + i18n vi/en strings

**Tổng: ~30h = 4 ngày Sonnet**

---

## 9. Risk & mitigation

| Risk | Mitigation |
|---|---|
| Migration audit cũ → mới sai dữ liệu | Backup `refund_audit_log` trước, dry-run trên staging, diff count |
| Hook integration phá flow refund hiện hữu | Feature flag `BPM_ENGINE_ENABLED`, rollout từng module |
| SLA cron miss execution | Idempotent — re-run an toàn (`WHERE status='pending'`) |
| Trigger NO UPDATE chặn migration sau | Migration set `session_replication_role=replica` tạm bypass |

---

## 10. Cần CEO duyệt

- [ ] Confirm 3 workflow seed đúng business (KTT → PGĐ → Thủ quỹ)
- [ ] Confirm SLA mặc định 24/48h hợp lý
- [ ] Confirm scope='all' (Letri) bypass mọi step (audit lưu `bypassed`)
