# PHASE 1 — Phân tích "Đề nghị thanh toán" (Mẫu 05-TT / TT 133/2016/TT-BTC)

> Ngày: 2026-04-28 | QA: C8 | Model: claude-sonnet-4-6
> Phase: ANALYSIS ONLY — KHÔNG code, KHÔNG apply migration

---

## 1. CODEBASE HIỆN TẠI

### 1.1 Frontend

| Item | Kết quả |
|------|---------|
| Route `/admin/finance/payment-requests` | **CHƯA TỒN TẠI** — chỉ có link trong sidebar (line 112) |
| Sidebar link | `apps/web/src/components/sidebar.tsx` line 112 — đã có nav item |
| Finance pages hiện có | `/admin/finance/page.tsx` (dashboard), `/admin/finance/misa-import/page.tsx`, `/admin/finance/misa-export/page.tsx` |
| Cashbook page (tham chiếu gần nhất) | `claude/pos-system/apps/web/src/app/(dashboard)/admin/cashbook/page.tsx` — 213 dòng, pattern list + form modal cùng file |

**Path đầy đủ các file liên quan:**
- `claude/pos-system/apps/web/src/app/(dashboard)/admin/finance/` (chưa có `payment-requests/` subfolder)
- `claude/pos-system/apps/web/src/components/sidebar.tsx` — line 112: nav link đã khai báo

### 1.2 Backend

| Item | Kết quả |
|------|---------|
| Module `payment-requests` | **CHƯA TỒN TẠI** |
| Module cashbook (pattern gần nhất) | `claude/pos-system/apps/api/src/modules/cashbook/` — 3 file: controller / service / module |
| Module payments (POS gateway — KHÔNG phải target) | `claude/pos-system/apps/api/src/modules/payments/` — đây là VNPay/MoMo, khác hoàn toàn |

### 1.3 Database Schema

| Item | Kết quả |
|------|---------|
| Table `payment_requests` | **KHÔNG TỒN TẠI** trong DB local |
| Schema TS file | **KHÔNG TỒN TẠI** trong `claude/pos-system/apps/api/src/database/schema/` |
| Số migration mới nhất | `0092_warehouse_acl.sql` → migration mới phải dùng số `0093` |

**Bonus phát hiện — Workflow Engine Schema đã có sẵn:**
`claude/pos-system/apps/api/src/database/schema/workflow-engine.ts` — có 3 bảng generic:
- `approval_flows` — template luồng duyệt, field `entityType` đã dự kiến `'payment_request'`
- `approval_steps` — các bước duyệt theo role (KTT / PGĐ)
- `approval_audit_log` — lịch sử duyệt bất biến

⚠️ **NHƯNG**: 3 bảng này CHƯA migrate vào DB local (chưa có table `approval_flows` trong DB).
Cần deploy workflow-engine migration TRƯỚC khi dùng.

---

## 2. DATABASE SCHEMA HIỆN CÓ

### Kết quả psql verify

```
Table "public.payment_transactions"  <-- đây là POS gateway, KHÔNG phải target
Table "public.payment_gateways"       <-- POS gateway config
```

Table `payment_requests` = **KHÔNG TỒN TẠI** → cần tạo mới hoàn toàn.

### Các cột cần thiết theo Mẫu 05-TT

| Cột | Type | Nullable | Default | Trạng thái |
|-----|------|----------|---------|------------|
| `id` | UUID | NOT NULL | gen_random_uuid() | Cần tạo |
| `tenant_id` | UUID FK tenants | NOT NULL | — | Cần tạo |
| `branch_id` | UUID FK branches | NOT NULL | — | Cần tạo |
| `request_number` | VARCHAR(20) | NULL | auto-gen | Cần tạo |
| `requester_id` | UUID FK users | NOT NULL | — | Cần tạo |
| `title` | VARCHAR(255) | NOT NULL | — | Cần tạo |
| `amount` | DECIMAL(15,2) | NOT NULL | — | Cần tạo |
| `request_date` | DATE | NOT NULL | today | Cần tạo |
| `need_by_date` | DATE | NULL | — | Cần tạo |
| `status` | VARCHAR(20) | NOT NULL | 'draft' | Cần tạo |
| `description` | TEXT | NULL | — | Cần tạo |
| **`invoice_numbers`** | TEXT | NULL | — | **THIẾU — cần thêm** |
| **`payment_method`** | VARCHAR(20) | NULL | 'bank_transfer' | **THIẾU — cần thêm** |
| **`expense_category`** | VARCHAR(20) | NULL | 'reasonable' | **THIẾU — cần thêm** |
| **`documentation_status`** | VARCHAR(30) | NULL | 'complete' | **THIẾU — cần thêm** |
| **`documentation_note`** | TEXT | NULL | — | **THIẾU — cần thêm** |
| **`paid_date`** | TIMESTAMPTZ | NULL | — | **THIẾU — cần thêm** |
| **`accountant_approved_at`** | TIMESTAMPTZ | NULL | — | **THIẾU — cần thêm** |
| **`accountant_approved_by`** | UUID FK users | NULL | — | **THIẾU — cần thêm** |
| **`director_approved_at`** | TIMESTAMPTZ | NULL | — | **THIẾU — cần thêm** |
| **`director_approved_by`** | UUID FK users | NULL | — | **THIẾU — cần thêm** |
| **`rejection_reason`** | TEXT | NULL | — | **THIẾU — cần thêm** |
| **`rejected_by`** | UUID FK users | NULL | — | **THIẾU — cần thêm** |
| **`rejected_at`** | TIMESTAMPTZ | NULL | — | **THIẾU — cần thêm** |
| **`general_note`** | TEXT | NULL | — | **THIẾU — cần thêm** |
| `paid_by` | UUID FK users | NULL | — | Cần tạo |
| `created_at` | TIMESTAMPTZ | NOT NULL | now() | Cần tạo |
| `updated_at` | TIMESTAMPTZ | NULL | — | Cần tạo |

**Tổng cộng: 27 cột — 0 cột hiện có, phải tạo toàn bộ từ đầu.**

### Enums cần define

```
payment_method:       bank_transfer | cash | cheque
expense_category:     reasonable | unreasonable | internal
                      (hợp lý / không hợp lý / nội bộ — quan trọng báo cáo thuế)
documentation_status: complete | missing_original | missing_delivery | incomplete
```

---

## 3. FIELDS THIẾU — MAP ĐẦY ĐỦ

| Field UI (Mẫu 05-TT) | Cột DB | Type | Verify | Ghi chú |
|----------------------|--------|------|--------|---------|
| Số hoá đơn/chứng từ | `invoice_numbers` | TEXT | CHƯA CÓ | Lưu dạng chuỗi "1287, 1321" hoặc JSON array |
| Hình thức chi | `payment_method` | VARCHAR(20) | CHƯA CÓ | enum: bank_transfer / cash / cheque |
| Loại chi phí | `expense_category` | VARCHAR(20) | CHƯA CÓ | enum: reasonable / unreasonable / internal — filter thuế |
| Bộ chứng từ | `documentation_status` | VARCHAR(30) | CHƯA CÓ | enum: complete / missing_original / missing_delivery |
| Ghi chú bộ CT | `documentation_note` | TEXT | CHƯA CÓ | nullable |
| Ngày chi thực tế | `paid_date` | TIMESTAMPTZ | CHƯA CÓ | khác `need_by_date` (ngày cần chi) |
| KTT duyệt | `accountant_approved_at` + `_by` | TIMESTAMPTZ + UUID | CHƯA CÓ | Step 1 workflow |
| PGĐ duyệt | `director_approved_at` + `_by` | TIMESTAMPTZ + UUID | CHƯA CÓ | Step 2 workflow |
| Từ chối | `rejected_at` + `_by` + `rejection_reason` | TIMESTAMPTZ + UUID + TEXT | CHƯA CÓ | Bất kỳ bước nào có thể reject |
| Ghi chú tổng | `general_note` | TEXT | CHƯA CÓ | nullable |

---

## 4. API ENDPOINTS

### Hiện tại: KHÔNG CÓ endpoint nào

Không tìm thấy controller hay route `/payment-requests` nào trong codebase.

### Endpoints cần build mới

| Method | Path | Mô tả | Auth |
|--------|------|--------|------|
| GET | `/api/payment-requests` | List (filter: status, branch, date, expense_category, method) | JWT |
| POST | `/api/payment-requests` | Tạo phiếu (status=draft) | JWT |
| GET | `/api/payment-requests/:id` | Chi tiết 1 phiếu | JWT |
| PATCH | `/api/payment-requests/:id` | Sửa phiếu (chỉ khi draft) | JWT requester |
| DELETE | `/api/payment-requests/:id` | Xoá (chỉ khi draft) | JWT requester |
| POST | `/api/payment-requests/:id/submit` | Nộp phiếu → pending_kt | JWT requester |
| POST | `/api/payment-requests/:id/approve` | KTT duyệt → pending_director | JWT role:ACCOUNTANT |
| POST | `/api/payment-requests/:id/approve-final` | PGĐ duyệt → approved | JWT role:DIRECTOR |
| POST | `/api/payment-requests/:id/mark-paid` | KT xác nhận đã chi → paid | JWT role:ACCOUNTANT |
| POST | `/api/payment-requests/:id/reject` | Từ chối (kèm lý do) → rejected | JWT role:ACCOUNTANT or DIRECTOR |
| GET | `/api/payment-requests/:id/print-pdf` | In Mẫu 05-TT dạng PDF | JWT |

---

## 5. WORKFLOW STATE MACHINE

### Hiện tại

Không có. Table chưa tồn tại.

### State machine 6 trạng thái cần build

```
                  ┌──────────────────────────────────────┐
                  │                                      │
  [Người tạo]     │                [KTT: Nguyễn Thị Hiền] │ [PGĐ: Lê Hữu Thường]
                  │                                      │
  draft ──submit──► pending_kt ──approve──► pending_director ──approve-final──► approved ──mark-paid──► paid
    ▲                  │                         │                    │
    │               reject                    reject               reject (rare)
    │                  │                         │                    │
    └──────────────────▼─────────────────────────▼────────────────────▼
                                        rejected
```

| Trạng thái | Mô tả | Actor | Chuyển sang |
|-----------|-------|-------|------------|
| `draft` | Đang soạn | Người tạo | pending_kt (submit) |
| `pending_kt` | Chờ KTT duyệt | KTT | pending_director (approve) hoặc rejected (reject) |
| `pending_director` | KTT đã duyệt, chờ PGĐ | PGĐ | approved (approve-final) hoặc rejected (reject) |
| `approved` | PGĐ duyệt xong, chờ chi | KT | paid (mark-paid) |
| `paid` | Đã chi xong | — | Terminal state |
| `rejected` | Từ chối (ghi lý do) | KTT hoặc PGĐ | Terminal state (hoặc có thể cho revise → draft nếu cần) |

### Ghi chú implement

- **Option A (đơn giản hơn)**: Hardcode 2-step approval trực tiếp trong `payment_requests` table với `accountant_approved_at/_by` + `director_approved_at/_by`. Phù hợp với business cố định 2 người ký.
- **Option B (dùng workflow-engine)**: Kết nối với `approval_flows` / `approval_steps` generic schema đã có. Linh hoạt hơn nhưng cần migrate 3 bảng approval trước.

**Đề xuất**: Option A cho Phase 1 (nhanh hơn, ít rủi ro). Có thể migrate sang Option B sau khi workflow-engine được test với HR leave requests.

---

## 6. PDF MẪU 05-TT (TT 133/2016/TT-BTC)

### Thư viện PDF hiện có

- **`pdfmake@^0.3.7`** — ĐÃ CÀI trong `claude/pos-system/apps/api/package.json`
- **Đã dùng**: `claude/pos-system/apps/api/src/modules/reports/reports.controller.ts` lines 331–402 (endpoint `GET /reports/export/revenue-pdf`)
- **Pattern có sẵn**: `pdfmake.createPdf(docDefinition).getBuffer(callback)` → `res.send(buffer)`

### Vấn đề font tiếng Việt

Hiện tại reports.controller dùng font Roboto (latin) — **dấu tiếng Việt sẽ bị lỗi** (hiển thị ô vuông).

Cần một trong 2 cách:
1. **Embed Be Vietnam Pro** (font chuẩn của app) vào pdfmake VFS → phức tạp, cần convert TTF sang base64
2. **Dùng font có sẵn trong pdfmake** hỗ trợ Unicode: pdfmake@0.3.x có hỗ trợ Unicode nếu dùng `Roboto` với vfs_fonts đầy đủ, nhưng không đảm bảo dấu VN

**Đề xuất an toàn**: Dùng font "Noto Sans" nhúng sẵn (public domain, hỗ trợ toàn bộ Unicode VN). Kích thước ~2MB TTF base64 nhưng chỉ load 1 lần.

### 3 mẫu cần build

#### Mẫu 1 — Giấy Đề Nghị Thanh Toán (Mẫu 05-TT)

```
CÔNG TY TNHH VUA AN TOÀN
Mã số thuế: XXXXXXXXXX
Địa chỉ ĐKKD số 5 tại TP.HCM

GIẤY ĐỀ NGHỊ THANH TOÁN
(Mẫu 05-TT ban hành theo TT133/2016/TT-BTC)

Họ tên người đề nghị: [auto từ user session]
Bộ phận: [branch name]
Nội dung đề nghị: [title + description]
Ngày đề nghị: [request_date]

┌─────┬──────────────────┬────────────────┬───────────┬────────────┬────────┬───────────┐
│ STT │   Nội dung chi   │   Số HĐ/CT     │ Số tiền   │ NH         │ TM     │  Ghi chú  │
├─────┼──────────────────┼────────────────┼───────────┼────────────┼────────┼───────────┤
│  1  │ [description]    │ [invoice_nums]  │ [amount]  │ ✓/—        │ ✓/—   │ [note]    │
├─────┴──────────────────┴────────────────┼───────────┼────────────┼────────┼───────────┤
│ TỔNG CỘNG                               │ [total]   │            │        │           │
└─────────────────────────────────────────┴───────────┴────────────┴────────┴───────────┘

Số tiền bằng chữ: [amount_in_words]
Kèm theo [X] chứng từ gốc

Người đề nghị     Kế toán trưởng        Phó Giám Đốc
[user.fullName]   Nguyễn Thị Hiền       Lê Hữu Thường
```

#### Mẫu 2 — Giấy Đề Nghị Tạm Ứng

Tương tự Mẫu 1 nhưng title = "GIẤY ĐỀ NGHỊ TẠM ỨNG", thêm field "Thời gian hoàn ứng".

#### Mẫu 3 — Giấy Đề Nghị Giải Chi Tạm Ứng

Title = "GIẤY THANH TOÁN TẠM ỨNG", thêm: Số phiếu tạm ứng gốc / Số tiền tạm ứng / Số thực chi / Còn thừa hoặc thiếu.

### Config chữ ký (2 người ký cố định)

Chữ ký KTT và PGĐ là fixed theo yêu cầu Letri. Có 2 approach:
1. **Hardcode string** trong PDF template: "Nguyễn Thị Hiền" / "Lê Hữu Thường" — đơn giản, nếu người thay đổi phải sửa code
2. **Settings table** (key-value): `finance_settings.accountant_name` / `finance_settings.director_name` — linh hoạt hơn

**Đề xuất Phase 1**: Hardcode. Thêm config table ở Phase 2 nếu Letri cần thay đổi.

---

## 7. ESTIMATE EFFORT

| Việc | ETA Sonnet | Ghi chú |
|------|-----------|---------|
| Migration DB: bảng `payment_requests` (~27 cột, 3 index) | 1h | Số migration: 0093 |
| [Chặn] Deploy workflow-engine migration trước (nếu chọn Option B) | 0.5h | Chỉ nếu dùng generic approval |
| Schema TS file + update `index.ts` | 0.5h | Pattern từ cashbook.ts |
| NestJS module: controller + service + module file | 2h | 11 endpoint, state machine logic |
| Frontend list page (`/admin/finance/payment-requests/page.tsx`) | 2h | Filter 4 chiều, badge status |
| Frontend form modal/page tạo + sửa phiếu | 3h | 7 field mới + UX đầy đủ |
| Workflow actions (approve/reject buttons) theo role | 1h | Conditional render theo status + user role |
| PDF Gen — 3 mẫu (05-TT + tạm ứng + giải chi) | 4h | Fix font VN là phần khó nhất |
| Số tiền bằng chữ (VN) function | 1h | Không có lib sẵn, phải tự code |
| Testing + smoke check | 2h | |
| **TỔNG** | **~17h ≈ 2–3 ngày** | Không tính deploy window |

---

## 8. RỦI RO

| # | Rủi ro | Mức độ | Giải pháp |
|---|--------|--------|-----------|
| R1 | **Font tiếng Việt PDF** — pdfmake default Roboto không có đủ dấu VN, chữ in ra bị ô vuông | CAO | Nhúng Noto Sans TTF vào VFS, test kỹ trước ship |
| R2 | **Số tiền bằng chữ** — không có lib chuẩn cho VND, tự code dễ sai | TRUNG BÌNH | Viết unit test toàn bộ edge case (0đ, 1.000đ, 1.000.000đ, số lẻ…) |
| R3 | **Workflow conflict** — nếu có phiếu tạo trước khi có state machine, status cũ không map | THẤP (table mới, không có data cũ) | Không áp dụng — table tạo mới hoàn toàn |
| R4 | **2 chữ ký hardcode** — khi đổi KTT/PGĐ phải sửa code | THẤP | Acceptable Phase 1, document rõ vị trí |
| R5 | **Migration số xung đột** — nếu có branch khác dùng 0093 cùng lúc | TRUNG BÌNH | Kiểm tra TASK_LOG + git trước khi claim số migration |
| R6 | **RBAC role KTT/PGĐ chưa define** — hệ thống roles hiện có không rõ có ACCOUNTANT / DIRECTOR chưa | TRUNG BÌNH | Kiểm tra bảng `roles` trong DB, thêm nếu cần |
| R7 | **pdfmake@0.3.7 API thay đổi** — version khác pattern trong reports.controller | THẤP | Dùng đúng pattern đã test ở reports controller làm template |

---

## 9. KIỂM TRA THÊM CẦN LÀM TRƯỚC KHI CODE

Trước khi C1/C2 bắt tay vào implement, cần verify:

```sql
-- Kiểm tra roles hiện có
SELECT id, name FROM roles WHERE tenant_id = '<tenant>' ORDER BY name;

-- Kiểm tra conflict migration number
-- (đọc TASK_LOG.md xem có branch nào dùng 0093 chưa)
```

---

## 10. TÓM TẮT 5 DÒNG

1. **Codebase**: Table `payment_requests` CHƯA TỒN TẠI — phải build mới hoàn toàn. Sidebar nav link đã có (`sidebar.tsx:112`), trang FE chưa có. Cashbook là pattern gần nhất để follow.
2. **Cột thiếu**: 27 cột cần tạo trong migration 0093 (toàn bộ mới, không có data cũ cần backfill). Workflow-engine schema (approval_flows/steps) đã có trong code nhưng CHƯA migrate vào DB — có thể dùng Option A (hardcode 2-step) để tránh dependency.
3. **Endpoint thiếu**: 11 endpoint cần build mới (CRUD + 5 action: submit/approve/approve-final/mark-paid/reject + 1 print-pdf).
4. **ETA tổng**: ~17h ≈ 2–3 ngày Sonnet. Nút cổ chai là PDF font VN (4h) + số tiền bằng chữ (1h) — 2 việc kỹ thuật thuần không liên quan business logic.
5. **Top risk**: Font tiếng Việt trong PDF dễ bị ô vuông nếu không nhúng đúng font. pdfmake đã cài sẵn (`^0.3.7`) và có pattern mẫu trong `reports.controller.ts:331–402` — chỉ cần swap font.

---

## PHỤ LỤC — File paths quan trọng

```
# Schema mới sẽ tạo (Phase 2)
claude/pos-system/apps/api/src/database/schema/payment-requests.ts

# Migration mới sẽ tạo (Phase 2)
claude/pos-system/apps/api/src/database/migrations/0093_payment_requests.sql

# Module backend mới sẽ tạo (Phase 2)
claude/pos-system/apps/api/src/modules/payment-requests/
├── payment-requests.controller.ts
├── payment-requests.service.ts
└── payment-requests.module.ts

# Frontend mới sẽ tạo (Phase 2)
claude/pos-system/apps/web/src/app/(dashboard)/admin/finance/payment-requests/
└── page.tsx

# Files cần sửa (Phase 2)
claude/pos-system/apps/api/src/database/schema/index.ts  (thêm export)
claude/pos-system/apps/api/src/app.module.ts              (thêm PaymentRequestsModule)

# PDF pattern tham chiếu (KHÔNG SỬA)
claude/pos-system/apps/api/src/modules/reports/reports.controller.ts  (lines 318-403)
```
