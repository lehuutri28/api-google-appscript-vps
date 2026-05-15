# Audit ERP Finance hiện tại — 15/5/2026
**C4 Finance audit trước khi lập kiến trúc menu MISA pattern**

> **Lưu ý kiến trúc quan trọng**: Các path FE/BE được task yêu cầu audit (`apps/web/src/app/(dashboard)/admin/finance/`, `apps/api/src/modules/cashbook/`, v.v.) **KHÔNG TỒN TẠI** trong codebase hiện tại. Hệ thống ERP Finance thực tế nằm ở `POS-FNB-V4/backend/` (NestJS) + `POS-FNB-V4/apps-script-client/` (Google Apps Script SPA). Monorepo `apps/` mới chỉ có stub doc cho module payments, code thật chưa được viết.

---

## Bảng 1: TRANG FE đã có

| Path UI | Trang | Trạng thái | File chính | Note |
|---|---|---|---|---|
| `/admin/finance` | (route Next.js) | ⚪ KHÔNG TỒN TẠI | — | `apps/web/src/app/(dashboard)/admin/finance/` chưa có |
| `/admin/cashbook` | (route Next.js) | ⚪ KHÔNG TỒN TẠI | — | `apps/web/src/app/(dashboard)/admin/cashbook/` chưa có |
| `/admin/einvoice` | (route Next.js) | ⚪ KHÔNG TỒN TẠI | — | `apps/web/src/app/(dashboard)/admin/einvoice/` chưa có |
| `/admin/debts` | (route Next.js) | ⚪ KHÔNG TỒN TẠI | — | `apps/web/src/app/(dashboard)/admin/debts/` chưa có |
| Apps Script: Tab Thu Chi (06) | Sổ thu chi + Ví tiền | 🟢 OK | `POS-FNB-V4/apps-script-client/anh-tuan/html/06-ThuChi.html` | 2 tab: "Sổ thu chi" + "Ví tiền". Filter theo kỳ + loại. Nút "+ Thu" / "+ Chi". Chuyển tiền giữa ví. Summary footer tổng thu/chi. |
| Apps Script: Tab Thuế (03) | Thuế hộ kinh doanh | 🟢 OK | `POS-FNB-V4/apps-script-client/anh-tuan/html/03-Thue.html` | 4 tab: Tổng quan / Tính thuế / Dự phóng / Xuất sổ. So sánh 2 phương pháp tính. Dự phóng cuối năm. Cảnh báo mốc YTD. |
| Apps Script: Tab Báo Cáo (05) | Báo cáo doanh thu | 🟡 partial | `POS-FNB-V4/apps-script-client/anh-tuan/html/05-BaoCao.html` | Nằm trong SPA POS. Scope chưa audit chi tiết — chỉ xác nhận tồn tại. |

**Legend trạng thái:**
- 🟢 OK (có UI đầy đủ + CRUD + filter visible)
- 🟡 partial (tồn tại nhưng scope chưa rõ hoặc chỉ báo cáo đơn)
- 🔴 chưa có (folder/file rỗng hoặc chỉ skeleton)
- ⚪ KHÔNG TỒN TẠI (path hoàn toàn vắng)

---

## Bảng 2: API/MODULE BE đã có

| Module | Vị trí thực tế | Controllers | Endpoints chính (verb path) | Service files | Trạng thái |
|---|---|---|---|---|---|
| **finance** | `POS-FNB-V4/backend/src/modules/finance/` | `finance.controller.ts` | GET /finance/income-summary, GET /finance/expense-summary, GET /finance/profit-loss, GET /finance/wallets, GET /finance/wallets/:id/transactions, POST /finance/wallets/transfer, POST /finance/thuchi, GET /finance/thuchi, PATCH /finance/thuchi/:id, GET /finance/categories, POST /finance/assets, GET /finance/assets | `finance.service.ts`, `finance.cron.service.ts` | 🟢 OK (12 endpoint, có P&L, wallets, thu/chi, TSCĐ) |
| **tax** | `POS-FNB-V4/backend/src/modules/tax/` | `tax.controller.ts` | GET /tax/config, GET /tax/thresholds, GET /tax/industry-groups, POST /tax/calculate, POST /tax/check-threshold, POST /tax/recommend-method, POST /tax/projection, POST /tax/velocity, POST /tax/multi-industry, GET /tax/upcoming-deadlines, GET /tax/alerts | `tax.service.ts` (suy từ cấu trúc) | 🟢 OK (11 endpoint, tính thuế hộ KD, dự phóng, cảnh báo) |
| **bank-webhooks** | `POS-FNB-V4/backend/src/modules/bank-webhooks/` | `bank-webhooks.controller.ts` | POST /bank-webhooks/sepay, POST /bank-webhooks/casso | `sepay.service.ts`, `sepay-poll.service.ts` | 🟡 partial (2 provider: SePay + Casso — không có Vietcombank/BIDV native) |
| **cashbook** | `apps/api/src/modules/cashbook/` | — | — | — | ⚪ KHÔNG TỒN TẠI (path chưa có) |
| **einvoice** | `apps/api/src/modules/einvoice/` | — | — | — | ⚪ KHÔNG TỒN TẠI — Spec đã có trong `orchestrator-ceo/wiki/finance/C4-EINVOICE-FLOW.md` (Status: DRAFT-UPDATED, bug ref: `einvoice.service.ts:404 cancel() incomplete`), code chưa được triển khai |
| **debts** | `apps/api/src/modules/debts/` | — | — | — | ⚪ KHÔNG TỒN TẠI |
| **payments** (monorepo) | `apps/api/src/modules/commerce/payments/` | — | — | — | 🔴 Chỉ có `CLAUDE.md` doc, code thật ở `claude/pos-system/` (gitignored). VNPay + MoMo + IPN pattern đã spec xong. |
| **double-entry/accounting** | Chưa tìm thấy folder | — | — | — | ⚪ KHÔNG TỒN TẠI — Spec đầy đủ trong `C4-ACCOUNTING-FLOW.md` (TT 200/2014, TT 133/2016), code chưa triển khai |

---

## Bảng 3: 5 CÂU HỎI GAP

| # | Câu hỏi | Quan sát code | Cần xác minh |
|---|---|---|---|
| 1 | Đối soát ngân hàng (bank reconciliation) có chưa? | Có `bank-webhooks` module nhận IPN từ SePay + Casso, nhưng không thấy endpoint `/reconcile` hay `/bank-statements`. Logic auto-match giao dịch ngân hàng ↔ phiếu thu chưa rõ. | Letri / C4 xác nhận: đối soát thủ công hay tự động? Cần kiểm tra DB bảng `bank_transactions` có tồn tại không. |
| 2 | Sổ cái tài khoản (GL ledger / hạch toán kép) có chưa? | Spec `C4-ACCOUNTING-FLOW.md` đầy đủ (TT 200, TT 133, mẫu journal entry Dr/Cr). Không tìm thấy folder `accounting` hay `ledger` trong `POS-FNB-V4/backend/src/modules/`. | Đây là GAP lớn nhất — nếu chưa có thì mọi báo cáo MISA sẽ cần import thủ công. |
| 3 | Xuất MISA AMIS đến đâu? | Có `orchestrator-ceo/wiki/finance/NGUYEN-TAC-ERP-TAPDOAN-MISA-AMIS-QUYET-TOAN-THUE.md` và `C4-COA-SPEC.md`. Không tìm thấy endpoint `/export/misa` hay file Excel export trong module finance hiện tại. | Audit: export MISA là thủ công từ Google Sheet hay có API? Cột mapping đã chuẩn hóa chưa (per MISA pattern memory)? |
| 4 | Báo cáo KQKD (P&L) có chưa? | Có endpoint `GET /finance/profit-loss` trong BE. FE Apps Script có Tab Báo Cáo (05-BaoCao.html). Tuy nhiên chưa rõ P&L có breakdown theo chi nhánh, có khớp format MISA hay không. | Cần test endpoint `GET /finance/profit-loss` trên prod để xem response có đủ trường DT/COGS/OpEx/Khấu hao không. |
| 5 | Hạch toán kép TT 99/2025 (biên lai học phí) có chưa? | `C4-EINVOICE-FLOW.md` (Status: DRAFT-UPDATED) định nghĩa format biên nhận BN-[YYYY]-[BRANCH]-[NNNN]. Bug ref ghi rõ `einvoice.service.ts:404 cancel() method incomplete`. Không tìm thấy service file thực tế trong `POS-FNB-V4/backend/`. | Xác nhận: module einvoice có tồn tại trên production server không (có thể đã deploy từ branch khác mà không có trong worktree này)? |

---

## Phụ lục: Tổng số phát hiện

- **Folder FE tồn tại (theo path yêu cầu):** 0/4 — tất cả ⚪ KHÔNG TỒN TẠI
- **Folder FE thực tế (Apps Script):** 2 trang tài chính hoạt động (06-ThuChi, 03-Thue)
- **Folder BE tồn tại (theo path yêu cầu):** 0/4 — tất cả ⚪ KHÔNG TỒN TẠI
- **Module BE thực tế (POS-FNB-V4):** `finance` (🟢) + `tax` (🟢) + `bank-webhooks` (🟡)
- **Tổng route FE Next.js:** 0
- **Tổng endpoint BE (finance module):** 12
- **Tổng endpoint BE (tax module):** 11
- **Tổng endpoint BE (bank-webhooks):** 2
- **File >100KB skip:** Không có (tất cả file đọc đều <100KB)
- **Spec đã viết nhưng code chưa tồn tại:** einvoice (draft spec), accounting/GL ledger (spec đầy đủ), payments monorepo (doc only)
- **Kiến trúc FE:** Google Apps Script SPA (không phải Next.js) — đây là hệ thống hiện hành

---

*Audit thực hiện bởi: Worker Sonnet 4.6 | 15/5/2026*
