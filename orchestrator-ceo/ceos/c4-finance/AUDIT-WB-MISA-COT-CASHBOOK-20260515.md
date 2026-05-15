# Audit WB — P1 MISA cột mapping + P3 Cashbook 25 phiếu — 15/5/2026

**Worker: Sonnet 4.6 | CHỈ AUDIT — KHÔNG sửa code**

---

## P1 — Audit 8 mẫu MISA Export

### Nguồn code kiểm tra

Có **2 file song song** định nghĩa cột MISA export — đây là GAP kiến trúc ngay từ đầu:

| File | Đường dẫn (canonical) |
|---|---|
| **File A** (cũ hơn, monorepo claude) | `claude/pos-system/apps/api/src/modules/excel-export-misa/misa-columns.ts` |
| **File B** (mới hơn, có service) | `claude/pos-system/apps/api/src/modules/excel-export/templates/misa-amis.templates.ts` |

Service thực thi export (`excel-export.service.ts`) **dùng File B**, không dùng File A.

---

### Bảng audit 8 mẫu — so sánh cột Wecha generate vs cột MISA chuẩn

#### M1 — MISA_DonHangBan.xlsx (Đơn hàng bán)

| Cột Wecha generate (File B `ORDERS_COLUMNS`) | Cột MISA chuẩn (File A `MISA_SALES_COLUMNS`) | Verdict |
|---|---|---|
| Số CT | Số CT | OK |
| Ngày CT | Ngày CT | OK |
| *(thiếu)* | Ngày HT | 🔴 THIẾU |
| Mã KH | Mã KH | OK |
| Tên KH | Tên KH | OK |
| *(thiếu)* | MST | 🔴 THIẾU — khai thuế bắt buộc |
| *(thiếu)* | Địa chỉ | 🔴 THIẾU |
| Mã hàng | Mã hàng | OK |
| Tên hàng | Tên hàng | OK |
| ĐVT | ĐVT | OK |
| SL | Số lượng | OK |
| Đơn giá | Đơn giá | OK |
| *(thiếu)* | Tỷ lệ CK (%) | 🟡 THIẾU (có trong NCC không có KH) |
| *(thiếu)* | Tiền CK | 🟡 THIẾU |
| VAT | % VAT | 🔴 TÊN SAI — Wecha dùng "VAT" (là tiền), MISA cần "% VAT" (là %) |
| *(thiếu)* | Tiền VAT (số tiền) | 🔴 THIẾU cột tiền VAT riêng |
| Thành tiền | Thành tiền | OK |
| TK Nợ | TK Nợ | OK |
| TK Có | TK Có (DT) | 🟡 Wecha ghi "511/3331" không tách 2 cột |
| *(không có)* | TK Có (VAT) | 🔴 THIẾU — TK 33311 phải riêng |
| *(thiếu)* | Số HĐ | 🔴 THIẾU |
| *(thiếu)* | Ký hiệu HĐ | 🔴 THIẾU |
| *(thiếu)* | Mẫu số HĐ | 🔴 THIẾU |
| Diễn giải | Diễn giải | OK |

**Verdict M1: 🔴 NGHIÊM TRỌNG** — Thiếu MST KH, thiếu tách VAT % vs tiền, thiếu TK VAT 33311, thiếu HĐ info. MISA sẽ reject import.

**Bug bổ sung:** `customerCode` đang lấy từ `customers.id` (UUID) rồi substring 8 ký tự → không phải mã KH thực. MISA sẽ không nhận diện đối tượng.

---

#### M2 — MISA_KhachHang.xlsx (Danh mục khách hàng)

| Cột Wecha generate (File B) | Cột MISA chuẩn (File A) | Verdict |
|---|---|---|
| Mã KH | Mã KH | 🟡 Dùng UUID substr — sẽ không match mã MISA |
| Tên KH | Tên KH | OK |
| MST | MST | OK |
| Địa chỉ | Địa chỉ | OK |
| SĐT | Điện thoại | 🟡 Tên cột khác (SĐT vs Điện thoại) — MISA có thể reject |
| Email | Email | OK |
| Loại KH | Phân loại | 🟡 Tên cột khác (Loại KH vs Phân loại) |
| Hạn mức nợ | Hạn mức nợ | OK |
| Số dư đầu kỳ | Công nợ phải thu | 🔴 TÊN SAI — "Số dư đầu kỳ" vs "Công nợ phải thu" |
| *(thiếu)* | TK công nợ | 🔴 THIẾU — TK 131 bắt buộc cho MISA |
| *(thiếu)* | Ghi chú | 🟡 THIẾU (không critical) |

**Verdict M2: 🟡 CẢNH BÁO** — Thiếu TK công nợ 131, tên cột khác nhau, Mã KH dùng UUID.

---

#### M3 — MISA_NhaCungCap.xlsx (Danh mục nhà cung cấp)

| Cột Wecha generate (File B) | Cột MISA chuẩn (File A) | Verdict |
|---|---|---|
| Mã NCC | Mã NCC | OK |
| Tên NCC | Tên NCC | OK |
| MST | MST | OK |
| Địa chỉ | Địa chỉ | OK |
| SĐT | Điện thoại | 🟡 Tên khác |
| TK ngân hàng | Số tài khoản | 🟡 Wecha gộp "số TK - tên NH" vào 1 cột, MISA cần tách 2 cột |
| *(thiếu)* | Tên ngân hàng | 🔴 THIẾU cột riêng |
| Hạn mức công nợ | Công nợ phải trả | 🔴 TÊN SAI |
| *(thiếu)* | TK công nợ | 🔴 THIẾU — TK 331 bắt buộc |
| *(thiếu)* | Ghi chú | 🟡 THIẾU |

**Verdict M3: 🔴 NGHIÊM TRỌNG** — Thiếu TK công nợ 331, tách ngân hàng sai, tên cột sai.

---

#### M4 — MISA_HangHoa.xlsx (Danh mục hàng hoá)

| Cột Wecha generate (File B) | Cột MISA chuẩn (File A) | Verdict |
|---|---|---|
| Mã hàng | Mã hàng | OK |
| Tên hàng | Tên hàng | OK |
| ĐVT | ĐVT | OK |
| Loại | Loại | OK |
| TK kho | TK kho | OK |
| Đơn giá vốn | Đơn giá mua | 🟡 Tên khác ("vốn" vs "mua") |
| Đơn giá bán | Đơn giá bán | OK |
| *(thiếu)* | % VAT | 🔴 THIẾU — MISA cần biết thuế suất từng hàng |
| *(thiếu)* | Nhóm VTHH | 🔴 THIẾU — phân loại nhóm hàng MISA |
| *(thiếu)* | TK doanh thu | 🔴 THIẾU — TK 511 |
| *(thiếu)* | TK giá vốn | 🔴 THIẾU — TK 632 |
| *(thiếu)* | Theo dõi tồn kho | 🟡 THIẾU |
| *(thiếu)* | Ghi chú | 🟡 THIẾU |

**Verdict M4: 🔴 NGHIÊM TRỌNG** — Thiếu % VAT, TK doanh thu 511, TK giá vốn 632, Nhóm VTHH.

---

#### M5 — MISA_SoQuy.xlsx (Sổ quỹ / Cashbook)

| Cột Wecha generate (File B `CASHBOOK_COLUMNS`) | Cột MISA chuẩn (File A `MISA_CASHBOOK_COLUMNS`) | Verdict |
|---|---|---|
| Số CT | Số CT | OK |
| Ngày CT | Ngày CT | OK |
| *(thiếu)* | Ngày HT | 🔴 THIẾU |
| Loại | Loại | OK |
| Đối tượng | Đối tượng | OK |
| Diễn giải | Diễn giải | OK |
| Thu | Thu/Chi | 🟡 Wecha tách 2 cột Thu/Chi, MISA có thể dùng 1 cột |
| Chi | *(xem trên)* | 🟡 |
| TK Nợ | TK Nợ | OK |
| TK Có | TK Có | OK |

**Verdict M5: 🟡 CẢNH BÁO** — Thiếu Ngày HT, tách Thu/Chi có thể không khớp MISA template.

**Bug bổ sung P3:** Source data lấy từ bảng `cashbook_entries` (old schema), nhưng POS-FNB-V4 backend lưu vào `apipos_finance_thuchi`. Hai bảng khác nhau — Cashbook export có thể lấy sai nguồn.

---

#### M6 — MISA_HoaDonDienTu.xlsx (Hoá đơn điện tử)

| Cột Wecha generate (File B) | Cột MISA chuẩn (File A) | Verdict |
|---|---|---|
| Số HĐ | Số hoá đơn | OK |
| Ký hiệu | Ký hiệu | OK |
| Mẫu số | Mẫu số | OK |
| Ngày HĐ | Ngày hoá đơn | OK |
| Mã tra cứu | Mã tra cứu | OK |
| Tên KH | Tên KH | OK |
| MST | MST | OK |
| Địa chỉ | Địa chỉ | OK |
| Tổng tiền hàng | Tổng tiền hàng | OK |
| % VAT | % VAT | OK |
| Tiền VAT | Tiền VAT | OK |
| Tổng TT | Tổng thanh toán | OK |
| Trạng thái | Trạng thái | OK |
| NCC HĐĐT | Nhà cung cấp HDDT | OK |

**Verdict M6: 🟢 OK** — Đầy đủ cột, tên khớp. Chỉ cần verify nguồn dữ liệu bảng `einvoices` có tồn tại.

---

#### M7 — MISA_CongNoKhachHang.xlsx (Công nợ phải thu)

| Cột Wecha generate (File B) | Cột MISA chuẩn (File A) | Verdict |
|---|---|---|
| Mã KH | Mã KH | 🟡 UUID substr |
| Tên KH | Tên KH | OK |
| MST | MST | OK |
| SĐT | Điện thoại | 🟡 Tên khác |
| Dư đầu kỳ (Nợ) | Dư đầu kỳ (Nợ) | OK |
| PS Nợ | Phát sinh Nợ | 🟡 Tên ngắn vs đầy đủ |
| PS Có | Phát sinh Có | 🟡 Tên ngắn |
| Dư cuối kỳ (Nợ) | Dư cuối kỳ (Nợ) | OK |
| TK công nợ | TK công nợ | OK |
| *(thiếu)* | Ghi chú | 🟡 THIẾU |

**Bug nghiêm trọng:** `openingDebit` và `periodCredit` hardcode = 0. MISA sẽ nhận nhưng số liệu sai hoàn toàn (không có số dư đầu kỳ và phát sinh có thực tế).

**Verdict M7: 🔴 NGHIÊM TRỌNG** — Dữ liệu sai (hardcode 0), không có số dư thực tế, Mã KH dùng UUID.

---

#### M8 — MISA_TonKho.xlsx (Tồn kho)

| Cột Wecha generate (File B) | Cột MISA chuẩn (File A) | Verdict |
|---|---|---|
| Mã kho | Mã kho | OK |
| Tên kho | Tên kho | OK |
| Mã hàng | Mã hàng | OK |
| Tên hàng | Tên hàng | OK |
| ĐVT | ĐVT | OK |
| Tồn cuối kỳ | Tồn cuối kỳ | 🔴 THIẾU: Tồn đầu kỳ, Nhập/Xuất trong kỳ |
| Đơn giá vốn | Đơn giá vốn | OK |
| Giá trị tồn | Giá trị tồn | OK |
| TK kho | TK kho | OK |

**Verdict M8: 🟡 CẢNH BÁO** — Thiếu 3 cột: Tồn đầu kỳ, Nhập trong kỳ, Xuất trong kỳ (MISA cần đủ 4 cột để cân bảng tồn kho).

---

### Tổng hợp P1

| Mẫu | Verdict | Vấn đề chính |
|---|---|---|
| M1 MISA_DonHangBan | 🔴 NGHIÊM TRỌNG | Thiếu MST, thiếu TK 33311, thiếu HĐ info, Mã KH là UUID |
| M2 MISA_KhachHang | 🟡 CẢNH BÁO | Thiếu TK 131, tên cột sai, Mã KH UUID |
| M3 MISA_NhaCungCap | 🔴 NGHIÊM TRỌNG | Thiếu TK 331, gộp ngân hàng sai, tên cột sai |
| M4 MISA_HangHoa | 🔴 NGHIÊM TRỌNG | Thiếu % VAT, TK DT 511, TK giá vốn 632, Nhóm VTHH |
| M5 MISA_SoQuy | 🟡 CẢNH BÁO | Thiếu Ngày HT, lấy sai bảng DB (`cashbook_entries` vs `apipos_finance_thuchi`) |
| M6 MISA_HoaDonDienTu | 🟢 OK | Đầy đủ cột — chỉ verify nguồn data |
| M7 MISA_CongNoKhachHang | 🔴 NGHIÊM TRỌNG | Hardcode 0 cho số dư đầu kỳ + phát sinh có, Mã KH UUID |
| M8 MISA_TonKho | 🟡 CẢNH BÁO | Thiếu Tồn đầu kỳ, Nhập trong kỳ, Xuất trong kỳ |

**Tổng: 1 🟢 / 3 🟡 / 4 🔴**

---

### Vấn đề kiến trúc bổ sung (phát hiện khi audit)

1. **2 file cột song song không nhất quán**: File A (`misa-columns.ts`) có cột đầy đủ hơn File B (`misa-amis.templates.ts`) nhưng service lại dùng File B. File A không được dùng — lãng phí và gây confusion.
2. **Mã KH/NCC**: Toàn bộ export dùng UUID substring thay vì `code` field thực tế — MISA sẽ không nhận diện được đối tượng, mọi giao dịch sẽ tạo KH/NCC mới trong MISA.
3. **TT 99/2025 vs TT 200/2014**: Code comment ghi "TT 200/2014" nhưng từ 1/1/2026 đã chuyển TT 99/2025 — cần review lại toàn bộ mã TK kế toán (111/131/331/511/33311...).

---

## P3 — Audit Cashbook auto-tag tax (25 phiếu chưa phân loại)

### Vị trí code liên quan

| File | Dòng | Nội dung |
|---|---|---|
| `POS-FNB-V4/backend/src/modules/pos/order/order.service.ts` | 241-264 | Logic tạo phiếu THU khi đơn POS hoàn thành |
| `POS-FNB-V4/backend/src/modules/finance/entities/apipos-finance-thuchi.entity.ts` | 63-64 | Cột `chiu_thue_override` nullable |
| `POS-FNB-V4/backend/src/database/seeds/finance-categories.seed.ts` | 18 | `BAN_HANG` seed với `chiuThue: true` |
| `POS-FNB-V4/backend/src/modules/finance/entities/apipos-finance-categories.entity.ts` | 54-59 | Entity cột `chiuThue` + `thueLoai` |

### Logic hiện tại

Khi POS tạo đơn hàng (B8 trong `order.service.ts`):
1. Lookup category `BAN_HANG` từ DB
2. Nếu tìm thấy → tạo phiếu THU với `categoryId = BAN_HANG.id` và `chiuThueOverride = true`
3. Logic `incomeSummary` dùng `COALESCE(t.chiu_thue_override, c.chiu_thue)` để xác định chịu thuế

Với phiếu POS → logic auto-tag **đã đúng**: `chiuThueOverride = true` hardcode tại dòng 259.

### Root cause 25 phiếu chưa phân loại

Các phiếu thu tạo **thủ công** qua `POST /finance/thu-chi` (API `createThuChi`) **không có auto-tag**:

- `CreateThuChiDto` có field `chiu_thue_override?: boolean | null` — **optional, không bắt buộc**
- Khi user tạo phiếu thủ công mà không chọn loại thuế → `chiuThueOverride = null`
- Category có thể là loại mà `chiuThue = false` (ví dụ: `VON_GOP`, `HOAN_NCC`) hoặc loại có `chiuThue = true` nhưng `thueLoai = null`
- Warning "chưa phân loại thuế" xuất hiện khi: phiếu loại THU có `chiuThue_effective = true` nhưng `thue_loai = null` — tức là biết chịu thuế nhưng không biết nhóm thuế nào (GTGT/TNCN_LAI_NH/TNCN_CHO_THUE)

**Cụ thể hơn:** 25 phiếu này nhiều khả năng là phiếu thu thủ công (không có `order_id`) được chọn category `BAN_HANG` hoặc `THU_KHAC_BT` (chiuThue=true) nhưng chưa xác nhận `thue_loai` ở cấp phiếu.

### 9 Tax Category hiện có (từ seed)

| Code | Tên | chiuThue | thueLoai |
|---|---|---|---|
| BAN_HANG | Doanh thu bán hàng | TRUE | GTGT_TNCN_KINH_DOANH |
| BAN_PHE_LIEU | Bán phế liệu | TRUE | GTGT_TNCN_KINH_DOANH |
| THU_DV_PHU | Thu dịch vụ phụ | TRUE | GTGT_TNCN_KINH_DOANH |
| LAI_NH | Lãi tiền gửi NH | TRUE | TNCN_LAI_NH |
| CHO_THUE_TS | Cho thuê tài sản | TRUE | TNCN_CHO_THUE |
| THU_KHAC_BT | Thu khác (chịu thuế) | TRUE | GTGT_TNCN_KINH_DOANH |
| VON_GOP | Vốn góp / vay | FALSE | NULL |
| HOAN_NCC | Hoàn tiền NCC | FALSE | NULL |
| HOAN_THUE | Hoàn thuế | FALSE | NULL |
| THU_NOI_BO | Thu nội bộ | FALSE | NULL |
| BOI_THUONG_BH | Bồi thường BH | FALSE | NULL |
| THU_KHAC_KHONG | Thu khác (không thuế) | FALSE | NULL |

*Note: seed có 12 danh mục THU, không phải 9 — task brief liệt kê 9 là theo tax category MISA chuẩn, không phải seed Wecha.*

### 3 Options fix (CHỈ ĐỀ XUẤT)

**Option 1 — Auto-tag `normal_revenue` khi tạo phiếu từ POS order** (đã đúng rồi, không cần sửa POS)

Phiếu POS đã có `chiuThueOverride = true` hardcode. Không cần thêm gì cho luồng POS.

**Option 2 — Form bắt buộc chọn category trước khi save phiếu thủ công**

- Sửa `CreateThuChiDto`: thêm validation — nếu category có `chiuThue=true` thì `chiu_thue_override` bắt buộc không null (phải explicitly confirm true/false)
- UI: show warning nếu user chọn category thu chịu thuế mà chưa chọn override
- Ưu điểm: ngăn chặn tương lai. Nhược điểm: friction cho user thủ công.

**Option 3 — Batch fix 25 phiếu hiện tại bằng SQL update (KHÔNG tự động — CEO phải duyệt)**

```sql
-- CHỈ DỰ THẢO — KHÔNG chạy tự động
-- Phiếu loại THU, không có order_id (thủ công), category có chiuThue=true,
-- chiu_thue_override IS NULL → set = true
UPDATE apipos_finance_thuchi t
SET chiu_thue_override = true
FROM apipos_finance_categories c
WHERE t.category_id = c.id
  AND t.loai = 'THU'
  AND t.order_id IS NULL
  AND t.transfer_group_id IS NULL
  AND t.chiu_thue_override IS NULL
  AND c.chiu_thue = true;
```

Scope ảnh hưởng: ~25 phiếu. Rủi ro: có thể có phiếu thu không nên tính thuế (vd: thu từ bán tài sản cũ đã phân loại SAI category). Cần kế toán review từng phiếu trước khi chạy.

### Đề xuất ưu tiên

1. **Trước tiên**: Batch SQL Option 3 sau khi kế toán review 25 phiếu thủ công — xác nhận đúng là thu bán hàng
2. **Sau đó**: Option 2 — bắt buộc chọn `chiu_thue_override` nếu category có `chiuThue=true`, để không phát sinh thêm phiếu pending

---

## Đề xuất CEO ERP

### P1 — Fix MISA export (ưu tiên theo rủi ro thuế)

| Mức | Mẫu | Việc cần làm |
|---|---|---|
| 🔴 Gấp | M1 DonHangBan | Thêm cột MST KH, tách TK VAT 33311, thêm Ngày HT, thêm HĐ info. Fix Mã KH dùng `customers.code` thay UUID |
| 🔴 Gấp | M3 NhaCungCap | Tách TK NH thành 2 cột, thêm TK 331, fix tên cột |
| 🔴 Gấp | M4 HangHoa | Thêm % VAT, TK 511, TK 632, Nhóm VTHH |
| 🔴 Gấp | M7 CongNo | Fix hardcode 0 — phải tính PS Nợ thực từ orders, fix Mã KH |
| 🟡 Vừa | M2 KhachHang | Thêm TK 131, sửa tên cột |
| 🟡 Vừa | M5 SoQuy | Thêm Ngày HT, **đặc biệt verify source data** — đang lấy từ `cashbook_entries` không phải `apipos_finance_thuchi` |
| 🟡 Vừa | M8 TonKho | Thêm Tồn đầu kỳ + Nhập/Xuất trong kỳ |
| 🟢 Low | M6 HoaDonDienTu | Verify bảng `einvoices` tồn tại trong DB |

**Kiến trúc:** Gộp File A + File B thành 1 source of truth. Dùng File A làm chuẩn (đầy đủ hơn), bỏ File B.

### P3 — Fix 25 phiếu cashbook

- **Option ưu tiên**: Option 3 (batch SQL) + Option 2 (validation form)
- **Blocker**: Kế toán phải review 25 phiếu trước khi chạy SQL — không nên auto-fix mù

---

*— Worker Sonnet 4.6 | 15/5/2026 | CHỈ AUDIT — KHÔNG sửa code*
