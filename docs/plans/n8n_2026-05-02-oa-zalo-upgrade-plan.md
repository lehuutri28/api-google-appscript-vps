# Kế hoạch nâng cấp `oa-zalo-chat-ai-vuaantoan` theo phong cách `facebook_chatai_V4`

**Author**: C11 N8N AUTOMATION
**Date**: 2026-05-02
**Status**: AUDIT + PLAN — chờ Letri approve trước khi build

---

## 1. Bối cảnh

Letri yêu cầu (1/5/2026): nâng cấp workflow Zalo OA `oa-zalo-chat-ai-vuaantoan` lên ngang tầm `facebook_chatai_V4` về:
- Theo dõi tin **khách** hỏi → lưu DB + AI phân tích intent
- Theo dõi tin **nhân viên** trả lời → lưu DB + AI phân tích lý do reply
- Theo dõi engagement / hot lead / referral
- Cảnh báo Telegram khi có sự kiện quan trọng

---

## 2. Audit so sánh (snapshot 2/5/2026)

| Hạng mục | facebook_chatai_V4 | oa-zalo-chat-ai-vuaantoan |
|---|---|---|
| Trạng thái | active 207 nodes | active 156 nodes |
| Code node | 56 | 46 |
| Postgres node | 32 | 22 |
| Switch node | 13 | 0 |
| AI chainLlm | 13 | 2 |
| AI Vertex Gemini | 15 | 4 |
| Output Parser Structured | 9 | 2 |
| Telegram node | 5 | 0 |
| HTTP Request | 8 | 6 |
| Wait | 2 | 4 |

### 2.1 Bảng DB — V4 chạm vs OA chạm

| Bảng | V4 | OA |
|---|---|---|
| `n8n_chat_histories` | ✅ | ✅ |
| `n8n_status_flow` | ✅ | ✅ |
| `chat_control_flags` | ✅ | ✅ |
| `fb_pages_config` | ✅ | — (Zalo dùng `zalo_oa_config`) |
| `fb_reaction_histories` | ✅ | ❌ |
| `fb_referral_histories` | ✅ | ❌ |
| `engagement_events` | ✅ | ❌ |
| `chat_intents` | ✅ | ❌ |
| `chat_keywords` | ✅ | ❌ |
| `spam_chatbotlog` | ✅ | ❌ |
| `learned_qa` | ✅ | ❌ |

→ **OA Zalo đang thiếu 7 bảng analytics quan trọng** — và 5 alert Telegram.

### 2.2 Pattern node V4 — OA chưa có

Em phân loại theo chức năng:

| Cụm chức năng | Node V4 | OA tương đương |
|---|---|---|
| **Phân loại event/sender** | `xacdinh_nhanvien/bot`, `xacdinh_khach/congty`, `xacdinh_loaiteptuvan`, `xacdinh_loaikhachgui` (×3) | KHÔNG có pattern này, OA chỉ phân `is_human_active` đơn giản |
| **AI phân tích tin** | `ai_phantichkhachgui` (intent + media), `ai_phantichnhanviengui` (reasoning vì sao reply), `ai_phantich`, `ai_phantich1` | KHÔNG có |
| **AI keyword extraction** | `ai_keywords` | KHÔNG có |
| **Lịch sử trò chuyện** | `lay_lichsutrochuyen` (×3) + `xapxep_lichsu` (×3) — gom 5 câu gần nhất `cau_khachhoi` (×5) | OA có `lay_lichsutrochuyen` cơ bản |
| **State machine flow** | `set_statusflow` + `save_statusflow` + `xuly_status` + `xemcac_statuspending` + `chuanbiluu_trangthaiflow` | OA chỉ có `n8n_status_flow` đơn giản |
| **Human handover detection** | `xem_humandangchat` + `neuhuman_dangtraloi` + `luu_humancontrol` + `cho_5giay` (debounce) | OA có `chat_control_flags` nhưng KHÔNG có debounce + auto detect |
| **Engagement / Hot lead** | `save_engagement_events(hot_lead)` + `dulieuluureaction_type` + `tinhtoan_sodiemluu` + `luubang_reactionPostgreSQL` + `send_hot_lead_tg` | KHÔNG có |
| **Referral / Ads tracking** | `referral_info` + `CHECK_referral` + `check_referralnhohon5phut` + `save fb_referral_histories` | KHÔNG có (Zalo có pattern referral khác — qua deep link `pid`) |
| **Telegram báo cáo** | `baocao1`/`2`/`3`/`4` + `send_hot_lead_tg` | KHÔNG có |
| **Cắt đoạn dài** | `neu_qua1500kytu` + `catdoan_2000kytu` + `Loop Over Items` | KHÔNG có (Zalo có giới hạn riêng 2000 ký tự) |

---

## 3. 4 chức năng đề xuất bổ sung (ưu tiên giảm dần)

### Phase A — AI phân tích tin khách + nhân viên + lưu intent (HIGH)

**Mục tiêu**: mỗi tin khách/nhân viên gửi đều được Gemini phân tích → ra `intent`, `keywords`, `lý do`, lưu DB cho dashboard sau này.

**Node mới (~12 node)**:
- `xacdinh_loaikhachgui_zalo` (Switch) — phân loại text/image/video/file/sticker theo Zalo event format
- `ai_phantichkhachgui_zalo` (chainLlm Vertex Gemini) — clone prompt từ V4, sửa context Zalo
- `ai_phantichnhanviengui_zalo` (chainLlm) — phân tích lý do nhân viên reply
- `ai_keywords_zalo` (chainLlm) — extract 3-5 keyword chính
- `Output Parser Structured` ×2 (cho 2 AI chain trên)
- `luu_chat_intents_zalo` (Postgres INSERT vào `chat_intents`)
- `luu_chat_keywords_zalo` (Postgres INSERT vào `chat_keywords`)

**Bảng DB cần** (reuse V4 schema, thêm cột `channel`):
```sql
-- Migration 0040 (đã propose) + 0041 mới
ALTER TABLE chat_intents ADD COLUMN IF NOT EXISTS channel varchar(20) DEFAULT 'facebook';
ALTER TABLE chat_keywords ADD COLUMN IF NOT EXISTS channel varchar(20) DEFAULT 'facebook';
-- Khi insert từ OA Zalo: SET channel='zalo_oa'
```

**Cost AI**: ước ~200 tin/ngày × 2 chain × $0.0001 = $0.04/ngày = **$1.2/tháng**.

---

### Phase B — Engagement / Hot lead score + Telegram alert (HIGH)

**Mục tiêu**: tính điểm khách hàng (score), khi vượt ngưỡng → push Telegram alert sale follow-up.

**Node mới (~8 node)**:
- `tinhdiem_engagement_zalo` (Code) — rule điểm:
  - Khách nhắn lần đầu trong ngày: +5
  - Khách hỏi giá / hỏi mua: +10 (detect qua AI intent từ Phase A)
  - Khách reply trong < 1 phút sau bot trả: +3
  - Khách nhắn quá 5 lần trong 1 giờ: +15 (hot)
- `save_engagement_events_zalo` (Postgres INSERT `engagement_events` channel=zalo_oa)
- `check_score_total` (Postgres SELECT score sender)
- `if_score_gte_30` (IF) — ngưỡng hot lead
- `send_hot_lead_tg_zalo` (Telegram sendMessage) — alert nhân viên sale
- `set_hot_lead_marked` (Postgres UPDATE flag) — tránh spam alert lặp lại

**Telegram alert format**:
```
🔥 HOT LEAD ZALO OA
Khách: <user_id Zalo> (display name nếu lookup được)
Score: 35 (ngưỡng 30)
Last message: "Bao nhiêu tiền 1 cái shop?"
Intent (AI): asking_price
Mở chat: https://chat.zalo.me/...
```

**Cost**: $0 (Telegram free), bot reuse credential `Telegram-lamhinhdepbot` đã có.

---

### Phase C — Auto-detect human handover + debounce (MEDIUM)

**Mục tiêu**: khi nhân viên thật vào reply → bot tự dừng AI auto-reply 30 phút (đã có logic), nhưng thêm:
- `cho_5giay` (Wait 5s) trước khi AI reply — đợi nhân viên có nhảy vào không
- `xem_humandangchat` (Postgres SELECT `chat_control_flags`)
- `neuhuman_dangtraloi` (IF) → skip AI
- `luu_humancontrol` upsert flag với TTL 30 phút

**Tác dụng**: KHÔNG xảy ra cảnh AI và nhân viên cùng reply trùng nhau (đã thấy bug này 2 lần ở V4 trước khi thêm debounce).

**Node mới (~6 node)** — clone trực tiếp từ V4.

---

### Phase D — Spam log + learned QA (LOW, optional)

**Mục tiêu**: tin spam (Telegram/clone link) → log riêng để ML train. Tin trùng câu hỏi cũ → reuse câu trả lời đã có.

**Node mới (~5 node)**:
- `detect_spam_zalo` (Code regex pattern Telegram link, casino keyword)
- `luu_spam_chatbotlog_zalo` (Postgres INSERT)
- `lookup_learned_qa` (Postgres SELECT WHERE keyword match)
- `if_co_qa_san` (IF) → skip Gemini, dùng câu cũ
- `save_learned_qa` (Postgres UPSERT) — sau mỗi reply nhân viên thật → lưu thành learned_qa cho lần sau

**Cost**: -50% AI call (Gemini) nếu hit cache learned_qa cao.

---

## 4. Roadmap triển khai (4 wave)

| Wave | Phase | Effort C11 | Block by |
|---|---|---|---|
| W1 | A — AI phân tích + lưu intent/keyword | 4-6h | Letri approve schema migration `chat_intents.channel`, `chat_keywords.channel` |
| W2 | B — Engagement + Hot lead Telegram | 3-4h | Letri provide Telegram bot chat_id sale team |
| W3 | C — Human handover debounce | 2h | (none) |
| W4 | D — Spam + learned QA | 3h | (none, optional) |

**Tổng effort C11**: 12-15h spread 1-2 tuần.

---

## 5. Cách build an toàn (theo MANDATE C11)

1. **KHÔNG sửa workflow `oa-zalo-chat-ai-vuaantoan` active 156 nodes trực tiếp** (đã có bug history với pattern này — reference: lesson `n8n/2026-04-28-postgres-queryreplacement-array-trap.md` + `2026-05-01-dangling-node-reference-after-rename.md`).
2. **Build trên bản `oa-zalo-chat-ai-vuaantoan copy` (id `CVikiKApk5j3lMTb`, inactive)** — clone từng wave 1 bộ node, test riêng, chạy song song.
3. Mỗi wave:
   - Apply migration trước (ALTER ADD COLUMN với DEFAULT để không break V4)
   - Add node mới + connect (KHÔNG xoá node cũ)
   - Test với webhook fake payload
   - Verify execution success ≥ 95% trong 24h
   - Promote: rsync workflow JSON → import production active
4. **Backup trước mỗi promote**: export bản active hiện tại → `/opt/backup/oa-zalo-pre-wave-{N}-{date}.json`
5. **Rollback plan**: nếu wave mới gây regression → import lại JSON backup, deactivate workflow draft.

---

## 6. Schema migrations cần (4 file SQL)

| File | Tóm tắt |
|---|---|
| `0041_chat_intents_channel.sql` | ALTER `chat_intents` ADD `channel varchar(20) DEFAULT 'facebook'` + index |
| `0042_chat_keywords_channel.sql` | ALTER `chat_keywords` tương tự |
| `0043_engagement_events_channel.sql` | ALTER `engagement_events` ADD `channel` |
| `0044_zalo_oa_extra_tables.sql` | CREATE bảng `zalo_referral_histories` (Zalo deep link `pid` từ ads) — schema riêng vì Zalo khác Facebook ad event |

Mỗi file đều idempotent (`IF NOT EXISTS`) + có DOWN section.

---

## 7. Rủi ro + giảm thiểu

| Rủi ro | Khả năng | Giảm thiểu |
|---|---|---|
| Workflow active break do thêm node | Cao nếu sửa active | Build trên bản copy, test riêng |
| Cost Gemini tăng đột biến | Trung bình | Set max cost/ngày + log cảnh báo > $5/ngày |
| Telegram spam alert nếu rule hot lead sai | Trung bình | Cooldown 30 phút/sender + threshold điều chỉnh được qua DB |
| Schema migration đè lên V4 đang chạy | Cao nếu DROP/RENAME | CHỈ ALTER ADD, KHÔNG DROP/RENAME, KHÔNG NOT NULL |
| Bug expression chain (như CARE-24H) | Cao | Mỗi wave validate qua n8n_validate_workflow trước import |

---

## 8. Đầu ra cụ thể C11 sẽ giao mỗi Wave

- [ ] 1 file workflow JSON delta (chỉ node mới + connection mới) trong `claude/pos-system/n8n/workflows/wf-NN-oa-zalo-wave-X.json`
- [ ] Migration SQL trong `claude/pos-system/n8n/sql/`
- [ ] 1 SPEC MD trong `orchestrator-ceo/wiki/integration/`
- [ ] TASK_LOG entry AUDIT-PRE-CODE + KẾT_QUẢ
- [ ] Lesson nếu phát hiện pattern mới
- [ ] Test plan + sample payload Zalo

---

## 9. Câu hỏi chờ Letri quyết

1. **Telegram chat_id** sale team nhận hot lead alert: anh paste chat_id hoặc link group vào file riêng chmod 600
2. **Threshold hot lead**: 30 điểm như V4 hay đổi cho Zalo (Zalo khách thường ít engage hơn FB)
3. **Cooldown alert**: 30 phút/sender hay khác
4. **Wave nào ưu tiên trước**: em đề xuất A → B → C → D, anh có muốn đảo không?
5. **Cách chạy migration `phache_pos_db` (port 5433)** vs n8n DB (port 5432) — V4 lưu vào n8n DB. OA Zalo nâng cấp lưu vào DB nào? Em đề xuất n8n DB cho consistency.

---

## 10. Liên kết

- File V4 reference: `claude/pos-system/n8n/workflows/workflows_dowload/facebook_chatai_V4.json` (382KB, 207 nodes)
- File OA hiện tại: `claude/pos-system/n8n/workflows/workflows_dowload/oa-zalo-chat-ai-vuaantoan.json` (274KB, 156 nodes)
- MANDATE C11: `orchestrator-ceo/ceos/mandates/MANDATE-C11-N8N-AUTOMATION.md`
- Task song song: wf-39 zalo token reconcile (đã build, branch `n8n/005-wecha-pos-zalo-keypos`)

---

*C11 N8N AUTOMATION — Plan v1 — 2026-05-02*
