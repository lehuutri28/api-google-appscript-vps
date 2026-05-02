# PROMPT GỬI CLAUDE XLSX SKILL — phân 14.756 KH theo tỉnh

> **Người gửi:** Letri (CEO)
> **Người nhận:** Session Claude khác (có xlsx skill)
> **Mục đích:** Phân 14.756 KH ERP Wecha vào 4 chi nhánh (HCM/HN/DN/CT) dựa trên tỉnh trong địa chỉ + bảng mapping KHU VỰC TƯ VẤN.
> **Output cần:** 1 file Excel `customer_branches_backfill.xlsx` để Opus CEO import vào DB.

---

## 📎 2 file Letri đính kèm

1. **`KHU VỰC TƯ VẤN CÁC CƠ SỞ.xlsx`** — bảng mapping tỉnh → cơ sở (HCM/HN/DN/CT)
   _Path Mac:_ `/Users/letri/Projects/erp-project/claude/data-google-sheet-file/KHU VỰC TƯ VẤN CÁC CƠ SỞ.xlsx`

2. **`customers_2026-05-02.csv`** — 14.756 KH active của tenant Vua An Toàn (Opus export prod 2/5/2026 11:56)
   _Path Mac:_ `/Users/letri/Projects/erp-project/docs/seeds/exports/customers_2026-05-02.csv`
   _Cột:_ `id, full_name, phone, email, address, source, classification, total_orders, total_spent`
   _Lưu ý:_ 89.5% KH có address (14.208/15.881), 10.5% (1.673 KH) trống địa chỉ — nhóm này áp fallback HCM.

---

## 📋 Yêu cầu xử lý

### Bước 1 — Đọc 2 file
- File mapping `KHU VỰC TƯ VẤN CÁC CƠ SỞ.xlsx`: xác định cột tỉnh + cột cơ sở phụ trách. Có thể có cột "Tỉnh/TP" + "Cơ sở chính". Liệt kê 5-10 row đầu để Letri xác nhận đúng sheet.
- File `customers_2026-05-02.csv`: load tất cả 14.756 KH.

### Bước 2 — Parse tỉnh từ address
- Áp dụng regex/keyword lookup từ trường `address` của mỗi KH để rút tên TỈNH/THÀNH PHỐ.
- Hỗ trợ các biến thể: "TP. HCM", "TPHCM", "Sài Gòn", "Hồ Chí Minh" → "TP Hồ Chí Minh"; "Hà Nội", "HN" → "Hà Nội"; "Đà Nẵng", "ĐN" → "Đà Nẵng"; "Cần Thơ", "CT" → "Cần Thơ"; v.v.
- Chuẩn hoá theo danh sách 63 tỉnh chính thức (bỏ "Tỉnh"/"Thành phố" prefix).

### Bước 3 — Match tỉnh → cơ sở dùng bảng mapping
- Mỗi KH lookup tỉnh đã parse vào bảng `KHU VỰC TƯ VẤN`.
- Nếu match → gán `branch_code` tương ứng (HCM/HN/DN/CT).
- Nếu **không match** → flag `assignment_source = 'needs_manual_review'` + để `branch_code` rỗng (Opus sẽ defer cho sếp gán qua UI Phase 3).
- Nếu **address trống hoàn toàn** → fallback `branch_code = HCM` (default), `assignment_source = 'address_empty_fallback_hcm'`.

### Bước 4 — Mapping branch_code → branch_id (UUID)
| branch_code | branch_id |
|-------------|-----------|
| HCM | `f01dc863-4911-478b-beea-55c596f2eda4` |
| HN  | `9fb65241-ff95-4b85-b0a9-98407c86c6b9` |
| DN  | `ba59172b-b26a-4d8b-a44b-608636c8fa1e` |
| CT  | `55551c5b-c9cc-43ec-8641-8f06b2d1d65f` |

⚠️ **TUYỆT ĐỐI KHÔNG gán** `91ea4841-c09e-410a-981a-57749a7dd98f` (NMVAT — nhà máy, không phục vụ KH bán lẻ).

### Bước 5 — Xuất file `customer_branches_backfill.xlsx`

**Sheet 1: `assignment`** — dùng để Opus import
| customer_id | branch_id | branch_code | source_province | assignment_source |
|-------------|-----------|-------------|-----------------|-------------------|
| `db66c769-...` | `f01dc863-...` | HCM | TP Hồ Chí Minh | province_mapping |
| `...` | (trống) | (trống) | Bình Phước | needs_manual_review |
| `...` | `f01dc863-...` | HCM | (trống) | address_empty_fallback_hcm |

**Sheet 2: `summary`** — báo cáo cho Letri review
| branch_code | count | % | notes |
|-------------|-------|---|-------|
| HCM | X | X% | (gồm cả fallback address trống) |
| HN | X | X% | |
| DN | X | X% | |
| CT | X | X% | |
| (needs_review) | X | X% | tỉnh không có trong KHU VỰC TƯ VẤN |

**Sheet 3: `unmatched_provinces`** — list distinct tỉnh không match được, để Letri update bảng mapping nếu cần.

---

## ⚠️ Lưu ý quan trọng

- **KHÔNG sửa** `customers_2026-05-02.csv` (read-only).
- Nếu phát hiện tỉnh có dấu khác kiểu nhau (vd "TP. HCM" vs "Tp.HCM" vs "TPHCM"), normalize trước khi lookup.
- Output xlsx phải có sheet `assignment` ĐÚNG header trên (Opus dùng `\copy` import vào table tạm).
- Báo cáo cho Letri: **tổng số KH, % match từng cơ sở, % needs_review, % fallback** — để Letri quyết có chấp nhận hay phải sửa mapping.

---

## 🔁 Sau khi nhận lại file output

Letri upload file `customer_branches_backfill.xlsx` vào folder `/Users/letri/Projects/erp-project/docs/seeds/exports/` → ping Opus CEO. Opus sẽ:
1. Backup `pg_dump` prod
2. Convert xlsx → CSV → `\copy` vào table tạm
3. INSERT `customer_branches` với `is_primary=true, assigned_at=NOW()`
4. Verify count khớp + báo Letri "đã xong"
5. Row `needs_manual_review` → Letri/sếp dùng UI `/admin/customers/operations` gán thủ công sau
