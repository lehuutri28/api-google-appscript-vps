# BRIEF: Financial Planning + AR/AP Aging — Implementation Plan

> Date: 2026-05-04
> Author: Worker Sonnet 4.6
> ADR: 0022
> Status: AWAITING APPROVAL (Opus CEO + kế toán Nhi + Letri)

---

## TL;DR

Xây module quản lý tài chính vận hành (AR/AP aging, budget, cash flow, bank rec) tích hợp trong ERP NestJS. **6-8 tuần**, 10 migration (0177-0186), 18 endpoint, 1 cron daily.

---

## Scope

| Module | Deliverable chính |
|--------|------------------|
| Budget Management | CRUD budget per CN/kỳ + alert vượt ngân sách |
| Cash Flow Forecast | Dự báo 30/60/90 ngày từ AR/AP data |
| AR Aging | 5 bucket + auto reminder + late fee |
| AP Aging | Tracking khoản phải trả NCC theo độ tuổi |
| Credit Limit | Hạn mức 5 KH NMVAT + block đơn khi vượt |
| Bank Reconciliation | Auto-match sao kê 5 TK NH + manual review |
| Financial Dashboard | P&L + cash summary per CN |

---

## Timeline (6-8 tuần)

### Tuần 1-2: Foundation + Schema
- [ ] Verify FK tồn tại: `bank_accounts`, `customers`, `vendors`, `branches`, `orders`
- [ ] Nếu `bank_accounts` chưa có → tạo migration tiền đề (0176 hoặc số phù hợp)
- [ ] Chạy migrations 0177-0186 (local → staging)
- [ ] Seed `budget_categories` (5 loại chuẩn)
- [ ] RBAC: thêm permissions `finance:read`, `finance:write`, `finance:admin` vào roles `ACCOUNTANT`, `FINANCE_MANAGER`, `ADMIN`

**Coordinate:** Opus CEO check migration number conflict với các CEO khác (C10/C11/C14 đang pending migration nào?)

### Tuần 3-4: AR Module
- [ ] `ArInvoicesService`: createInvoice, voidInvoice (KHÔNG delete), sendInvoice
- [ ] `ArPaymentsService`: recordPayment → cập nhật invoice.paid + credit_limit.current_outstanding
- [ ] `ArAgingService`: tính aging_bucket real-time query + cron daily 07:00
- [ ] `CreditLimitService`: checkBeforeOrder middleware → integrate với order creation flow
- [ ] 6 endpoint AR + 3 endpoint credit limit
- [ ] Email template: reminder nhẹ / quyết liệt / void notice

### Tuần 5: AP Module + Budget
- [ ] `ApBillsService`: recordBill, voidBill
- [ ] `ApPaymentsService`: recordPayment → cập nhật bill.paid + budgets.spent_amount
- [ ] `BudgetService`: CRUD + alert query (spent >= threshold%)
- [ ] 2 endpoint AP + 4 endpoint budget

### Tuần 6: Bank Reconciliation
- [ ] Parser: CSV/Excel → normalize date/amount/ref_no
- [ ] Auto-match engine: exact → high confidence → low confidence → flag
- [ ] `BankReconciliationService`: openPeriod, runAutoMatch, resolveItem, closePeriod
- [ ] 4 endpoint bank rec

### Tuần 7: Cash Flow Forecast + Dashboard
- [ ] `CashFlowForecastService`: tổng hợp AR expected (due_date) + AP expected (due_date) → NET per period
- [ ] Dashboard endpoint: aggregate P&L + AR total + AP total per CN/kỳ
- [ ] Financial statement endpoint (cash flow, income statement)

### Tuần 8: Test + Integration + Handoff kế toán
- [ ] 10 test case (xem phần Test bên dưới)
- [ ] Verify TK hạch toán với kế toán Nhi
- [ ] Letri confirm credit limit 5 KH
- [ ] Staging demo trước khi production

---

## Migration Checklist

| # | Migration | Table | Depends on |
|---|-----------|-------|-----------|
| 0177 | budget_categories | Mới | tenants |
| 0178 | budgets | Mới | branches, budget_categories |
| 0179 | cash_flow_forecasts | Mới | branches |
| 0180 | ar_invoices | Mới | customers, branches, orders |
| 0181 | ar_payments | Mới | ar_invoices, bank_accounts |
| 0182 | ap_bills | Mới | vendors, branches, budget_categories |
| 0183 | ap_payments | Mới | ap_bills, bank_accounts |
| 0184 | customer_credit_limits | Mới | customers |
| 0185 | bank_reconciliations | Mới | bank_accounts |
| 0186 | bank_reconciliation_items | Mới | bank_reconciliations |

**QUAN TRỌNG:** Trước khi assign số 0177-0186, Opus CEO PHẢI check TASK_LOG migration tracking để tránh conflict (incident WAVE 2 đã xảy ra trùng số 0036-0039).

**Prereq migration (nếu cần):**
- `bank_accounts` table: verify trong schema hiện tại. Nếu chưa có → C1 BE tạo migration 0176 (hoặc số available) TRƯỚC khi bắt đầu 0177.

---

## Coordinate Checklist

### Kế toán Nhi (verify TT 99/2025)
- [ ] Confirm mapping TK đúng: AR = TK 131 / AP = TK 331 / Bank = TK 1121-1122 / Khó thu = TK 1311
- [ ] Confirm tỷ lệ late fee 1%/tháng phù hợp điều khoản hợp đồng B2B với 5 KH NMVAT
- [ ] Verify `budget_categories` code chuẩn theo chart of accounts TT 99/2025
- [ ] Sign off aging report format trước khi launch
- [ ] Confirm retention 10 năm đủ chưa hay cần thêm rule purge

### Letri (business decisions)
- [ ] Cung cấp credit limit (VND) cho từng KH: PLHCM / PLHN / PLCT / PLDN / KH_AV
- [ ] Confirm grace_period_days (mặc định 7 ngày) cho từng KH hay áp dụng đồng nhất
- [ ] Confirm có dùng late fee thật với KH không, hay chỉ warning
- [ ] Confirm budget_categories có đúng không, cần thêm/bớt loại nào
- [ ] Confirm threshold alert ngân sách (mặc định 80%) có phù hợp không

### Opus CEO ERP
- [ ] Approve migration number 0177-0186 (check với C10/C11/C14 pending)
- [ ] Verify `bank_accounts` table đã tồn tại trong schema chưa
- [ ] Assign C1 BE (implement service + endpoints) + C9 FE (dashboard UI)
- [ ] Confirm credit limit check middleware tích hợp vào order creation flow ở đâu
- [ ] Approve RBAC permissions mới: `finance:read`, `finance:write`, `finance:admin`
- [ ] Schedule staging demo với kế toán Nhi (tuần 8)

---

## 10 Test Cases

| # | Test Case | Expected Result |
|---|-----------|----------------|
| TC-01 | Tạo budget HCM Q2 2026, category=NL, allocated=500M | Budget tạo thành công, spent=0, status=ACTIVE |
| TC-02 | Ghi 3 ap_payment tổng 420M cho budget TC-01 | spent=420M (84%), alert triggered (>80% threshold) |
| TC-03 | GET /admin/finance/budgets/alerts | Trả TC-01 với pct=84% và status=NEAR_LIMIT |
| TC-04 | Tạo ar_invoice KH=PLHCM, total=200M, due=30 ngày sau | Invoice DRAFT, aging_bucket=CURRENT |
| TC-05 | Cron chạy sau 35 ngày (giả lập date) | aging_bucket=D31_60, late_fee=2M (1%), reminder gửi |
| TC-06 | Tạo đơn hàng mới cho PLHCM khi outstanding > credit_limit | HTTP 422 `CREDIT_LIMIT_EXCEEDED`, {available_credit, shortage} |
| TC-07 | Ghi ar_payment 200M cho invoice TC-04 | invoice.paid=200M, status=PAID, credit_limit.current_outstanding giảm 200M |
| TC-08 | Upload bank statement CSV 50 rows cho TK NH HCM | auto_confirmed >= 35, pending_review <= 10, missing_book/bank flagged |
| TC-09 | POST /admin/finance/ar-invoices/:id/void với reason | Invoice status=VOID, void_reason ghi, audit_log có entry, KHÔNG xóa record |
| TC-10 | GET /admin/finance/ar-aging?location=HCM | Trả 5 bucket với tổng balance, breakdown per customer |

---

## Effort Estimate

| Phase | Tuần | Người | Risk |
|-------|------|-------|------|
| Schema + RBAC | 1-2 | C1 BE | Thấp — pattern đã có |
| AR Module | 3-4 | C1 BE + C9 FE | Trung bình — credit limit middleware |
| AP + Budget | 5 | C1 BE | Thấp |
| Bank Rec | 6 | C1 BE | Cao — parser + confidence algorithm |
| Dashboard | 7 | C1 BE + C9 FE | Trung bình — aggregate query |
| Test + Handoff | 8 | QA + Kế toán Nhi | Trung bình |

**Total: 6-8 tuần** (6 tuần nếu C1 full-time, 8 tuần nếu parallel với tasks khác).

---

## Deploy Rules (theo HYBRID strategy)

1. CODE THÊM KHÔNG SỬA CŨ — module mới, KHÔNG touch commerce/payments hiện có ngoài middleware credit check
2. BACKUP + SMOKE mỗi deploy wave
3. WAVE NHỎ: deploy schema trước (staging) → test 3 ngày → deploy service → test 3 ngày → deploy FE
4. Migration production chỉ apply khi Letri OK rõ
5. KHÔNG hard delete bất kỳ invoice/payment nào — chỉ VOID với reason

---

## Dependencies ngoài module này

- `bank_accounts` table (verify/create trước 0177)
- `customers` table với 5 KH NMVAT đã có trong DB
- `vendors` table với NCC đã có trong DB
- Email service (đã có) + Zalo notification service (verify endpoint)
- Cron scheduler (verify NestJS schedule module đã enable)
- File storage (S3/Drive) cho bank statement upload

---

## Out of Scope (defer sau)

- ML-based cash flow prediction (model_version field đã dự phòng)
- Tự động đẩy journal entry sang MISA AMIS (vẫn manual export theo ADR-0010)
- Mobile app AR aging view (C11 mobile có thể pick up sau)
- Supplier portal (NCC tự xem AP) — Phase 2
