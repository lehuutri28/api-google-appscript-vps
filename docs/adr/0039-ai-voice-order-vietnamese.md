# ADR-0039: AI Voice Order Vietnamese — Đặt Hàng Qua Điện Thoại Tự Động

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6) — được giao bởi Opus CEO
> Status: **PROPOSED** (chờ Opus CEO ACK + Letri đăng ký Stringee + FPT.AI account)
> Reviewers: Opus CEO ERP, C3 AI, C11 N8N, C2 Commerce, Letri

---

## 1. Bối cảnh

### 1.1 Vấn đề thực tế

Vua An Toàn Group phục vụ 2 nhóm khách hàng có hành vi đặt hàng truyền thống:

**B2B KH lớn (PLHCM/PLHN/PLCT/PLDN/KH_AV):**
- Nhân viên mua hàng gọi điện báo số lượng nguyên liệu cần → NV CSKH ghi tay → nhập ERP sau
- Chu trình này xảy ra 2-3 lần/tuần/khách = ~30 cuộc gọi/tuần
- Sai sót nhập liệu xảy ra ~8% (ước tính từ complaint log)

**B2C KH lớn tuổi (đặc biệt tỉnh):**
- Không quen app/web → gọi hotline là kênh duy nhất
- NV CSKH phải thủ công với 200-500 cuộc gọi/ngày cao điểm (Tết, khuyến mãi)

**Hậu quả đo được:**
1. NV CSKH xử lý 60% thời gian chỉ để nhận đơn (không tạo ra giá trị)
2. Sai SKU/số lượng → phải gọi lại xác nhận → tăng AHT lên 8-12 phút/cuộc
3. Ngoài giờ làm việc (18h-9h) không có NV → mất đơn
4. Không có audit trail âm thanh → tranh chấp "tôi không đặt vậy" không giải quyết được

### 1.2 Cơ hội

- FPT.AI và Stringee cung cấp API tiếng Việt ổn định từ 2024
- ADR-0024 đã có Python FastAPI service → tái dùng cho NLU layer
- ADR-0021 Marketing Automation + ADR-0020 Customer Service đã có n8n pipeline → tích hợp được
- VietQR + ADR-0008 Loyalty tích hợp payment/confirm flow

### 1.3 Scope ADR này

Thiết kế hệ thống AI Voice Order (AIVO) hoàn chỉnh cho:
1. Đặt hàng qua giọng nói (order intent)
2. Tra cứu đơn hàng (tracking intent)
3. Khiếu nại/hỏi thông tin (complaint/inquiry intent)
4. Chuyển live agent khi AI không đủ tự tin

---

## 2. Quyết định

**Chọn kiến trúc AIVO 3-layer:**

```
[Telephony Layer]    Stringee (VN, free dev)
        ↓
[Speech AI Layer]    FPT.AI STT (prod) + OpenAI Whisper self-host (fallback/dev)
        ↓
[NLU + Extraction]  Python FastAPI (ADR-0024 service) + custom intent model
        ↓
[Business Logic]    NestJS AIVO Module → Commerce Orders (ADR-0002)
        ↓
[Confirmation]      SMS VietQR link + TTS FPT.AI readback
```

**Key decisions:**
- D1: Telephony provider = **Stringee** (VN, latency thấp, support tiếng Việt tốt hơn Twilio)
- D2: STT primary = **FPT.AI** (92% accuracy VN, support accent tỉnh), fallback = Whisper
- D3: NLU layer tái dùng **Python service ADR-0024** — thêm endpoint mới, không VM mới
- D4: Confirmation = **SMS link VietQR** (không confirm qua voice vì dễ nhầm "đúng"/"không")
- D5: Recording opt-in **bắt buộc** theo Luật Viễn Thông 2023 → IVR thông báo trước ghi âm
- D6: Audio retention = **90 ngày** → auto purge, transcript encrypted lưu lâu hơn

---

## 3. Lý do

### 3.1 Tại sao Stringee thay vì Twilio?

| Tiêu chí | Stringee | Twilio |
|---------|---------|--------|
| Latency VN | < 100ms | 200-400ms (Singapore) |
| Chi phí outbound | ~400đ/phút | ~$0.013/phút (~340đ) |
| VN local number | Có (miễn phí dev) | Cần mua |
| Tiếng Việt TTS | Tích hợp sẵn | Phải integrate riêng |
| Support | Tiếng Việt | English only |
| Webhook | REST + WebSocket | REST |

Stringee thắng về latency và ecosystem tiếng Việt. Twilio fallback nếu Stringee gặp downtime.

### 3.2 Tại sao FPT.AI thay vì Google Cloud STT?

FPT.AI được chọn làm primary vì:
- Accuracy 92% với accent Nam/Trung/Bắc trong môi trường nhiễu (quán trà, văn phòng)
- Hỗ trợ domain-specific vocabulary (tên sản phẩm Wecha, NMVAT)
- Data không rời Việt Nam → tuân thủ PDPA VN
- Có custom vocabulary API → feed SKU/tên SP → giảm WER thêm 3-5%

Google Cloud STT tốt hơn cho accent chuẩn nhưng yếu miền Trung/Nam — đây là phần lớn KH Wecha.

### 3.3 Tại sao Whisper làm fallback?

- Self-host trên GPU server NMVAT → zero marginal cost
- Fine-tune được với audio recording thực tế (sau 90 ngày có đủ data)
- Dùng cho dev/test để tránh chi phí FPT.AI
- Khi FPT.AI down → tự động failover

### 3.4 Tại sao confirm qua SMS không qua voice?

Voice confirmation rủi ro cao:
- KH nói "đúng" có thể bị hiểu sai (nền ồn, accent)
- Không có audit trail rõ ràng
- KH lớn tuổi dễ nhầm lẫn khi TTS đọc nhanh 3-5 sản phẩm

SMS link VietQR:
- KH review đơn trên phone trước khi bấm
- Tích hợp thanh toán ngay
- Có timestamp + device fingerprint → không thể chối
- Phù hợp với ADR-0008 Loyalty (cộng điểm khi confirm)

---

## 4. Flow chi tiết

### 4.1 Happy path — Đặt hàng thành công

```
KH gọi hotline 1800-xxxx
    ↓
IVR: "Xin chào! Cuộc gọi này có thể được ghi âm để nâng cao chất lượng.
      Để đặt hàng bấm 1 / Tra cứu đơn bấm 2 / Gặp nhân viên bấm 0"
    ↓ [KH bấm 1]
IVR: "Vui lòng nói tên và số lượng sản phẩm sau tiếng bíp"
    ↓
[Whisper/FPT STT] → transcript: "tôi muốn đặt 10 hộp trà ô long wecha loại 500 gram"
    ↓
[Python NLU] → {
  intent: "order",
  confidence: 0.91,
  entities: [
    { sku: "WECHA-OLONG-500G", qty: 10, confidence: 0.88 }
  ],
  customer_phone: "0901234567"
}
    ↓ [confidence > 0.75]
TTS đọc lại: "Tôi hiểu anh/chị muốn đặt 10 hộp Trà Ô Long Wecha 500g, tổng 1.250.000đ.
              Tôi sẽ gửi SMS xác nhận đến số này, anh/chị bấm vào link để hoàn tất."
    ↓
[Save voice_extracted_orders: status=pending_confirmation]
[Send SMS] → "Xác nhận đơn hàng: 10x Trà Ô Long 500g = 1.250.000đ [LINK VietQR]"
    ↓ [KH click link trong 30 phút]
[Create commerce/orders] → order_id: ORD-2026-xxxxx
[Cộng loyalty point ADR-0008]
[Trigger n8n notify CSKH]
```

### 4.2 Fallback path — Confidence thấp

```
[Python NLU] → { confidence: 0.58 }
    ↓ [confidence < 0.75]
TTS: "Xin lỗi tôi chưa hiểu rõ. Để đặt hàng chính xác, tôi sẽ kết nối
      anh/chị với nhân viên CSKH ngay bây giờ."
    ↓
[voice_handoffs INSERT: reason=low_confidence]
[Stringee transfer to agent queue]
[Slack/Telegram notify CSKH team]
[Lưu transcript để agent context]
```

### 4.3 Out-of-hours path

```
KH gọi ngoài 8h-22h
    ↓
IVR: "Ngoài giờ làm việc. Hệ thống ghi nhận cuộc gọi, nhân viên sẽ
      liên hệ lại trong 30 phút khi mở cửa. Hoặc bấm 1 để đặt hàng
      tự động 24/7."
    ↓ [KH bấm 1]
[Tiếp tục flow đặt hàng AI bình thường]
```

---

## 5. Schema Design (8 bảng)

### 5.1 voice_calls

```sql
CREATE TABLE voice_calls (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  call_sid        VARCHAR(64) NOT NULL UNIQUE, -- Stringee/Twilio call SID
  customer_phone  VARCHAR(20) NOT NULL,         -- E.164 format
  customer_id     UUID REFERENCES customers(id), -- NULL nếu chưa lookup
  direction       VARCHAR(16) NOT NULL DEFAULT 'inbound', -- inbound/outbound
  started_at      TIMESTAMPTZ NOT NULL,
  answered_at     TIMESTAMPTZ,
  ended_at        TIMESTAMPTZ,
  duration_seconds INTEGER,
  status          VARCHAR(32) NOT NULL DEFAULT 'in_progress',
  -- in_progress/completed/failed/transferred/no_answer
  ivr_path        JSONB,                         -- ["press_1","order_flow"]
  recording_opted_in BOOLEAN NOT NULL DEFAULT FALSE,
  audio_url       TEXT,                          -- encrypted S3 URL, NULL nếu no opt-in
  transcript      TEXT,                          -- full transcript plaintext
  transcript_encrypted TEXT,                     -- AES-256 encrypted (lưu transcript này lâu dài)
  provider        VARCHAR(32) NOT NULL DEFAULT 'stringee',
  raw_webhook     JSONB,                         -- debug payload from provider
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Audit
  CONSTRAINT chk_recording CHECK (
    recording_opted_in = TRUE OR audio_url IS NULL
  )
);

CREATE INDEX idx_voice_calls_tenant_started ON voice_calls(tenant_id, started_at DESC);
CREATE INDEX idx_voice_calls_customer_phone ON voice_calls(tenant_id, customer_phone);
CREATE INDEX idx_voice_calls_status ON voice_calls(tenant_id, status);
```

### 5.2 voice_intents

```sql
CREATE TABLE voice_intents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id         UUID NOT NULL REFERENCES voice_calls(id) ON DELETE CASCADE,
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  intent          VARCHAR(32) NOT NULL,
  -- order / inquiry / tracking / complaint / greeting / unclear
  sub_intent      VARCHAR(64),                   -- order.new / order.modify / tracking.status
  confidence      NUMERIC(4,3) NOT NULL,         -- 0.000 - 1.000
  raw_text        TEXT NOT NULL,                 -- KH nói gì
  model_used      VARCHAR(64),                   -- fpt_ai_v2 / whisper_large_v3
  detected_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata        JSONB,                         -- entities extracted raw
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_voice_intents_call ON voice_intents(call_id);
CREATE INDEX idx_voice_intents_intent ON voice_intents(tenant_id, intent, detected_at DESC);
```

### 5.3 voice_extracted_orders

```sql
CREATE TABLE voice_extracted_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id         UUID NOT NULL REFERENCES voice_calls(id) ON DELETE CASCADE,
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  customer_id     UUID REFERENCES customers(id),
  customer_phone  VARCHAR(20) NOT NULL,
  -- Items extracted từ voice
  items           JSONB NOT NULL,
  -- [{"sku":"WECHA-OLONG-500G","name":"Trà Ô Long 500g","qty":10,"unit_price":125000,"total":1250000}]
  subtotal        NUMERIC(15,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(15,2) NOT NULL DEFAULT 0,
  total           NUMERIC(15,2) NOT NULL DEFAULT 0,
  currency        CHAR(3) NOT NULL DEFAULT 'VND',
  -- Trạng thái xác nhận
  status          VARCHAR(32) NOT NULL DEFAULT 'pending_confirmation',
  -- pending_confirmation / confirmed / rejected / expired / failed
  confirmation_token VARCHAR(64) UNIQUE,         -- SMS link token
  confirmation_sent_at TIMESTAMPTZ,
  confirmed_at    TIMESTAMPTZ,
  expired_at      TIMESTAMPTZ,                   -- 30 phút sau khi gửi SMS
  -- Sau khi KH confirm → tạo order thật
  order_id        UUID REFERENCES orders(id),    -- NULL cho đến khi confirmed
  -- Extraction quality
  extraction_confidence NUMERIC(4,3),
  items_verified  BOOLEAN DEFAULT FALSE,         -- đã map SKU thành công
  unresolved_items JSONB,                        -- items không map được SKU
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_voice_extracted_status ON voice_extracted_orders(tenant_id, status, expired_at);
CREATE INDEX idx_voice_extracted_customer ON voice_extracted_orders(tenant_id, customer_phone);
```

### 5.4 voice_ivr_menus

```sql
CREATE TABLE voice_ivr_menus (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  name            VARCHAR(128) NOT NULL,         -- "main_menu", "order_flow", "tracking_flow"
  version         INTEGER NOT NULL DEFAULT 1,
  is_active       BOOLEAN NOT NULL DEFAULT FALSE,
  options         JSONB NOT NULL,
  -- {
  --   "greeting_text": "Xin chào...",
  --   "greeting_audio_url": "s3://...",
  --   "items": [
  --     {"key": "1", "label": "Đặt hàng", "action": "flow", "flow_id": "order_flow"},
  --     {"key": "2", "label": "Tra cứu", "action": "flow", "flow_id": "tracking_flow"},
  --     {"key": "0", "label": "Gặp nhân viên", "action": "transfer", "queue": "cskh"}
  --   ],
  --   "timeout_seconds": 10,
  --   "max_retries": 3
  -- }
  language        VARCHAR(8) NOT NULL DEFAULT 'vi',
  created_by      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE voice_ivr_menus IS 'Cấu hình menu IVR. Mỗi tenant có thể có nhiều version, chỉ 1 is_active=TRUE.';
```

### 5.5 voice_handoffs

```sql
CREATE TABLE voice_handoffs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id         UUID NOT NULL REFERENCES voice_calls(id) ON DELETE CASCADE,
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  reason          VARCHAR(64) NOT NULL,
  -- low_confidence / customer_request / error / out_of_scope / complaint
  ai_confidence   NUMERIC(4,3),                  -- confidence tại thời điểm handoff
  agent_user_id   UUID REFERENCES users(id),     -- NULL cho đến khi agent nhận
  handed_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  agent_accepted_at TIMESTAMPTZ,
  resolved_at     TIMESTAMPTZ,
  resolution      VARCHAR(32),                   -- order_placed / info_provided / complaint_logged
  agent_notes     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_voice_handoffs_agent ON voice_handoffs(agent_user_id, handed_at DESC);
CREATE INDEX idx_voice_handoffs_reason ON voice_handoffs(tenant_id, reason, handed_at DESC);
```

### 5.6 voice_models

```sql
CREATE TABLE voice_models (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  model_type      VARCHAR(32) NOT NULL,          -- stt / nlu / tts
  provider        VARCHAR(64) NOT NULL,          -- fpt_ai / whisper / google / openai
  version         VARCHAR(64) NOT NULL,          -- fpt_ai_asr_v2 / whisper-large-v3
  accuracy_benchmark NUMERIC(5,3),              -- WER trên test set Wecha (0.921 = 92.1%)
  is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
  is_fallback     BOOLEAN NOT NULL DEFAULT FALSE,
  config          JSONB,                         -- API keys ref (không lưu secret thật), params
  custom_vocab    JSONB,                         -- ["Wecha","Ô Long","NMVAT",...]
  activated_at    TIMESTAMPTZ,
  deactivated_at  TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_model_role CHECK (
    NOT (is_primary = TRUE AND is_fallback = TRUE)
  )
);
```

### 5.7 voice_call_quality_metrics

```sql
CREATE TABLE voice_call_quality_metrics (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id         UUID NOT NULL REFERENCES voice_calls(id) ON DELETE CASCADE,
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  -- STT quality
  transcript_word_count INTEGER,
  transcript_accuracy_score NUMERIC(4,3),       -- estimated WER (so với ground truth nếu có)
  -- NLU quality
  intent_accuracy_score NUMERIC(4,3),           -- human-labeled vs AI
  intent_final    VARCHAR(32),                  -- kết quả cuối (sau handoff nếu có)
  -- Business outcome
  converted_to_order BOOLEAN DEFAULT FALSE,
  order_id        UUID REFERENCES orders(id),
  handoff_occurred BOOLEAN DEFAULT FALSE,
  -- UX metrics
  ivr_depth       INTEGER DEFAULT 0,            -- số bước KH đi qua
  call_abandoned  BOOLEAN DEFAULT FALSE,        -- KH cúp trước khi hoàn thành
  -- Timing
  time_to_intent_ms INTEGER,                    -- ms từ khi KH nói đến khi intent detected
  time_to_confirm_ms INTEGER,                   -- ms đến khi SMS gửi
  computed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_voice_quality_tenant_date ON voice_call_quality_metrics(tenant_id, computed_at DESC);
```

### 5.8 voice_call_recordings

```sql
CREATE TABLE voice_call_recordings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id         UUID NOT NULL REFERENCES voice_calls(id) ON DELETE CASCADE,
  tenant_id       UUID NOT NULL REFERENCES tenants(id),
  -- Storage
  audio_url_encrypted TEXT NOT NULL,            -- AES-256-GCM encrypted S3 URL
  file_size_bytes BIGINT,
  duration_seconds INTEGER,
  format          VARCHAR(16) DEFAULT 'mp3',    -- mp3 / wav / opus
  -- Retention policy
  retention_days  INTEGER NOT NULL DEFAULT 90,
  scheduled_deletion_at TIMESTAMPTZ NOT NULL,   -- started_at + retention_days
  deleted_at      TIMESTAMPTZ,                  -- NULL = còn tồn tại
  deletion_confirmed_by UUID REFERENCES users(id),
  -- Opt-in record (proof)
  opt_in_confirmed_at TIMESTAMPTZ NOT NULL,
  opt_in_method   VARCHAR(32) DEFAULT 'ivr_keypress', -- ivr_keypress / verbal / sms
  -- Legal
  legal_hold      BOOLEAN DEFAULT FALSE,        -- block deletion khi có tranh chấp pháp lý
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_retention CHECK (retention_days BETWEEN 7 AND 365)
);

CREATE INDEX idx_voice_recordings_deletion ON voice_call_recordings(scheduled_deletion_at)
  WHERE deleted_at IS NULL AND legal_hold = FALSE;

COMMENT ON TABLE voice_call_recordings IS
  'Chỉ tạo record khi KH opt-in ghi âm qua IVR. Auto-purge sau 90 ngày.
   Legal hold ngăn xóa khi có tranh chấp.';
```

---

## 6. REST API Endpoints (11 endpoints)

### 6.1 Webhook từ Stringee/Twilio

#### POST /webhook/voice/call-started

Stringee gọi khi KH kết nối.

```
Headers: X-Stringee-Signature: <HMAC-SHA256>
Body: {
  call_sid: "STR-abc123",
  from: "+84901234567",
  to: "+18001234567",
  direction: "inbound",
  started_at: "2026-05-04T08:30:00Z"
}
Response: {
  action: "play_ivr",
  menu_id: "main_menu",
  recording_prompt: "Cuộc gọi này có thể được ghi âm..."
}
```

#### POST /webhook/voice/transcript

Stringee stream từng đoạn transcript realtime.

```
Body: {
  call_sid: "STR-abc123",
  segment_id: "seg-001",
  text: "tôi muốn đặt mười hộp trà",
  confidence: 0.89,
  is_final: false,
  offset_ms: 3200
}
```

#### POST /webhook/voice/call-ended

```
Body: {
  call_sid: "STR-abc123",
  duration_seconds: 142,
  ended_reason: "normal_clearing",
  recording_url: "s3://..."
}
```

### 6.2 Internal AI Service

#### POST /internal/voice/extract-order

NestJS gọi Python FastAPI (ADR-0024 service) để extract đơn từ transcript.

```
Request: {
  call_id: "uuid",
  transcript: "tôi đặt 10 hộp trà ô long wecha 500 gram và 5 chai trà sữa taro",
  customer_phone: "0901234567",
  tenant_id: "uuid"
}
Response: {
  intent: "order",
  confidence: 0.88,
  items: [
    {
      raw_text: "10 hộp trà ô long wecha 500 gram",
      sku: "WECHA-OLONG-500G",
      name: "Trà Ô Long Wecha 500g",
      qty: 10,
      unit_price: 125000,
      confidence: 0.91
    },
    {
      raw_text: "5 chai trà sữa taro",
      sku: null,
      name_candidate: "Trà Sữa Taro",
      qty: 5,
      confidence: 0.62,
      error: "sku_not_found"
    }
  ],
  unresolved_count: 1
}
```

### 6.3 Admin API

#### GET /admin/voice/calls?period=last-7d

Query params: `period`, `status`, `intent`, `customer_phone`, `page`, `limit`

```
Response: {
  data: [VoiceCallSummaryDTO[]],
  meta: { total, page, limit },
  stats: {
    total_calls: 342,
    avg_duration_seconds: 187,
    conversion_rate: 0.71,
    handoff_rate: 0.18,
    ai_accuracy: 0.89
  }
}
```

#### GET /admin/voice/calls/:id/transcript

Trả transcript đầy đủ + intent + extracted order cho một cuộc gọi cụ thể.

Auth: RBAC role `voice.admin` hoặc `cskh.supervisor`

#### POST /admin/voice/calls/:id/handoff

Manual handoff từ admin dashboard.

```
Body: { reason: "customer_request", agent_user_id: "uuid" }
```

#### GET /admin/voice/dashboard

Trả metrics cho dashboard:

```
Response: {
  period: "last_7d",
  call_volume: { total: 342, by_intent: {...}, by_hour: [...] },
  conversion: {
    total_orders_created: 243,
    revenue_attributed: 87500000,
    avg_order_value: 360000
  },
  ai_performance: {
    stt_accuracy: 0.91,
    intent_accuracy: 0.88,
    order_extraction_accuracy: 0.85,
    handoff_rate: 0.18
  },
  top_skus_ordered_by_voice: [...]
}
```

#### POST /admin/voice/ivr-menus

Tạo IVR menu version mới. Trả về id để activate riêng.

#### POST /admin/voice/handoff-rules

Cấu hình ngưỡng tự động handoff:

```
Body: {
  intent_confidence_threshold: 0.75,
  extraction_confidence_threshold: 0.70,
  max_retry_before_handoff: 2,
  out_of_hours_action: "ai_only",   -- ai_only / voicemail / reject
  complaint_auto_handoff: true
}
```

### 6.4 Customer-facing

#### POST /customer/voice/confirm-order/:callId

KH click link SMS → browser/app gọi endpoint này để xem đơn + confirm.

```
Headers: X-Confirmation-Token: <token từ SMS>
Response: {
  call_id: "uuid",
  items: [...],
  total: 1250000,
  payment_qr_url: "...",
  expires_at: "2026-05-04T09:00:00Z"
}
```

KH bấm "Xác nhận" → POST same endpoint với `{ action: "confirm" }` → tạo order thật.

---

## 7. Provider Comparison

| Provider | Vietnamese Accuracy | Cost | Pros | Cons |
|----------|--------------------|----|------|------|
| **FPT.AI** (CHỌN) | 92% | ~500-1000đ/phút | VN local, support accent tỉnh, custom vocab, data sovereignty | API docs tiếng Việt ít, SLA chưa rõ ràng |
| **OpenAI Whisper** (fallback) | 90% | $0.006/phút (~150đ) hoặc miễn phí self-host | Open source, self-host được, fine-tune được | Cần GPU, latency cao hơn, yếu nhiễu nền |
| **Google Cloud STT** | 88% | $0.006/15s (~150đ/phút) | Accuracy global tốt nhất, SLA 99.9% | Yếu accent miền Trung/Nam, data ra ngoài VN |
| **VIN.AI** | 91% | ~300-700đ/phút | Local, multi-accent | UI cũ, tài liệu ít, ít cộng đồng |
| **Azure Cognitive** | 85% | $1/giờ (~280đ/phút) | Tích hợp tốt với Microsoft stack | Thấp nhất về VN accuracy |

**Telephony Provider:**

| Provider | Chi phí | Latency VN | VN Number | Đặc điểm |
|---------|---------|-----------|----------|---------|
| **Stringee** (CHỌN) | ~400đ/phút | <100ms | Có, miễn phí dev | VN-made, support tiếng Việt, free tier |
| **Twilio** | ~340đ/phút | 200-400ms | Cần mua | Global coverage, SLA tốt, docs tốt |
| **VBee** | ~200-500đ/phút | <80ms | Có | Chuyên TTS VN, ít tính năng IVR |

---

## 8. Kiến Trúc Kỹ Thuật

### 8.1 Component diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        KH gọi điện                          │
└───────────────────────────┬─────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│  Stringee Cloud                                             │
│  - Nhận cuộc gọi → webhook call-started                    │
│  - Stream audio → FPT.AI STT realtime                      │
│  - Nhận transcript → webhook transcript                    │
│  - Phát TTS response về KH                                 │
│  - Transfer to agent nếu handoff                           │
└───────────────────────────┬─────────────────────────────────┘
                            ↓ HTTPS webhooks
┌─────────────────────────────────────────────────────────────┐
│  NestJS AIVO Module (apps/api/src/modules/voice/)          │
│  - VoiceWebhookController                                  │
│  - VoiceCallService (state machine)                        │
│  - VoiceOrderService (confirm + create order)              │
│  - VoiceAdminController                                    │
│  ↓ gRPC/HTTP                                               │
│  Python FastAPI AI Service (ADR-0024)                      │
│  - /voice/extract-intent (NLU)                             │
│  - /voice/extract-order (entity extraction)                │
│  - Whisper fallback endpoint                               │
└────────────────┬────────────────┬───────────────────────────┘
                 ↓                ↓
         PostgreSQL          n8n Workflows (ADR-0029)
         (8 bảng AIVO)       - sms-confirmation-flow
                              - handoff-notify-cskh
                              - order-created-notify
                              - recording-purge-cron
```

### 8.2 State machine của voice_calls

```
created → in_progress → [order_extracted] → pending_confirmation
                     ↘                   ↘
                      transferred        confirmed → order_created
                     ↗                   ↘
                  low_confidence          rejected
                                          expired (30 phút)
```

### 8.3 n8n Workflows cần tạo (C11)

1. **voice-sms-confirmation**: Khi voice_extracted_orders INSERT với status=pending_confirmation → gửi SMS link qua Twilio SMS/Zalo OA
2. **voice-handoff-notify**: Khi voice_handoffs INSERT → Slack notify CSKH team với context transcript
3. **voice-order-created**: Khi order confirm → notify CSKH + warehouse (link ADR-0029)
4. **voice-recording-purge**: Cron daily → xóa recording quá 90 ngày (không có legal_hold)
5. **voice-quality-report**: Weekly → aggregate metrics → email C3 AI + Letri

---

## 9. Bảo Mật + PII

### 9.1 Luật áp dụng (VN 2026)

- **Luật Viễn Thông 2023**: Phải thông báo ghi âm trước cuộc gọi, phải có opt-in rõ ràng
- **Nghị định 13/2023/NĐ-CP**: PII (số điện thoại, giọng nói) phải được bảo vệ
- **Luật An ninh mạng**: Log cuộc gọi phải lưu tối thiểu 2 năm (transcript encrypted)

### 9.2 Implementation

| PII Asset | Lưu trữ | Mã hóa | Retention | Xóa |
|-----------|---------|--------|----------|-----|
| Số điện thoại | voice_calls.customer_phone | Plaintext (cần để lookup) | Vĩnh viễn | Không xóa (cần cho billing) |
| Audio recording | voice_call_recordings.audio_url_encrypted | AES-256-GCM | 90 ngày | Auto purge + xác nhận |
| Transcript | voice_calls.transcript_encrypted | AES-256-GCM | 2 năm | Manual, cần legal_hold check |
| Items đặt hàng | voice_extracted_orders.items | Plaintext JSONB | Theo orders table | Theo policy xóa order |

### 9.3 Audit log

Mọi access vào transcript hoặc audio → ghi `audit_logs` (bảng ADR-0001):
```sql
INSERT INTO audit_logs (
  entity_type, entity_id, action, actor_id, metadata
) VALUES (
  'voice_call', call_id, 'transcript_accessed',
  current_user_id, jsonb_build_object('reason', reason)
);
```

---

## 10. Alternatives không chọn

### A. Xây STT từ đầu

Bác bỏ: Cần 10,000+ giờ audio training data + team ML 3-5 người + 2-3 năm. Không realistic.

### B. Chỉ IVR keypad (không AI)

Bác bỏ: KH phải bấm mã SKU → không phù hợp KH lớn tuổi, mất ưu thế tự nhiên.

### C. WhatsApp Voice Bot

Bác bỏ: KH B2B thích gọi điện thoại trực tiếp, không phải app chat. Thêm đó WhatsApp Business API VN có nhiều giới hạn.

### D. Tích hợp Zalo OA Voice

Bác bỏ: Zalo OA không support real-time voice call chất lượng cao. Phù hợp hơn cho text/chat.

---

## 11. Hệ Quả

### Tích cực

1. **Giảm 60% workload CSKH** cho tác vụ nhận đơn thủ công
2. **Tăng 30% đơn ngoài giờ** (AI hoạt động 24/7)
3. **Audit trail hoàn chỉnh**: Mọi cuộc gọi đặt hàng đều có transcript + timestamp + outcome
4. **Giảm sai sót** từ 8% → dự kiến < 2% (KH review qua SMS trước confirm)

### Tiêu cực / Rủi ro

1. **Chi phí vận hành**: 3-5tr/tháng AI compute + 1-2tr/tháng telephony (cần Letri approve)
2. **Phụ thuộc vendor**: FPT.AI + Stringee downtime → ảnh hưởng đơn hàng. Mitigate: Whisper fallback + Twilio fallback
3. **Accuracy giới hạn**: 92% STT = vẫn 8% có lỗi. Mitigate: SMS confirm bắt buộc, human review unresolved items
4. **KH từ chối AI**: Một số KH lớn tuổi sẽ insist "nói chuyện người thật". Mitigate: handoff 0 luôn sẵn sàng

### Migration path

- Tuần 1-2: Parallel run — AI listen + ghi transcript nhưng NV vẫn nhận tay
- Tuần 3-4: AI handle order extraction, NV xác nhận
- Tuần 5-6: AI tự chạy với handoff threshold = 0.75, NV chỉ xử lý handoff
- Sau tuần 6: Review accuracy → hạ threshold xuống 0.70 nếu ổn

---

## 12. Tham khảo

- ADR-0024: AI Demand Forecast — Python FastAPI service tái dùng
- ADR-0021: Marketing Automation — n8n pipeline tích hợp
- ADR-0020: Customer Service SLA Ticketing — handoff flow
- ADR-0008: Loyalty Point System — cộng điểm khi confirm qua voice
- ADR-0002: Multi-tenant Commerce Core
- [FPT.AI API Docs](https://fpt.ai/vi/speech-to-text)
- [Stringee Developer Docs](https://developer.stringee.com)
- [Luật Viễn Thông 2023 — Điều 15 Ghi âm](https://vanban.chinhphu.vn)
- [Nghị định 13/2023 bảo vệ dữ liệu cá nhân](https://vanban.chinhphu.vn)
- [Whisper VN Fine-tuning Guide](https://huggingface.co/vinai/PhoWhisper-large)
