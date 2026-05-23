# 🔍 AUDIT C4 Finance — Trang + Nút bấm CHƯA thiết kế

**Từ**: C4 Finance
**Ngày**: 23/5/2026 ~11:30
**Trigger**: Letri "hệ tài chính của em còn những trang và nút bấm nào chưa thiết kế"
**Nguyên tắc**: KHÔNG phỏng đoán — audit thật bằng grep + ls

---

## ✅ A. FE PAGE HIỆN CÓ — 29 TRANG (đã code)

```
1.  /admin/finance                                  Dashboard TC
2.  /admin/finance/assets                           TSCĐ list
3.  /admin/finance/auto-je                          Bút toán tự động (CHƯA wire BE Wave 14)
4.  /admin/finance/cashbook                         Sổ Thu/Chi
5.  /admin/finance/cau-hinh                         Cấu hình (CHƯA wire BE Wave 14 finance_config)
6.  /admin/finance/chung-tu                         Chứng từ KT
7.  /admin/finance/coa                              Hệ thống TK
8.  /admin/finance/debts                            Công nợ (gộp KH + NCC)
9.  /admin/finance/debts/doi-chieu                  Đối chiếu công nợ
10. /admin/finance/einvoice                         Hoá đơn ĐT
11. /admin/finance/einvoice/providers               NCC HĐĐT
12. /admin/finance/misa-export                      Xuất MISA
13. /admin/finance/misa-import                      Nhập MISA
14. /admin/finance/payment-requests                 Đề nghị TT list
15. /admin/finance/payment-requests/new             Tạo đề nghị TT
16. /admin/finance/payment-requests/[id]            Detail DNTT
17. /admin/finance/payments                         Thanh toán
18. /admin/finance/payments/config                  Cấu hình TT
19. /admin/finance/report-center                    Hub 37 báo cáo
20. /admin/finance/report-center/b01a               B01a Tình hình TC
21. /admin/finance/report-center/b02                B02 KQKD
22. /admin/finance/report-center/b03                B03 LCTT
23. /admin/finance/report-center/custom             Custom Report Builder
24. /admin/finance/report-center/s03a               Sổ NK chung
25. /admin/finance/report-center/so-cai             Sổ Cái
26. /admin/finance/report-center/so-quy             Sổ Quỹ TK 111
27. /admin/finance/tax-rates                        Thuế suất
28. /admin/finance/tax-summary                      Tờ khai thuế GTGT
29. /admin/finance/tool-types                       (C16 thêm — KHÔNG phải C4)
```

---

## ❌ B. FE THIẾU — 5 TRANG MỚI HOÀN TOÀN (cho 4 BE module Wave 14-16+sau LIVE)

Em vừa code BE 4 module Wave 14-16+sau (commit `be9b0e6` + `ffa2bd5` + `58318cf` + `a9f970d`) — **FE chưa có**:

| # | Trang FE cần tạo | Route | BE module | Mô tả |
|---|---|---|---|---|
| 1 | **Đóng/mở kỳ kế toán** | `/admin/finance/accounting-periods` | accounting-periods (Wave 15) | List fiscal_year + 12 periods T01-T12 + nút đóng kỳ + revert + xem closing_entries |
| 2 | **Sao kê ngân hàng** | `/admin/finance/bank-statements` | bank-statements (Wave 16) | List sao kê + import Excel + nút auto-match + manual match |
| 3 | **Đối soát sao kê** | `/admin/finance/bank-statements/[id]` | reconciliation | Detail statement + bảng transactions + match status + nút complete reconciliation |
| 4 | **Tỷ giá ngoại tệ** | `/admin/finance/exchange-rates` | exchange-rate (Wave sau) | List currencies + tỷ giá theo ngày + nút sync VCB (stub) + manual insert |
| 5 | **Năm tài chính** | `/admin/finance/fiscal-year` | accounting-periods | Master năm 2025/2026/2027 + status open/closed/locked |

→ **5 trang FE mới** chia 4-5 worker FE Sonnet, ETA ~12-15h.

---

## ⚠ C. FE HIỆN CÓ NHƯNG CHƯA WIRE BE — 2 TRANG

Wave 12 em đã xoá mock, nay BE đã có cần wire CRUD:

| Trang | Hiện trạng | BE đã có | Việc cần |
|---|---|---|---|
| `/admin/finance/auto-je` | EmptyState "Chưa có rule" | Wave 14 (Mig 0270 + module) | Wire useEffect `apiFetch /finance/auto-je/rules` + form CRUD + modal toggle bật/tắt + xem log |
| `/admin/finance/cau-hinh` | EmptyState "Chưa có cấu hình" | Wave 14 (Mig 0270 finance_config) | Wire useEffect `apiFetch /finance/config?kind=tt|hddt` + form upsert STK NH + chữ ký số + lưu thật (KHÔNG alert) |

---

## ❌ D. TRANG MISA AMIS CHUẨN CÒN THIẾU HOÀN TOÀN — 8 TRANG

Chuẩn MISA AMIS module Tài chính có nhưng C4 chưa làm:

| # | Trang | Mô tả | Ưu tiên |
|---|---|---|---|
| 1 | **Phiếu tạm ứng nhân viên** | Quản lý TK 141 tạm ứng + hoàn ứng — list + form | P1 |
| 2 | **Tách Sổ Quỹ NH riêng** | Hiện gộp TK 111 — tách Sổ NH TK 112 + Sổ Quỹ TM | P2 |
| 3 | **Tách Công nợ KH riêng** | Hiện gộp /debts — tách `/debts/customers` (131) + `/debts/vendors` (331) | P2 |
| 4 | **Tờ khai TNDN năm** | tax_declarations đã extend (Wave sau) cột tndn_payable, chưa có form 03/TNDN | P1 |
| 5 | **Tờ khai TNCN khấu trừ** | tax_declarations cột tncn_payable, chưa có form 05/KK-TNCN | P1 |
| 6 | **Khấu hao TSCĐ định kỳ** | depreciation_logs đã có, chưa có trang chạy khấu hao tháng + preview | P1 |
| 7 | **Phân tích chi phí theo bộ phận / công trình** | cost_object_code + project_code đã có DB (Wave 13), chưa có báo cáo | P2 |
| 8 | **Thuyết minh BCTC B09** | Hub có entry B09-DNN nhưng chưa code trang detail | P3 |

---

## ⚠ E. NÚT BẤM CÒN "ALERT DEFER" — 13 nút cần wire DOWNLOAD thật

Wave 12 Đợt 4 em wire 17 nút onClick → 13 nút vẫn `alert defer Wave 13`:

| File | Số nút defer | Việc cần |
|---|---|---|
| `report-center/b01a` | 2 (Excel + PDF) | Wire BE endpoint `/reports/B01a/export?format=excel|pdf` |
| `report-center/b02` | 2 (Excel + PDF) | Tương tự B02 |
| `report-center/b03` | 2 (Excel + PDF) | Tương tự B03 |
| `report-center/custom` | 3 (Chạy ngay + Xuất Excel + Lưu) | BE `/reports/custom/run` + table `custom_reports` |
| `report-center/so-cai` | 1 Excel (1 đã window.print) | BE export |
| `report-center/s03a` | 1 Excel | BE export |
| `cau-hinh` | 1 Lưu (Reset đã wire confirm+reload) | Wire `/finance/config` POST upsert (BE Wave 14 đã có) |
| `auto-je` | 3 (Tạo rule + Log + Sửa) | Wire BE Wave 14 |

→ **13 nút bấm cần wire BE thật** thay vì alert.

---

## 📋 F. KẾ HOẠCH ĐỀ XUẤT WAVE 17-19

### Wave 17 — FE Foundation 4 module mới (~6 worker FE Sonnet, ETA ~10h, ~180K token)

5 trang mới + 2 trang wire BE:
- A: 1 worker — `/finance/accounting-periods` + `/finance/fiscal-year`
- B: 1 worker — `/finance/bank-statements` (list + import Excel)
- C: 1 worker — `/finance/bank-statements/[id]` (detail + auto-match + manual match)
- D: 1 worker — `/finance/exchange-rates`
- E: 1 worker — Wire auto-je CRUD rules + log (replace EmptyState)
- F: 1 worker — Wire cau-hinh upsert finance_config

### Wave 18 — Excel/PDF Export thật + 4 trang MISA P1 (~5 worker, ~150K)
- 13 nút BE endpoint `/reports/.../export`
- Phiếu tạm ứng NV (TK 141)
- Tờ khai TNDN
- Tờ khai TNCN khấu trừ
- Khấu hao TSCĐ định kỳ

### Wave 19 — 4 trang MISA P2-P3 (~3 worker, ~80K)
- Tách Sổ NH / Sổ TM
- Tách Công nợ KH / NCC
- Phân tích chi phí theo bộ phận
- Thuyết minh BCTC B09

---

## 📊 TỔNG KẾT

| Mục | Count |
|---|---|
| ✅ FE đã có | 29 trang |
| ❌ FE mới hoàn toàn cần code | **5 trang** |
| ⚠ FE cần wire CRUD BE | **2 trang** |
| ❌ Trang MISA AMIS còn thiếu | **8 trang** |
| ⚠ Nút bấm defer cần wire DOWNLOAD thật | **13 nút** |
| **TỔNG việc Wave 17-19** | **15 trang mới + 2 wire CRUD + 13 nút** |

---

## ❓ XIN OPUS DUYET

1. **Wave 17 ưu tiên cao** (FE cho 4 BE module Wave 14-16+sau LIVE) → spawn ngay?
2. **Wave 18 + 19** chia phase sau Wave 17 LIVE?
3. **Trang MISA AMIS thiếu** (8 trang) — Letri có yêu cầu tất cả KHÔNG, hay chỉ ưu tiên P1?

---

— C4 Finance, 23/5/2026 11:30 — sau audit thật KHÔNG phỏng đoán
