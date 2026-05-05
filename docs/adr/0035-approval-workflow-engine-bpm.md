# ADR-0035: Approval Workflow Engine BPM — Duyệt Đa Cấp Tập Trung

**Status:** PROPOSED
**Date:** 2026-05-03
**Author:** Worker Sonnet 4.6
**Stakeholder:** Letri (CEO), CFO, COO, Manager 5 chi nhánh
**Linked ADRs:**
- ADR-0006 C15 NL An Toàn (có mention "manager approve")
- ADR-0010 MISA AMIS (mention "manager approve" cho export)
- ADR-0018 Procurement Vendor Management (HĐ NCC > 50tr)
- ADR-0020 Customer Service SLA Ticketing (refund approval)
- ADR-0022 Financial Planning AR/AP (budget approval)
- ADR-0023 B2B Portal NMVAT (order approval chain)
- ADR-0027 Disaster Recovery (failover approval 2FA)
- ADR-0028 PWA Customer App (refund flow)
- ADR-0034 Documents Digital Signature (e-signature sau approve)

---

## 1. Bối cảnh

### 1.1 Hiện trạng: phê duyệt phân tán, không trackable

Vua An Toàn Group vận hành 5 chi nhánh (CT/DN/HN/HCM/NMVAT) + 13+ hệ CEO + nhiều nhân viên vận hành. Các action quan trọng đang được xử lý qua:

- **Zalo group**: "Anh ơi duyệt hoàn tiền KH này 6 triệu"
- **Email**: PDF đính kèm gửi CFO ký
- **Sheet Google Docs**: ghi tay "đã duyệt ngày..."
- **Miệng**: Manager CN OK → NV thực hiện không có record

**Hậu quả đã xảy ra:**
1. Audit trail rỗng — không chứng minh được ai duyệt cái gì khi lỗi
2. Quá SLA vì approver không nhận notification
3. Letri phải duyệt tất cả dù chỉ 2 triệu (không có delegation)
4. Refund bị thực hiện trước khi CFO approve (NV tự xử)
5. HĐ NCC ký không qua đủ cấp duyệt theo quy định

### 1.2 Scope action cần approval (đã đếm từ 13 ADR)

| Category | Action | Threshold | Số ADR đề cập |
|----------|--------|-----------|----------------|
| **Refund** | Hoàn tiền KH | > 500k | ADR-0020, 0028 |
| **Order** | Huỷ đơn hàng | > 5tr | ADR-0023 |
| **Invoice** | Xuất HĐ đặc biệt | Mọi invoice B2B | ADR-0010 |
| **Contract** | HĐ NCC | > 50tr | ADR-0018 |
| **Budget** | Chi ngoài ngân sách | > 10tr | ADR-0022 |
| **Customer** | Xoá KH có history | > 1 năm | nội bộ |
| **Price** | Thay đổi giá bán | Bất kỳ | ADR-0025 |
| **Inventory** | Xuất NL đặc biệt | > SL chuẩn | ADR-0006 |
| **Failover** | DR failover prod | Mọi lần | ADR-0027 |
| **Salary** | Duyệt bảng lương | Mọi kỳ | ADR-0009 |

**Ước tính tổng lượt approval/tháng:** 80-200 (dựa trên quy mô hiện tại 5 CN + 13 CEO)

### 1.3 Vấn đề kỹ thuật với approach hiện tại

ADR-0034 (Documents) có bảng `document_approval_workflows` — nhưng chỉ phục vụ document entity. Mỗi ADR khác tự build approval logic riêng sẽ dẫn đến:
- 10+ bộ code approval không nhất quán
- Không share delegation rules giữa entity
- Không có audit log trung tâm
- Khó thêm approver level mới khi tổ chức lớn thêm

---

## 2. Quyết định

**Xây dựng Centralized Approval Workflow Engine (BPM)** là shared service độc lập, các service khác gọi qua internal API.

### 2.1 Kiến trúc tổng thể

```
┌─────────────────────────────────────────────┐
│            Business Services                │
│  RefundService │ ContractService │ BudgetSvc │
└──────────┬──────────────────────────────────┘
           │ POST /internal/approval/start
           ▼
┌─────────────────────────────────────────────┐
│         ApprovalWorkflowEngine              │
│  ┌──────────────┐  ┌─────────────────────┐  │
│  │ Routing Engine│  │ SLA Monitor (cron)  │  │
│  │ (JSONB rules) │  │ (5 min interval)    │  │
│  └──────┬───────┘  └──────────┬──────────┘  │
│         │                     │ escalate     │
│  ┌──────▼───────┐  ┌──────────▼──────────┐  │
│  │ Step Executor│  │ Delegation Resolver  │  │
│  └──────┬───────┘  └─────────────────────┘  │
└─────────┼───────────────────────────────────┘
          │ push notification
          ▼
┌─────────────────────────────────────────────┐
│       Approver Channels                     │
│  PWA Push │ Zalo Bot │ Email │ Deep Link    │
└─────────────────────────────────────────────┘
```

### 2.2 Nguyên tắc thiết kế

1. **Engine-agnostic**: mọi entity gọi `approval.start({entityType, entityId, data})` — không biết engine bên trong
2. **Config over code**: workflow rules lưu DB (JSONB), thay đổi không cần deploy
3. **Immutable audit**: `approval_audit_log` chỉ INSERT, KHÔNG UPDATE/DELETE, KHÔNG CASCADE
4. **Async by default**: approval KHÔNG block service gọi — service nhận `instanceId` và tiếp tục
5. **Multi-tenant**: mọi query có `tenant_id` filter từ JWT
6. **2FA cho critical**: action amount > 50tr hoặc entity_type trong danh sách critical bắt buộc 2FA

---

## 3. Schema Design (8 bảng)

### Migration range: 0292–0299

```sql
-- Migration 0292: approval_workflows
CREATE TABLE approval_workflows (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    entity_type     VARCHAR(100) NOT NULL,
    -- enum gợi ý: refund | order | invoice | contract | budget
    --              customer_delete | price_change | inventory_special
    --              failover | salary | custom
    conditions      JSONB NOT NULL DEFAULT '{}',
    -- vd: {"amount_gte": 5000000} → áp dụng khi amount >= 5tr
    -- vd: {"branch_id": "uuid-ct"} → chỉ áp dụng cho CN CT
    -- vd: {"AND": [{"amount_gte": 5000000}, {"category": "refund"}]}
    priority        INTEGER NOT NULL DEFAULT 100,
    -- workflow priority thấp hơn = match trước (1=cao nhất)
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_by      UUID NOT NULL REFERENCES users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Unique: 1 entity_type chỉ có 1 active workflow per condition per tenant
    CONSTRAINT uq_workflow_tenant_name UNIQUE (tenant_id, name)
);
CREATE INDEX idx_approval_workflows_tenant_entity
    ON approval_workflows(tenant_id, entity_type) WHERE is_active = true;

-- Migration 0293: approval_workflow_steps
CREATE TABLE approval_workflow_steps (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id     UUID NOT NULL REFERENCES approval_workflows(id) ON DELETE CASCADE,
    step_no         INTEGER NOT NULL,        -- 1, 2, 3...
    step_name       VARCHAR(200),            -- "Manager CN approve"
    approver_type   VARCHAR(50) NOT NULL,
    -- enum: role | user | dynamic | parallel
    -- role = bất kỳ user nào có role_id này
    -- user = cụ thể 1 user
    -- dynamic = resolve từ entity (vd: branch_manager của branch entity)
    -- parallel = cần M trong N người đồng ý
    approver_role   UUID REFERENCES roles(id),   -- khi approver_type='role'
    approver_user_id UUID REFERENCES users(id),  -- khi approver_type='user'
    approver_dynamic_key VARCHAR(200),            -- khi approver_type='dynamic'
    -- vd: "entity.branch.manager_user_id"
    parallel_required INTEGER DEFAULT 1,         -- khi approver_type='parallel': cần bao nhiêu approve
    parallel_approver_ids UUID[],               -- khi approver_type='parallel': danh sách eligible
    condition       JSONB DEFAULT '{}',
    -- điều kiện để step này có hiệu lực
    -- vd: {"amount_gte": 10000000} → step CFO chỉ trigger nếu amount >= 10tr
    -- vd: {"amount_lt": 10000000, "skip": true} → bỏ qua step nếu amount < 10tr
    sla_hours       DECIMAL(6,2) NOT NULL DEFAULT 24,
    escalate_to_role UUID REFERENCES roles(id), -- role nhận khi SLA breach
    escalate_to_user UUID REFERENCES users(id), -- user cụ thể nhận khi SLA breach
    notify_channels JSONB DEFAULT '["push","email"]',
    -- ["push", "email", "zalo", "sms"]
    require_2fa     BOOLEAN NOT NULL DEFAULT false,
    require_comment BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_workflow_step UNIQUE (workflow_id, step_no),
    CONSTRAINT chk_approver_type CHECK (
        approver_type IN ('role', 'user', 'dynamic', 'parallel')
    )
);

-- Migration 0294: approval_instances
CREATE TABLE approval_instances (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    workflow_id     UUID NOT NULL REFERENCES approval_workflows(id),
    entity_type     VARCHAR(100) NOT NULL,
    entity_id       UUID NOT NULL,
    entity_snapshot JSONB NOT NULL,
    -- snapshot data của entity lúc submit (immutable reference)
    -- vd: {amount: 6000000, customer_name: "...", reason: "..."}
    status          VARCHAR(50) NOT NULL DEFAULT 'pending',
    -- pending | approved | rejected | expired | cancelled
    current_step    INTEGER NOT NULL DEFAULT 1,
    submitted_by    UUID NOT NULL REFERENCES users(id),
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at    TIMESTAMPTZ,
    completed_by    UUID REFERENCES users(id),
    expire_at       TIMESTAMPTZ,  -- tổng SLA toàn workflow
    metadata        JSONB DEFAULT '{}',
    -- extra context từ service gọi (branch_id, note...)
    CONSTRAINT chk_instance_status CHECK (
        status IN ('pending', 'approved', 'rejected', 'expired', 'cancelled')
    )
);
CREATE INDEX idx_approval_instances_tenant_status
    ON approval_instances(tenant_id, status, current_step);
CREATE INDEX idx_approval_instances_entity
    ON approval_instances(tenant_id, entity_type, entity_id);

-- Migration 0295: approval_decisions
CREATE TABLE approval_decisions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instance_id     UUID NOT NULL REFERENCES approval_instances(id),
    step_no         INTEGER NOT NULL,
    approver_user_id UUID NOT NULL REFERENCES users(id),
    decision        VARCHAR(50) NOT NULL,
    -- approve | reject | delegate | request_info
    comment         TEXT,
    delegated_to    UUID REFERENCES users(id), -- khi decision='delegate'
    decided_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address      INET,
    user_agent      VARCHAR(500),
    two_fa_verified BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT chk_decision CHECK (
        decision IN ('approve', 'reject', 'delegate', 'request_info')
    )
);
CREATE INDEX idx_approval_decisions_instance
    ON approval_decisions(instance_id, step_no);
CREATE INDEX idx_approval_decisions_approver
    ON approval_decisions(approver_user_id, decided_at DESC);

-- Migration 0296: approval_delegations
CREATE TABLE approval_delegations (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id           UUID NOT NULL REFERENCES tenants(id),
    delegator_user_id   UUID NOT NULL REFERENCES users(id),
    delegate_user_id    UUID NOT NULL REFERENCES users(id),
    valid_from          TIMESTAMPTZ NOT NULL,
    valid_to            TIMESTAMPTZ NOT NULL,
    scope               JSONB NOT NULL DEFAULT '{}',
    -- {} = ALL approvals
    -- {"entity_types": ["refund", "budget"]} = chỉ 2 loại này
    -- {"max_amount": 50000000} = chỉ delegate khi amount <= 50tr
    reason              TEXT,            -- "Đi công tác Nhật 01/06 - 15/06"
    is_active           BOOLEAN NOT NULL DEFAULT true,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_delegation_period CHECK (valid_to > valid_from),
    CONSTRAINT chk_no_self_delegate CHECK (delegator_user_id != delegate_user_id)
);
CREATE INDEX idx_approval_delegations_active
    ON approval_delegations(tenant_id, delegator_user_id, valid_from, valid_to)
    WHERE is_active = true;

-- Migration 0297: approval_escalations
CREATE TABLE approval_escalations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instance_id     UUID NOT NULL REFERENCES approval_instances(id),
    step_no         INTEGER NOT NULL,
    original_approver_user_id UUID REFERENCES users(id),
    original_approver_role_id UUID REFERENCES roles(id),
    escalated_to_user_id UUID REFERENCES users(id),
    escalated_to_role_id UUID REFERENCES roles(id),
    reason          VARCHAR(100) NOT NULL,
    -- sla_breach | manual | delegation
    reason_detail   TEXT,
    escalated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ,
    CONSTRAINT chk_escalation_reason CHECK (
        reason IN ('sla_breach', 'manual', 'delegation')
    )
);

-- Migration 0298: approval_attachments
CREATE TABLE approval_attachments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instance_id     UUID NOT NULL REFERENCES approval_instances(id),
    file_url        VARCHAR(1000) NOT NULL,  -- Cloudflare R2 URL
    file_name       VARCHAR(500) NOT NULL,
    file_size_bytes BIGINT,
    mime_type       VARCHAR(200),
    uploaded_by     UUID NOT NULL REFERENCES users(id),
    uploaded_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migration 0299: approval_audit_log
-- CRITICAL: IMMUTABLE — KHÔNG UPDATE, KHÔNG DELETE, KHÔNG CASCADE DELETE
-- Retention: 10 năm (3650 ngày)
-- Fix BUG #5 W20: không có ON DELETE CASCADE ở đây
CREATE TABLE approval_audit_log (
    id              BIGSERIAL PRIMARY KEY,   -- BIGSERIAL để sort nhanh
    tenant_id       UUID NOT NULL,           -- KHÔNG FK → không cascade
    instance_id     UUID NOT NULL,           -- KHÔNG FK → không cascade
    action          VARCHAR(100) NOT NULL,
    -- workflow_created | instance_started | step_assigned | step_approved
    -- step_rejected | step_delegated | step_escalated | instance_completed
    -- instance_cancelled | delegation_created | delegation_expired
    actor_user_id   UUID,                    -- KHÔNG FK
    actor_email     VARCHAR(500),            -- denormalize để không join
    actor_name      VARCHAR(500),            -- denormalize để không join
    before_state    JSONB,
    after_state     JSONB,
    diff            JSONB,
    ip_address      INET,
    logged_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    retention_until DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '10 years')
);
-- KHÔNG có FK constraints → KHÔNG cascade delete
-- RLS: chỉ SELECT, KHÔNG INSERT từ application (dùng trigger hoặc audit service)
CREATE INDEX idx_audit_log_instance
    ON approval_audit_log(instance_id, logged_at DESC);
CREATE INDEX idx_audit_log_tenant_date
    ON approval_audit_log(tenant_id, logged_at DESC);

-- Partition plan (khi > 1M rows ~ 2 năm):
-- RANGE partition by logged_at per year
-- approval_audit_log_2026, approval_audit_log_2027...
```

### Ghi chú constraint quan trọng

| Bảng | Constraint | Lý do |
|------|-----------|-------|
| `approval_audit_log` | KHÔNG FK tới instances/users | Bảo đảm immutability khi instance bị soft-delete |
| `approval_audit_log` | Chỉ INSERT, KHÔNG UPDATE/DELETE | Audit trail bất biến theo quy định |
| `approval_audit_log` | Denormalize actor_email/name | Không phụ thuộc users table khi audit 10 năm sau |
| `approval_instances` | entity_snapshot JSONB | Snapshot entity lúc submit, không bị thay đổi sau |
| `approval_workflow_steps` | condition JSONB | Điều kiện skip/apply step mà không cần deploy |

---

## 4. REST API (12 endpoint)

### 4.1 Admin — Workflow Definitions

```
GET    /admin/approval/workflows
       ?entity_type=refund&is_active=true&page=1&limit=20
       → Danh sách workflow definitions (có pagination)
       Auth: ROLE_ADMIN

POST   /admin/approval/workflows
       Body: {name, entity_type, conditions, priority, steps: [{...}]}
       → Tạo workflow mới với steps
       Auth: ROLE_ADMIN

GET    /admin/approval/workflows/:id
       → Chi tiết workflow + steps
       Auth: ROLE_ADMIN

PUT    /admin/approval/workflows/:id
       Body: partial workflow update
       → Cập nhật workflow (tạo version mới, không sửa đang running instances)
       Auth: ROLE_ADMIN

POST   /admin/approval/workflows/:id/test
       Body: {entity_type, amount, branch_id, ...mockData}
       → Simulate routing: trả về danh sách steps sẽ được kích hoạt + SLA dự kiến
       Auth: ROLE_ADMIN
       Response: {steps: [{step_no, approver_resolved, sla_hours, skipped}]}
```

### 4.2 Internal — Trigger từ các service khác

```
POST   /internal/approval/start
       Header: X-Internal-Token: <service-to-service token>
       Body: {
         entity_type: "refund",
         entity_id: "uuid",
         data: {amount: 6000000, customer_name: "..."},
         submitted_by_user_id: "uuid",
         metadata: {branch_id: "uuid", note: "..."}
       }
       → Engine chọn workflow phù hợp → tạo instance → notify approver step 1
       → Return: {instance_id, workflow_name, steps_count, first_approver}
       Auth: X-Internal-Token (không phải JWT user)
```

### 4.3 Admin — Manage Instances

```
GET    /admin/approval/instances
       ?status=pending&entity_type=refund&assigned_to=me
       ?branch_id=uuid&date_from=2026-01-01&page=1&limit=20
       → Danh sách instances. "assigned_to=me" filter theo current user + delegation
       Auth: ROLE_MANAGER+

POST   /admin/approval/instances/:id/approve
       Body: {comment?: string, two_fa_code?: string}
       → Approve step hiện tại → advance to next step hoặc complete
       Auth: User là approver của step hiện tại

POST   /admin/approval/instances/:id/reject
       Body: {comment: string (required), two_fa_code?: string}
       → Reject toàn bộ instance → notify submitter
       Auth: User là approver của step hiện tại

POST   /admin/approval/instances/:id/delegate
       Body: {delegate_to_user_id: "uuid", reason: string}
       → Delegate step này sang người khác (không áp dụng cho step sau)
       Auth: User là approver của step hiện tại

POST   /admin/approval/instances/:id/comment
       Body: {comment: string}
       → Thêm comment không thay đổi status (request info, thảo luận)
       Auth: User có liên quan tới instance (submitter hoặc approver)

GET    /admin/approval/sla-breach
       → Danh sách instances đang quá SLA (current_step SLA đã hết)
       Auth: ROLE_MANAGER+
```

### 4.4 Admin — Delegations

```
POST   /admin/approval/delegations
       Body: {
         delegate_user_id: "uuid",
         valid_from: "2026-06-01T00:00:00Z",
         valid_to: "2026-06-15T23:59:59Z",
         scope: {} | {entity_types: [...]} | {max_amount: 50000000},
         reason: "Đi công tác"
       }
       → Tạo delegation rule out-of-office
       Auth: Current user (delegator)

GET    /admin/approval/delegations
       → Xem delegation đang active (của mình hoặc do mình được delegate)
       Auth: Current user
```

### 4.5 Mobile — Approver Inbox

```
GET    /mobile/approval/inbox
       ?status=pending&page=1&limit=20
       → Danh sách instances chờ approval của current user (mobile-optimized)
       → Bao gồm instances được delegate tới mình
       Auth: JWT

POST   /mobile/approval/quick-decide
       ?token=<signed-jwt-deeplink-token>
       Body: {decision: "approve"|"reject", comment?: string, two_fa_code: string}
       → 1-click approval từ push notification deep link
       → token là JWT ngắn hạn (24h) encode instanceId + stepNo + approverUserId
       Auth: deep link token (không cần session)
```

---

## 5. Workflow Examples (Default Templates)

### W-001: Hoàn tiền KH (Refund)

```yaml
name: "Hoàn tiền KH — Multi-level"
entity_type: refund
conditions:
  amount_gte: 500000    # áp dụng khi refund >= 500k

steps:
  - step_no: 1
    step_name: "NV CSKH submit"
    approver_type: role
    approver_role: ROLE_CSKH_SUPERVISOR
    sla_hours: 2
    condition: {}           # luôn active
    require_comment: true

  - step_no: 2
    step_name: "Manager CN approve"
    approver_type: dynamic
    approver_dynamic_key: "entity.branch.manager_user_id"
    sla_hours: 4
    escalate_to_role: ROLE_BRANCH_MANAGER_BACKUP
    condition: {}

  - step_no: 3
    step_name: "CFO approve"
    approver_type: role
    approver_role: ROLE_CFO
    sla_hours: 24
    condition:
      amount_gte: 10000000  # chỉ trigger khi >= 10tr
    escalate_to_user: "cfo-backup-uuid"

  - step_no: 4
    step_name: "Letri approve"
    approver_type: user
    approver_user_id: "letri-user-uuid"
    sla_hours: 48
    condition:
      amount_gte: 50000000  # chỉ trigger khi >= 50tr
    require_2fa: true
    require_comment: true
```

**Routing logic:**
- Refund 2tr: Step 1 → Step 2 (Step 3,4 skipped)
- Refund 12tr: Step 1 → Step 2 → Step 3 (Step 4 skipped)
- Refund 60tr: Step 1 → Step 2 → Step 3 → Step 4

---

### W-002: Xoá KH có lịch sử > 1 năm

```yaml
name: "Xoá KH — Parallel 2/3 CEO"
entity_type: customer_delete
conditions: {}               # apply cho mọi customer_delete request

steps:
  - step_no: 1
    step_name: "Admin submit"
    approver_type: role
    approver_role: ROLE_ADMIN
    sla_hours: 1
    require_comment: true
    condition: {}

  - step_no: 2
    step_name: "2 trong 3 CEO đồng ý (parallel)"
    approver_type: parallel
    parallel_required: 2          # cần 2 approve
    parallel_approver_ids:
      - "letri-uuid"
      - "cfo-uuid"
      - "coo-uuid"
    sla_hours: 72
    require_2fa: true
    require_comment: true
    condition: {}
```

**Logic parallel**: Khi cả 3 nhận notification, ai approve trước ghi nhận. Đủ 2/3 → complete.
Có 1 người reject → engine tiếp tục đợi (không cancel). Cả 3 reject → instance rejected.

---

### W-003: Budget vượt mức (Budget Override)

```yaml
name: "Budget vượt — CFO hoặc Letri"
entity_type: budget_override
conditions: {}

steps:
  - step_no: 1
    step_name: "Department Head submit"
    approver_type: dynamic
    approver_dynamic_key: "entity.department.head_user_id"
    sla_hours: 4
    condition: {}

  - step_no: 2
    step_name: "CFO approve"
    approver_type: role
    approver_role: ROLE_CFO
    sla_hours: 24
    condition:
      amount_lt: 100000000    # chỉ cần CFO nếu < 100tr

  - step_no: 3
    step_name: "Letri approve"
    approver_type: user
    approver_user_id: "letri-user-uuid"
    sla_hours: 48
    require_2fa: true
    condition:
      amount_gte: 100000000   # Letri approve khi >= 100tr
```

---

### W-004: Hợp đồng NCC > 50tr (liên kết ADR-0018 + ADR-0034)

```yaml
name: "HĐ NCC — 4 cấp duyệt"
entity_type: vendor_contract
conditions:
  amount_gte: 50000000

steps:
  - step_no: 1
    step_name: "Procurement Officer submit"
    approver_type: role
    approver_role: ROLE_PROCUREMENT
    sla_hours: 4
    require_comment: true

  - step_no: 2
    step_name: "Manager CN approve"
    approver_type: dynamic
    approver_dynamic_key: "entity.branch.manager_user_id"
    sla_hours: 8

  - step_no: 3
    step_name: "CFO approve"
    approver_type: role
    approver_role: ROLE_CFO
    sla_hours: 24
    require_2fa: true

  - step_no: 4
    step_name: "Letri ký số (link ADR-0034)"
    approver_type: user
    approver_user_id: "letri-user-uuid"
    sla_hours: 48
    require_2fa: true
    require_comment: false
    # Sau khi Letri approve → trigger document_signature flow ADR-0034
    post_approve_hook: "document.esign.trigger"
```

---

## 6. Mobile Push Notification Flow

```
┌──────────────┐      POST /internal/approval/start
│  RefundSvc   │ ──────────────────────────────────► Engine
└──────────────┘                                       │
                                                       │ 1. resolve approver
                                                       │ 2. check delegation table
                                                       │ 3. notify_channels: push, email
                                                       │
                                              ┌────────▼────────┐
                                              │  Push Service   │
                                              │ (VAPID/FCM/APNs)│
                                              └────────┬────────┘
                                                       │ Push notification
                                                       ▼
                                              ┌─────────────────┐
                                              │  Approver Phone │
                                              │  [Preview card] │
                                              │  "Hoàn 6tr KH X"│
                                              │  [Approve][Rej] │
                                              └───────┬─────────┘
                                                      │ tap
                                                      ▼
                              POST /mobile/approval/quick-decide?token=<jwt>
                                                      │
                                              ┌───────▼─────────┐
                                              │ require_2fa?    │
                                              │ YES: OTP screen │
                                              │ NO: direct      │
                                              └───────┬─────────┘
                                                      │ submit
                                                      ▼
                                              Engine advance step
                                              hoặc complete instance
```

**Deep link token format:**
```
JWT payload: {
  type: "approval_quick_decide",
  instance_id: "uuid",
  step_no: 2,
  approver_user_id: "uuid",
  exp: <24h from issue>
}
Signed với APPROVAL_DEEPLINK_SECRET (env var, không paste rõ)
```

---

## 7. Out-of-Office Delegation Flow

```
Letri → POST /admin/approval/delegations
{
  delegate_user_id: "cfo-uuid",
  valid_from: "2026-06-01T00:00:00+07:00",
  valid_to: "2026-06-15T23:59:59+07:00",
  scope: {},   // ALL approvals
  reason: "Đi công tác Nhật Bản"
}

Trong 01/06 - 15/06:
  Engine.resolveApprover(step) → check delegation table:
    - Nếu Letri là approver → thay bằng CFO
    - Letri VẪN nhận notification (visibility-only, không block)
    - CFO approve → log: "approved by CFO on behalf of Letri (delegation #uuid)"

Sau 15/06:
  - Cron job check valid_to → mark is_active=false
  - Instances submitted trong giai đoạn đó vẫn có audit trail rõ
```

---

## 8. SLA Monitor (Cron Job)

```typescript
// Chạy mỗi 5 phút
@Cron('*/5 * * * *')
async monitorSlaBreaches() {
  // Tìm instances pending có step SLA đã hết
  const breaches = await db.query(`
    SELECT ai.id, ai.current_step, aws.sla_hours,
           ai.submitted_at, ai.current_step_assigned_at
    FROM approval_instances ai
    JOIN approval_workflow_steps aws
      ON aws.workflow_id = ai.workflow_id
     AND aws.step_no = ai.current_step
    WHERE ai.status = 'pending'
      AND ai.current_step_assigned_at + (aws.sla_hours || ' hours')::INTERVAL < NOW()
      AND NOT EXISTS (
        SELECT 1 FROM approval_escalations ae
        WHERE ae.instance_id = ai.id
          AND ae.step_no = ai.current_step
          AND ae.reason = 'sla_breach'
      )
  `);

  for (const breach of breaches) {
    // 1. Tạo escalation record
    // 2. Notify escalate_to_role hoặc escalate_to_user
    // 3. Log vào audit_log
    // 4. Không auto-approve — chỉ escalate
  }
}
```

---

## 9. Alternatives Considered

### A1: Build custom (Quyết định chọn)

**Pros:**
- Full control logic VN business (approval theo amount, branch role dynamic, delegation out-of-office)
- JSONB conditions đủ flexible mà không phức tạp
- Không phụ thuộc external SaaS
- Cost: 0đ thêm, dùng Postgres đang có

**Cons:**
- 5-7 tuần build effort
- Phải tự implement parallel approval logic
- Không có visual BPM designer (workaround: CRUD UI)

---

### A2: Camunda 8 Cloud (Bị loại)

**Pros:**
- BPMN visual designer
- Built-in SLA, escalation, delegation
- Battle-tested ở enterprise

**Cons:**
- **Cost**: Camunda 8 Cloud ~$550+/tháng cho production tier
- **Complexity**: BPMN learning curve cho team VN
- **Lock-in**: Data ở Camunda cloud, khó migrate
- **Overkill**: Wecha có 80-200 approvals/tháng — Camunda thiết kế cho 100k+/ngày
- **Network latency**: API calls sang EU/US cloud từ VN

---

### A3: Flowable Community (Bị loại)

**Pros:**
- Open source, self-host
- BPMN + CMMN + DMN standard
- Java ecosystem mature

**Cons:**
- **Stack mismatch**: Flowable là Java, ERP là NestJS/Node. Cần gọi qua HTTP API → thêm network hop
- **Docker complexity**: 1 service Java thêm vào stack
- **Resource**: JVM 512MB+ RAM minimum
- **BPMN overhead**: Team phải học BPMN XML notation
- **Verdict**: Custom JSONB engine ở Node.js đơn giản hơn 70%, đủ dùng cho Wecha scale

---

### A4: n8n Workflow (Bị loại theo BẮT BUỘC KHÔNG ĐỘNG n8n Docker)

**Theo memory**: TUYỆT ĐỐI KHÔNG ĐỘNG n8n Docker container. n8n đang dùng cho FB/Zalo/TMĐT webhooks. Không dùng n8n cho approval engine.

---

## 10. Hệ quả (Consequences)

### Tích cực

1. **Audit-ready**: Mọi approval action có audit trail immutable 10 năm
2. **Operator-configurable**: Thêm approval level mới không cần deploy code
3. **Mobile-first**: NV approve 1-tap từ phone khi ra ngoài
4. **Compliance**: Đáp ứng yêu cầu kiểm soát nội bộ (KT kiểm toán)
5. **Đơn giản hoá 12+ ADR**: Xoá approval logic rải rác, gọi engine chung

### Tiêu cực / Rủi ro

1. **Single point of failure**: Approval engine down → mọi action quan trọng pending. Mitigation: health check + fallback manual approve (emergency bypass với log)
2. **Migration effort**: 12+ service cần refactor để gọi `/internal/approval/start`
3. **2FA UX friction**: Một số approver kêu phiền khi amount nhỏ. Mitigation: cấu hình threshold require_2fa per step
4. **Parallel approval complexity**: Logic M/N người approve cần test kỹ

### Nợ kỹ thuật phát sinh

- Cần UI workflow designer (Wave 5+) — hiện tại dùng CRUD API + JSON editor
- Cần dashboard SLA heatmap cho CFO (Wave 4)
- Cần mobile native notification cho iOS Safari (limitation của PWA)

---

## 11. Tham khảo

- ADR-0018: Procurement — vendor contract approval (dùng engine này)
- ADR-0020: Customer Service SLA — refund approval (dùng engine này)
- ADR-0022: Financial Planning — budget approval (dùng engine này)
- ADR-0023: B2B Portal — order approval chain (dùng engine này)
- ADR-0027: Disaster Recovery — failover approval 2FA (dùng engine này)
- ADR-0034: Documents Digital Signature — post-approve trigger
- BUG #5 W20 Audit: approval_audit_log phải immutable, không cascade delete
- [NIST SP 800-53 AU-9](https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final): Audit log protection requirements
- [ISO 27001 A.12.4](https://www.iso27001security.com/html/12.html): Logging and monitoring
