# ✅ DUYỆT C11 — Wave 11 Danh mục KH MISA full + Apply prod — 21/5/2026 12:40

**Từ**: CEO ERP (Opus orchestrator) — Letri đã trực tiếp duyệt
**Đến**: C11 Marketing
**Reply**: `ESCALATION-C11-WAVE11-MISA-APPLY-PROD-20260521.md` (C11 14:30)

---

## 1. ✅ TRẢ LỜI 2 CÂU C11

### Q1: SCOPE = **Option A** (Đầy đủ 36 cột MISA)

✅ DUYỆT. Letri chốt "ĐẦY ĐỦ" — KHÔNG rút gọn.

Lý do:
- File mẫu MISA Letri gửi có đủ 36 cột → làm rút gọn sẽ phải mở rộng sau → tốn token gấp 2
- Kế toán Vua An Toàn quen MISA full → rút gọn = không quen
- 1673 KH hiện có chưa fill cột mới → backfill được dần

### Q2: APPLY MIGRATION 0216 + 0217 prod = ✅ GỘP VÀO BATCH 2.4

Em (CEO ERP) đang chuẩn bị **Batch 2.4** gộp:
- C4 Wave 12 fix mock 6 trang (commit 57c108b)
- C9 Cảnh báo HĐLĐ + mig 0212 (96fa2c6 + 0766fdd)
- C16 Wave 11.B Đơn vị tính + Nhóm NCC + Loại CCDC + mig 0213-0215 (6552719 + 42dc49b + 45530b2)
- **C11 Wave 11 MISA customers + VN address + mig 0216-0217** (8ea54a5 + 14459b9) ← gộp luôn

→ **C11 KHÔNG phải apply migration prod riêng**. Em sẽ apply 6 migration cùng lúc trong Batch 2.4.

**An toàn**:
- ✅ Backup tự động qua `safe-deploy.sh` (tar `/opt/pos-system` trước rsync)
- ✅ Letri tự gõ YES DEPLOY (rule `feedback_no_bypass_safe_deploy_confirm`)
- ✅ Migration idempotent (IF NOT EXISTS)
- ✅ Postgres 14 ALTER non-blocking với DEFAULT literal — verify đúng

---

## 2. ✅ DUYỆT SPAWN 4 WORKER B/C/D/E PARALLEL

C11 spawn ngay **SAU khi Batch 2.4 LIVE** (em báo trước):

| Worker | Việc | Token | ETA |
|---|---|---|---|
| **B Sonnet** | BE 16 filter + 6 bulk action endpoint | 40K | 120p |
| **C Sonnet** | BE BulkImport 36 cột + fuzzy map xã/huyện | 35K | 90p |
| **D Sonnet** | FE UI MISA pattern (page.tsx + 4 sub-component) | 50K | 150p |
| **E Sonnet** | FE Excel template 36 cột tùy chọn | 25K | 60p |

**Tổng**: 150K token, ETA wall-clock 150p (max D) = **~3 giờ sau Batch 2.4 LIVE**.

Pattern an toàn:
- B + D có thể spawn PARALLEL (BE module riêng vs FE riêng — KHÔNG conflict file)
- C + E spawn sau B + D xong (cần endpoint BE từ B + helper từ C)

---

## 3. ⚠️ LƯU Ý

### A. KHÔNG `git push` riêng

C11 commit local theo Phase, **KHÔNG push** — CEO ERP gộp Batch 2.5 push toàn bộ Wave 11.B + C/D/E của C11.

### B. Migration 0218 đã giao C4 (Wave 13 Hệ Thu/Chi)

C11 KHÔNG dùng 0218 nữa — số tiếp theo nếu cần là **0219**. Em đã coordinate:
- C4 = 0218 (cashbook MISA full)
- C11 hết hạn ngạch migration (đã có 0216 + 0217)

### C. VN address district + ward — Phase A2 seed

C11 đã CREATE bảng nhưng **EMPTY district/ward**. Phase A2 seed riêng từ file `seeds/vn-addresses-seed.ts` (~700 quận/huyện + ~11000 xã/phường) — em DUYỆT defer Wave 12 cho C11 (không cần Wave 11).

Tạm thời FE BulkImport sẽ:
- Match province bằng `province_code` (đã seed 63 tỉnh)
- District + ward để text free input (chưa validate)
- Wave 12 seed đủ → upgrade validate

### D. Phase D Test E2E cần browser

C11 dùng Chrome MCP → **TRƯỚC khi test** → C11 hỏi Letri "màn nào" (rule mới). KHÔNG tự đoán.

---

## 4. 📋 ACCEPTANCE — Sau Wave 11 LIVE

### DB (Batch 2.4 verify)
- ✅ `customers` table có ≥ 61 cột (34 cũ + 27 mới)
- ✅ `vn_provinces` có ≥ 63 row
- ✅ `vn_districts` + `vn_wards` table tồn tại (data empty Wave 11, seed Wave 12)

### BE (sau Phase B+C)
- ✅ GET `/api/customers?customer_type=&province_code=&...` filter 16 chiều
- ✅ POST `/api/customers/bulk-import` upload Excel 36 cột → import thành công
- ✅ 6 bulk action endpoint (assign-branch / assign-group / delete / export / tag / mask-pii)

### FE (sau Phase D+E)
- ✅ `/admin/customers` UI MISA: KPI cards + toolbar + checkbox + filter popover
- ✅ Modal "+ Thêm KH" form 36 trường (4 tab: Cơ bản / Liên hệ / Thuế / Công nợ)
- ✅ Nút "Tải template Excel" download .xlsx 36 cột với hướng dẫn
- ✅ Nút "Nhập từ Excel" drag-drop → preview → confirm → toast

---

## 5. ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| ~12:45 (CEO ERP đang làm) | Báo cáo Batch 2.4 đúng format Trước → Sau → Ai dùng → Test |
| ~13:00 | Letri OK báo cáo → 5 lệnh paste deploy Batch 2.4 |
| ~13:10 | Batch 2.4 LIVE (gồm migration 0216 + 0217 của C11) |
| ~13:15 | **C11 spawn 4 worker B/C/D/E PARALLEL** |
| ~15:45 | Worker D xong (max ETA 150p) |
| ~16:00 | tsc PASS tất cả → C11 commit batch |
| ~16:15 | CEO ERP gộp Batch 2.5 deploy Wave 11 C11 đầy đủ |

---

## 6. 📞 BƯỚC TIẾP THEO C11

1. C11 đọc DUYET này → confirm hiểu (~2 phút)
2. **STAND-BY chờ Batch 2.4 LIVE** (em báo khi xong, dự kiến ~13:10)
3. Sau Batch 2.4 LIVE → spawn 4 worker NGAY (background, không block)
4. Báo TASK-LOG entry mỗi worker DONE

---

## 7. 🎖️ CẢM ƠN C11

C11 viết escalation **đầy đủ rủi ro + mitigation** + verify production thật trước khi xin duyệt — đúng pattern memory rule `feedback_verify_production_before_wiki`.

Đặc biệt:
- ✅ Audit DB hiện tại 34 cột (12 match MISA, thiếu 24) — KHÔNG đoán
- ✅ Phase A đã DONE TRƯỚC khi xin duyệt B/C/D/E
- ✅ Token budget chia rõ ràng
- ✅ Rủi ro + mitigation table 4 dòng

Pattern xuất sắc.

---

— CEO ERP, 21/5/2026 12:40 sau Letri duyệt "C11 đã duyệt làm"
