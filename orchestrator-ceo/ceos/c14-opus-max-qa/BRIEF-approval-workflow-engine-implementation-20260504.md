# BRIEF: Approval Workflow Engine BPM — Implementation Plan

**Ngày:** 2026-05-03
**ADR:** ADR-0035
**Effort:** 5–7 tuần
**Model:** Worker Sonnet 4.6
**Cần Opus CEO ERP review + Letri ACK trước khi start**

---

## 1. Tóm tắt

Engine duyệt đa cấp tập trung thay thế Zalo/email/miệng hiện tại. 8 bảng DB, 12 REST endpoint, 4 workflow mẫu. Các service khác gọi qua `/internal/approval/start` — không tự build approval logic riêng.

---

## 2. Migration Plan

| Migration | Bảng | Nội dung |
|-----------|------|----------|
| 0292 | approval_workflows | Workflow definitions + conditions JSONB |
| 0293 | approval_workflow_steps | Steps + SLA + approver_type + condition |
| 0294 | approval_instances | Running instances + entity_snapshot |
| 0295 | approval_decisions | Từng decision approve/reject/delegate |
| 0296 | approval_delegations | Out-of-office delegation rules |
| 0297 | approval_escalations | SLA breach + manual escalation records |
| 0298 | approval_attachments | File đính kèm instance (R2 URL) |
| 0299 | approval_audit_log | IMMUTABLE — NO FK — 10 năm retention |

**CRITICAL (fix BUG #5 W20):** Migration 0299 KHÔNG có FK constraint, KHÔNG cascade delete. Chỉ INSERT, KHÔNG UPDATE/DELETE từ application code. Denormalize actor_email + actor_name.

**Coordination:** Opus CEO ERP phải verify migration 0292–0299 không conflict với existing range trước khi implement.

---

## 3. Cần Letri ACK (3 điểm)

**1. SLA chuẩn per action:**

| Entity Type | SLA Manager CN | SLA CFO | SLA Letri |
|-------------|---------------|---------|-----------|
| Refund < 10tr | 4h | — | — |
| Refund 10-50tr | 4h | 24h | — |
| Refund > 50tr | 4h | 24h | 48h |
| Budget override | 4h | 24h | 48h |
| HĐ NCC | 8h | 24h | 48h |
| Xoá KH | — | — | 72h (2/3 CEO) |

Letri xác nhận các con số này đúng?

**2. Approval chain phân quyền:**

Hiện tại em đề xuất:
- Refund > 50tr → Letri approve bắt buộc
- Budget > 100tr → Letri approve bắt buộc
- HĐ NCC > 50tr → Letri ký số
- Xoá KH: cần 2/3 trong [Letri, CFO, COO]

Letri muốn thay đổi threshold nào?

**3. 2FA bắt buộc cho:**
- Mọi approve amount > 50tr
- Step ký số HĐ NCC
- Letri approve bất kỳ action nào

Đồng ý? Hay có step nào không cần 2FA?

---

## 4. ADR cần refactor sau khi engine live

Engine sẽ thay thế approval logic trong 12 ADR sau. C1 BE cần phối hợp:

| ADR | Service | Action cần gọi engine |
|-----|---------|----------------------|
| ADR-0018 | ProcurementService | HĐ NCC > 50tr |
| ADR-0020 | RefundService | Hoàn tiền > 500k |
| ADR-0022 | BudgetService | Chi vượt kế hoạch |
| ADR-0023 | B2B OrderService | Đơn hàng đặc biệt |
| ADR-0027 | DRService | Failover prod trigger |
| ADR-0009 | PayrollService | Duyệt bảng lương |
| ADR-0006 | InventoryService | Xuất NL đặc biệt |
| ADR-0025 | MarketplaceService | Thay đổi giá OEM |
| ADR-0010 | MISAService | Export invoice đặc biệt |
| ADR-0028 | PWAService | Refund request từ KH |
| ADR-0013 | HACCPService | Nhập liệu audit đặc biệt |
| ADR-0034 | DocumentService | Trigger sau approve (post_approve_hook) |

---

## 5. Wave breakdown

### Wave 1 (Tuần 1–2): Core Engine
- Migration 0292–0299
- ApprovalWorkflowEngine service (routing, step advance, delegation resolver)
- SLA monitor cron (5 phút)
- `/internal/approval/start` endpoint
- Seeder: 4 workflow mẫu (W-001 đến W-004)
- Unit test: routing logic, delegation, parallel M/N, skip step

### Wave 2 (Tuần 2–3): Admin API
- 5 endpoint CRUD workflow definitions
- POST /admin/approval/workflows/:id/test (simulate)
- GET /admin/approval/instances + filters
- POST /admin/approval/instances/:id/approve|reject|delegate|comment
- GET /admin/approval/sla-breach
- Integration test: 10 case (xem mục 6)

### Wave 3 (Tuần 3–4): Mobile + Delegation
- GET/POST /admin/approval/delegations
- GET /mobile/approval/inbox
- POST /mobile/approval/quick-decide (deep link token)
- Push notification integration (VAPID — tái dùng từ ADR-0028)
- Zalo notification hook (gọi n8n webhook → Zalo Bot, KHÔNG động n8n Docker)

### Wave 4 (Tuần 4–5): Refactor service gọi engine
- Ưu tiên: RefundService (ADR-0020) + ProcurementService (ADR-0018)
- Kiểm tra audit log đầu cuối
- E2E test flow: submit refund 60tr → 4 bước approve → audit log verify

### Wave 5 (Tuần 5–7): Integration + Polish
- Refactor 10 ADR còn lại gọi engine
- Dashboard SLA heatmap CFO
- Audit log viewer (search by instance, by actor, by date range)
- Performance test: 1000 instances pending đồng thời

---

## 6. Test Cases (10 case)

| # | Case | Expected |
|---|------|----------|
| T01 | Submit refund 2tr → 1 step Manager CN | Instance pending step 2 sau submit |
| T02 | Submit refund 60tr → 4 steps | Instance pending step 2, step 3+4 scheduled |
| T03 | Manager approve → advance to step 3 | Notify CFO push + email |
| T04 | CFO reject → instance rejected | Notify submitter, audit log recorded |
| T05 | Letri set delegation → CFO duyệt thay | Engine route tới CFO, Letri nhận visibility notification |
| T06 | SLA breach step 2 (Manager 4h) → escalate | Tạo escalation record, notify escalate_to |
| T07 | Parallel 2/3 CEO: 2 người approve → complete | Instance completed sau approve thứ 2 |
| T08 | Parallel 2/3 CEO: 1 người reject → tiếp tục | Instance vẫn pending, không cancel |
| T09 | Deep link token expired → reject | 401, không cho decide |
| T10 | audit_log: DELETE attempt → fail | Không có endpoint DELETE, RLS block |

---

## 7. Security Checklist

- [ ] `approval_audit_log` không có DELETE endpoint
- [ ] `/internal/approval/start` chỉ nhận X-Internal-Token (service-to-service) — không expose ra ngoài
- [ ] Deep link token JWT signed với `APPROVAL_DEEPLINK_SECRET` env var (không paste rõ)
- [ ] 2FA verify trước khi ghi decision (require_2fa=true steps)
- [ ] RLS: mọi query có `tenant_id = current_tenant_id()` filter
- [ ] Approver chỉ thấy instances assigned to them (hoặc role của họ)
- [ ] audit_log denormalize email/name — không expose user data qua join
- [ ] entity_snapshot tại submit time — không thể thay đổi sau

---

## 8. Open Questions cho Opus CEO ERP

1. Migration 0292–0299 có conflict với range đang dùng không? (cần check latest migration số)
2. `roles` table đang có UUID primary key không? (approval_workflow_steps reference roles.id)
3. Service-to-service authentication hiện tại dùng pattern gì? (cho X-Internal-Token header)
4. VAPID push infrastructure đã có từ ADR-0028 chưa? (reuse hay build mới)
5. Zalo notification: engine gọi n8n webhook URL nào? (KHÔNG restart n8n, chỉ HTTP POST)
