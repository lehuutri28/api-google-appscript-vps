# TEST-PLAN-HRM-WORKFLOW-ECOSYSTEM — C8 QA

**Date**: 2026-04-24  
**Owner**: C8-QA  
**Ref**: TASK_LOG ID HRM-WORKFLOW-SUPPORT-5CEO-001  
**Env**: Local only — NOT production  
**Depends**: C9 spec (FE modal), C5 KPI BE, C4 Payment BE

---

## MODULE 1 — LEAVE REQUEST (~10 cases)

### Smoke Endpoints (5)

| # | Method | Endpoint | Expected |
|----|--------|----------|----------|
| 1 | POST | /api/hr/leave-requests | 201 created |
| 2 | GET | /api/hr/leave-requests | 200 list |
| 3 | PATCH | /api/hr/leave-requests/:id/approve | 200 status=APPROVED_L1 |
| 4 | PATCH | /api/hr/leave-requests/:id/reject | 200 status=REJECTED |
| 5 | DELETE | /api/hr/leave-requests/:id | 200 or 204 cancelled |

### Test Cases

**LR-01: Tạo nghỉ phép hợp lệ**
- Precondition: User đăng nhập, còn ≥1 ngày phép trong quota
- Steps: POST /api/hr/leave-requests body {leave_type:"ANNUAL", start_date:"2026-05-10", end_date:"2026-05-10", reason:"Việc cá nhân"}
- Expected: 201, status=PENDING_L1, id trả về, email thông báo cấp 1

**LR-02: Cancel nghỉ phép trạng thái PENDING**
- Precondition: LR-01 tạo thành công, status=PENDING_L1
- Steps: DELETE /api/hr/leave-requests/:id (by requester)
- Expected: 200/204, status=CANCELLED, không trừ ngày phép

**LR-03: Approve cấp 1 (Manager)**
- Precondition: Có đơn PENDING_L1, login bằng account Manager
- Steps: PATCH /api/hr/leave-requests/:id/approve body {level:1, comment:"Đồng ý"}
- Expected: 200, status=PENDING_L2 (chờ cấp 2) hoặc APPROVED nếu 1-cấp

**LR-04: Approve cấp 2 (HR/Admin)**
- Precondition: Có đơn PENDING_L2, login bằng HR Admin
- Steps: PATCH /api/hr/leave-requests/:id/approve body {level:2}
- Expected: 200, status=APPROVED, attendance record auto-insert

**LR-05: Reject đơn nghỉ phép**
- Precondition: Có đơn PENDING_L1 hoặc PENDING_L2
- Steps: PATCH /api/hr/leave-requests/:id/reject body {reason:"Thiếu nhân lực"}
- Expected: 200, status=REJECTED, quota không bị trừ, thông báo user

**LR-06: Overlap ngày — chặn trùng**
- Precondition: Đã có đơn APPROVED ngày 10/5–12/5
- Steps: POST tạo đơn mới ngày 11/5–13/5
- Expected: 400/409, error có "overlap" hoặc "trùng ngày"

**LR-07: Quá quota ngày phép**
- Precondition: User chỉ còn 0 ngày phép annual
- Steps: POST leave_type=ANNUAL 3 ngày
- Expected: 422/400, error "QUOTA_EXCEEDED" hoặc "không đủ ngày phép"

**LR-08: Auto-insert attendance sau approve**
- Precondition: LR-04 approved thành công
- Steps: GET /api/hr/attendance?date=2026-05-10&employee_id=:id
- Expected: 200, record có type=LEAVE hoặc status=ON_LEAVE

**LR-09: Mobile UI — form tạo đơn 375px**
- Precondition: Browser resize 375px
- Steps: Navigate /admin/hr/leave-requests/new — fill form — submit
- Expected: Form không overflow, date picker usable, submit button visible without scroll issue

**LR-10: Xem danh sách đơn của bản thân**
- Precondition: User đã tạo ≥1 đơn
- Steps: GET /api/hr/leave-requests?my=true
- Expected: 200, chỉ trả đơn của user hiện tại, không lộ đơn người khác

---

## MODULE 2 — PAYMENT REQUEST (~10 cases)

### Smoke Endpoints (5)

| # | Method | Endpoint | Expected |
|----|--------|----------|----------|
| 1 | POST | /api/hr/payment-requests | 201 created |
| 2 | GET | /api/hr/payment-requests | 200 list |
| 3 | PATCH | /api/hr/payment-requests/:id/process | 200 KT gắn UNC |
| 4 | POST | /api/hr/payment-requests/:id/post-cashbook | 200 auto-posting Nợ=Có |
| 5 | GET | /api/hr/payment-requests/export | 200 xlsx blob |

### Test Cases

**PR-01: Tạo đề nghị thanh toán + upload file**
- Precondition: User đăng nhập, có file hoá đơn ≤5MB
- Steps: POST /api/hr/payment-requests body {amount:500000, description:"Mua VPP", attachments:[{url:"/uploads/hoadon.jpg",name:"hoadon.jpg",size:102400,type:"image/jpeg"}]}
- Expected: 201, status=PENDING, attachments saved, id trả về

**PR-02: KT process đề nghị — gắn số UNC**
- Precondition: Có đơn PENDING, login KT role
- Steps: PATCH /api/hr/payment-requests/:id/process body {unc_number:"UNC-2026-001", payment_date:"2026-05-01"}
- Expected: 200, status=PROCESSING, unc_number saved

**PR-03: Auto-posting cashbook — Nợ=Có**
- Precondition: Đơn đã PROCESSING, có UNC
- Steps: POST /api/hr/payment-requests/:id/post-cashbook
- Expected: 200, cashbook entry created, debit==credit (Nợ=Có), status=POSTED

**PR-04: Verify Nợ=Có balance**
- Precondition: PR-03 thành công
- Steps: GET /api/accounting/cashbook?ref=payment-request-:id
- Expected: 200, entry với debit_amount == credit_amount

**PR-05: Xem tài khoản riêng (user tự xem đơn của mình)**
- Precondition: User đã tạo ≥1 đơn, login user role
- Steps: GET /api/hr/payment-requests?my=true
- Expected: 200, chỉ trả đơn của user — không thấy đơn người khác

**PR-06: Admin xem tất cả đơn**
- Precondition: Login Admin/KT role
- Steps: GET /api/hr/payment-requests (không filter my=true)
- Expected: 200, list tất cả đơn mọi user

**PR-07: Export Excel**
- Precondition: Có ≥1 đơn, login Admin/KT
- Steps: GET /api/hr/payment-requests/export
- Expected: 200, Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, file size > 0

**PR-08: Ảnh hưởng công nợ sau posting**
- Precondition: PR-03 POSTED
- Steps: GET /api/accounting/accounts-payable?related_id=payment-request-:id
- Expected: 200, công nợ giảm đúng amount đã thanh toán

**PR-09: Upload file quá 5MB — reject**
- Precondition: Có file >5MB
- Steps: POST với attachments file >5MB
- Expected: 400/413, error "FILE_TOO_LARGE"

**PR-10: Mobile UI — form + file upload 375px**
- Precondition: Browser 375px
- Steps: /admin/hr/payment-requests/new — fill amount + upload file — submit
- Expected: Form usable, upload button visible, không bị footer che

---

## MODULE 3 — KPI BOARD (~10 cases)

### Smoke Endpoints (5)

| # | Method | Endpoint | Expected |
|----|--------|----------|----------|
| 1 | GET | /api/hr/kpi | 200 list KPI items |
| 2 | POST | /api/hr/kpi/auto-calculate | 200 tính toán monthly |
| 3 | GET | /api/hr/kpi/:employee_id | 200 KPI cá nhân |
| 4 | GET | /api/hr/payroll-calculations | 200 list lương dự kiến |
| 5 | GET | /api/hr/kpi?role=MANAGER | 200 filter theo role |

### Test Cases

**KPI-01: Hiển thị Lương dự kiến**
- Precondition: Có KPI records + payroll_calculations tháng hiện tại
- Steps: GET /api/hr/payroll-calculations?month=2026-04&employee_id=:id
- Expected: 200, base_salary + kpi_bonus + adjustment = total_salary

**KPI-02: Target chưa đạt — hiển thị warning**
- Precondition: Employee có actual < target cho ≥1 KPI
- Steps: GET /api/hr/kpi/:employee_id?month=2026-04
- Expected: 200, items có achievement_rate < 100%, field "warning" hoặc "below_target"=true

**KPI-03: Cron monthly auto-calculate**
- Precondition: Có KPI targets tháng 4/2026
- Steps: POST /api/hr/kpi/auto-calculate body {month:"2026-04"} (manual trigger)
- Expected: 200, payroll_calculations created/updated cho tất cả employee active tháng đó

**KPI-04: payroll_calculations đúng công thức**
- Precondition: KPI-03 chạy xong
- Steps: GET /api/hr/payroll-calculations?month=2026-04 — pick 1 employee — verify công thức
- Expected: kpi_bonus = base * (achievement_rate - 1.0) nếu > 100%, hoặc 0 nếu < target_threshold

**KPI-05: Phân quyền role — nhân viên không thấy KPI người khác**
- Precondition: Login user role (không phải Manager/Admin)
- Steps: GET /api/hr/kpi (không kèm employee_id filter)
- Expected: 200, chỉ trả KPI của user hiện tại

**KPI-06: Manager thấy KPI team**
- Precondition: Login Manager role, có subordinates
- Steps: GET /api/hr/kpi?manager_id=:manager_id
- Expected: 200, list KPI của tất cả nhân viên trong team

**KPI-07: Admin xem toàn bộ**
- Precondition: Login Admin
- Steps: GET /api/hr/kpi
- Expected: 200, list tất cả KPI mọi employee

**KPI-08: Mobile responsive KPI Board 375px**
- Precondition: Browser 375px
- Steps: Navigate /admin/hr/kpi-board
- Expected: Board không overflow ngang, progress bar hiển thị đúng, Lương dự kiến readable

**KPI-09: Tháng chưa có data — trả empty không crash**
- Precondition: Tháng 12/2025 chưa có KPI data
- Steps: GET /api/hr/kpi?month=2025-12&employee_id=:id
- Expected: 200, empty array [] — KHÔNG 500

**KPI-10: Export KPI monthly report**
- Precondition: Có data tháng 4/2026, login Admin
- Steps: GET /api/hr/kpi/export?month=2026-04
- Expected: 200, xlsx file, có cột: Tên NV · Target · Actual · % đạt · Lương dự kiến

---

## CURL SMOKE SCRIPTS

### Setup
```bash
export TOKEN="your_admin_jwt"
export BASE="https://erp.wecha.vn/api"
export EMP_ID="employee_uuid_here"
export MONTH="2026-04"
# KHÔNG dùng production data thật
```

### Leave Request Smoke
```bash
curl -X POST $BASE/hr/leave-requests -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"leave_type":"ANNUAL","start_date":"2026-05-10","end_date":"2026-05-10","reason":"Test"}' -w "HTTP:%{http_code}\n"
curl -X GET "$BASE/hr/leave-requests" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
curl -X PATCH "$BASE/hr/leave-requests/test-id/approve" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"level":1}' -w "HTTP:%{http_code}\n"
curl -X PATCH "$BASE/hr/leave-requests/test-id/reject" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"reason":"Test"}' -w "HTTP:%{http_code}\n"
curl -X DELETE "$BASE/hr/leave-requests/test-id" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
```

### Payment Request Smoke
```bash
curl -X POST $BASE/hr/payment-requests -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"amount":500000,"description":"Test"}' -w "HTTP:%{http_code}\n"
curl -X GET "$BASE/hr/payment-requests" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
curl -X PATCH "$BASE/hr/payment-requests/test-id/process" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"unc_number":"UNC-001"}' -w "HTTP:%{http_code}\n"
curl -X POST "$BASE/hr/payment-requests/test-id/post-cashbook" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
curl -X GET "$BASE/hr/payment-requests/export" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
```

### KPI Board Smoke
```bash
curl -X GET "$BASE/hr/kpi" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
curl -X POST "$BASE/hr/kpi/auto-calculate" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"month":"2026-04"}' -w "HTTP:%{http_code}\n"
curl -X GET "$BASE/hr/kpi/$EMP_ID" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
curl -X GET "$BASE/hr/payroll-calculations?month=$MONTH" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
curl -X GET "$BASE/hr/kpi?role=MANAGER" -H "Authorization: Bearer $TOKEN" -w "HTTP:%{http_code}\n"
```

---

## UX NAVIGATION — 4 TIER (3 pages)

| Tier | Page | Flow | Pass Criteria |
|------|------|------|---------------|
| ENTRY | Leave | /admin/hr/leave-requests → click "Tạo đơn" → modal/form opens | Form fields visible, no 404 |
| ENTRY | Payment | /admin/hr/payment-requests → click "Đề nghị TT" → form opens | Upload button + amount field visible |
| ENTRY | KPI | /admin/hr/kpi-board → navigate direct URL | Board renders, không redirect |
| ESCAPE | Leave | Đang fill form → nhấn ESC hoặc Cancel | Form đóng, không tạo đơn, URL không thay đổi |
| ESCAPE | Payment | Đang upload file → nhấn Cancel | File upload abort, form đóng, không tạo đơn |
| ESCAPE | KPI | Click vào KPI detail → Back button | Quay lại list, URL = /admin/hr/kpi-board |
| JOURNEY | Leave | Tạo đơn → Submit → Approve L1 → Approve L2 → APPROVED | Status change đúng thứ tự |
| JOURNEY | Payment | Tạo → KT process + UNC → Post cashbook → POSTED | Mỗi step enabled đúng điều kiện |
| JOURNEY | KPI | Xem board → click employee → xem detail → back | Không lost state, pagination đúng |
| STANDALONE | Leave | Truy cập /admin/hr/leave-requests trực tiếp | 200, list load, không redirect về dashboard |
| STANDALONE | Payment | Truy cập /admin/hr/payment-requests trực tiếp | 200, list load với filter My/All |
| STANDALONE | KPI | Truy cập /admin/hr/kpi-board trực tiếp | 200, board load, có month picker |
| ESCAPE HATCH | Leave | /admin/hr/leave-requests → breadcrumb → /admin | Back to admin home works |
| ESCAPE HATCH | Payment | /admin/hr/payment-requests → breadcrumb | Về /admin hoặc /admin/hr |
| ESCAPE HATCH | KPI | /admin/hr/kpi-board → home button | Về /admin dashboard |

---

## PASS/FAIL CRITERIA

```
✅ GO: 28/30 TC pass + 5 smoke/module 200 + UX 5-tier PASS
❌ HOLD: Any LR-06 (overlap), LR-07 (quota), PR-03 (Nợ=Có), KPI-04 (formula) fail → block merge
⚠️  WARN: Mobile UI cases (LR-09, PR-10, KPI-08) fail → log P2, not block
```

---

*C8-QA · 2026-04-24 · Haiku*
