# Gap Analysis — Flow n8n ↔ ERP Automation (2026-05-04)

**Author**: C11 N8N AUTOMATION
**Date**: 2026-05-04
**Status**: AUDIT — chờ Letri duyệt thứ tự ưu tiên build

---

## 1. Mục đích

Letri 4/5/2026: "xem chúng ta còn thiếu những flow nào liên kết với ERP để tự động hoá".

Em audit:
- 14 flow n8n đã có (chia 4 nhóm: chatbot active / utility / draft / archive)
- 80+ ERP module trong `apps/api/src/modules/`
- 3 brief chờ làm

Output: bảng đối chiếu module ↔ flow + đề xuất 22 flow MỚI cần build.

---

## 2. Flow n8n hiện có (audit)

### 2.1 Production active (KHÔNG động)

| Flow | Mục đích | Status |
|---|---|---|
| `facebook_chatai_V4` | Chatbot FB chính (207 nodes, 14 chain Vertex) | active, **đang lỗi 429 quota** |
| `oa-zalo-chat-ai-vuaantoan` | Chatbot Zalo chính (156 nodes) | active |
| `CARE-CUSTOMER-24H-FACEBOOK-CHATBOT` | Care 24h sau inbox | active |
| `chatbot-zalo-thinhphatviet` | Chatbot Zalo Thịnh Phát Việt | active |

### 2.2 Production utility (đã commit n8n/workflows/)

| File | Mục đích | ERP module liên kết |
|---|---|---|
| `wf-01-low-stock-alert.json` | Cảnh báo tồn kho thấp | inventory + branches |
| `wf-02-pos-inventory-sync.json` | Sync POS ↔ inventory | inventory-sync, pos |
| `wf-03-transfer-approval.json` | Duyệt chuyển kho | stock-transfers |
| `wf-04-daily-revenue-report.json` | Báo cáo doanh thu ngày | reports, orders |
| `wf-05-employee-onboarding.json` | Onboarding nhân viên | hr-employees |
| `wf-06-product-sync-tct-to-branches.json` | Sync SP TCT → branches | products, branches |
| `wf-07-pending-orders-alert.json` | Cảnh báo đơn pending | orders |
| `wf-08-ticket-triage-daemon.json` | Triage ticket support | improvement-requests? |
| `wf-15-payment-ipn-webhook.json` | Webhook IPN bank/momo | payment-gateway, payments |
| `wf-38-fb-comment-auto-reply.json` | Auto reply FB comment | conversation-tracking |

### 2.3 C11 Wave 1 đang build (draft)

| File | Mục đích | Status |
|---|---|---|
| `n8n_wf-39-zalo-token-reconcile.json` | Reconcile token Zalo OA | inactive |
| `n8n_wf-40-oa-zalo-ai-phantich.json` (v1+v2) | Wave 1 AI intent OA Zalo | inactive draft |
| `n8n_wf-41-zalo-chat-history-helper.json` | Sub-workflow lưu/lấy 11 cuộc | inactive draft |

### 2.4 Brief chờ làm (3)

| Brief | Mục đích |
|---|---|
| `2026-05-01-BRIEF-N8N-WECHA-POS-AUTO-LICENSE.md` | Auto cấp license POS qua Form/Zalo keypos |
| `2026-05-02-BRIEF-BIRTHDAY-AUTO-GREETING-CRON-ZALO.md` | Cron 7h sáng chúc sinh nhật khách qua Zalo |
| `2026-05-02-BRIEF-N8N-TELEGRAM-ALERT-ADDON.md` | Telegram alert 4 sự kiện ERP |

---

## 3. Đối chiếu 80 ERP modules ↔ flow tự động hoá

### 3.1 Modules ĐÃ có flow ✅

| Module | Flow | Trạng thái |
|---|---|---|
| inventory + inventory-sync | wf-01, wf-02 | ✅ có |
| stock-transfers | wf-03 | ✅ có |
| reports + orders | wf-04, wf-07 | ✅ có (basic) |
| hr-employees | wf-05 | ✅ có |
| products + branches | wf-06 | ✅ có |
| payment-gateway + payments | wf-15 | ✅ có |
| chatbot + customer-crm | V4, OA Zalo, wf-38 | ✅ có (đang lỗi 429) |

### 3.2 Modules THIẾU flow tự động hoá ❌

| # | Module | Đề xuất flow | Trigger | Priority | Effort |
|---|---|---|---|---|---|
| 1 | `customer-crm` + `customer-segments` | Auto chấm điểm RFM khách (Recency/Frequency/Monetary) | Cron 3h sáng | HIGH | 4h |
| 2 | `care-reminders` | Auto gửi reminder 7d/30d/60d sau mua | Cron 6h sáng | HIGH | 3h |
| 3 | `payment-requests` | Cảnh báo PR quá hạn duyệt > 24h | Cron 8h + 14h | MEDIUM | 2h |
| 4 | `purchase-orders` | Auto tạo PO từ low-stock + lookup giá NCC | Cron 7h sáng | HIGH | 4h |
| 5 | `manufacturing` + `mrp` | Daily MRP plan: tổng nhu cầu → công thức → NL cần | Cron 5h sáng | HIGH | 5h |
| 6 | `manufacturing-cost` | Sync cost recompute khi giá NL thay đổi | Event NL update | MEDIUM | 3h |
| 7 | `wip-inventory` | Audit WIP daily — flag batch đứng > 3 ngày | Cron 9h | MEDIUM | 2h |
| 8 | `stock-audits` | Reminder audit kỳ 3-tháng/6-tháng theo branch | Cron daily | LOW | 2h |
| 9 | `waste` | Tổng hợp waste cuối ngày → KPI lãng phí | Cron 23h | MEDIUM | 2h |
| 10 | `haccp` | Cron check log HACCP daily — alert chưa làm | Cron 22h | HIGH | 3h |
| 11 | `cmms` (bảo trì máy) | Cron schedule bảo trì + alert task quá hạn | Cron 7h | MEDIUM | 3h |
| 12 | `assets` | Cảnh báo asset hết khấu hao + warranty hết hạn | Cron weekly | LOW | 2h |
| 13 | `certificates` | Cảnh báo CCHN/giấy phép hết hạn 30/60/90 ngày | Cron daily | MEDIUM | 2h |
| 14 | `einvoice` | Auto phát hành hoá đơn điện tử khi đơn complete | Event order.completed | HIGH | 4h |
| 15 | `cashbook` | Sync cuối ngày: POS đối soát ↔ cashbook | Cron 23h | HIGH | 3h |
| 16 | `platform-shopee` + `platform-lazada` + `platform-tiki` | Sync đơn 3 sàn → orders ERP | Webhook + cron 30 phút | **CRITICAL** | 6-8h/sàn |
| 17 | `online-orders` | Webhook nhận đơn từ landing → ERP order | Webhook | HIGH | 3h |
| 18 | `shipping-adapters` | Auto tạo vận đơn GHN/GHTK/Viettel khi order ship | Event order.ready | HIGH | 5h |
| 19 | `returns` | Auto-approve return trong điều kiện + alert vượt | Event return.created | MEDIUM | 3h |
| 20 | `lms` + `customer-lms` + `courses` | Reminder học viên: chưa hoàn thành 7d, đăng ký mới | Cron 8h | MEDIUM | 3h |
| 21 | `hr-attendance` + `hr-daily-work` | Sync chấm công Google Sheet ↔ ERP | Cron 0h, 12h | HIGH | 4h |
| 22 | `hr-kpi` + `hr-okr` | Cron review KPI tháng + alert under-perform | Cron 25 hàng tháng | LOW | 3h |

### 3.3 Modules KHÔNG cần flow (pure CRUD/admin)

`auth`, `users`, `roles`, `companies`, `databases`, `media`, `wiki`, `pricelists`, `categories`, `customer-groups`, `dms`, `redis`, `monitoring`, `n8n-webhooks` — chỉ CRUD, không cần automation.

---

## 4. Tổng kết Gap

```
Đã có flow:        10 module (+ 4 chatbot active)
Thiếu flow:        22 module — em đề xuất build
KHÔNG cần:         ~14 module (CRUD pure)
```

**Tổng effort 22 flow mới**: ước tính **75-90 giờ** spread 8-10 tuần (1-2 flow/tuần).

---

## 5. Đề xuất ROADMAP build (theo priority)

### Wave A — CRITICAL (2 tuần) — sàn TMĐT

| # | Flow | ERP module | Effort |
|---|---|---|---|
| 1 | wf-50 Shopee sync orders | platform-shopee + orders | 8h |
| 2 | wf-51 Lazada sync orders | platform-lazada + orders | 8h |
| 3 | wf-52 Tiki sync orders | platform-tiki + orders | 6h |

**Lý do CRITICAL**: 3 sàn đang chạy production nhưng chưa auto sync về ERP → đối soát doanh thu thủ công, dễ thiếu đơn.

### Wave B — HIGH (3 tuần) — Vận hành core

| # | Flow | Module | Effort |
|---|---|---|---|
| 4 | wf-53 Customer RFM scoring | customer-crm | 4h |
| 5 | wf-54 Care reminder 7d/30d/60d | care-reminders | 3h |
| 6 | wf-55 PO auto from low-stock | purchase-orders | 4h |
| 7 | wf-56 MRP daily plan | manufacturing + mrp | 5h |
| 8 | wf-57 HACCP daily check | haccp | 3h |
| 9 | wf-58 E-invoice auto issue | einvoice | 4h |
| 10 | wf-59 Cashbook end-of-day sync | cashbook | 3h |
| 11 | wf-60 Online order webhook | online-orders | 3h |
| 12 | wf-61 Shipping adapter trigger | shipping-adapters | 5h |
| 13 | wf-62 HR attendance sync | hr-attendance | 4h |

### Wave C — MEDIUM (3 tuần) — Tối ưu vận hành

10 flow còn lại (#3, 6, 7, 9, 11-13, 19-21).

### Wave D — LOW (sau)

Asset warranty, KPI/OKR review, stock audit reminder.

---

## 6. Lưu ý kỹ thuật bắt buộc cho mọi flow mới

Theo `.claude/skills/n8n-workflow/SKILL.md`:
- Naming: `[Domain] - [Action] - [Trigger]` (file JSON: `wf-NN-<slug>.json` hoặc `n8n_wf-NN-...json` cho C11)
- Tags: `production` + `domain:<x>` + `criticality:<high|medium|low>`
- Mọi node có thể fail → **bật retry + onError** (lesson 4/5: V4 không có retry → 429 down)
- Mọi execution log vào `workflow_executions` table (rule N9)
- README per flow trong `claude/pos-system/n8n/docs/`

---

## 7. Câu hỏi chờ Letri quyết

1. Wave nào ưu tiên trước (em đề xuất A → B → C → D)?
2. 3 brief chờ làm (auto-license, birthday-cron, telegram-alert) — chèn vào wave nào?
3. Em build trong branch `n8n/006-erp-automation-roadmap` mới hay tiếp tục `n8n/005`?
4. Có module nào em đếm là "không cần flow" mà thực ra anh muốn auto?
