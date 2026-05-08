# BRIEF — n8n flow theo dõi FB Ads + auto pause/create theo cost/message

**Date**: 2026-05-08
**Author**: C11 N8N AUTOMATION
**Worker target**: worker-sonnet 4.6 (cost ~$0.30, ETA 4-5h)
**Priority**: HIGH (anh đang đốt tiền ads thật)

---

## 🎯 Mục tiêu nghiệp vụ

Mỗi giờ check toàn bộ ads "Messaging conversation" Facebook đang chạy. Nếu **chi phí mỗi tin nhắn** (`cost_per_messaging_conversation_started_7d`) **> 20.000 VND**:
- **PAUSE** ad đó
- **TẠO ad MỚI** dùng cùng creative + targeting (clone) hoặc dùng creative đã chuẩn bị sẵn ở campaign mới
- Telegram alert sale + log audit

---

## 📐 Sơ đồ flow

```mermaid
flowchart TD
    CRON[Cron 0 * * * *<br/>mỗi giờ] --> GET[GET FB Insights API<br/>level=ad, last_7d]
    GET --> LOOP[Loop từng ad đang ACTIVE]
    LOOP --> CALC{cost_per_msg > 20k?}
    CALC -->|Không| LOG_OK[Log OK + skip]
    CALC -->|Có| PAUSE[POST FB API<br/>status=PAUSED]
    PAUSE --> CLONE[Clone ad creative<br/>+ targeting sang ad mới]
    CLONE --> NEW[POST FB API<br/>tạo ad mới status=ACTIVE]
    NEW --> TG[Telegram alert]
    TG --> AUDIT[INSERT fb_ads_actions log]
    LOG_OK --> AUDIT
```

---

## 🔧 14 node n8n

| # | Node | Type | Mục đích |
|---|---|---|---|
| 1 | Cron 0 * * * * | scheduleTrigger | Chạy mỗi giờ |
| 2 | Get Active Ads | httpRequest | GET `https://graph.facebook.com/v18.0/act_{ad_account}/insights?level=ad&date_preset=last_7d&fields=ad_id,ad_name,spend,actions,cost_per_action_type,cost_per_messaging_conversation_started_7d&filtering=[{"field":"effective_status","operator":"IN","value":["ACTIVE"]}]&limit=200` |
| 3 | Parse + filter | code | Lấy ads có objective=MESSAGES, parse cost_per_msg |
| 4 | Loop ads | splitInBatches | batchSize=1, wait 2s (rate limit FB) |
| 5 | IF cost > 20k | if | `cost_per_msg > 20000` |
| 6 | PAUSE ad cũ | httpRequest | POST `https://graph.facebook.com/v18.0/{ad_id}?status=PAUSED&access_token=...` |
| 7 | GET creative cũ | httpRequest | GET `https://graph.facebook.com/v18.0/{ad_id}?fields=creative,targeting,adset_id` |
| 8 | Tạo creative mới | httpRequest | POST `/act_{ad_account}/adcreatives` clone từ creative cũ (có thể đổi thumbnail/copy nếu Letri cấp) |
| 9 | Tạo ad mới | httpRequest | POST `/act_{ad_account}/ads` với adset cũ + creative mới + status=ACTIVE |
| 10 | Telegram alert | telegram | Báo: "Ad X cost 25k/msg → pause + tạo ad Y mới" |
| 11 | PG INSERT audit log | postgres | Bảng `fb_ads_actions_log` (ad_id, action, cost_per_msg, new_ad_id, at) |
| 12 | Loop OK skip | code | Log "ad X cost 15k OK" |
| 13 | Error trigger | errorTrigger | Telegram dev nếu FB API 4xx/5xx |
| 14 | Sticky note README + 5 test case | stickyNote | |

---

## 🔐 Credentials cần

| Item | Cách lấy |
|---|---|
| `FB_ADS_ACCESS_TOKEN` | Facebook Business Manager → System User → Generate Token (long-lived 60 ngày) |
| `FB_AD_ACCOUNT_ID` | Business Manager → Ads Manager → Setting → Ad Account ID (`act_xxx`) |
| Telegram chat_id sale | Letri đã có (passion bot) |
| Postgres n8n DB | Reuse cred `Postgres-N8N` (`2By0AVeOLdPhXh8P`) |

Set 2 biến env trong container `root-n8n-1`:
```
FB_ADS_ACCESS_TOKEN=<long-lived token>
FB_AD_ACCOUNT_ID=act_<id>
FB_ADS_THRESHOLD_VND=20000
```

---

## 🗄 Migration cần (1 file)

```sql
-- n8n_2026-05-08-fb-ads-actions-log.sql (DB n8n port 5432)

CREATE TABLE IF NOT EXISTS fb_ads_actions_log (
    id            bigserial PRIMARY KEY,
    ad_id         varchar(50) NOT NULL,
    ad_name       varchar(500),
    action        varchar(20) NOT NULL,  -- 'paused', 'created', 'skipped', 'error'
    cost_per_msg  numeric(12,2),
    spend_total   numeric(12,2),
    msg_count     integer,
    new_ad_id     varchar(50),  -- nếu tạo ad mới
    error_msg     text,
    created_at    timestamptz NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fb_ads_actions_log_ad_id ON fb_ads_actions_log(ad_id);
CREATE INDEX idx_fb_ads_actions_log_created ON fb_ads_actions_log(created_at DESC);
```

---

## ⚠️ Lưu ý quan trọng

### 1. FB Ads API rate limit
- 200 calls/h cho 1 ad account → cron chỉ chạy 1 lần/giờ là OK
- Nếu 50+ ad active → cron 1 lần xử lý đủ (mỗi ad = 4 calls = 200 calls)
- Đặt `wait 2s` giữa mỗi ad trong loop để safe

### 2. Cost threshold dynamic
- Để 20k VND HARDCODE trong env (`FB_ADS_THRESHOLD_VND=20000`)
- Letri đổi env + restart container nếu muốn đổi ngưỡng

### 3. Ad mới có thể chạy cùng lúc bị flag — chống loop
- Sau khi tạo ad mới, ghi `created_at` → cron giờ kế tiếp chỉ check ads đã chạy >= 4 giờ (để có data thống kê)
- Logic SQL: `WHERE created_at < NOW() - INTERVAL '4 hours'`

### 4. KHÔNG động ads của campaign khác objective
- Filter chỉ ads thuộc campaign objective='MESSAGES' (tránh tắt nhầm ads brand/conversion)

---

## 🧪 Test 5 case

1. Ad cost 15k/msg → skip, log OK
2. Ad cost 25k/msg → pause + tạo ad mới + Telegram
3. Ad mới chạy < 4h → skip (chưa đủ data)
4. FB API 429 rate limit → retry 3 lần wait 60s
5. FB API token expired → Telegram dev alert ngay

---

## 📁 Output files

```
claude/pos-system/n8n/workflows/n8n_wf-73-fb-ads-cost-per-msg-auto-pause.json
claude/pos-system/n8n/sql/n8n_2026-05-08-fb-ads-actions-log.sql
orchestrator-ceo/wiki/integration/N8N-73-FB-ADS-AUTO-PAUSE-SPEC.md (sau khi active)
```

---

## ❓ Letri cấp trước khi worker build

1. FB Ads access_token (long-lived) — paste vào file `~/.claude/secrets/fb-ads.env` chmod 600
2. FB Ad Account ID `act_xxx`
3. Telegram chat_id sale team (đã có)
4. Confirm threshold = 20.000 VND/msg

---

*C11 N8N AUTOMATION — Brief FB Ads — 2026-05-08*
