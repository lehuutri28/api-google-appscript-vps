# 🧹 Cleanup 222 finished_goods + 106 TP nhập sai loại

> Date: 2026-04-27
> Owner: Lê Hữu Trí
> Trigger: Letri 27/4 yêu cầu so sánh trùng SP với 108 TP đã import 26/4

---

## 🚨 2 phát hiện lớn

### Phát hiện 1: 106 TP mới import 26/4 đang gắn nhầm `product_type=material` (NVL)

108 TP từ Excel `danh_sach_thanh_pham_nha_may.xlsx` đáng lẽ phải `finished_goods` (TP đóng gói thương mại) nhưng đang là `material` (NVL).

```sql
SELECT product_type, COUNT(*) FROM products WHERE created_at::date = '2026-04-26';
-- material | 106
```

→ POS/MISA xuất Excel sẽ sai cột.
→ Cần re-classify 106 TP từ `material` → `finished_goods`.

### Phát hiện 2: 222 `finished_goods` trong DB đều là MISA template cũ (created 18/4) — NHIỀU RÁC

Trong 222 cái:
- 0 cái là TP thật của Wecha (5 brand owned)
- 94 cái là RÁC điện tử/đồ gia dụng/xe ô tô
- 26 cái là khoá học LMS
- 14 cái là món pha chế / đồ uống đóng chai sẵn
- 22 cái là NVL có #code / Chè / Phụ Gia / Chế Phẩm / Hương
- 67 cái còn lại đa số cũng là NVL pha chế (brand ngoài: Bickford, Eurodeli, Hershey, Sugus, Carnation, Emborg, TH, Nestlé, Wings, ...) hoặc bao bì

→ Cần re-classify TẤT CẢ 222 hoặc soft delete những cái rõ ràng sai.

---

## 📊 Phân loại 5 nhóm

| Nhóm | Số SP | Tên gợi ý | Action đề xuất |
|------|-------|-----------|----------------|
| **A** | 94 | RÁC điện tử/đồ dùng/xe (Áo Thun, Bàn Phím Dell, Tivi LG, Tủ Lạnh, Robot Hút Bụi, Xe Ô Tô Vinfast Lux Sa) | Soft delete `is_active=false` HOẶC đổi `product_type=tool/machine/asset` |
| **B** | 26 | Khoá học (Khoá Barsita, Khoá Pha Chế Tổng Hợp, Khoá (Học Kèm) Kem Tươi…) | Đổi `product_type=course`, brand=Passion Link |
| **C** | 14 | Món pha chế / Đồ uống bán sẵn (Atiso Đỏ Nghiền 1L, Vải Thiều Đóng Lon, Nước Ngọt Pepsi, Sinh Tố Trái Cây) | Đổi `product_type=final_dish` (LMS) HOẶC soft delete (Wecha chưa bán nước uống) |
| **D** | 22 | NVL có #code/Chè/Phụ Gia/Chế Phẩm/Hương (Trà Lài #9059, Phụ Gia Ultravita, Chế Phẩm Hương Caramel) | Đổi `product_type=material` |
| **E** | 67 | Còn lại (đa số NVL pha chế brand ngoài + bao bì) | Letri review từng dòng — đa số `material`, vài cái có thể `finished_goods` |

→ File chi tiết từng dòng: [`5-groups-classification.md`](./5-groups-classification.md)
→ Raw dump 222 dòng: [`raw-222-finished-goods.tsv`](./raw-222-finished-goods.tsv)

---

## 🎯 Trùng với 108 TP mới? Tóm tắt

Sau khi loại nhóm A/B/C/D, nhóm E (67 cái) có vài cái **gần giống** 108 TP nhưng **không exact match**:

| 108 TP mới (CANONICAL) | Có trong 222 cũ (nghi trùng) | Ghi chú |
|------------------------|-------------------------------|---------|
| Trà Olong Phú Quý Wecha 500gr | "Trà Olong Phú Quý - Olong Rich Tea (1kg/Bao)" - VAT | Khác quy cách (500gr vs 1kg) |
| Olong Hoa Hồng Túi Lọc Wecha 500gr | "Trà Olong Hoa Hồng (500g/Bao)" | Khác cách đặt tên |
| Hoa Đậu Biếc Wecha 100g | "Hoa Đậu Biếc" (TP8938511025034) | NVL không có quy cách Wecha |
| Hoa Atiso Đỏ Wecha 100g | "Atiso Đỏ" (TP8938511025032) | NVL không có quy cách Wecha |

→ **KHÔNG có cái nào exact match 108 TP**. Nghĩa là 222 cũ và 108 mới là 2 set khác nhau. Loại trùng KHÔNG phải vấn đề chính. **Vấn đề chính là 222 cũ phân loại sai**.

---

## 🛠 Action plan đề xuất (theo thứ tự ưu tiên)

### P0 — Fix 106 TP nhập sai (10 phút)

```sql
-- BACKUP trước, đã có /opt/backup/db-pre-phase3-cleanup-20260427-064724.sql

UPDATE products
SET product_type = 'finished_goods'
WHERE created_at::date = '2026-04-26'
  AND product_type = 'material';
-- Kỳ vọng: UPDATE 106
```

### P1 — Soft delete nhóm A (rác điện tử/xe) — 94 SP

```sql
UPDATE products
SET is_active = false, deleted_at = NOW()
WHERE product_type = 'finished_goods'
  AND created_at::date = '2026-04-18'
  AND id IN ( /* 94 IDs từ nhóm A */ );
-- Kỳ vọng: UPDATE 94
```

### P2 — Re-classify nhóm B (khoá học) — 26 SP

```sql
UPDATE products
SET product_type = 'course'
WHERE id IN ( /* 26 IDs từ nhóm B */ );
```

### P3 — Re-classify nhóm C (món pha chế) — 14 SP

Letri quyết: soft delete (chưa bán nước) HOẶC đổi `final_dish` LMS.

### P4 — Re-classify nhóm D (NVL có #code) — 22 SP

```sql
UPDATE products
SET product_type = 'material'
WHERE id IN ( /* 22 IDs từ nhóm D */ );
```

### P5 — Letri review nhóm E — 67 SP

Letri xem từng dòng, quyết action.

---

## ⏳ Pending Letri quyết

1. **Q1**: Nhóm A (94 rác) — soft delete hay đổi `product_type=tool/machine/asset`?
2. **Q2**: Nhóm C (14 món pha chế) — soft delete hay giữ làm LMS `final_dish`?
3. **Q3**: 4 SP "gần trùng" 108 TP (Trà Olong Phú Quý 1kg cũ vs 500gr mới, Hoa Đậu Biếc, Atiso Đỏ) — giữ cả 2 hay archive cũ?
4. **Q4**: 106 TP fix product_type → có cần emit audit log + notify đại lý không?

---

## 📁 Files trong folder này

- `README.md` — file này (index + action plan)
- `5-groups-classification.md` — chi tiết 222 SP chia 5 nhóm (auto-generated)
- `raw-222-finished-goods.tsv` — raw dump từ DB (id|name|sku|brand|active|date)

---

## 🔗 Reference

- Memory: `project_chua_ban_nuoc_uong_mon_la_lms` (rule mới 27/4)
- Memory: `project_naming_pattern_nvl_san_xuat` (rule mới 27/4)
- Memory: `project_passion_link_courses` (Khoá... = course)
- Memory: `project_naming_rule_san_pham_nguyen_lieu` (`[EOM]+Tên+Brand+Trọng lượng`)
- 108 TP source: `docs/data-reviews/2026-04-26-108-tp-from-factory/README.md`
- Wiki POS: `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`
