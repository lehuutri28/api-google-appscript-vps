# BRIEF — Multi-Currency + i18n EN Implementation

> Module: ADR-0033 Multi-Currency + i18n EN
> Date: 2026-05-03
> Author: Worker Sonnet 4.6
> For: Opus CEO ERP + C1 BE + C4 Finance + C9 UX + Letri

---

## Tóm tắt 1 dòng

Thêm 5 tiền tệ (VND/USD/KHR/LAK/EUR) + tiếng Anh vào ERP — sẵn sàng cho Wave 5 xuất khẩu Cam/Lào/Mỹ Việt kiều, backward compat 100% với 14.756 KH VN hiện tại.

---

## Effort ước tính: 6-8 tuần

| Phase | Nội dung | Tuần | Owner |
|-------|----------|------|-------|
| 1 | Schema 6 bảng mới + 4 ALTER TABLE | 1 | C1 BE |
| 2 | NHNN fetch service + Fixer.io fallback + cron | 2 | C1 BE |
| 3 | Exchange rate admin UI + confirm close_rate | 3 | C9 FE |
| 4 | i18n PostgreSQL storage + /api/locale endpoint | 3-4 | C1 BE |
| 5 | next-intl install + routing /vi/ /en/ | 4-5 | C9 FE |
| 6 | Admin translation CRUD + missing keys report | 5-6 | C9 FE |
| 7 | Gemini auto-translate + human review workflow | 6-7 | C3 AI + C9 |
| 8 | Country tax rules CRUD + invoice dual-currency | 7-8 | C1 + C9 |
| QA | 8 test cases + staging validation | 8 | C14 QA |

---

## Migration Numbers: 0274-0279

Cần Opus CEO verify range 0274-0279 chưa bị claim trước khi C1 tạo file.

| Migration | Nội dung |
|-----------|----------|
| 0274 | CREATE TABLE currencies + seed 5 currencies |
| 0275 | CREATE TABLE exchange_rates |
| 0276 | CREATE TABLE exchange_rates_daily_close |
| 0277 | CREATE TABLE i18n_namespaces + i18n_translations + seed namespaces |
| 0278 | CREATE TABLE country_tax_rules + seed 5 quốc gia |
| 0279 | ALTER TABLE orders + payments + invoices + products |

---

## Phân công CEO

| CEO | Task |
|-----|------|
| C1 BE | Migrations 0274-0279; NHNN/Fixer service; exchange rate cron; /api/locale endpoint; auto-translate queue |
| C4 Finance | Close_rate confirm workflow; TT 99/2025 hạch toán integration với AR/AP ADR-0022 |
| C9 UX/UI | next-intl install + routing; currency selector component; admin translation CRUD UI; invoice dual-currency template; Crystal Glass i18n |
| C3 AI | Gemini auto-translate integration (đã có base integration) |
| C14 QA | 8 test cases — xem phần QA bên dưới |

---

## Action items cần Letri OK

| # | Item | Priority |
|---|------|----------|
| 1 | **Cấp Fixer.io API key** vào `.env` server production (gõ tay, KHÔNG paste vào chat) | BLOCKING: Phase 2 |
| 2 | **Confirm wave_5 timeline**: KHR/LAK active khi nào? (Hiện để `active=false`) | PLANNING |
| 3 | **Letri chọn**: Khi KH chọn EN, có ép chuyển URL sang /en/... không? (ảnh hưởng SEO) | UX |
| 4 | **Budget Gemini auto-translate**: ~1.000-2.000 keys × 2 lần/năm ≈ $2-5/lần (Gemini rẻ) | LOW |

---

## Phụ thuộc với ADR khác

| ADR | Điểm giao nhau |
|-----|----------------|
| ADR-0022 Finance | Close_rate từ ADR-0033 feed vào AR aging + hạch toán USD/EUR invoice |
| ADR-0023 B2B Portal | B2B Portal là UI đầu tiên cần EN — dùng i18n_translations namespace `b2b` |
| ADR-0028 PWA | Customer PWA cần currency selector + locale display |
| ADR-0025 OEM Marketplace | supply.wecha.vn EU đối tác cần EUR pricing + EN interface |

---

## Cost Analysis

| Item | Cost | Ghi chú |
|------|------|---------|
| Fixer.io free tier | $0 | 100 req/month — đủ 1 fetch/ngày |
| Fixer.io paid (nếu scale) | $14/tháng | 10.000 req/month |
| Gemini auto-translate | ~$2-5/lần batch | ~1.000 keys × 2 lần/năm |
| Infrastructure overhead | $0 | Chạy trên server ERP hiện tại |
| **Total Phase 1** | **~$0-5** | Fixer.io free + Gemini on-demand |

---

## 8 Test Cases cho C14 QA

| TC | Mô tả | Expected |
|----|-------|----------|
| TC-1 | Tạo order currency=USD, rate=25.300 → save | `currency_code='USD'`, `exchange_rate_to_vnd=25300`, `vnd_amount` đúng |
| TC-2 | Order cũ (migration) không có currency_code | Default `VND`, `rate=1.0`, không lỗi |
| TC-3 | NHNN fetch API timeout → Fixer.io fallback | Source=FIXER ghi DB, rate fetch thành công |
| TC-4 | Admin confirm close_rate ngày 2026-05-03 | `is_confirmed=TRUE`, `confirmed_by` = user ID kế toán Nhi |
| TC-5 | Deactivate VND → service reject | 422 "Cannot deactivate default currency VND" |
| TC-6 | GET /api/locale/en/checkout → keys đúng, auto-translate pending key KHÔNG xuất hiện | Chỉ reviewed keys trong response |
| TC-7 | Auto-translate namespace checkout → 45 keys → admin approve 10 → /api/locale en trả 10 | Đúng 10 approved keys |
| TC-8 | Invoice USD: `vnd_amount_for_accounting` = ROUND(amount_in_currency × exchange_rate_to_vnd) | Generated column match manual calc |

---

## Rollback Plan

Migration 0279 (ALTER TABLE) là rủi ro nhất:
- Test trên staging với data clone từ production TRƯỚC
- Dùng `ADD COLUMN ... DEFAULT 'VND'` — không lock bảng lâu
- Index dùng `CONCURRENTLY` — không block reads
- Nếu cần rollback: `ALTER TABLE orders DROP COLUMN currency_code` (data cũ VND không mất)

---

## Open Questions (C14 QA track)

1. NHNN có API JSON chính thức không, hay scrape? (Nếu scrape → brittle, cần headless browser)
2. KHR/LAK exchange rate: NHNN có publish không? (Có thể phải dùng Fixer.io cho 2 currency này)
3. B2B Portal EU: VAT reverse charge B2B cần tính riêng — tư vấn pháp lý EU trước go-live
4. Invoice PDF: in dual-currency bằng thư viện gì? (Puppeteer đã có trong ADR-0017)
5. US sales tax per-state: cần 3rd party service (TaxJar/Avalara) hay exclude US B2C trước?
