# 📋 BRIEF C11 MARKETING — WAVE 8 PHASE 2 — Wire BE 6 nhóm entry còn nợ

**Ngày**: 16/5/2026 21:50
**CEO ERP giao**: Opus orchestrator
**Mức**: 🟡 Schema 17 bảng `marketing.*` đã có (0174 Wave 5), wire BE thêm
**Migration tiếp**: KHÔNG (schema đã sẵn)

---

## 🎯 MỤC TIÊU

W45 (Wave 5) đã wire 5 endpoint core (customer-profile/segments/campaigns/templates/loyalty). **Phase 2 wire BE thêm 6 nhóm** từ sub-layout 7 zone × 31 entry, tổng ~16 endpoint còn nợ.

---

## 📦 6 NHÓM CẦN WIRE

| # | Module | Endpoint |
|---|--------|----------|
| 1 | **Analytics** | GET dashboard KPI (CAC/CLV/Churn) + funnel + cohort |
| 2 | **SMS Flow** | CRUD flow + trigger + retry logic + opt-out |
| 3 | **Email Flow** | CRUD flow + template + send via SMTP/SendGrid |
| 4 | **Zalo Flow** | Đã có wire từ C2 W42 — mở rộng template + scheduling |
| 5 | **Loyalty Rules** | CRUD rules earn/burn points + tier thresholds |
| 6 | **Surveys / Polls** | Tạo khảo sát + thu thập + tổng hợp NPS/CSAT |

---

## 📂 FILE TẠO/SỬA

**BE** (`apps/api/src/modules/marketing/`):
- `analytics/analytics.service.ts` (KPI funnel: visit→add-to-cart→checkout→pay)
- `analytics/cohort.service.ts` (retention cohort tháng)
- `flows/sms-flow.service.ts` + controller
- `flows/email-flow.service.ts` + controller (cấu hình SMTP qua env, fallback Mailgun nếu thiếu)
- `flows/zalo-flow.service.ts` (mở rộng W42)
- `loyalty/rules.service.ts` + controller
- `surveys/surveys.module.ts` + controller + service

**FE** (12 trang stub đã có UI, wire fetch thật):
- `apps/web/src/app/(dashboard)/admin/marketing/analytics/{kpi,funnel,cohort}/page.tsx`
- `apps/web/src/app/(dashboard)/admin/marketing/flows/{sms,email,zalo}/page.tsx`
- `apps/web/src/app/(dashboard)/admin/marketing/loyalty/rules/page.tsx`
- `apps/web/src/app/(dashboard)/admin/marketing/surveys/page.tsx`

---

## 🛡️ LUẬT QUAN TRỌNG

⭐⭐⭐⭐⭐ **PII MASK BẮT BUỘC** (memory `feedback_marketing_no_pii_in_md.md`):
- SĐT: `09•••567`
- Email: `n***@gmail.com`
- CCCD: `079•••789`
- Địa chỉ: `[HCM Q1]`
- Tên: `NV. A...`

⭐⭐⭐⭐⭐ **CONSENT** (NĐ 13/2023 PDPA):
- Trước khi gửi SMS/Email → check `customers.marketing_consent = true`
- KH revoke → soft delete trong `marketing.consent_log` + cascade hide tin sắp gửi
- Audit log mọi message gửi đi (channel/template_id/customer_id MASKED/ts)

⭐⭐⭐⭐ **C11 SỞ HỮU schema `marketing.*`** (memory):
- KHÔNG join trực tiếp table `customers` core (sở hữu C1)
- Đọc qua HTTP call `/api/customers/:id/public-profile` hoặc internal service
- Cross-context dùng events (`customer.updated`, `marketing.consent.revoked`)

---

## 🛡️ LUẬT KHÁC

- `cd /Users/letri/Projects/erp-project/claude/pos-system/`
- `git add <file CỤ THỂ>` — CẤM `git add .`
- `pnpm tsc --noEmit` PASS
- Crystal Glass + dark mode
- Rate limit 100 msg/min/tenant (Redis bucket)

---

## ✅ ACCEPTANCE

1. KPI Dashboard: số CAC tháng + Churn rate hiện đúng
2. Tạo SMS flow "Chào mừng KH mới" → trigger khi `customer.created` event → log row gửi
3. Loyalty rule "Mua >500k = +50 điểm" → áp dụng đúng khi đơn hàng > 500k
4. Survey NPS 0-10 → group < 6 / 7-8 / 9-10 (detractor/passive/promoter)
5. PII mask hiển thị đúng trong mọi trang Marketing
6. KH revoke → mọi flow auto skip → log row "skipped_no_consent"
7. tsc PASS

---

## 📤 REPORT

- Append `orchestrator-ceo/ceos/c11-marketing/TASK-LOG-20260516.md`
- Báo CEO ERP ≤10 dòng

— CEO ERP, 16/5/2026 21:50
