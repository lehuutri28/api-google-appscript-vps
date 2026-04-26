# SPEC-WORKFLOW-APPROVAL-ECOSYSTEM

**Version**: 1.0  
**Ngày tạo**: 2026-04-23  
**Owner**: C5 Backend · C4 DB · C9 UX  
**Status**: DRAFT — chờ review kỹ thuật  

---

## 1. Tổng Quan Hệ Thống

### 1.1 Mục Đích

Xây dựng một **workflow duyệt dùng chung (generic approval engine)** cho toàn bộ hệ thống ERP Passion Link. Thay vì mỗi loại đơn tự quản lý trạng thái riêng, engine này xử lý tập trung vòng đời duyệt — từ khi tạo đơn đến khi kết thúc (approved / rejected / cancelled).

### 1.2 Phạm Vi Ban Đầu

Ba loại đơn được tích hợp vào engine:

| Loại đơn | entity_type | Module |
|---|---|---|
| Đơn xin nghỉ phép | `leave_request` | HR |
| Đề nghị thanh toán | `payment_request` | Tài chính |
| Đánh giá KPI *(tương lai)* | `kpi_review` | HR / Lương |

### 1.3 Nguyên Tắc Thiết Kế

- **Generic engine**: không hard-code từng loại đơn trong bảng `approval_instances`. Mọi loại đơn đều đi qua cùng một flow state machine.
- **Config-driven steps**: số bước duyệt, người duyệt, SLA được lưu trong `approval_flows.steps_config` dạng JSON, không hard-code trong code.
- **Audit trail đầy đủ**: mọi action (duyệt/từ chối/comment) đều ghi vào `approval_actions`.
- **Notification decoupled**: trigger thông báo tách rời khỏi logic duyệt, chạy qua event/queue.
- **Entity ownership**: bảng nghiệp vụ (`leave_requests`, `payment_requests`) tự quản lý data riêng; mirror trạng thái từ `approval_instances`.

---

## 2. Data Model

### 2.1 Sơ Đồ Tổng Quan

```
approval_flows
    ↓ (1 flow : N instances)
approval_instances ──── entity_type + entity_id ──── leave_requests
    ↓ (1 instance : N actions)                  ├── payment_requests
approval_actions                                 └── kpi_reviews (future)

kpi_definitions ──── kpi_results ──── payroll_calculations
```

### 2.2 DDL — Generic Approval Engine

```sql
-- =====================================================
-- BẢNG 1: Cấu hình luồng duyệt
-- =====================================================
CREATE TABLE approval_flows (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100) NOT NULL COMMENT 'Tên luồng duyệt, VD: "Nghỉ phép CN002"',
  entity_type   ENUM('leave_request','payment_request','kpi_review') NOT NULL,
  branch_id     INT UNSIGNED NULL COMMENT 'NULL = áp dụng toàn công ty',
  steps_config  JSON NOT NULL COMMENT '[{step:1, role:"branch_manager", sla_hours:24, label:"Trưởng phòng"}, ...]',
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_entity_branch (entity_type, branch_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- BẢNG 2: Instance duyệt (1 đơn = 1 instance)
-- =====================================================
CREATE TABLE approval_instances (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  flow_id       INT UNSIGNED NOT NULL,
  entity_type   ENUM('leave_request','payment_request','kpi_review') NOT NULL,
  entity_id     INT UNSIGNED NOT NULL COMMENT 'FK sang bảng nghiệp vụ tương ứng',
  current_step  TINYINT UNSIGNED NOT NULL DEFAULT 1,
  status        ENUM('DRAFT','PENDING_L1','PENDING_L2','APPROVED','REJECTED','CANCELLED')
                NOT NULL DEFAULT 'DRAFT',
  created_by    INT UNSIGNED NOT NULL COMMENT 'FK users.id',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_status (status),
  INDEX idx_created_by (created_by),
  CONSTRAINT fk_ai_flow FOREIGN KEY (flow_id) REFERENCES approval_flows (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- BẢNG 3: Lịch sử hành động (audit log)
-- =====================================================
CREATE TABLE approval_actions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  instance_id   INT UNSIGNED NOT NULL,
  step          TINYINT UNSIGNED NOT NULL,
  actor_id      INT UNSIGNED NOT NULL COMMENT 'FK users.id',
  action        ENUM('APPROVE','REJECT','ESCALATE','COMMENT','CANCEL') NOT NULL,
  note          TEXT NULL COMMENT 'Ghi chú / lý do từ chối',
  acted_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_instance (instance_id),
  INDEX idx_actor (actor_id),
  CONSTRAINT fk_aa_instance FOREIGN KEY (instance_id) REFERENCES approval_instances (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2.3 DDL — Leave Requests

```sql
CREATE TABLE leave_requests (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id         INT UNSIGNED NOT NULL COMMENT 'FK users.id — người xin nghỉ',
  leave_type      ENUM('ANNUAL','SICK','UNPAID','MATERNITY','OTHER') NOT NULL DEFAULT 'ANNUAL',
  start_date      DATE NOT NULL,
  end_date        DATE NOT NULL,
  days_count      SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  reason          TEXT NULL,
  attachment_url  VARCHAR(500) NULL COMMENT 'Link file đính kèm (giấy bệnh viện v.v.)',
  approver_l1_id  INT UNSIGNED NOT NULL COMMENT 'FK users.id — người duyệt cấp 1',
  approver_l2_id  INT UNSIGNED NULL COMMENT 'FK users.id — người duyệt cấp 2, tuỳ chọn',
  status          ENUM('DRAFT','PENDING_L1','PENDING_L2','APPROVED','REJECTED','CANCELLED')
                  NOT NULL DEFAULT 'DRAFT' COMMENT 'Mirror từ approval_instances.status',
  instance_id     INT UNSIGNED NULL COMMENT 'FK approval_instances.id',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_date_range (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2.4 DDL — Payment Requests

```sql
CREATE TABLE payment_requests (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id             INT UNSIGNED NOT NULL COMMENT 'FK users.id — người tạo đề nghị',
  branch_id           INT UNSIGNED NOT NULL COMMENT 'FK branches.id',
  title               VARCHAR(255) NOT NULL,
  amount              DECIMAL(15,2) NOT NULL,
  currency            CHAR(3) NOT NULL DEFAULT 'VND',
  category            ENUM('MATERIAL','OPERATION','SUPPLIER','SALARY','OTHER') NOT NULL,
  vendor_id           INT UNSIGNED NULL COMMENT 'FK vendors.id — nullable',
  bank_account_info   JSON NULL COMMENT '{"account_no":"...","bank":"BIDV","account_name":"..."}',
  description         TEXT NULL,
  requested_date      DATE NOT NULL COMMENT 'Ngày đề nghị được thanh toán',
  approver_l1_id      INT UNSIGNED NOT NULL COMMENT 'FK users.id',
  approver_l2_id      INT UNSIGNED NULL COMMENT 'FK users.id — KT trưởng, tuỳ chọn',
  status              ENUM('DRAFT','PENDING_L1','PENDING_L2','APPROVED','REJECTED','CANCELLED')
                      NOT NULL DEFAULT 'DRAFT',
  instance_id         INT UNSIGNED NULL COMMENT 'FK approval_instances.id',
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_user (user_id),
  INDEX idx_branch (branch_id),
  INDEX idx_status (status),
  INDEX idx_vendor (vendor_id),
  CONSTRAINT fk_pr_instance FOREIGN KEY (instance_id) REFERENCES approval_instances (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- File đính kèm (1 payment_request : N files)
CREATE TABLE payment_request_attachments (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  payment_request_id  INT UNSIGNED NOT NULL,
  file_url            VARCHAR(500) NOT NULL,
  file_name           VARCHAR(255) NOT NULL,
  file_size           INT UNSIGNED NOT NULL COMMENT 'Bytes',
  file_type           VARCHAR(50) NULL COMMENT 'MIME type: application/pdf, image/jpeg...',
  uploaded_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_pr (payment_request_id),
  CONSTRAINT fk_pra_pr FOREIGN KEY (payment_request_id) REFERENCES payment_requests (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 2.5 DDL — KPI & Payroll

```sql
-- Định nghĩa chỉ tiêu KPI
CREATE TABLE kpi_definitions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(150) NOT NULL,
  description   TEXT NULL,
  target_value  DECIMAL(10,2) NOT NULL,
  unit          VARCHAR(30) NOT NULL COMMENT 'VD: lớp, %, bài, HV',
  weight        DECIMAL(5,2) NOT NULL COMMENT 'Trọng số %, tổng = 100',
  category      VARCHAR(50) NOT NULL COMMENT 'VD: Giảng dạy, Chất lượng, Hành chính',
  role_id       INT UNSIGNED NULL COMMENT 'FK roles.id — null = áp dụng mọi role',
  branch_id     INT UNSIGNED NULL COMMENT 'FK branches.id — null = toàn công ty',
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_role_branch (role_id, branch_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Kết quả KPI từng tháng từng người
CREATE TABLE kpi_results (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id         INT UNSIGNED NOT NULL COMMENT 'FK users.id',
  kpi_id          INT UNSIGNED NOT NULL COMMENT 'FK kpi_definitions.id',
  period_month    DATE NOT NULL COMMENT 'Ngày đầu tháng, VD: 2026-04-01',
  actual_value    DECIMAL(10,2) NOT NULL DEFAULT 0,
  achievement_pct DECIMAL(6,2) NOT NULL DEFAULT 0 COMMENT 'actual/target * 100',
  score           DECIMAL(6,2) NOT NULL DEFAULT 0 COMMENT 'achievement_pct / 100 * weight, capped',
  salary_impact   DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT 'Tác động lương (VND), dương/âm',
  note            TEXT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_kpi_period (user_id, kpi_id, period_month),
  INDEX idx_user_period (user_id, period_month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tính lương dự kiến theo KPI
CREATE TABLE payroll_calculations (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id          INT UNSIGNED NOT NULL COMMENT 'FK users.id',
  period_month     DATE NOT NULL COMMENT 'Ngày đầu tháng',
  base_salary      DECIMAL(12,2) NOT NULL,
  kpi_score        DECIMAL(6,2) NOT NULL COMMENT 'Tổng điểm KPI (0–100)',
  kpi_coefficient  DECIMAL(5,4) NOT NULL COMMENT 'Hệ số lương, VD: 1.0800',
  kpi_bonus        DECIMAL(12,2) NOT NULL DEFAULT 0 COMMENT 'Thưởng/phạt = base*(coeff-1)',
  total_salary     DECIMAL(12,2) NOT NULL COMMENT 'base_salary * kpi_coefficient',
  status           ENUM('DRAFT','APPROVED') NOT NULL DEFAULT 'DRAFT',
  approved_by      INT UNSIGNED NULL COMMENT 'FK users.id',
  calculated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  approved_at      TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_period (user_id, period_month),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 3. State Machine

### 3.1 Sơ Đồ Trạng Thái

```
                    ┌─────────────────────────────────────────┐
                    │                                         │
          [Tạo đơn] ▼                                         │ HUỶ (CANCELLED)
          ┌──────────────┐                                     │ (chỉ khi chưa có action)
          │    DRAFT     │ ─── [Gửi đi] ──► PENDING_L1        │
          └──────────────┘                     │               │
                                     ┌─────────┴──────────┐   │
                               [Duyệt L1]           [Từ chối L1]
                                     │                    │
                                     ▼                    ▼
                              PENDING_L2             REJECTED
                             (nếu có L2)
                                     │
                              ┌──────┴───────┐
                        [Duyệt L2]     [Từ chối L2]
                              │               │
                              ▼               ▼
                           APPROVED       REJECTED
```

### 3.2 Quy Tắc Chuyển Trạng Thái

| Từ trạng thái | Hành động | Đến trạng thái | Điều kiện |
|---|---|---|---|
| `DRAFT` | Gửi đơn | `PENDING_L1` | Người tạo submit |
| `PENDING_L1` | Approver L1 duyệt, không có L2 | `APPROVED` | `steps_config` chỉ có 1 step |
| `PENDING_L1` | Approver L1 duyệt, có L2 | `PENDING_L2` | `steps_config` có step 2 |
| `PENDING_L1` | Approver L1 từ chối | `REJECTED` | Có note bắt buộc |
| `PENDING_L2` | Approver L2 duyệt | `APPROVED` | — |
| `PENDING_L2` | Approver L2 từ chối | `REJECTED` | Có note bắt buộc |
| `DRAFT` → `PENDING_L1` | Người tạo huỷ | `CANCELLED` | Chưa có approver nào action |

### 3.3 Logic Sau Khi APPROVED

- `leave_requests`: cập nhật số ngày phép còn lại của nhân viên.
- `payment_requests`: tạo bút toán vào cashbook / sổ chi (nếu tích hợp kế toán).
- `kpi_review`: trigger re-calculate `payroll_calculations`.

---

## 4. Role & Permission

### 4.1 Ma Trận Phân Quyền

| Role | Tạo đơn mình | Xem đơn mình | Duyệt L1 | Duyệt L2 | Xem tất cả | Huỷ mọi đơn |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| NV thường | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Trưởng phòng / Sếp TT | ✅ | ✅ | ✅ (trong branch) | ❌ | Branch mình | ❌ |
| Kế toán trưởng | ✅ | ✅ | ❌ | ✅ (payment) | Tài chính | ❌ |
| Admin / Sếp Tổng | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### 4.2 Scope Chi Nhánh

- Người duyệt L1 (branch_manager) chỉ thấy đơn của nhân viên **trong cùng branch_id**.
- Kế toán trưởng xem tất cả `payment_requests` trong công ty.
- Admin/Sếp Tổng không bị giới hạn scope.

### 4.3 Guard Rules

```
// Pseudo-code kiểm tra quyền duyệt
function canApprove(actor, instance, step):
  flow_step = instance.flow.steps_config[step - 1]
  if flow_step.role == 'branch_manager':
    return actor.role == 'branch_manager' AND actor.branch_id == entity.branch_id
  if flow_step.role == 'chief_accountant':
    return actor.role == 'chief_accountant'
  if flow_step.role == 'admin':
    return actor.role IN ('admin', 'ceo')
  return false
```

---

## 5. API Endpoints

### 5.1 Leave Requests

```
POST   /api/workflow/leave-requests
       Body: { leave_type, start_date, end_date, reason, approver_l1_id, approver_l2_id?, attachment_url? }
       Response: { id, instance_id, status: 'PENDING_L1' }

GET    /api/workflow/leave-requests
       Query: ?filter=mine|pending-my-action&status=&page=&limit=
       Response: { data: [...], total, page }

GET    /api/workflow/leave-requests/:id
       Response: { leave_request, instance, actions_timeline }

PATCH  /api/workflow/leave-requests/:id/action
       Body: { action: 'APPROVE'|'REJECT'|'CANCEL', note?: string }
       Response: { status, instance_id, acted_at }
```

### 5.2 Payment Requests

```
POST   /api/workflow/payment-requests
       Body: { title, amount, currency, category, vendor_id?, bank_account_info?,
               description, requested_date, approver_l1_id, approver_l2_id? }
       Response: { id, instance_id, status: 'PENDING_L1' }

POST   /api/workflow/payment-requests/:id/attachments
       Content-Type: multipart/form-data
       Body: file (max 10MB, types: pdf|jpg|png)
       Response: { attachment_id, file_url, file_name, file_size }

GET    /api/workflow/payment-requests
       Query: ?filter=mine|pending-my-action&category=&status=&page=&limit=
       Response: { data: [...], total, page }

GET    /api/workflow/payment-requests/:id
       Response: { payment_request, attachments, instance, actions_timeline }

PATCH  /api/workflow/payment-requests/:id/action
       Body: { action: 'APPROVE'|'REJECT'|'CANCEL', note?: string }
       Response: { status, instance_id, acted_at }
```

### 5.3 Workflow Chung

```
GET    /api/workflow/pending-my-action
       -- Tổng hợp tất cả đơn đang chờ người đang login duyệt (mọi loại)
       Query: ?page=&limit=
       Response: { data: [{ entity_type, entity_id, title, amount?, created_by, created_at, sla_deadline }], total }

GET    /api/workflow/instances/:id/timeline
       -- Audit log đầy đủ của một instance
       Response: { instance, actions: [{ step, actor, action, note, acted_at }] }
```

### 5.4 KPI & Payroll

```
GET    /api/kpi/definitions
       Query: ?role_id=&branch_id=&is_active=
       Response: { data: [kpi_definitions] }

GET    /api/kpi/results
       Query: ?user_id=&period=2026-04-01&page=&limit=
       Response: { data: [kpi_results_with_definition], summary: { total_score, kpi_coefficient } }

POST   /api/kpi/results/:kpi_id
       -- Nhập kết quả thực hiện (admin / trưởng phòng)
       Body: { user_id, period_month, actual_value, note? }
       Response: { kpi_result_id, score, salary_impact }

POST   /api/kpi/auto-calculate
       -- Trigger tính toán KPI + payroll (chạy cron ngày 1 hàng tháng)
       Body: { period_month, branch_id? }
       Response: { processed_users, period_month }

GET    /api/kpi/payroll-preview/:user_id/:period
       -- Xem trước lương dự kiến
       Response: { user_id, period_month, base_salary, kpi_score, kpi_coefficient, kpi_bonus, total_salary, status }

PATCH  /api/kpi/payroll/:user_id/:period/approve
       -- Kế toán duyệt bảng lương
       Response: { status: 'APPROVED', approved_at }
```

### 5.5 HTTP Status Conventions

| Code | Ý nghĩa |
|---|---|
| `200` | OK — đọc / cập nhật thành công |
| `201` | Created — tạo mới thành công |
| `400` | Bad Request — validation error, body: `{ errors: [...] }` |
| `401` | Unauthorized — chưa login |
| `403` | Forbidden — không đủ quyền |
| `404` | Not Found |
| `409` | Conflict — VD: duplicate period_month |
| `422` | Unprocessable — VD: transition state không hợp lệ |

---

## 6. Frontend Pages

| URL | Mock HTML | Mô Tả |
|---|---|---|
| `/admin/workflow/dashboard` | `mock-workflow-approval-engine.html` | Trang tổng hợp đơn chờ duyệt (cho người duyệt) |
| `/admin/workflow/leave-requests` | `mock-leave-request.html` | Tạo đơn nghỉ phép + danh sách |
| `/admin/workflow/payment-requests` | `mock-payment-request.html` | Tạo đề nghị TT + upload chứng từ |
| `/admin/hr/kpi` | `mock-kpi-board.html` | KPI board cá nhân + chart + lương dự kiến |

### 6.1 UX Navigation Requirements (C8 checklist)

Mỗi page PHẢI có:
- **Entry point** rõ từ sidebar hoặc dashboard
- **Escape hatch** (nút về trang cha hoặc breadcrumb)
- **Standalone accessible** (mở thẳng URL không lỗi)
- **Empty state** khi không có dữ liệu

---

## 7. Notification Triggers

### 7.1 Bảng Trigger

| Sự Kiện | Người Nhận | Channel | Priority |
|---|---|---|---|
| Nhân viên gửi đơn | Người duyệt L1 | In-app + Email | HIGH |
| L1 duyệt (có L2) | Người duyệt L2 | In-app + Email | HIGH |
| L1 duyệt (không L2) / APPROVED | Người tạo đơn | In-app | MEDIUM |
| REJECTED | Người tạo đơn | In-app + Email | HIGH |
| CANCELLED | Người duyệt đang chờ | In-app | LOW |
| SLA > 24h chưa action | Người duyệt hiện tại | Email reminder | MEDIUM |
| SLA > 48h chưa action | Người duyệt + Admin | Email escalate | HIGH |

### 7.2 SLA Calculation

```sql
-- Tìm các instance quá SLA
SELECT
  ai.id AS instance_id,
  ai.entity_type,
  ai.current_step,
  ai.updated_at AS last_action_at,
  TIMESTAMPDIFF(HOUR, ai.updated_at, NOW()) AS hours_pending,
  JSON_UNQUOTE(
    JSON_EXTRACT(af.steps_config, CONCAT('$[', ai.current_step - 1, '].sla_hours'))
  ) AS sla_hours
FROM approval_instances ai
JOIN approval_flows af ON af.id = ai.flow_id
WHERE ai.status IN ('PENDING_L1', 'PENDING_L2')
  AND TIMESTAMPDIFF(HOUR, ai.updated_at, NOW()) >
      CAST(JSON_UNQUOTE(
        JSON_EXTRACT(af.steps_config, CONCAT('$[', ai.current_step - 1, '].sla_hours'))
      ) AS UNSIGNED);
```

---

## 8. Implementation Priority

### Wave 1 — Core Engine (C4 DB + C5 Backend)

- [ ] Migration: `approval_flows`, `approval_instances`, `approval_actions`
- [ ] Service: `ApprovalEngineService` với state machine
- [ ] API: `GET /api/workflow/instances/:id/timeline`
- [ ] API: `GET /api/workflow/pending-my-action`
- [ ] Unit test state machine transitions

**ETA**: 3 ngày dev + 1 ngày test

### Wave 2 — Leave Requests (C5 + C9)

- [ ] Migration: `leave_requests`
- [ ] API CRUD + action endpoints
- [ ] FE page `/admin/workflow/leave-requests`
- [ ] Notification: gửi đơn → người duyệt L1
- [ ] Notification: APPROVED/REJECTED → người tạo

**ETA**: 2 ngày dev + 1 ngày test

### Wave 3 — Payment Requests (C5 + C4 + C9)

- [ ] Migration: `payment_requests`, `payment_request_attachments`
- [ ] API CRUD + file upload (S3/MinIO)
- [ ] FE page `/admin/workflow/payment-requests`
- [ ] Hook APPROVED → cashbook auto-post (tích hợp C6 Kế Toán)

**ETA**: 3 ngày dev + 1 ngày test

### Wave 4 — KPI & Payroll (C5 + C4 + C9)

- [ ] Migration: `kpi_definitions`, `kpi_results`, `payroll_calculations`
- [ ] Cron job `auto-calculate` chạy ngày 1 hàng tháng (N8N trigger)
- [ ] API KPI results + payroll preview
- [ ] FE page `/admin/hr/kpi` với chart
- [ ] Xử lý edge case: nhân viên mới chưa đủ dữ liệu tháng đầu

**ETA**: 4 ngày dev + 2 ngày test

---

## 9. Acceptance Criteria

### AC-WFLOW-001 — Leave Request cơ bản
- [ ] Nhân viên tạo đơn nghỉ phép thành công, trạng thái = `PENDING_L1`
- [ ] Trưởng phòng nhận in-app notification
- [ ] Trưởng phòng duyệt → trạng thái = `APPROVED`, nhân viên nhận thông báo
- [ ] Trưởng phòng từ chối với note → trạng thái = `REJECTED`

### AC-WFLOW-002 — Payment Request 2 bước
- [ ] Nhân viên tạo đề nghị, upload 1–3 file chứng từ (PDF/JPG/PNG)
- [ ] Sếp TT duyệt L1 → trạng thái = `PENDING_L2`
- [ ] Kế toán trưởng duyệt L2 → trạng thái = `APPROVED`
- [ ] Sau APPROVED, cashbook tự động ghi bút toán chi

### AC-WFLOW-003 — Dashboard tổng hợp
- [ ] Admin xem tất cả đơn đang chờ từ mọi loại trong 1 trang
- [ ] Filter theo entity_type, status, branch hoạt động đúng
- [ ] Số đơn quá SLA được highlight

### AC-WFLOW-004 — Audit Trail
- [ ] Timeline mỗi đơn hiển thị đầy đủ: ai làm gì, lúc nào, note gì
- [ ] Không thể xoá bản ghi trong `approval_actions`
- [ ] Export audit log ra CSV (admin)

### AC-KPI-001 — KPI auto-calculate
- [ ] Cron chạy đúng ngày 1 mỗi tháng
- [ ] `kpi_results` được tạo đúng cho mọi nhân viên active
- [ ] `payroll_calculations` tạo với status = `DRAFT`
- [ ] Điểm KPI cap ở 100 dù tổng raw > 100
- [ ] Nhân viên mới (chưa đủ tháng đầy) được ghi chú trong `note`

### AC-KPI-002 — Payroll Preview
- [ ] Nhân viên xem được bảng KPI chi tiết của mình
- [ ] Cột "Ảnh hưởng lương": dương = xanh, âm = đỏ, 0 = xám
- [ ] Hệ số KPI hiển thị đúng (VD: 87.5 điểm → ×1.08)
- [ ] Nút xuất PDF hoạt động

---

## 10. Edge Cases Cần Xử Lý

| Case | Xử Lý |
|---|---|
| Người duyệt L1 nghỉ phép / nghỉ việc | Admin có thể reassign approver trong instance |
| NV submit đơn trùng khoảng ngày nghỉ | Validate overlap trước khi insert, trả 409 |
| File upload > 10MB | Validate phía FE + BE, trả 400 với message rõ |
| KPI definition thay đổi giữa tháng | Lock `kpi_results` theo snapshot tại thời điểm tính |
| Cron fail giữa chừng | Idempotent: chạy lại không tạo duplicate (UNIQUE KEY) |
| Payment request bị REJECTED sau khi đã ghi cashbook | Không xảy ra — cashbook chỉ ghi sau APPROVED |
| Xoá user đã có instance | Soft-delete user, giữ nguyên instance và actions |

---

*Tài liệu này là nguồn sự thật kỹ thuật (source of truth) cho module Workflow Approval. Mọi thay đổi schema/API phải cập nhật tài liệu này trước khi implement.*

*Người duyệt spec: C5 Lead · C4 DB · CEO Opus*
