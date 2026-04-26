# MISA AMIS Excel Format Spec

## 1. Tổng quan
MISA AMIS Kế Toán là phần mềm kế toán chuẩn Việt Nam. Wecha hỗ trợ xuất Excel theo template chuẩn để đồng bộ dữ liệu.

**Link hỗ trợ:** https://help.amis.misa.vn/

---

## 2. 8 Loại template MISA AMIS

| # | Template | Cột chính |
|---|----------|----------|
| 1 | **Đơn hàng bán** | Số CT, Ngày, Mã KH, Tên KH, Mã hàng, SL, Đơn giá, VAT %, Tổng, Diễn giải, TK Nợ 131, TK Có 511/33311 |
| 2 | **Danh mục KH** | Mã KH, Tên, MST, Địa chỉ, SĐT, Email, Loại (Cá nhân/Doanh nghiệp), Hạn mức nợ, Dư đầu kỳ |
| 3 | **Danh mục NCC** | Mã NCC, Tên, MST, Địa chỉ, SĐT, TK ngân hàng, Hạn mức nợ |
| 4 | **Danh mục hàng hoá** | Mã hàng, Tên, ĐVT, Loại (152/153/155/156), Đơn giá vốn, Đơn giá bán, VAT % |
| 5 | **Sổ quỹ tiền** | Số PT/PC, Ngày, TK Nợ, TK Có, Mã đối tượng, Số tiền, Diễn giải |
| 6 | **Hoá đơn điện tử** | Số HĐ, Ký hiệu, Ngày, MST KH, Tên KH, Doanh thu chưa VAT, VAT %, VAT tiền, Tổng, Trạng thái |
| 7 | **Công nợ KH** | Mã KH, Tên, Dư đầu, Phát sinh Nợ, Phát sinh Có, Dư cuối |
| 8 | **Tồn kho snapshot** | Mã hàng, Tên, ĐVT, Kho, Tồn đầu, Nhập, Xuất, Tồn cuối, Giá vốn TB, Giá trị tồn |

---

## 3. Quy tắc format dữ liệu

| Trường | Format | Ví dụ |
|--------|--------|-------|
| Số tiền VNĐ | `#,##0` | `1,250,000` |
| Ngày | `dd/mm/yyyy` | `25/04/2026` |
| Mã code | VIẾT HOA, không dấu, không khoảng | `KH001`, `NCC_001` |
| VAT | Phần trăm `0%` hoặc `10%` | `10%`, `0%` |
| Tài khoản | TT 200/2014 (5xx, 6xx, 1xx, 3xx) | `131`, `511`, `111` |
| Số lượng | Số thập phân với dấu phẩy | `10,5` |

---

## 4. Map cột Wecha ↔ MISA AMIS

### Đơn hàng bán
```
Wecha order_id           → MISA Số CT
Wecha order_date         → MISA Ngày (dd/mm/yyyy)
Wecha customer.code      → MISA Mã KH
Wecha customer.name      → MISA Tên KH
Wecha line_item.sku      → MISA Mã hàng
Wecha line_item.qty      → MISA SL
Wecha line_item.price    → MISA Đơn giá
Wecha line_item.vat_pct  → MISA VAT %
Wecha total_amount       → MISA Tổng
Wecha notes              → MISA Diễn giải
"131"                    → MISA TK Nợ
"511"                    → MISA TK Có
```

### Danh mục KH
```
Wecha customer.code       → MISA Mã KH
Wecha customer.name       → MISA Tên
Wecha customer.tax_id     → MISA MST
Wecha customer.address    → MISA Địa chỉ
Wecha customer.phone      → MISA SĐT
Wecha customer.email      → MISA Email
Wecha customer.type       → MISA Loại (Cá nhân/Doanh nghiệp)
Wecha customer.credit_limit → MISA Hạn mức nợ
0                         → MISA Dư đầu kỳ
```

---

## 5. API Endpoints Wecha

**Xuất dữ liệu:**
```
GET /api/excel-export/<entity>?format=misa-amis&start_date=&end_date=&warehouse_id=
```

**Nhập dữ liệu:**
```
POST /api/excel-import/<entity>
Content-Type: multipart/form-data
```

---

## 6. UI Pages

- **Xuất:** `/admin/finance/misa-export`
- **Nhập:** `/admin/finance/misa-import`

---

## 7. Workflow: Cuối tháng kế toán

1. Vào **Wecha** → `/admin/finance/misa-export`
2. Chọn loại dữ liệu (đơn hàng, tồn kho, v.v.)
3. Chọn khoảng ngày
4. Tải 8 file Excel (tương ứng 8 template)
5. Mở **MISA AMIS** → Tệp → Nhập dữ liệu từ Excel
6. Chọn template tương ứng
7. Hệ thống auto map cột (review lại)
8. Xác nhận → MISA tự ghi sổ kế toán

---

## 8. Lưu ý quan trọng

- **Mã đối tượng đồng bộ:** KH001 ở Wecha = KH001 ở MISA (bắt buộc)
- **MST khách hàng:** Nếu chưa có → để trống (MISA chấp nhận)
- **VAT %:** Phải khớp cấu hình thuế trong MISA (thường 0%, 5%, 10%)
- **Tài khoản:** Phải hợp lệ theo TT 200/2014 của Bộ Tài chính
- **Định kỳ đồng bộ:** Tuần hoặc tháng (theo quy định Letri)
- **Kiểm tra dữ liệu:** Trước nhập vào MISA, kiểm tra:
  - Không có mã KH/NCC trùng lặp
  - Ngày hợp lệ (không từng tương lai)
  - Số tiền dương
  - Mã tài khoản hợp lệ

---

## 9. Ví dụ file xuất (Excel)

**Sheet: Đơn hàng bán**

| Số CT | Ngày | Mã KH | Tên KH | Mã hàng | SL | Đơn giá | VAT % | Tổng | Diễn giải | TK Nợ | TK Có |
|-------|------|-------|--------|---------|----|---------| ------|------|-----------|-------|-------|
| DH001 | 25/04/2026 | KH001 | Công ty ABC | HH001 | 10 | 100,000 | 10% | 1,100,000 | Bán hàng | 131 | 511 |
| DH002 | 26/04/2026 | KH002 | Cửa hàng XYZ | HH002 | 5 | 50,000 | 0% | 250,000 | Bán sỉ | 131 | 511 |

---

## 10. Troubleshoot

| Lỗi | Nguyên nhân | Giải pháp |
|-----|-----------|----------|
| MISA báo "Mã KH không tồn tại" | KH chưa nhập danh mục | Nhập danh mục KH trước |
| Số tiền không khớp | Format currency sai | Đổi sang `#,##0` |
| Ngày không nhận | Format ngày sai | Dùng `dd/mm/yyyy` |
| VAT % không hợp lệ | % không cấu hình trong MISA | Kiểm tra cài đặt thuế |

---

**Tài liệu cập nhật:** 2026-04-25
