# PROGRESS — Tiến độ & Nhật ký Release ERP Passion Link

> **File xương sống** cho Release Manager (gom changelog) + QA nghiệm thu (track màn DONE).
> **Cập nhật:** worker ghi mỗi session xong việc. Release Manager đọc trước mỗi deploy.
> **Vị trí:** `docs/PROGRESS.md` (root — Letri đọc được). 1 nguồn duy nhất, KHÔNG copy nhiều bản (tránh lệch).
> **Khởi tạo:** 2026-05-29

---

## 1. RELEASE GẦN NHẤT

| Mốc | Tag git | Ngày | Nội dung |
|---|---|---|---|
| Mới nhất | `wave-2.19.3-live-success-20260529-0918` | 29/5/2026 | Fix invoices/returns API, phạm vi chi nhánh, HĐLĐ, pagination, auto-compress ảnh PR |
| Trước | `wave-2.19.2-live-success-20260527-2226` | 27/5 | Marketing API 404, reports timeout, NCC field, POS sửa/xoá, customer KPI |
| Trước | `wave-2.19.1-live-success-20260527-1855` | 27/5 | POS barcode, DatePicker, audit log |
| Trước | `wave-2.19-live-success-20260527-1426` | 27/5 | 10 migration + 13 commit (7 C) |

---

## 2. TRẠNG THÁI 9 DOMAIN (nghiệm thu thật chưa)

> DoD (Definition of Done) 1 màn = QA Chrome test pass 7 mục (list/thêm/sửa/xoá soft/lọc/validate/phân trang).

| Domain | Code | QA Chrome nghiệm thu | DONE? |
|---|---|---|---|
| Bán hàng | ✅ | ⏳ Chưa nghiệm thu đủ | ⬜ |
| Khách hàng & Marketing | ✅ | ⏳ | ⬜ |
| Sản xuất & Cung ứng | ✅ | ⏳ | ⬜ |
| Mua hàng | ✅ | ⚠️ 1 phần (C8 test Wave 2.19.2) | ⬜ |
| LMS | ✅ | ⏳ | ⬜ |
| Tài chính – Kế toán | ✅ | ⏳ | ⬜ |
| HR | ✅ | ⏳ | ⬜ |
| Báo cáo | ✅ | ⏳ | ⬜ |
| Quản trị hệ thống | ✅ | ⏳ | ⬜ |

> ⬜ = chưa nghiệm thu | 🟡 = đang nghiệm thu | ✅ = Letri duyệt DONE

---

## 3. WAVE ĐANG CHẠY

| Wave | Loại | Trạng thái | Owner |
|---|---|---|---|
| **CW1 — Soft delete** | Refactor (contract mục 1) | 📋 BRIEF xong, chờ Letri chốt cách triển khai | 8 C |
| Bug fix Wave 2.19.x | Hotfix | C1 code DONE (73fcc5a/85414a4/205d360). POS 500: chờ Letri apply migration 0250 SQL + deploy. Barcode: chờ deploy. Build PASS. | C1 |

---

## 4. REFACTOR WAVE (theo ARCHITECTURE_CONTRACT mục 13)

| Wave | Nội dung | Trạng thái |
|---|---|---|
| CW1 | Soft delete (~158 bảng) | 📋 Sẵn sàng |
| CW2 | Response API chuẩn `{data,meta}` | ⏳ Chưa bắt đầu |
| CW3 | Mã chứng từ (PR→PMT, bỏ random) | ⏳ Chưa bắt đầu |
| CW4 | Tenant support_tickets + branch_id 5 bảng + RBAC | ⏳ Chưa bắt đầu |

---

## 5. VIỆC DỌN NGAY (đã verify data prod)

| Việc | Cơ sở | Owner | Trạng thái |
|---|---|---|---|
| Drop sổ kế toán v1 (`journal_entries`) | 0 dòng + 0 code (DB_VERIFY) | C4 | ⏳ Chờ duyệt |
| Xoá code `promotionsLegacy` (không cần drop table) | DB_VERIFY = NULL | C1 | ⏳ Chờ duyệt |

---

## 6. NHẬT KÝ THAY ĐỔI (mỗi worker ghi 1 dòng khi xong việc)

> Format: `[NGÀY] [C] [commit] mô tả ngắn`

```
[29/5] [Opus] Tạo bộ luật nền: ARCHITECTURE_AUDIT + AUDIT_VERIFY + DB_VERIFY + ARCHITECTURE_CONTRACT + BRIEF-CW1 + PROGRESS
[29/5] [Opus] Verify DB prod: 400 bảng, journal v1=0 dòng, promotions_legacy=NULL, 5 bảng thiếu deleted_at
```

---

## 7. CÁCH DÙNG FILE NÀY

### Worker (mỗi session xong việc)
→ Thêm 1 dòng vào mục 6 (Nhật ký) + cập nhật trạng thái wave mục 3.

### Release Manager (Opus, trước mỗi deploy)
→ Đọc mục 6 từ tag release gần nhất (mục 1) → gom changelog → test migration bản dump → trình Letri.

### QA nghiệm thu (Chrome)
→ Test 1 màn → ghi `docs/QA/<tên-màn>.md` → nếu pass → cập nhật mục 2 (domain DONE).

### Letri
→ Đọc mục 2 (domain nào DONE chưa) + mục 1 (release gần nhất) để nắm tổng thể.

---

> File sống — cập nhật liên tục. KHÔNG để stale.
[29/5] [Opus] Đồng bộ luật: sửa 5 rule + 9 skill (~153 chỗ) theo Contract — PK uuid, tenant_id uuid, TS camelCase, RBAC dấu chấm, soft delete thùng rác. CLAUDE.md gốc trỏ Contract+Progress.
[29/5] [C16] CW1 Đợt 1 DONE (commit 28e7658) — NỀN thùng rác cho 8 C: cron auto-purge chung (_core/trash-purge, defensive check cột tồn tại), permission RBAC (catalog + roles jsonb, KHÔNG bảng permissions), 3 component FE @/components/trash. Migration 0330+0331. → 7 C khác (C1/C4/C5/C9/C10/C11/C17) bắt đầu Đợt 2 được. Migration tiếp từ 0332.
[27/5] [C1] 0b956a7 — fix POS lưu KH lỗi 500 (code fix + năm sinh DatePicker 1940-2026). Root cause thật 29/5: migration 0250 chưa apply VPS → cột "fax" không tồn tại → chờ Letri apply SQL.
[27/5] [C1] 891a1eb — fix barcode POS card hiển thị 13 số (API SELECT + FE interface). DB prod có 3190/3190 barcode. Chờ deploy Wave 2.19 để live.
[28/5] [C1] 73fcc5a — fix modal Thêm KH: validate email/SĐT onBlur + inline error + gap-4. Giữ nguyên Safari PA-B uncontrolled pattern.
[28/5] [C1] 85414a4 — feat auto-compress ảnh SP POS >4.5MB (reuse image-compress.ts C17). Toast xanh nén thành công. BE 5MB limit giữ nguyên.
[29/5] [C1] 205d360 — fix build blocker C3: GlassRotateCredentialDialog dùng validateRotate (pure-TS) thay rotateCredentialSchema (Zod). Unblock Wave 2.19 build → Compiled successfully.
