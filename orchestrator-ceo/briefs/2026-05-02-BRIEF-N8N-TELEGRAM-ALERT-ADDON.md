# BRIEF — n8n Workflow: Telegram Alert cho Wecha POS Auto-PosKey

**Người brief**: CEO POS-FNB v4
**Người nhận**: CEO n8n
**Ngày**: 2026-05-02
**Bổ sung cho**: `2026-05-01-BRIEF-N8N-WECHA-POS-AUTO-LICENSE.md` (vẫn còn hiệu lực phần Workflow B Zalo + sub-workflow refresh token)

---

## Context

Backend Wecha POS đã build module `notifications/` (commit `75a6bbf`) gửi Telegram trực tiếp qua bot. Nhưng để **central hoá alert** + **dễ thay đổi rule** (vd thêm filter, format, route theo loại event) → tách qua n8n.

**v1 simple**: backend KHÔNG gọi Telegram trực tiếp nữa, mà POST event sang n8n webhook → n8n format + gửi Telegram + log.

> **HOẶC v1 nhanh hơn**: giữ backend gửi Telegram trực tiếp (đã code sẵn), CEO n8n CHỈ làm Workflow B (Zalo keypos) như brief 1/5. Telegram alert defer Phase 2.

→ **Recommend Letri chốt**: v1 nhanh = giữ backend làm Telegram, n8n chỉ làm Zalo. Tiết kiệm 2h.

---

## Nếu chốt v1 đầy đủ (n8n làm Telegram alert):

### Workflow `wecha_telegram_alert`

**Trigger**: Webhook POST `/webhook/wecha-internal-notify` (HMAC verify với `INTERNAL_WEBHOOK_SECRET`)

**Payload từ backend**:
```json
{
  "event": "order_paid" | "promo_free_issued" | "order_expired_batch" | "bank_webhook_error" | "key_revoked",
  "data": {
    // tùy event
    "order_token": "ABC12345",
    "shop_name": "Cà Phê A",
    "plan_code": "1y",
    "final_amount": 500000,
    "pos_key": "WECHA-2605-XXXXXX-XXXXXX",
    "expire_date": "2027-05-02"
  },
  "timestamp": "2026-05-02T10:00:00Z"
}
```

**Steps**:
1. Verify HMAC header `X-Internal-Signature`
2. Switch theo `event`:
   - `order_paid` → "💰 *Đơn paid*: <shop_name>\nGói: <plan_code> - <final_amount>đ\nKey: `<pos_key>`\nHết hạn: <expire_date>"
   - `promo_free_issued` → "🎁 *Promo free*: <code> cho <email>\nTặng: <grant_type>"
   - `order_expired_batch` → "🕐 <count> đơn pending hết hạn 24h"
   - `bank_webhook_error` → "❌ *Bank webhook fail*: <reason>"
   - `key_revoked` → "🚫 *Key thu hồi*: <pos_key> bởi <admin>"
3. POST `https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage` body `{chat_id, text, parse_mode: 'Markdown'}`
4. Log vào n8n workflow execution

**Backend đổi**:
- `notifications.service.ts` thay `telegram.send(...)` bằng `axios.post(N8N_WEBHOOK_URL, payload, {headers: {'X-Internal-Signature': hmac(payload, INTERNAL_SECRET)}})`
- Tắt module `notifications/telegram.service.ts` (giữ file, chỉ deactivate trong module)

---

## Phần KHÔNG đổi từ brief 1/5

- ✅ **Workflow B Zalo keypos handler** — đổi backend call sang `POST /v1/public/orders` với `plan_code='trial'`, `source='zalo_keypos'`, `source_row_id={zalo_user_id_by_app}` (idempotent: 1 user Zalo = 1 trial duy nhất)
- ✅ **Sub-workflow `wecha_refresh_zalo_token`** — cron 20h refresh access_token
- ❌ **Workflow A form-to-license** — KHÔNG dùng (backend đã có `/v1/public/orders`, frontend gọi trực tiếp, n8n không cần làm)
- ❌ **Workflow C expiry reminder** — backend đã có cron nội bộ, n8n không cần

---

## ETA mới

| Workflow | Effort | Status |
|---|---|---|
| Telegram alert (v1 đầy đủ) | 2h | Optional — Letri chốt |
| Zalo keypos handler refactor | 1h | BẮT BUỘC |
| Sub-workflow refresh Zalo | 1h | BẮT BUỘC |
| Test E2E | 1h | |
| **Tổng** | **3-5h** | |

---

## Câu hỏi CEO n8n trả lời

1. Letri chốt v1 nhanh (skip Telegram alert) hay v1 đầy đủ?
2. `INTERNAL_WEBHOOK_SECRET` em sẽ sinh `openssl rand -hex 32` ghi vào backend `.env` + n8n credential — confirm OK?
3. Telegram bot token: tạo bot mới qua @BotFather riêng cho Wecha POS hay reuse bot ERP?

---

## Reference

- Plan tổng: `/Users/letri/.claude/plans/b-n-l-ceo-app-goofy-hearth.md`
- Brief gốc: `briefs/2026-05-01-BRIEF-N8N-WECHA-POS-AUTO-LICENSE.md`
- Backend module notifications: `POS-FNB-V4/backend/src/modules/notifications/`
- Memory: `feedback_n8n_docker_dont_touch.md` (KHÔNG đụng container `root-n8n-1`)
