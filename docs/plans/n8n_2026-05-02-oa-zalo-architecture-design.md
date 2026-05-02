# OA Zalo — Thiết kế kết cấu kỹ thuật + sơ đồ node

**Date**: 2026-05-02
**Author**: C11 N8N AUTOMATION
**Reference V4 source**: `facebook_chatai_V4 copy` (id `28LAclJNNiDHB8Za`, inactive — Letri cấp quyền mở)
**Build target**: `oa-zalo-chat-ai-vuaantoan copy 2` (id `si0KrGoeN55Khat8`, inactive — em build vào đây)

---

## 0. 🛑 Nguyên tắc bất biến (lặp lại để nhớ)

1. **KHÔNG động** flow active
2. **KHÔNG mở** flow active
3. **KHÔNG tự active** workflow — Letri tự bật

→ Em chỉ build trên `si0KrGoeN55Khat8` (inactive). Audit đọc từ `28LAclJNNiDHB8Za` (V4 copy inactive) hoặc file JSON đã download.

---

## 1. Sơ đồ chức năng kỹ thuật (functional level)

### 1.1 Luồng business V4 hiện chạy ở Facebook

```mermaid
flowchart TD
    WH[Webhook FB] --> REF[Parse referral_info<br/>pid = ad ID]
    REF --> EVT{Event type?}
    EVT -->|messaging| MSG[Tin nhắn khách/NV]
    EVT -->|feed| FEED[Reaction post]
    EVT -->|standby| STBY[Bot pause]
    EVT -->|handover| HOV[Bàn giao agent]

    MSG --> CLS{Khách hay NV?}
    CLS -->|Khách| HUM[xem_humandangchat<br/>5s debounce]
    CLS -->|Nhân viên| NV[ai_phantichnhanviengui]
    HUM --> AIK[ai_phantichkhachgui]
    AIK --> KW[ai_keywords]
    AIK --> AGENT[AI Agent reply]
    KW --> SAVE[Lưu chat_intents/keywords]
    AGENT --> SPLIT[Cắt 2000 ký tự]
    SPLIT --> REPLY[HTTP Graph FB reply]
    REPLY --> ENG[engagement_events score]
    ENG -->|score>=20| TG[Telegram hot lead alert]

    FEED --> RX[parse FB reaction]
    RX --> RXSAVE[Lưu fb_reaction_histories]
    RXSAVE --> ENG
```

### 1.2 Luồng business OA Zalo hiện tại (đã có)

```mermaid
flowchart TD
    WH[Webhook Zalo OA] --> ETI[Extract Token Info]
    ETI --> CHECK{Token còn hạn?}
    CHECK -->|Hết hạn| REFRESH[HTTP Refresh Zalo OAuth]
    CHECK -->|Còn| TYPE[oa_type switch]
    REFRESH --> SAVE_TK[Save token Sheet+DB]
    SAVE_TK --> TYPE

    TYPE -->|user_send_text| MSG[xử lý tin]
    TYPE -->|oa_send_text| BOT[bot tự gửi - bỏ qua]
    TYPE -->|user_send_image| IMG[xử lý hình]
    TYPE -->|follow/unfollow| LF[log lifecycle]

    MSG --> AGENT[AI Agent reply<br/>4 chain hiện có]
    AGENT --> REPLY[HTTP Zalo reply]
```

### 1.3 Gap: chức năng V4 có mà OA Zalo CHƯA có

| Chức năng | V4 có | OA Zalo có | Cần thêm |
|---|---|---|---|
| Webhook + parse | ✅ | ✅ | KHÔNG |
| Refresh token | ✅ (FB long-lived) | ✅ (Zalo phức tạp hơn) | KHÔNG |
| Phân biệt khách/NV | ✅ `xacdinh_nhanvien/bot` | ❌ | **THÊM** |
| AI phân tích intent KHÁCH | ✅ `ai_phantichkhachgui` | ❌ | **THÊM** |
| AI phân tích reasoning NV | ✅ `ai_phantichnhanviengui` | ❌ | **THÊM** |
| AI keyword extraction | ✅ `ai_keywords` | ❌ | **THÊM** |
| Lấy 5 câu khách hỏi gần nhất | ✅ `lay_lichsutrochuyen` | ❌ | **THÊM** |
| Sắp xếp lịch sử | ✅ `xapxep_lichsu` | ❌ | **THÊM** |
| Lưu chat_intents | ✅ Postgres | ❌ | **THÊM** |
| Lưu chat_keywords | ✅ Postgres | ❌ | **THÊM** |
| Detect human handover (5s debounce) | ✅ `xem_humandangchat` + `cho_5giay` | ❌ | **THÊM** |
| Engagement score + hot lead | ✅ `save_engagement_events` | ❌ | **THÊM** |
| Telegram báo cáo | ✅ 5 node telegram | ❌ | **THÊM** |
| Cắt đoạn dài 2000 ký tự | ✅ `catdoan_2000kytu` | ❌ | **THÊM** |
| AI Agent reply chính | ✅ 8 chain (quick/context/product/...) | ✅ 4 chain | KHÔNG đụng (OA tự lo) |
| FB reaction (like/love) | ✅ | ❌ | **BỎ** (Zalo không có) |
| FB referral ad parsing | ✅ `referral_info` | ❌ | **VIẾT MỚI cho Zalo pid** |

---

## 2. Sơ đồ node chi tiết — phần CẦN THÊM vào Zalo copy 2

### 2.1 Cụm AI_INTENT_KHACH (4 node mới)

```mermaid
flowchart LR
    subgraph "Trigger từ tin khách"
      A[Tin nhắn khách<br/>từ webhook OA] --> B[xacdinh_loaikhachgui_zalo<br/>SWITCH text/image/sticker/file]
    end
    B --> C[ai_phantichkhachgui_zalo<br/>chainLlm Vertex Gemini Flash]
    C --> D[Structured Output Parser_zalo<br/>JSON 5 field]
    C --> E[ai_phantich_zalo<br/>SET trích xuất output]
    E --> F[(Lưu chat_intents<br/>channel='zalo_oa')]
    M[Google Vertex Chat Model_zalo] -.ai_languageModel.-> C
    D -.ai_outputParser.-> C
```

**Code chi tiết em sẽ viết**:
- `xacdinh_loaikhachgui_zalo` — Switch v3.2, route theo `body.message.attachments[0].type` (Zalo path) hoặc fallback `text` nếu chỉ có `body.message.text`
- `ai_phantichkhachgui_zalo` — chainLlm v1.7, prompt full clone V4 (~1500 token), input từ `body.message`, output JSON 5 field
- `Structured Output Parser_zalo` — schema JSON 5 field: key_words, message_text, message_ai, media_analysis, decision_reason
- `ai_phantich_zalo` — Set v3.4, trích `$json.output.key_words`, `$json.output.message_ai`...
- Model: `Google Vertex Chat Model_zalo` (lmChatGoogleVertex), credential `thaylehuutri`, model `gemini-2.5-flash`

### 2.2 Cụm AI_INTENT_NHANVIEN (4 node mới)

```mermaid
flowchart LR
    A[Tin từ admin Zalo<br/>body.admin_id != null] --> B[xacdinh_loaikhachgui1_zalo<br/>SWITCH route]
    B --> C[ai_phantichnhanviengui_zalo<br/>chainLlm reasoning]
    C --> D[Structured Output Parser2_zalo]
    C --> E[ai_phantich1_zalo<br/>SET extract]
    E --> F[(Lưu chat_intents<br/>role='staff')]
    M[Google Vertex Chat Model1_zalo] -.ai_languageModel.-> C
```

### 2.3 Cụm AI_KEYWORDS (1 node + 1 model)

```mermaid
flowchart LR
    A[Final reply text<br/>từ AI Agent OA] --> B[ai_keywords_zalo<br/>chainLlm 1 prompt]
    B --> C[(Lưu chat_keywords<br/>channel='zalo_oa')]
    M[Google Vertex Chat Model3_zalo] -.ai_languageModel.-> B
```

### 2.4 Cụm CHAT_HISTORY + CAU_KHACHHOI (11 node = 6 + 5)

```mermaid
flowchart LR
    A[Tin mới đến] --> B[lay_lichsutrochuyen_zalo<br/>SELECT n8n_chat_histories]
    B --> C[xapxep_lichsu_zalo<br/>SET sắp xếp ASC]
    C --> D[cau_khachhoi_zalo<br/>SET ghép 5 câu]
    D --> E[Pass vào AI prompt]

    %% 3 nhánh history khác nhau cho 3 chain AI
    F[ai_phantichkhachgui input] -.-> B
    G[ai_phantichnhanviengui input] -.-> B1[lay_lichsutrochuyen1_zalo]
    H[AI Agent reply input] -.-> B2[lay_lichsutrochuyen2_zalo]
```

### 2.5 Cụm HUMAN_HANDOVER (4 node, debounce 5s)

```mermaid
flowchart TD
    A[Tin khách đến] --> B[xem_humandangchat_zalo<br/>SELECT chat_control_flags<br/>WHERE oa_id+sender_id]
    B --> C{Human đang chat<br/>trong 30 phút?}
    C -->|Có| D[neuhuman_dangtraloi_zalo<br/>IF skip AI]
    D --> E[Return webhook 200<br/>KHÔNG reply]
    C -->|Không| F[cho_5giay_zalo<br/>WAIT 5s]
    F --> G{Trong 5s NV reply?}
    G -->|Có| H[luu_humancontrol_zalo<br/>UPSERT flag 30 phút]
    H --> E
    G -->|Không| I[Tiếp tục AI flow]
```

### 2.6 Cụm ENGAGEMENT_HOTLEAD + TELEGRAM (8 node)

```mermaid
flowchart LR
    A[AI intent extracted] --> B[tinhtoan_sodiem_zalo<br/>CODE rule điểm]
    B --> C[(save_engagement_events_zalo<br/>+10 nếu intent=mua)]
    C --> D{score >= 20?}
    D -->|Có| E[send_hot_lead_tg_zalo<br/>Telegram]
    D -->|Không| F[End]

    G[Daily 9h] --> H[baocao1_zalo<br/>Tổng số tin]
    G --> I[baocao2_zalo<br/>Hot lead/ngày]
    G --> J[baocao3_zalo<br/>Top intent]
    G --> K[baocao4_zalo<br/>Cost AI]
```

### 2.7 Cụm TEXT_SPLIT (3 node)

```mermaid
flowchart LR
    A[AI reply text] --> B{>1500 ký tự?}
    B -->|Có| C[catdoan_2000kytu_zalo<br/>CODE split paragraph]
    C --> D[Loop Over Items_zalo<br/>splitInBatches]
    D --> E[Send từng tin Zalo]
    B -->|Không| E
```

### 2.8 Cụm REFERRAL_ZALO (1 node viết MỚI — KHÔNG clone V4)

```mermaid
flowchart LR
    A[body.info.pid?] --> B[parse_zalo_pid<br/>CODE extract pid]
    B --> C[(zalo_referral_histories<br/>oa_id, user_id, pid, time)]
```

V4 dùng FB ad reference cấu trúc khác (`entry[0].changes[0].value.referral`). Zalo dùng `body.info.pid` khi khách bấm deeplink quảng cáo Zalo Ads → em viết Code node mới, KHÔNG clone V4.

---

## 3. Bảng node code chi tiết (sẽ build)

| # | Tên node mới | Type | Source clone | Adapt? | Migration cần |
|---|---|---|---|---|---|
| 1 | `xacdinh_loaikhachgui_zalo` | switch v3.2 | V4 `xacdinh_loaikhachgui` | path attachment Zalo | — |
| 2 | `ai_phantichkhachgui_zalo` | @lc/chainLlm v1.7 | V4 `ai_phantichkhachgui` | path body.message + sticker case | — |
| 3 | `Structured Output Parser_zalo` | @lc/outputParserStructured | V4 same | KHÔNG | — |
| 4 | `ai_phantich_zalo` | set v3.4 | V4 same | KHÔNG | — |
| 5 | `Google Vertex Chat Model_zalo` | @lc/lmChatGoogleVertex v1 | V4 same | reuse cred thaylehuutri | — |
| 6 | `xacdinh_loaikhachgui1_zalo` | switch | V4 same | path Zalo | — |
| 7 | `ai_phantichnhanviengui_zalo` | chainLlm | V4 same | path Zalo | — |
| 8 | `Structured Output Parser2_zalo` | outputParser | V4 same | KHÔNG | — |
| 9 | `ai_phantich1_zalo` | set | V4 same | KHÔNG | — |
| 10 | `Google Vertex Chat Model1_zalo` | model | V4 same | reuse | — |
| 11 | `ai_keywords_zalo` | chainLlm | V4 same | KHÔNG | — |
| 12 | `Google Vertex Chat Model3_zalo` | model | V4 same | reuse | — |
| 13-15 | `lay_lichsutrochuyen_zalo` ×3 | postgres SELECT | V4 same | session_id từ body.sender.id | — |
| 16-18 | `xapxep_lichsu_zalo` ×3 | code SET | V4 same | KHÔNG | — |
| 19-23 | `cau_khachhoi_zalo` ×5 | set ghép | V4 same | KHÔNG | — |
| 24 | `xem_humandangchat_zalo` | postgres SELECT | V4 same | oa_id+sender_id | — |
| 25 | `neuhuman_dangtraloi_zalo` | if | V4 same | KHÔNG | — |
| 26 | `luu_humancontrol_zalo` | postgres UPSERT | V4 same | KHÔNG | — |
| 27 | `cho_5giay_zalo` | wait 5s | V4 same | KHÔNG | — |
| 28 | `save_engagement_events_zalo` | postgres INSERT | V4 same (bỏ ad_id) | source='zalo_oa' | 0043 ADD channel |
| 29 | `tinhtoan_sodiem_zalo` | code rule | V4 same | KHÔNG | — |
| 30 | `send_hot_lead_tg_zalo` | telegram | V4 same | text "Zalo" thay "FB" | — |
| 31-34 | `baocao1-4_zalo` | telegram | V4 same | text Zalo | — |
| 35 | `neu_qua1500kytu_zalo` | if | V4 same | KHÔNG | — |
| 36 | `catdoan_2000kytu_zalo` | code | V4 same | KHÔNG | — |
| 37 | `Loop Over Items_zalo` | splitInBatches | V4 same | KHÔNG | — |
| 38 | `parse_zalo_pid` | code | **VIẾT MỚI** | parse body.info.pid | (NEW) `zalo_referral_histories` |

**Tổng**: 38 node mới + tích hợp connection vào main flow OA hiện có.

---

## 4. Migration DB cần (3 file)

```
0041_chat_intents_channel.sql        ALREADY (Wave 1)
0042_chat_keywords_channel.sql       ALREADY (Wave 1)
0043_engagement_events_channel.sql   NEW (Wave 2)
0044_zalo_referral_histories.sql     NEW (table mới hoàn toàn)
```

---

## 5. Sơ đồ tích hợp vào main flow OA Zalo (anchor points)

OA Zalo hiện có flow đại loại:
```
Webhook → Extract Token Info → oa_type switch → AI Agent reply → HTTP Reply Zalo
```

Em sẽ chèn cụm `_zalo` mới vào **3 anchor**:

```mermaid
flowchart TD
    WH[Webhook OA] --> ETI[Extract Token Info<br/>OA hiện có]
    ETI --> RP[parse_zalo_pid<br/>NEW VIẾT MỚI]
    RP --> OAT[oa_type<br/>OA hiện có]
    OAT -->|user_send_text| HUM[xem_humandangchat_zalo<br/>NEW HUMAN_HANDOVER]
    HUM --> WAIT[cho_5giay_zalo<br/>NEW]
    WAIT --> AIK[ai_phantichkhachgui_zalo<br/>NEW AI_INTENT]
    AIK --> CHAT_HIST[lay_lichsutrochuyen_zalo<br/>NEW]
    CHAT_HIST --> AGENT[AI Agent OA hiện có]
    AGENT --> KW[ai_keywords_zalo<br/>NEW]
    KW --> SAVE_INTENT[(chat_intents/keywords)]
    KW --> ENG[engagement_events_zalo<br/>NEW]
    ENG -->|score>=20| TG[send_hot_lead_tg_zalo<br/>NEW]
    AGENT --> SPLIT[catdoan_2000kytu_zalo<br/>NEW]
    SPLIT --> REPLY[HTTP Reply Zalo<br/>OA hiện có]

    OAT -->|oa_send_text| NV[ai_phantichnhanviengui_zalo<br/>NEW ANALYSIS]
    NV --> SAVE_NV[(chat_intents role=staff)]
```

3 anchor:
- **Anchor 1** sau `Extract Token Info` → `parse_zalo_pid` (referral)
- **Anchor 2** trong nhánh `user_send_text` → `xem_humandangchat_zalo` → AI flow → integrate AI Agent OA
- **Anchor 3** sau `AI Agent OA` reply → `ai_keywords_zalo` + `engagement_events_zalo` + `catdoan_2000kytu_zalo` trước khi gửi

---

## 6. Roadmap build (3 wave nhỏ, mỗi wave 1 file FINAL)

| Wave | Cụm | Số node | File output | Test |
|---|---|---|---|---|
| **W1** | AI_INTENT_KHACH + AI_INTENT_NHANVIEN + AI_KEYWORDS + CHAT_HISTORY + CAU_KHACHHOI + 3 model + 2 parser | **23** | `wf-40-oa-zalo-ai-phantich-FINAL.json` | 5 case Zalo |
| **W2** | HUMAN_HANDOVER + ENGAGEMENT + TELEGRAM + TEXT_SPLIT | **15** | `wf-41-oa-zalo-handover-engagement.json` | 3 case |
| **W3** | REFERRAL_ZALO + parse_zalo_pid + table mới | **1 + 1 migration** | `wf-42-oa-zalo-referral.json` | 1 case deep link |

Mỗi wave em build LOCAL (n8n container Docker hoặc trực tiếp trong workflow `si0KrGoeN55Khat8` đã có), test xong → giao Letri tự bật active.

---

## 7. Quy tắc build (8 luật rút từ 4 lần fail)

1. ✅ Build trên `si0KrGoeN55Khat8` (inactive) — không đụng workflow active
2. ✅ Mỗi chain AI có Model + Parser đầy đủ (lần trước em quên Model)
3. ✅ Layout Y_OFFSET đủ — sẽ kiểm sau khi add từng cụm
4. ✅ Validate JSON + connection refs trước khi save
5. ✅ Audit FB-specific patterns còn 0
6. ✅ Sticky note hướng dẫn mỗi cụm
7. ✅ KHÔNG tự active — Letri tự bật
8. ✅ Test 5 case input local trước giao Letri

---

## 8. Câu hỏi chờ Letri duyệt TRƯỚC khi code

1. **Plan + sơ đồ trên đủ rõ chưa?** Còn cụm nào em miss?
2. **Ưu tiên Wave nào trước**: W1 AI intent (em đề xuất) → W2 → W3?
3. **Em build trực tiếp trong `si0KrGoeN55Khat8`** (workflow có sẵn 156 node) bằng cách thêm 23 node mới qua dispatch action Pinia, hay export + edit JSON local + Letri import lại?
4. **OA hiện có 4 chain AI Agent** (`AI Agent`, `Basic LLM Chain`, ...) — em có cần đụng không hay giữ nguyên?
5. **Telegram chat_id sale team** anh paste vào file `~/.claude/secrets/telegram-sale.env` chmod 600 (cần cho W2)?

---

*C11 N8N AUTOMATION — Architecture Design — 2026-05-02*
*Files reference: `2026-05-02-oa-zalo-mapping-table.md` + `2026-05-02-oa-zalo-detailed-plan-v2.md`*
