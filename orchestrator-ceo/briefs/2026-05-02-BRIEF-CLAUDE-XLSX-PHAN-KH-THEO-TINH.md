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

### Bước 2 — SPLIT address + Parse TẤT CẢ tỉnh (Phương án B multi-branch — Letri 2/5)

**Pattern thực tế Wecha:** đại lý SỈ thường có nhiều cửa hàng ở nhiều tỉnh. NV nhập address dạng:
```
"123 Phú Lợi BD; 45 Lê Lợi HCM; 9 Trần Phú Đồng Nai"
```
→ KH này phải gán vào **3 CN** (Bình Dương, HCM, Đồng Nai) với địa chỉ ĐẦU TIÊN = is_primary=true.

**Quy tắc:**
- SPLIT cột `address` theo separator: `;` `\n` `/` `,` " và " " + "
- Mỗi mảnh = 1 địa chỉ candidate
- Parse tỉnh từ mỗi candidate (regex 63 tỉnh chính thức)
- BỎ TRÙNG tỉnh (vd 2 địa chỉ cùng HCM → 1 tỉnh HCM)
- Hỗ trợ biến thể: "TP. HCM", "TPHCM", "Sài Gòn", "Hồ Chí Minh" → "TP Hồ Chí Minh"; "HN" → "Hà Nội"; "ĐN" → "Đà Nẵng"; "CT" → "Cần Thơ"
- Chuẩn hoá theo 63 tỉnh chính thức (bỏ "Tỉnh"/"Thành phố" prefix)

### Bước 3 — Match TẤT CẢ tỉnh → CN (multi-branch)

- Mỗi tỉnh lookup vào bảng `KHU VỰC TƯ VẤN` → branch_code (HCM/HN/DN/CT)
- **KH có 1 tỉnh** → 1 dòng output (`is_primary=true`)
- **KH có 2+ tỉnh** → 2+ dòng output:
  - Địa chỉ ĐẦU TIÊN trong text → `is_primary=true`
  - Địa chỉ thứ 2, 3... → `is_primary=false`
- **Tỉnh không match mapping** → `assignment_source='needs_manual_review'` + branch_id RỖNG
- **Address trống** → 1 dòng fallback `branch_id=HCM`, `assignment_source='address_empty_fallback_hcm'`, `is_primary=true`

### Bước 4 — Mapping branch_code → branch_id (UUID)
| branch_code | branch_id |
|-------------|-----------|
| HCM | `f01dc863-4911-478b-beea-55c596f2eda4` |
| HN  | `9fb65241-ff95-4b85-b0a9-98407c86c6b9` |
| DN  | `ba59172b-b26a-4d8b-a44b-608636c8fa1e` |
| CT  | `55551c5b-c9cc-43ec-8641-8f06b2d1d65f` |

⚠️ **NMVAT** (`91ea4841-c09e-410a-981a-57749a7dd98f`) — Letri 3/5 làm rõ:
NMVAT (Nhà Máy Vua An Toàn) là xưởng SẢN XUẤT + bán SỈ B2B cho:
- 4 đại lý nội bộ Passion Link: **PLHCM, PLHN, PLCT, PLDN**
- 1 KH cá nhân/đại lý: **KH_AV** (Anh Việt — Đà Nẵng)

**Tổng: ĐÚNG 5 KH. KHÔNG ai khác.**

→ Quy tắc TUYỆT ĐỐI cho Claude xlsx khi phân:
- Nếu KH có **mã** (cột id hoặc customer_code) trong list `[PLHCM, PLHN, PLCT, PLDN, KH_AV]`
  → gán **NMVAT là primary** (`is_primary=true`), KHÔNG gán CN bán lẻ HCM/HN/DN/CT.
- Mọi KH khác (15.751 KH còn lại) → **KHÔNG ĐƯỢC gán NMVAT** dưới mọi hoàn cảnh.
  Nếu địa chỉ ở Bình Dương/Quảng Ngãi/... không match 4 CN → `assignment_source='needs_manual_review'`.

5 mã KH chuẩn (Letri cung cấp 3/5/2026 — DDKD = Địa Điểm Kinh Doanh):
| Mã | Tên chính xác | Khu vực |
|----|-----------|---------|
| PLHCM | **Công ty TNHH Vua An Toàn - DDKD TPHCM** | Tân Bình HCM |
| PLHN  | **Công ty TNHH Vua An Toàn - DDKD Hà Nội** | Hà Nội |
| PLCT  | **Công ty TNHH Vua An Toàn - DDKD Cần Thơ** | Cần Thơ |
| PLDN  | **Công ty TNHH Vua An Toàn - DDKD Đà Nẵng** | Đà Nẵng |
| KH_AV | **Anh Việt - Sỉ Đà Nẵng** | Ngũ Hành Sơn ĐN |

### Bước 5 — Xuất file `customer_branches_backfill.xlsx` (4 sheet)

**Sheet 1: `assignment`** — Opus import vào DB
| customer_id | branch_id | branch_code | is_primary | source_province | assignment_source |
|-------------|-----------|-------------|------------|-----------------|-------------------|
| `db66c769-...` | `f01dc863-...` | HCM | TRUE | TP Hồ Chí Minh | province_mapping |
| `db66c769-...` | `9fb65241-...` | HN | FALSE | Hà Nội | province_mapping |
| `xxx` | (trống) | (trống) | TRUE | Bình Phước | needs_manual_review |
| `yyy` | `f01dc863-...` | HCM | TRUE | (trống) | address_empty_fallback_hcm |

**Sheet 2: `summary`** — báo cáo Letri
| branch_code | unique_customers | total_assignments | % | notes |
|-------------|------------------|-------------------|---|-------|
| HCM | X | Y | X% | gồm primary + secondary + fallback |
| HN | X | Y | X% | |
| DN | X | Y | X% | |
| CT | X | Y | X% | |
| (needs_review) | X | X | X% | tỉnh không có trong KHU VỰC TƯ VẤN |

**Sheet 3: `multi_branch_customers`** — KH có 2+ CN (mới Phương án B)
| customer_id | full_name | phone | branches_assigned | total_branches |
|-------------|-----------|-------|-------------------|----------------|
| `db66c769-...` | Đại lý Bình Dương E | 0905111005 | HCM, HN, DN | 3 |

→ Letri review xem đại lý SỈ phân nhiều CN có đúng không.

**Sheet 4: `unmatched_provinces`** — list distinct tỉnh không match
| source_province | count | example_customer_names |
|-----------------|-------|------------------------|
| Bình Phước | 12 | "Đại lý X", "Anh Y", ... |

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
