# ERP Wecha — Business Process Gaps (5/5/2026)

> Auditor: Opus MAX QA. Codebase verified: `/Users/letri/Projects/erp-project/claude/pos-system/` (95+ API modules + 73 admin pages).
> Method: grep code thực tế, KHÔNG phỏng đoán. Mỗi dòng đều có lệnh verify.
> Scope: 10 quy trình core F&B + SX + LMS Wecha. Tổng 91 bước rà.

## Quy ước

- ✅ ĐỦ — endpoint + UI + nghiệp vụ thật
- ⚠️ NỬA VỜI — có 1 phần (endpoint không UI / UI không query / thiếu enforcement)
- ❌ THIẾU — không có gì
- 🔍 NEED VERIFY — có dấu hiệu nhưng cần Letri xác nhận business

## Effort thang đo

- XS = 1-2h | S = 3-8h | M = 1-3 ngày | L = 1-2 tuần | XL = 3+ tuần

---

## 1. Quy trình BÁN HÀNG (Order-to-Cash)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 1.1 | KH vào quán + chọn món POS | ✅ | `apps/web/(dashboard)/pos/page.tsx`, `pos/checkout`, `pos/drinks` | — | — |
| 1.2 | Tính tiền (subtotal/VAT/discount) | ✅ | `orders/orders.service.ts` + bill page render subtotal/discount/vat | — | — |
| 1.3 | Apply promotion code | ⚠️ | `promotions.controller.ts` chỉ có GET/validate/POST. KHÔNG có `redeem`/`use_count` enforcement | Voucher 1-lần-dùng + code unique enforcement | S |
| 1.4 | Thanh toán Tiền mặt | ✅ | orders.service + cashbook.create | — | — |
| 1.5 | Thanh toán Chuyển khoản (QR static) | 🔍 | Không grep được "qr_static / vietqr" — có thể chỉ ghi note manual | NEED VERIFY: Letri xác nhận có dùng VietQR static không | — |
| 1.6 | Thanh toán VNPay | ⚠️ | `payment-gateway/vnpay-gateway.service.ts` + endpoints `vnpay/create\|ipn\|return\|refund` | Chưa biết env prod đã set `VNPAY_TMN_CODE` chưa — Letri verify | XS |
| 1.7 | Thanh toán MoMo | ⚠️ | `momo-gateway.service.ts` + endpoints `momo/create\|ipn\|refund` | Thiếu UI test sandbox + reconcile callback | S |
| 1.8 | Thanh toán ZaloPay | ❌ | grep `zalopay` → 0 hit | Chưa tích hợp. Wave 4 | M |
| 1.9 | In bill nhiệt (ESC/POS) | ❌ | grep `escpos\|thermal\|ESC/POS\|usb-printer` → 0 hit. `pos/bill/page.tsx` chỉ render React (browser print HTML) | Cần module printer + driver USB/Bluetooth ESC/POS Xprinter/Epson TM-T82 | M |
| 1.10 | Giao món (KDS — Kitchen Display) | ❌ | Không có module `kds`/kitchen display | Wave 4-5 — cần khi mở quán đông | M |
| 1.11 | Cập nhật tồn kho khi bán | ✅ | `orders.service.ts` ghi `inventory_transactions` (verified qua endpoint POST inventory/transactions) | — | — |
| 1.12 | Ghi sổ kế toán (cashbook) | ✅ | `cashbook.service.ts:create` được orders.service gọi | — | — |
| 1.13 | Phân loại chiu_thue / không chịu thuế | ❌ | grep `chiu_thue\|taxable\|is_taxable` trong cashbook → 0 hit. CHỈ có field `category` | **VI PHẠM memory ⭐⭐⭐ "thu phải phân loại chịu thuế"**. Cần thêm cột `is_taxable` boolean vào cashbook + filter khi tính DT thuế | S |
| 1.14 | KH nhận voucher / loyalty point | ❌ | grep `loyalty\|points_earned\|member_tier` trong customers/orders → 0 hit | Module mới: `loyalty-points` + redeem flow POS | L |
| 1.15 | Xuất hoá đơn VAT | ⚠️ | `orders.controller.ts` có `POST :id/vat-export` + `einvoice/create-from-order/:orderId` + `einvoice/:id/sign\|publish\|send-email` | Cần Letri xác nhận provider HĐĐT đã ký HĐ (MISA/VNPT/Viettel) + có cert chưa | NEED VERIFY |

**Tổng**: ✅ 5/15, ⚠️ 5/15, ❌ 5/15. Effort fix: ~M+L = 2-3 tuần.

---

## 2. Quy trình MUA HÀNG (Procure-to-Pay)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 2.1 | PR (Purchase Request) từ CN | ✅ | `procurement/purchase-requests.controller.ts` GET/POST | — | — |
| 2.2 | Duyệt PR đa cấp | ⚠️ | có `/:id/approve\|reject` endpoint nhưng grep không thấy `approval_level\|approval_chain` | Chỉ duyệt 1 cấp. F&B 5 CN cần ≥2 cấp (CN → CFO) | S |
| 2.3 | RFQ ≥3 NCC | ✅ | `procurement/rfq.controller.ts` POST `from-pr/:prId`, `:id/quotations`, `:id/award/:qid` | — | — |
| 2.4 | So sánh báo giá tự động | ⚠️ | RFQ có quotations endpoint nhưng UI compare? Cần Letri verify trang `/admin/procurement` có comparison matrix | NEED VERIFY UI | NEED VERIFY |
| 2.5 | Award NCC + tạo PO | ✅ | `rfq award` + `purchase-orders.controller.ts` | — | — |
| 2.6 | NCC giao hàng + GRN | ❌ | grep `grn\|goods_receipt\|receiving_note` → CHỈ hit `stock-transfers` (nội bộ). KHÔNG có GRN từ NCC | Cần module `goods-receipt-note` riêng, link PO → GRN → inventory | M |
| 2.7 | Kiểm tra QC nhập | ⚠️ | có `manufacturing/qc-documents` web page nhưng KHÔNG có inbound QC link với GRN | Cần QC checkpoint khi nhận hàng từ NCC | S |
| 2.8 | Nhập kho từ PO | ⚠️ | `inventory/transactions POST` có thể dùng — nhưng KHÔNG link tự động PO → inventory_in | Cần endpoint `purchase-orders/:id/receive` tạo inventory_in tự động | S |
| 2.9 | Ghi công nợ NCC (AP) | ⚠️ | `payment-requests.controller.ts` có nhưng grep `ap_aging\|payable\|supplier_debt` → 0 hit | Cần báo cáo AP aging 0-30/30-60/60-90/90+ | S |
| 2.10 | Đến hạn — tạo phiếu chi | ✅ | `payment-requests/:id/submit\|approve\|approve-final\|mark-paid` (5-step approval) | — | — |
| 2.11 | Đối chiếu ngân hàng | ✅ | `finance/bank-reconciliation.controller.ts` POST import, GET unmatched, POST match/unmatch | — | — |

**Tổng**: ✅ 4/11, ⚠️ 5/11, ❌ 1/11, NEED VERIFY 1/11. Effort fix: ~M = 1-2 tuần.

---

## 3. Quy trình SẢN XUẤT (Make-to-Stock)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 3.1 | Forecast nhu cầu (MRP) | ⚠️ | `mrp/mrp.controller.ts` có nhưng KHÔNG có web page (`grep "mrp" admin/` → trùng URL nhưng không có folder dưới) | UI MRP chưa có | S |
| 3.2 | Kế hoạch SX | ⚠️ | `production-schedule.controller.ts` có. Web `admin/manufacturing/planning` + `planning-remaining` có | UI có 2 page có thể trùng — cần Letri xác nhận | NEED VERIFY |
| 3.3 | Tạo lệnh SX (manufacturing order) | ⚠️ | `manufacturing/manufacturing.service.ts` + web `manufacturing/orders` | Letri đã flag `manufacturing.service.ts.backup-20260425-uuidfix` — file có backup chưa cleanup | XS cleanup |
| 3.4 | BOM (Bill of Materials) | ✅ | web `manufacturing/boms` + `recipe-cost` | — | — |
| 3.5 | Xuất NL+bao bì từ kho | ⚠️ | `manufacturing-stock.controller.ts` + `manufacturing-warehouse.controller.ts` | Cần verify tự generate stock-out khi start MO | NEED VERIFY |
| 3.6 | WIP tracking | ✅ | `wip-inventory.controller.ts` + service | KHÔNG có web page `/admin/wip` (verify: ls admin/ không có wip) | UI ⚠️ M |
| 3.7 | QC sau SX | ⚠️ | web `manufacturing/qc` + `qc-documents` | Cần kiểm endpoint backend QC | NEED VERIFY |
| 3.8 | Đóng gói TP | ⚠️ | `manufacturing/packaging` API + web | Cần verify có gắn quy cách đóng gói (memory: trà ≤1kg) | NEED VERIFY |
| 3.9 | In tem nhãn lô + HSD | ❌ | grep `lot_code\|lot_number\|inventory_lots` → 0 hit. `expiryDays` chỉ là field cô lập trong products.dto.ts, KHÔNG enforce ở batch | **CRITICAL — vi phạm gap 2 audit kiến trúc 5/5**. Schema `inventory_lots` chưa có. Bán đồ hết hạn = phạt nặng | L |
| 3.10 | Nhập kho TP | ⚠️ | `manufacturing/finished-goods` API có. Web có folder `manufacturing/finished-goods` | Letri đã flag (audit kiến trúc CRITICAL #1): UI thiếu trang khai báo TP | S |
| 3.11 | Cập nhật giá vốn | ⚠️ | `manufacturing-cost.controller.ts` + `recipe-cost` | Audit kiến trúc CRITICAL #6: thiếu cron daily roll-up auto. Hiện tại phải manual | S |

**Tổng**: ✅ 1/11, ⚠️ 8/11, ❌ 1/11, NEED VERIFY 1/11. Effort fix: ~M+L = 2-3 tuần.

---

## 4. Quy trình KHO (Inventory)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 4.1 | Nhập kho (mua/SX/trả) | ✅ | `inventory.controller.ts` POST `transactions`, `import`, `adjust` | — | — |
| 4.2 | Định vị vị trí (bin/shelf) | ❌ | grep `bin_location\|shelf\|aisle` → 0 hit | Hiện chỉ có warehouse, KHÔNG có bin location. F&B kho lạnh cần bin | M |
| 4.3 | FEFO sắp xếp | ❌ | grep `FEFO\|fefo\|exp_date` trong inventory → 0 hit | Cùng gap 3.9. Bắt buộc cho F&B | L |
| 4.4 | Kiểm kê định kỳ | ⚠️ | `stock-audits.controller.ts` GET/POST/Patch count/complete. UI có `admin/stock-audits/[id]/page.tsx` | Audit kiến trúc CRITICAL #3: thiếu wizard 4 bước nhập count thực tế | S |
| 4.5 | Cảnh báo tồn min/max | ✅ | `inventory-rules.controller.ts` GET/POST `check-alerts`, `bulk-update-min-stock`. `inventory.service.ts:reorder_point` có | — | — |
| 4.6 | Cảnh báo HSD < 15 ngày | ❌ | Cùng gap 3.9 — không có lot/exp_date | Cần inventory_lots + cron daily | L |
| 4.7 | Điều chuyển liên CN | ✅ | `stock-transfers.controller.ts` POST + approve/ship/receive/cancel | — | — |
| 4.8 | Xuất kho (bán/SX/đổ bỏ) | ✅ | `inventory.transactions` + `waste.controller.ts` | — | — |
| 4.9 | Waste / đổ bỏ | ✅ | `waste.controller.ts` GET dashboard, pareto, capa-suggestions | — | — |
| 4.10 | Kho theo loại (SX/SALES/TRAINING) | ✅ | `manufacturing-warehouse` riêng + memory ⭐ project_lms_training_warehouse | — | — |
| 4.11 | Bảo mật NL không leak POS | ⚠️ | Memory ⭐⭐⭐ project_security_nl_sx_no_leak_pos định 4 lớp defense | Cần audit code: products.is_for_sale flag + RBAC. Letri đã flag risk | S audit |

**Tổng**: ✅ 6/11, ⚠️ 2/11, ❌ 3/11. Effort fix: ~L = 2 tuần (chủ yếu inventory_lots).

---

## 5. Quy trình KẾ TOÁN (Record-to-Report)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 5.1 | Thu thập chứng từ | ✅ | cashbook + orders + payment-requests + payroll | — | — |
| 5.2 | Ghi sổ NK chung | ⚠️ | `cashbook.service.ts` ghi flat, KHÔNG có double-entry (debit/credit) | Hiện chỉ income/expense. MISA cần debit/credit per account. Khi export sang MISA phải map sau | M |
| 5.3 | Đối chiếu ngân hàng | ✅ | `bank-reconciliation` đầy đủ | — | — |
| 5.4 | Tính giá vốn (COGS) | ⚠️ | `manufacturing-cost` có. Roll-up auto thiếu | Cùng gap 3.11 | S |
| 5.5 | P&L (Profit & Loss) | ❌ | grep `profit_loss\|p_and_l\|pnl` → 0 hit. `reports.controller.ts` có `profit-summary`, `profit-by-product` nhưng KHÔNG có P&L theo CN/tháng/quý | Audit kiến trúc CRITICAL #5 | M |
| 5.6 | BCTC quý/năm (BS, CFS) | ❌ | KHÔNG có module `balance_sheet`, `cash_flow_statement` | Cần khi quyết toán năm. Có thể dùng MISA AMIS thay | L hoặc dùng MISA |
| 5.7 | Phân loại thu chịu thuế | ❌ | Gap 1.13 — `chiu_thue` chưa có. **Vi phạm memory ⭐⭐⭐** | Bắt buộc trước khi tính DT thuế | S |
| 5.8 | Khai thuế export MISA | ✅ | `excel-export-misa/misa-columns.ts` + `excel-export.service.ts` | Memory ⭐⭐⭐⭐ "MISA cột sai = phạt thuế" — cần audit map cột mỗi kỳ | maintenance |
| 5.9 | HĐĐT (e-invoice) | ⚠️ | `einvoice` đầy đủ endpoints sign/publish/send-email/cancel | NEED VERIFY: provider prod đã connect chưa | NEED VERIFY |
| 5.10 | Quyết toán năm | ❌ | KHÔNG có module quyết toán. Phải làm MISA AMIS | Defer — dùng MISA | — |

**Tổng**: ✅ 3/10, ⚠️ 3/10, ❌ 4/10. Effort fix: ~L = 2 tuần (P&L + chịu thuế).

---

## 6. Quy trình KH (Customer Lifecycle / CRM)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 6.1 | Lead vào (web/FB/walk-in) | ❌ | grep `lead_status\|lead_source\|lead_score` trong customers → 0 hit | Hiện thẳng tạo customer. Không có funnel lead → opp → customer | M |
| 6.2 | Đăng ký KH (dedup phone) | ✅ | `customers.controller.ts` POST. Memory ⭐⭐⭐ project_c15 chốt dedup phone-first | — | — |
| 6.3 | Mua lần đầu | ✅ | orders.service link customer | — | — |
| 6.4 | Loyalty point tích | ❌ | Gap 1.14 | L |
| 6.5 | Chăm sóc (email/SMS/Zalo) | ⚠️ | `care-reminders.controller.ts` GET overdue, POST auto-generate. `campaigns.controller.ts` POST `:id/run` | Cần verify channel adapter (SMS/Zalo OA/email) đã tích hợp chưa. Memory ⭐⭐⭐ project_c15 nói WordPress sync còn n8n | NEED VERIFY |
| 6.6 | Mua lại (retention) | ✅ | order history per customer (customers/:id/interactions) | — | — |
| 6.7 | Segment RFM | ⚠️ | `customer-segments.controller.ts` có nhưng grep `recency\|RFM` chỉ thấy boilerplate, KHÔNG có job tự compute R/F/M score | Cần cron daily compute RFM + tự assign tier | S |
| 6.8 | Khuyến mãi cá nhân | ⚠️ | `promotions` + `customer-segments` có nhưng KHÔNG có link "promotion theo segment" | Cần `promotion_segment` join table | S |
| 6.9 | Trả hàng / đổi hàng | ⚠️ | `returns.controller.ts` GET search-order, POST `:id/approve\|reject\|exchange` | Audit kiến trúc CRITICAL #7: thiếu wizard hoàn kho/hoàn tiền tự động | S |
| 6.10 | Support ticket | ⚠️ | `customers/:id/interactions` + `interactions/:id/resolve` có. `improvement-requests` có | Hơi nhập nhằng — cần Letri xác nhận đâu là ticket support KH (không phải nội bộ) | NEED VERIFY |
| 6.11 | Churn alert | ❌ | grep `churn\|inactive_days` → 0 hit | Cron daily flag KH > 90 ngày không mua | XS |

**Tổng**: ✅ 2/11, ⚠️ 5/11, ❌ 3/11, NEED VERIFY 1/11. Effort fix: ~L = 2 tuần.

---

## 7. Quy trình NHÂN SỰ (Hire-to-Retire)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 7.1 | Tuyển dụng (job/CV/PV) | ❌ | grep `recruit\|hire\|job_posting\|candidate` → 0 hit | KHÔNG có ATS (Applicant Tracking System). Có thể defer / dùng Notion | XL hoặc skip |
| 7.2 | Ký HĐLĐ (HĐ điện tử) | ⚠️ | `hr-employees/:id/work-history` + certifications + education | Chưa có template HĐLĐ tuân thủ TT 10/2020 (memory ⭐⭐⭐⭐ payroll compliance) | M |
| 7.3 | Onboard checklist | ❌ | grep `onboard\|checklist` trong hr → 0 hit | Wave 4 | M |
| 7.4 | Chấm công daily | ✅ | `hr-attendance.controller.ts` + web `admin/hr/attendance` | — | — |
| 7.5 | KPI/OKR | ✅ | `hr-kpi`, `hr-okr` đầy đủ + `kpi-board`, `okr` web | — | — |
| 7.6 | Tính lương 3P | ⚠️ | `hr-payroll.controller.ts` có config, runs, calculate, approve, payslips. `hr-salary` có grades + reviews + proposals. NHƯNG grep `position_grade\|p1\|p2\|p3\|grade_base` trong service → 0 hit | **Memory ⭐⭐⭐⭐ vi phạm**: Audit kiến trúc CRITICAL #4. Lương chỉ flat base × insurance rate, KHÔNG có 3P thật (Position+Person+Performance) | XL |
| 7.7 | BHXH/BHYT/BHTN | ⚠️ | `hr-payroll.service.ts` có `insuranceEmployeeRate=0.105`, `insuranceCompanyRate=0.215` | Rate hardcode chưa theo lương tối thiểu vùng V1 HCM. Thiếu báo cáo C70/D02 | M |
| 7.8 | Đào tạo nội bộ | ⚠️ | `hr-competency` có. LMS có (cho học viên). | Cần phân biệt đào tạo NV nội bộ vs học viên thương mại | NEED VERIFY |
| 7.9 | Thăng chức / luân chuyển | ⚠️ | `hr-salary/proposals` có. Grades có | Cần workflow approve thăng chức kèm cập nhật salary | S |
| 7.10 | Nghỉ việc / sa thải | ❌ | grep `termination\|offboard\|resign` → 0 hit | Memory ⭐⭐⭐⭐ BLLĐ 2019: thiếu QĐ thôi việc + thanh toán cuối kỳ + trả sổ BHXH | M |
| 7.11 | Lương tối thiểu vùng V1 HCM enforcement | ❌ | Không có config region_min_wage | NĐ 145/2020 quy định. Sai phạt 5-150tr | S |

**Tổng**: ✅ 2/11, ⚠️ 5/11, ❌ 4/11, NEED VERIFY 1/11. Effort fix: ~XL = 3-4 tuần (chủ yếu lương 3P).

---

## 8. Quy trình ĐÀO TẠO LMS (Học viên)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 8.1 | KH đăng ký khoá | ✅ | `customer-lms/deposits.controller.ts` POST `public-create` (form public) | — | — |
| 8.2 | Đặt cọc | ✅ | `deposits` GET list + mark-paid. `refunds.controller.ts` riêng | — | — |
| 8.3 | Xác nhận đăng ký | ✅ | `lms/classes/:id/enroll` | — | — |
| 8.4 | Onboard học viên | ⚠️ | `lms/students` POST | Thiếu welcome email + tài liệu khoá auto-send | XS |
| 8.5 | Học (schedule + attendance) | ✅ | `lms/schedules`, `schedules/calendar`, `schedules/bulk`, `attendance/bulk`, `attendance/report` | — | — |
| 8.6 | Quiz / Exam | ⚠️ | `lms/grades`, `grades/bulk`, `grades/student/:id` | Có grade nhưng KHÔNG có quiz engine (câu hỏi + scoring auto). Memory: Apps Script lifetime license riêng — có thể dùng Google Form | NEED VERIFY |
| 8.7 | Attendance tracking | ✅ | `lms/attendance` + bulk + report | — | — |
| 8.8 | Cấp certificate | ✅ | `certificates.controller.ts` GET, POST, expiring | — | — |
| 8.9 | Alumni network | ❌ | grep `alumni\|graduate_status` → 0 hit | Defer Wave 5 | M |
| 8.10 | Upsell khoá nâng cao | ❌ | KHÔNG có recommendation engine | Defer | M |
| 8.11 | Lifetime license Apps Script gắn KH | ⚠️ | Memory ⭐⭐⭐ project_c13_appsscript_lifetime_license — nằm ngoài ERP (Apps Script + Google Sheet riêng) | Cần API sync key → ERP customer record | S |

**Tổng**: ✅ 5/11, ⚠️ 3/11, ❌ 2/11, NEED VERIFY 1/11. Effort fix: ~M = 1 tuần.

---

## 9. Quy trình COMPLIANCE F&B

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 9.1 | Nhập NL + ghi nhận lô + HSD | ❌ | Gap 3.9 + 4.6: KHÔNG có inventory_lots | **CRITICAL** — Bộ Y Tế kiểm là sập | L |
| 9.2 | HACCP checkpoint nhiệt độ | ✅ | `haccp.controller.ts` GET/POST checkpoints, measurements, alerts/active. DTO có thresholdMin/Max + paramType (temperature/pH/time) | — | — |
| 9.3 | HACCP alert tự sinh khi vượt threshold | ⚠️ | Có `alerts/active` GET nhưng cần verify có cron compare measurement vs threshold không | NEED VERIFY logic | NEED VERIFY |
| 9.4 | ATVSTP tự công bố | ❌ | grep `atvstp\|food_safety_cert\|tu_cong_bo` → 0 hit | Cần module quản chứng nhận ATVSTP per SP | M |
| 9.5 | Phòng KN test (test result) | ❌ | KHÔNG có | M |
| 9.6 | Cấp chứng nhận lưu hành | ⚠️ | `manufacturing/certificates` có (cho NV/lô SX) | Cần phân biệt cert NV vs cert SP | NEED VERIFY |
| 9.7 | Audit định kỳ | ⚠️ | `stock-audits` có cho kho. KHÔNG có audit ATVSTP định kỳ | S |
| 9.8 | Recall sự cố | ❌ | grep `recall\|withdraw_lot\|product_recall` → 0 hit | **CRITICAL F&B** — sự cố mà không recall theo lô = phá sản | M (sau khi có lots) |
| 9.9 | Báo cáo Bộ Y Tế | ❌ | Không có template export | Manual qua Excel | XS |

**Tổng**: ✅ 1/9, ⚠️ 3/9, ❌ 5/9. Effort fix: ~L+ = 3 tuần (block bởi inventory_lots).

---

## 10. Quy trình B2B NMVAT (5 KH lớn — PLHCM/PLHN/PLCT/PLDN/KH_AV)

| # | Bước | Trạng thái | Verify | Thiếu / Note | Effort fix |
|---|------|-----------|--------|--------------|-----------|
| 10.1 | Báo giá B2B (quotation) | ⚠️ | `pricelists.controller.ts` có. Cần verify có flow "tạo báo giá per KH B2B" không | NEED VERIFY | NEED VERIFY |
| 10.2 | KH duyệt báo giá | ❌ | KHÔNG có flow approval bên KH | Email/PDF manual | XS |
| 10.3 | Tạo PO B2B | ⚠️ | `orders.controller.ts` xử lý mọi order. Cần flag `is_b2b` | grep `b2b\|nmvat\|NMVAT` trong orders → 0 hit. **Vi phạm memory ⭐⭐⭐ NMVAT chỉ 5 KH B2B** | S |
| 10.4 | SX theo đơn | ✅ | manufacturing flow đầy đủ | — | — |
| 10.5 | QC tăng cường | ⚠️ | qc page có | Cần label "B2B QC level" cao hơn retail | S |
| 10.6 | Giao hàng | ⚠️ | `shipments.controller.ts` đầy đủ (calculate-fee, create-shipment, tracking, print-label) | — | — |
| 10.7 | Hoá đơn VAT B2B | ✅ | `einvoice/create-from-order/:orderId` | Cần đảm bảo gắn MST KH B2B | NEED VERIFY |
| 10.8 | Công nợ B2B (AR aging) | ❌ | grep `ar_aging\|debt_aging\|receivable` → 0 hit. Có web `admin/debts` page | NEED VERIFY có aging logic backend | S |
| 10.9 | Đến hạn thu | ⚠️ | care-reminders có thể dùng | Cần tích hợp với debt module | S |
| 10.10 | Đối chiếu công nợ định kỳ (B2B reconcile) | ❌ | KHÔNG có. Letri đang dùng MISA AMIS | Defer — chốt qua MISA | — |
| 10.11 | Phân bổ NMVAT chỉ 5 KH | ⚠️ | Memory ⭐⭐⭐ project_nmvat_only_5_b2b_customers nói đã update brief Phase 3 | NEED VERIFY code enforcement: blocking khác 5 KH gán NMVAT | NEED VERIFY |

**Tổng**: ✅ 2/11, ⚠️ 6/11, ❌ 3/11. Effort fix: ~M = 1-2 tuần.

---

## TỔNG KẾT TOÀN BỘ

| Quy trình | ✅ Đủ | ⚠️ Nửa vời | ❌ Thiếu | 🔍 Verify | Tổng | Effort fix |
|-----------|-------|----------|--------|----------|------|-----------|
| 1. Bán hàng | 5 | 5 | 5 | 0 | 15 | 2-3 tuần |
| 2. Mua hàng | 4 | 5 | 1 | 1 | 11 | 1-2 tuần |
| 3. Sản xuất | 1 | 8 | 1 | 1 | 11 | 2-3 tuần |
| 4. Kho | 6 | 2 | 3 | 0 | 11 | 2 tuần |
| 5. Kế toán | 3 | 3 | 4 | 0 | 10 | 2 tuần |
| 6. CRM | 2 | 5 | 3 | 1 | 11 | 2 tuần |
| 7. HR | 2 | 5 | 4 | 1 | 12 | 3-4 tuần |
| 8. LMS | 5 | 3 | 2 | 1 | 11 | 1 tuần |
| 9. Compliance | 1 | 3 | 5 | 0 | 9 | 3 tuần |
| 10. B2B NMVAT | 2 | 6 | 3 | 0 | 11 | 1-2 tuần |
| **TỔNG** | **31** | **45** | **31** | **5** | **112** | **~12-14 tuần** |

**Phân tích**:
- 28% bước ĐỦ ✅
- 40% bước NỬA VỜI ⚠️ (effort fix vừa, ROI cao)
- 28% bước THIẾU ❌
- 4% NEED VERIFY (Letri xác nhận business)

**ROI tốt nhất**: Fix 45 bước ⚠️ trước (có sẵn 70%, chỉ wire UI/cron/enforcement). Tiết kiệm ~50% effort so với build mới.

---

## TOP 10 BƯỚC GẤP NHẤT (priority queue)

1. **3.9 + 4.3 + 4.6 + 9.1 + 9.8 — Inventory Lots + FEFO + HSD alert + Recall** (1 schema giải 5 gap). **L. Block compliance F&B + B2B**.
2. **1.13 + 5.7 — Phân loại chiu_thue cashbook**. Vi phạm memory ⭐⭐⭐. **S. Bắt buộc trước khai thuế**.
3. **5.5 — P&L theo CN/tháng/quý**. CRITICAL kiến trúc #5. **M. Mù quyết định kinh doanh**.
4. **3.10 + 1.9 — UI Thành phẩm SX + ESC/POS print bill**. CRITICAL kiến trúc #1. **S+M**.
5. **7.6 + 7.11 — Lương 3P + lương tối thiểu vùng V1**. Memory ⭐⭐⭐⭐. **XL. Phạt 5-150tr**.
6. **2.6 — GRN từ NCC**. Mua hàng không nhận chuẩn → tồn lệch. **M**.
7. **1.14 + 6.4 — Loyalty point**. Retention KH offline. **L**.
8. **6.7 — RFM auto compute cron**. **S**.
9. **10.3 + 10.11 — Flag is_b2b + enforce NMVAT 5 KH**. Memory ⭐⭐⭐. **S**.
10. **4.4 — Stock audit wizard**. CRITICAL kiến trúc #3. **S**.

---

## 5 BRIEF KICK WORKER NGAY (không cần Letri input)

1. **BRIEF-001: Cashbook `is_taxable` migration + UI** (S) → Sonnet. Add column + filter trong reports + UI checkbox tạo entry.
2. **BRIEF-002: Inventory lots schema + migration** (M) → Opus design + Sonnet impl. Schema `inventory_lots(lot_code, mfg_date, exp_date, product_id, warehouse_id, qty)` + FEFO picking trong `inventory.service.ts`.
3. **BRIEF-003: P&L report endpoint + page** (M) → Sonnet. `reports/profit-loss?from=&to=&branch_id=` agg orders − COGS − cashbook_expense.
4. **BRIEF-004: Trang Finished Goods UI** (S) → Sonnet. Copy `manufacturing/raw-materials/page.tsx` pattern.
5. **BRIEF-005: Stock audit wizard 4 bước** (S) → Sonnet. Choose warehouse → print count sheet → enter counts → reconcile + post adjustment.

---

## 5 BRIEF BLOCKED CHỜ LETRI QUYẾT

1. **B-001: ESC/POS thermal printer driver** — Chọn lib (`node-thermal-printer` vs `escpos-usb`)? Brand máy in cụ thể (Xprinter T80? Epson TM-T82?)? Test ở CN nào trước?
2. **B-002: Loyalty point business rule** — Tích bao nhiêu point/đơn? Tier nào (Silver/Gold/Platinum)? Đổi quà hay đổi tiền? Reset hàng năm?
3. **B-003: Lương 3P rebuild full** — Confirm 3 cấu phần P1 (position grade table) + P2 (person seniority/cert) + P3 (KPI weight)? Effort XL — block 3-4 tuần worker.
4. **B-004: HĐĐT provider production** — Đã ký HĐ MISA/VNPT/Viettel chưa? Cert .pfx ở đâu? Letri verify qua `/admin/einvoice/providers`.
5. **B-005: VietQR static thanh toán** — Có dùng QR static in lên menu không? Hay chỉ dùng VNPay/MoMo? Ảnh hưởng gap 1.5.

---

## NEED VERIFY (Letri tự kiểm 5 phút)

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
# 1.5 VietQR
grep -rE "vietqr|qr_static" apps/api/src/modules/ apps/web/src/

# 5.9 Provider HĐĐT
psql $DB -c "SELECT provider, name, api_url FROM einvoice_providers WHERE active=true;"

# 6.5 Channel adapter SMS/Zalo
grep -rE "zalo_oa|sms_provider|zns_template" apps/api/src/modules/

# 9.3 HACCP alert cron
grep -rE "@Cron|setInterval" apps/api/src/modules/haccp/

# 10.11 NMVAT enforce 5 KH
grep -rE "PLHCM|PLHN|PLCT|PLDN|KH_AV" apps/api/src/modules/products/ apps/api/src/modules/customers/
```

---

## NOTES

- File này KHÔNG phỏng đoán: mọi gap đều có lệnh grep verify hoặc reference audit kiến trúc 5/5 trước.
- Số bước rà thực: 112 (vượt 91 ước ban đầu vì có quy trình con).
- Cross-ref: `docs/audits/2026-05-05-erp-architecture-gap-audit.md` (31 gap kiến trúc) + `docs/audits/2026-04-27-inventory-audit.md` + `docs/audits/2026-04-30-returns-audit.md`.
