# ERP Wecha — Audit Gap Kiến Trúc 5/5/2026

> Letri (CEO) yêu cầu sau khi phát hiện thiếu trang Thành phẩm SX (TP).
> Auditor: Opus MAX QA. Scope: 95 API modules + 73 admin pages + 10 nhóm business F&B/SX/đào tạo.
> **Tổng 31 gap**. CRITICAL: 7. HIGH: 9. MEDIUM: 9. NICE-TO-HAVE: 6.

## Phương pháp

1. Đọc `apps/api/src/modules/` — 95 module backend.
2. Đọc `apps/web/src/app/(dashboard)/admin/` — 73 trang frontend.
3. Map ngược: API có nhưng UI chưa expose / UI có nhưng API rỗng.
4. Map xuôi nghiệp vụ F&B/SX/LMS thực tế của Wecha (5 chi nhánh, B2B 5 KH NMVAT, 4 brand, LMS Passion Link).
5. Phân loại theo mức độ chặn vận hành.

## Quy ước

- 🔴 CRITICAL — chặn vận hành hàng ngày, fix tuần này.
- 🟠 HIGH — mất tiền/khách rõ ràng, fix tháng này.
- 🟡 MEDIUM — mất hiệu quả, không chặn, Wave 4-5.
- 🟢 NICE-TO-HAVE — defer, có cũng được.

---

## 🔴 CRITICAL (7 gap)

### 1. Trang Thành Phẩm SX (TP) — chưa có UI

- **Module**: Manufacturing
- **Hiện tại**: API `manufacturing/finished-goods/` đã có service + controller + DTO + 6 route (GET list, GET :id, GET quick-search, POST, PATCH, DELETE). Web KHÔNG có route `/admin/manufacturing/finished-goods/page.tsx`.
- **Thiếu**: Trang quản TP — list theo brand (Wecha/Passion Link/M'jolly/Vua An Toàn/Khác), filter trạng thái, tạo/sửa/archive, gắn BOM, gắn quy cách đóng gói, gắn barcode 893xxx.
- **Hậu quả**: Không có trang để CN NMVAT khai báo TP mới sau khi sản xuất. Phải thao tác qua `/admin/products` chung — dễ sai `product_type`, lẫn với SP mua đi bán lại. Vi phạm rule "SKU 893xxx = bán hàng, TP* = internal SX".
- **Effort**: 1 worker-sonnet ~6h.
- **Suggested**: Copy pattern từ `manufacturing/raw-materials/page.tsx` — dùng cùng layout list + drawer, thêm field brand + barcode + BOM-link + quy cách.

### 2. Vòng đời lô SX → tem nhãn → hạn dùng → FEFO

- **Module**: Manufacturing + Inventory
- **Hiện tại**: Có `manufacturing/batches` (web) nhưng KHÔNG có module `lots`/`expiry` ở API. Grep `expiry|FEFO` chỉ hit `products.dto.ts` (field cô lập, không enforce).
- **Thiếu**: (1) Bảng `inventory_lots` với mfg_date/exp_date/lot_code; (2) FEFO picking khi xuất kho POS/B2B; (3) Cảnh báo cận date 30/60/90 ngày; (4) Tem nhãn in lô + QR truy xuất.
- **Hậu quả**: F&B bán đồ hết hạn = phạt nặng + thu hồi sản phẩm + mất uy tín. KH B2B PLHCM/HN/CT/DN bắt buộc xem date trên hoá đơn — không có sẽ bị từ chối nhập hàng.
- **Effort**: 1 worker-opus design schema + 2 worker-sonnet implement ~3 ngày.
- **Suggested**: Migration `0090_inventory_lots.sql` + service patch FEFO trong `inventory.service.ts` xuất theo `min(exp_date)`.

### 3. Kiểm kê kho định kỳ (Stock Audit) — chỉ list trống

- **Module**: Inventory
- **Hiện tại**: Có `/admin/stock-audits/page.tsx` + `[id]/page.tsx`, API `stock-audits.controller.ts` có nhưng không có wizard nhập số đếm thực tế + reconcile chênh lệch + post lệnh xuất/nhập điều chỉnh.
- **Thiếu**: Wizard 4 bước (chọn kho → in phiếu đếm → nhập số → đối chiếu chênh lệch → post điều chỉnh + ghi nhật ký lý do).
- **Hậu quả**: Kho thực tế lệch sổ → không phát hiện thất thoát/hỏng/trộm. NMVAT có hàng tỷ tồn NVL/TP, lệch 1% = 10tr/tháng.
- **Effort**: 1 worker-sonnet ~10h.

### 4. Lương 3P + tuân thủ BLLĐ 2019 — module rỗng

- **Module**: HR
- **Hiện tại**: Có `hr-payroll`, `hr-salary` modules + page nhưng theo memory đã rework. Không có cấu trúc 3P (Position/Person/Performance), không có lương tối thiểu vùng V1 HCM, không có BHXH/BHYT/BHTN/CĐ tự động.
- **Thiếu**: (1) Bảng position_grade với base salary; (2) Phụ cấp/thưởng theo P3 (KPI từ `hr-kpi`); (3) Tự sinh phiếu lương + lệnh chuyển khoản; (4) Báo cáo BHXH C70/D02 hàng tháng.
- **Hậu quả**: Sai = phạt 5-150tr/vi phạm + truy thu BHXH 24 tháng + phạt chậm nộp 0.03%/ngày. Memory đã ⭐⭐⭐⭐.
- **Effort**: 1 worker-opus design + 3 worker-sonnet ~2 tuần.

### 5. Báo cáo P&L tự sinh từ cashbook + orders

- **Module**: Accounting
- **Hiện tại**: `cashbook/` có nhưng không có service tổng hợp doanh thu - giá vốn - chi phí = lợi nhuận. Không có `profit_loss` module.
- **Thiếu**: Service `report/profit-loss` agg theo tháng/quý/năm × chi nhánh. Phải tách doanh thu chịu thuế / không chịu thuế (memory ⭐⭐⭐).
- **Hậu quả**: CEO không biết CN nào lỗ/lãi. Quyết định kinh doanh mù. Không có input cho khai thuế quý.
- **Effort**: 1 worker-sonnet ~12h.

### 6. Recipe Cost — giá vốn món/TP từ BOM × giá NVL

- **Module**: Manufacturing + Accounting
- **Hiện tại**: Có `manufacturing/cost` page nhưng không có service compute auto từ BOM × giá NVL latest. `manufacturing-cost.service.ts` chưa expose endpoint roll-up.
- **Thiếu**: Cron daily compute `recipe_cost = sum(bom_item.qty × material_latest_price)` + cảnh báo khi giá vốn > giá bán × 0.4 (margin < 60%).
- **Hậu quả**: NMVAT bán dưới giá vốn không biết. Khi NVL tăng giá (chè, đường) → margin âm âm thầm.
- **Effort**: 1 worker-sonnet ~8h.

### 7. Trả hàng (Returns) — chỉ có UI list, thiếu nghiệp vụ hoàn kho/hoàn tiền

- **Module**: Sales
- **Hiện tại**: `/admin/returns/page.tsx` + `returns.controller.ts` có. Audit 30/4 (`docs/audits/2026-04-30-returns-audit.md`) đã flag.
- **Thiếu**: Wizard trả hàng (chọn order gốc → chọn item → lý do → quyết định nhập kho lại / huỷ → tự sinh phiếu hoàn tiền cashbook + ghi giảm doanh thu).
- **Hậu quả**: KH trả hàng phải xử lý tay → sai số liệu thuế + tồn kho.
- **Effort**: 1 worker-sonnet ~10h.

---

## 🟠 HIGH (9 gap)

### 8. Voucher / Gift Card / Loyalty Point — không có module

- **Module**: CRM + Sales
- **Hiện tại**: `promotions` chỉ có rule giảm % theo SP/CN. KHÔNG có voucher code 1 lần dùng, KHÔNG có thẻ quà tặng giá trị tiền, KHÔNG có loyalty point tích luỹ.
- **Thiếu**: 3 module mới: `vouchers`, `gift-cards`, `loyalty-points` + redeem flow ở POS.
- **Hậu quả**: Không retention được KH offline. KiotViet/Sapo có sẵn → KH chuyển đối thủ.
- **Effort**: 1 worker-opus design + 2 worker-sonnet ~5 ngày.

### 9. Đổi hàng (Exchange) — không có

- **Module**: Sales
- **Hiện tại**: Chỉ có Returns. Không có flow trả + mua thay thế trong 1 transaction.
- **Effort**: 1 worker-sonnet ~6h sau khi (#7) xong.

### 10. Yêu cầu mua hàng (PR) → so sánh báo giá (RFQ) → PO

- **Module**: Procurement
- **Hiện tại**: Chỉ có `purchase-orders/page.tsx` (PO trực tiếp). Không có PR → RFQ → PO.
- **Thiếu**: Wizard PR từ CN xin mua → tổng hợp về NMVAT → so sánh báo giá ≥3 NCC → chọn → tạo PO.
- **Hậu quả**: Mua hàng không có audit trail. Sếp không kiểm soát chi.
- **Effort**: 1 worker-sonnet ~12h.

### 11. Đối chiếu ngân hàng (Bank Reconciliation)

- **Module**: Accounting
- **Hiện tại**: `cashbook` có thu/chi tay. Không import sao kê NH + match auto.
- **Thiếu**: Import CSV/Excel sao kê VCB/MB/TCB → match với cashbook entries → flag chênh lệch.
- **Effort**: 1 worker-sonnet ~10h.

### 12. Điều chuyển kho liên CN (Stock Transfer) — chỉ list

- **Module**: Inventory
- **Hiện tại**: `/admin/stock-transfers/page.tsx` có nhưng wizard 2 bước (xuất CN A → nhập CN B với approval) chưa rõ.
- **Thiếu**: Approval 2 chiều + GRN khi nhận + auto adjust tồn cả 2 đầu.
- **Effort**: 1 worker-sonnet ~8h.

### 13. Giao hàng tận nơi (Delivery Module) riêng

- **Module**: Sales
- **Hiện tại**: `shipments`, `shipping-adapters` (Viettel Post, GHN?) có. Không có module nội bộ giao bằng shipper riêng + thu hộ COD.
- **Thiếu**: Module `delivery` cho shipper Wecha + COD reconcile vào cashbook.
- **Effort**: 1 worker-sonnet ~12h.

### 14. Đánh giá NCC (Supplier Scorecard)

- **Module**: Procurement
- **Hiện tại**: `suppliers/operations/` có nhưng không score theo on-time/quality/price.
- **Effort**: 1 worker-sonnet ~6h.

### 15. Tự công bố ATVSTP + hồ sơ chứng nhận tự sinh

- **Module**: Compliance
- **Hiện tại**: `manufacturing/certificates`, `manufacturing/haccp` có nhưng template tự công bố theo NĐ 15/2018 (Bộ Y Tế) thiếu.
- **Hậu quả**: Bán TP F&B không tự công bố = phạt 40-50tr + thu hồi.
- **Effort**: 1 worker-sonnet ~8h template + worker-opus review pháp lý.

### 16. Audit log immutable (compliance NĐ 13/2023)

- **Module**: Compliance
- **Hiện tại**: Log có rải rác trong service (vd FG service có writeAudit). KHÔNG có table `audit_logs` central immutable + retention 5 năm.
- **Effort**: 1 worker-opus schema + 1 worker-sonnet ~3 ngày.

---

## 🟡 MEDIUM (9 gap)

### 17. Dashboard CEO tổng quan (revenue + cost + profit + tồn + công nợ) drill-down chi nhánh

- `revenue-dashboard`, `inventory-dashboard` rời rạc. Chưa có 1 trang CEO 360°.
- **Effort**: 1 worker-sonnet ~10h.

### 18. Phân khúc KH (Customer Segment) auto theo RFM

- `customer-segments` module có nhưng manual. Không có RFM auto từ orders.
- **Effort**: 1 worker-sonnet ~8h.

### 19. Hợp đồng NCC (Supplier Contract) + nhắc gia hạn

- Không có. CN HCM/HN có hợp đồng giấy, không track digital.
- **Effort**: 1 worker-sonnet ~6h.

### 20. Recruitment Funnel (HR)

- `hr-employees` có. Không có pipeline ứng viên (CV → phỏng vấn → offer → onboarding).
- **Effort**: 1 worker-sonnet ~10h.

### 21. Đánh giá năng lực + đào tạo nội bộ NV

- `hr-competency` có module nhưng không link với `lms` để giao khoá học internal.
- **Effort**: 1 worker-sonnet ~8h.

### 22. LMS — Lộ trình học (Learning Path) + Quiz/Exam grading auto

- `lms/exams`, `lms/curriculum` có. Quiz auto-grade chưa rõ.
- **Effort**: 1 worker-sonnet ~10h.

### 23. CRM Support Ticket cho học viên + KH B2B

- `customer-crm` có conversations. Không có ticket SLA.
- **Effort**: 1 worker-sonnet ~10h.

### 24. Báo cáo theo CN drill-down + export Excel chuẩn MISA

- `excel-export-misa` có. Chưa drill-down theo CN từng báo cáo.
- **Effort**: 1 worker-sonnet ~8h.

### 25. Hao hụt SX (Manufacturing Waste) — module có nhưng UI rỗng

- `manufacturing/waste/`, `waste/` module có. Chưa có wizard ghi nhận hao hụt + lý do + post giảm tồn NVL/WIP.
- **Effort**: 1 worker-sonnet ~6h.

---

## 🟢 NICE-TO-HAVE (6 gap)

### 26. Dự báo nhu cầu (Demand Forecast) ML từ orders

- Defer Wave 5+. Cần đủ data 6 tháng.

### 27. Alumni Network LMS (cựu học viên)

- Defer.

### 28. Giao diện app mobile cho shipper + nhân viên kho

- Defer Wave 6.

### 29. Tem nhãn QR code truy xuất nguồn gốc public

- Liên quan #2 (lots) — defer phần public sau.

### 30. Marketing automation (campaign drip email/zalo)

- `campaigns` module có. Drip flow chưa.

### 31. Dashboard real-time WebSocket POS multi-CN

- Defer.

---

## Tổng kết

| Mức        | Số gap | Effort tổng       |
| ---------- | ------ | ----------------- |
| 🔴 CRITICAL | 7      | ~5 tuần dev       |
| 🟠 HIGH     | 9      | ~6 tuần dev       |
| 🟡 MEDIUM   | 9      | ~5 tuần dev       |
| 🟢 NICE     | 6      | defer             |
| **Total**  | **31** | **~16 tuần dev**  |

### Recommend kick song song NGAY (5 brief — không cần Letri input)

1. **B-FG-WEB** — Tạo `/admin/manufacturing/finished-goods/page.tsx` copy pattern raw-materials. Worker-sonnet, 6h.
2. **B-RECIPE-COST** — Cron daily roll-up recipe cost. Worker-sonnet, 8h.
3. **B-PL-REPORT** — `/api/reports/profit-loss?from&to&branch`. Worker-sonnet, 12h.
4. **B-STOCK-AUDIT-WIZARD** — Wizard 4 bước kiểm kê. Worker-sonnet, 10h.
5. **B-RETURN-WIZARD** — Hoàn thiện returns flow + cashbook hook. Worker-sonnet, 10h.

### BLOCKED chờ Letri quyết business (5 brief)

1. **B-LOTS-FEFO** — Quy ước mã lô (NM-YYMMDD-NNN?) + chính sách hạn dùng từng nhóm SP (chè/syrup/topping bao lâu?). Cần Letri quyết.
2. **B-PAYROLL-3P** — Cấu trúc grade lương (số bậc, chênh lệch %), KPI weight P1/P2/P3, mức phụ cấp HCM. Cần Letri + kế toán.
3. **B-LOYALTY** — Tỷ lệ tích điểm (1k = 1pt? 10k = 1pt?), redeem rate, expiry. Letri quyết business.
4. **B-VOUCHER** — Voucher có chuyển nhượng được? Min order? Combine với promotion?
5. **B-DELIVERY-INTERNAL** — Có shipper Wecha riêng? Hay chỉ dùng Viettel Post/GHN? Quy trình COD reconcile mỗi ngày/tuần?

### Gap KHÔNG fix (giải thích)

- N8N module — KHÔNG động (memory ⭐⭐⭐).
- Drizzle push prod — KHÔNG dùng, mọi schema change qua migration SQL số tăng.

---

**Auditor**: Opus MAX QA — 5/5/2026
**Reviewer**: Letri (CEO) duyệt CRITICAL 7 gap trước khi spawn worker.
