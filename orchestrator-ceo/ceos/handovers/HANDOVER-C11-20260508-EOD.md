# HANDOVER — C11 N8N AUTOMATION (2026-05-08 EOD)

**From**: C11 session 2026-05-02 → 2026-05-08
**To**: C11-next hoặc Opus orchestrator
**Status**: 9 workflow build xong + 4 brief paste-ready + DB sync 2 nơi xong

---

## 📋 ĐỌC BẮT BUỘC TRƯỚC KHI ACTION (theo MANDATE-C11)

1. `/Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md`
2. `orchestrator-ceo/ceos/mandates/MANDATE-C11-N8N-AUTOMATION.md`
3. `INFORMATION-ARCHITECTURE.md` (root) — quy tắc lưu file
4. `.claude/skills/n8n-workflow/SKILL.md`
5. `.claude/rules/00-supreme-principles.md` (15 N rule)
6. **3 lesson** trong `docs/lessons-learned/n8n/`:
   - `n8n_2026-04-28-postgres-queryreplacement-array-trap.md`
   - `n8n_2026-05-01-dangling-node-reference-after-rename.md`
   - `n8n_2026-05-02-c11-multiple-ia-violations.md`
7. **3 memory feedback BẤT BIẾN** (`~/.claude/.../memory/`):
   - `feedback_n8n_no_touch_active_flows.md` (3 cấm: động/mở/tự active)
   - `feedback_n8n_no_copy_to_desktop.md`
   - `feedback_n8n_wiki_only_for_running_systems.md`

---

## 🛑 3 NGUYÊN TẮC BẤT BIẾN (Letri đặt 2/5/2026)

1. **KHÔNG ĐỘNG** flow đang active (cấm sửa node/connection/credential)
2. **KHÔNG MỞ** flow đang active (cấm navigate URL workflow active)
3. **KHÔNG TỰ ACTIVE** workflow — Letri tự bật

Workflow ACTIVE bất khả xâm phạm:
- `facebook_chatai_V4` (`z1R33fknY90Olhth`) — đang lỗi 429 quota
- `oa-zalo-chat-ai-vuaantoan` (`qj3BMFghHn27sa2o`)
- `CARE-CUSTOMER-24H-FACEBOOK-CHATBOT` (`HZmDAJ4CTMf1UP5R`)
- `chatbot-zalo-thinhphatviet`

Workflow inactive ĐƯỢC PHÉP làm việc:
- `oa-zalo-chat-ai-vuaantoan copy 2` (`si0KrGoeN55Khat8`) — target build mới
- `facebook_chatai_V4 copy` (`28LAclJNNiDHB8Za`) — reference
- Workflow C11 build mới (đặt active=false, Letri tự bật)

---

## ✅ Đã hoàn thành (session 2-8/5/2026)

### Wave 0 — Wecha POS Zalo OA reconcile
| File | Tên | Nodes | Status |
|---|---|---|---|
| `claude/pos-system/n8n/workflows/n8n_wf-39-zalo-token-reconcile.json` | wf-39 | 15 | Draft, KHÔNG active vì có Sheet dependency |
| `claude/pos-system/n8n/workflows/n8n_wf-43-zalo-token-postgres-only.json` | **wf-43 ⭐** | 13 | Postgres-only, mirror 2 DB, sẵn sàng test |

### Batch 1 — 8 simple flow (haiku/sonnet, alert + cron)
| File | Tên | Nodes |
|---|---|---|
| `n8n_wf-53-customer-rfm-scoring.json` | RFM scoring 3h sáng | 16 |
| `n8n_wf-54-care-reminder-7d-30d-60d.json` | Care 7/30/60d Zalo | 21 |
| `n8n_wf-57-haccp-daily-check.json` | HACCP 22h | 15 |
| `n8n_wf-64-certificate-expiry-alert.json` | Certificate 30/60/90d | 10 |
| `n8n_wf-65-asset-warranty-alert.json` | Asset warranty weekly | 14 |
| `n8n_wf-66-stock-audit-reminder.json` | Stock audit > 90d | 13 |
| `n8n_wf-67-lms-reminder-7d-inactive.json` | LMS 7d inactive | 18 |
| `n8n_wf-72-daily-waste-report.json` | Waste rate alert >2% | 16 |

### Wave A — Sàn TMĐT (opus)
| File | Tên | Nodes |
|---|---|---|
| `n8n_wf-50-shopee-sync-orders.json` | Shopee sync (HMAC, idempotent, DLQ) | 58 |

### Sub-workflow callable
| File | Tên | Nodes |
|---|---|---|
| `n8n_wf-41-zalo-chat-history-helper.json` | Lưu/lấy/sắp xếp 11 cuộc lịch sử | 7 |

### Migrations DB (đã commit + 2 cái đã apply)
| File | Apply | Status |
|---|---|---|
| `n8n_0041_chat_intents_channel.sql` | ❌ chưa | Wave 1 — channel='zalo_oa' |
| `n8n_0042_chat_keywords_channel.sql` | ❌ chưa | Wave 1 |
| `n8n_0043_chat_histories_channel.sql` | ❌ chưa | wf-41 dependency |
| `n8n_2026-05-01-zalo-oa-match-counter.sql` | ❌ chưa | wf-39 dependency |
| `n8n_2026-05-04-zalo-oa-config-create.sql` | ✅ **đã apply** trên cả n8n DB + Phache POS DB | wf-43 dependency |

### Sync 2 DB
- DB n8n (port 5432) + DB Phache POS (port 5433) — cả 2 có bảng `zalo_oa_config` + 1 row "Vua An Toàn" (app_id `3360748470945254398`, oa_id `3220655805902356836`)
- Token hiện EXPIRED (expires_at 2026-05-02), cần refresh

### Documents (theo IA)
| Path | Mục đích |
|---|---|
| `docs/audits/n8n_2026-05-02-V4-full-node-detail.md` | Full audit 207 node V4 |
| `docs/audits/n8n_2026-05-02-V4-chat-history-overview.md` | 26 node chat history |
| `docs/audits/n8n_2026-05-02-V4-chat-history-deep-full-code.md` | Full JS code 7 cặp lay+xapxep |
| `docs/plans/n8n_2026-05-02-oa-zalo-architecture-design.md` | Sơ đồ Mermaid + 38 node plan |
| `docs/plans/n8n_2026-05-02-oa-zalo-detailed-plan-v2.md` | Plan v2 chi tiết |
| `docs/plans/n8n_2026-05-02-oa-zalo-mapping-table.md` | Bảng đối chiếu V4 vs OA |
| `docs/plans/n8n_2026-05-04-flow-erp-gap-analysis.md` | 22 flow thiếu cho ERP |
| `docs/plans/n8n_2026-05-04-22-flow-worker-dispatch-plan.md` | Worker dispatch 4 batch |
| `docs/plans/n8n_2026-05-04-system-architecture-n8n-erp.md` | Sơ đồ kiến trúc tổng |
| `docs/lessons-learned/n8n/n8n_2026-05-02-c11-multiple-ia-violations.md` | 5 vi phạm em mắc + cách tránh |

### Briefs paste-ready (4)
| Path | Mục đích |
|---|---|
| `orchestrator-ceo/briefs/2026-05-04-BRIEF-N8N-BATCH-1-8-SIMPLE-FLOWS.md` | 8 simple flow (đã spawn 8 worker xong) |
| `orchestrator-ceo/briefs/2026-05-04-BRIEF-N8N-BATCH-2-11-MEDIUM-FLOWS.md` | 11 medium flow chưa spawn |
| `orchestrator-ceo/briefs/2026-05-04-BRIEF-N8N-BATCH-3-3-ECOMMERCE-FLOWS.md` | Lazada + Tiki (Shopee đã build) |
| `orchestrator-ceo/briefs/2026-05-08-BRIEF-N8N-FB-ADS-COST-PER-MESSAGE-AUTO-PAUSE.md` | **MỚI hôm nay** — FB Ads auto pause/create theo cost/msg |

---

## ⏳ Pending — việc CHƯA xong

### A. wf-43 token postgres — chờ Letri test
1. ✅ Tạo bảng `zalo_oa_config` ở 2 DB (đã apply migration)
2. ✅ Sync 1 row token Vua An Toàn từ Phache POS → n8n DB
3. ❌ Set env `ZALO_APP_SECRET_WECHA` + `ZALO_APP_ID_WECHA` + `ZALO_OA_ID_WECHA` trong container `root-n8n-1`
4. ❌ Tạo credential `Phache POS DB` trong n8n UI (host=`host.docker.internal`, port=5433, user=`phache_pos_user`, db=`phache_pos_db`, password lấy từ `/opt/phache-pos/backend/.env` — KHÔNG paste vào chat)
5. ❌ Import wf-43 + sửa 2 node mirror credential ID (từ `TODO_PHACHE_POS_DB_CRED_ID` → ID thực)
6. ❌ Test action='refresh' để renew token expired

### B. Cron sync 2 DB (wf-44 — Letri đã hỏi 8/5)
- C11-next quyết định: build wf-44 cron 5' sync 2 chiều DB n8n ↔ Phache POS, hoặc dựa vào quy tắc "mọi update qua wf-43"
- File chưa build

### C. FB Ads auto pause (mới brief 8/5)
- Brief đã có ở `2026-05-08-BRIEF-N8N-FB-ADS-COST-PER-MESSAGE-AUTO-PAUSE.md`
- 14 node + 1 migration `fb_ads_actions_log`
- Letri cần cấp: FB long-lived access token + ad account ID + threshold confirm 20.000 VND
- Worker target: sonnet, ~4-5h

### D. Wave A còn lại — Lazada + Tiki
- wf-50 Shopee đã build (58 nodes)
- wf-51 Lazada + wf-52 Tiki — clone pattern wf-50, brief đã có Batch 3

### E. Wave B — 11 medium flow (brief Batch 2)
- Spawn 3 sonnet song song theo brief
- 30-40h tổng

### F. V4 Facebook đang lỗi 429
- 14 chain Vertex Gemini dùng chung 1 service account `thaylehuutri` → bị rate limit 15 RPM Free Tier
- Em đã viết JSON snippet retry+wait 2 phút (3 node) cho node `ai_phantichnhanviengui`
- Letri chưa apply
- Long-term: bật Billing Vertex → 360 RPM Tier 1, hoặc tạo thêm 2 SA chia tải

---

## 🔐 Credentials tóm tắt (qua n8n credential ID — KHÔNG paste password)

| Service | Credential ID | Tên | Trạng thái |
|---|---|---|---|
| Postgres n8n DB | `2By0AVeOLdPhXh8P` | `Postgres-N8N` | ✅ active, dùng cho mọi flow |
| Vertex AI | `1lvs4wquAQgELQAf` | `thaylehuutri` (SA) | ✅ active, **đang quá tải 429** — cần thêm SA |
| Telegram bot | `12pufKRYmXPSN708` | `Telegram-lamhinhdepbot` | ✅ active |
| Google Sheets | `googlesheet project zalo-chatbot-safeking` | googleapi | ✅ active |
| **Phache POS DB** | TODO | `Phache POS DB` | ❌ Letri cần tạo (host=host.docker.internal:5433) |
| FB Ads API | TODO | `FB Ads Long-Lived Token` | ❌ Letri cần tạo cho wf-73 |
| Shopee Partner | TODO | env `SHOPEE_PARTNER_ID/KEY` | ❌ Letri cần cấp cho wf-50 |

---

## 🚦 Priority cho session sau

1. **HIGH**: fix V4 Facebook 429 — apply retry pattern + tạo thêm SA Vertex
2. **HIGH**: Letri cấp FB Ads token + spawn sonnet build wf-73 (đang đốt tiền ads thật)
3. **HIGH**: Letri test wf-43 token postgres-only + Phache POS cred + import
4. **MEDIUM**: Spawn Wave B 11 medium flow (brief paste-ready sẵn)
5. **MEDIUM**: wf-44 cron sync 2 DB (nếu Letri muốn safety net)
6. **LOW**: wf-51 Lazada + wf-52 Tiki sau khi wf-50 Shopee test OK

---

## 📍 Branch git hiện tại

| Repo | Branch | Latest commit |
|---|---|---|
| erp-project | `chore/symlink-safe-deploy-ia-compliance` | gap analysis + dispatch plan + architecture diagram + audits |
| pos-system (sub) | `feat/users-scope-all-dropdown` | 9 workflow batch 1 + wf-43 mirror 2 DB + migration zalo_oa_config + brief FB Ads |
| Branch C11 chính | `n8n/005-wecha-pos-zalo-keypos` | tổng các commit C11 từ 1/5 |

---

## 📁 IA — Path lưu chuẩn cho mọi file C11

```
docs/audits/n8n_YYYY-MM-DD-<topic>.md           ← Báo cáo audit
docs/plans/n8n_YYYY-MM-DD-<topic>.md            ← Kế hoạch chưa duyệt
docs/lessons-learned/n8n/n8n_YYYY-MM-DD-<topic>.md   ← Bài học sai sót
orchestrator-ceo/briefs/YYYY-MM-DD-BRIEF-N8N-<topic>.md  ← Brief paste-ready cho worker
orchestrator-ceo/wiki/integration/N8N-NN-<TOPIC>-SPEC.md  ← Spec workflow ĐÃ chạy production (NOT plan)
orchestrator-ceo/ceos/handovers/HANDOVER-C11-YYYYMMDD-<note>.md  ← Handover
claude/pos-system/n8n/workflows/n8n_wf-NN-<slug>.json  ← Workflow JSON
claude/pos-system/n8n/sql/n8n_<topic>.sql  ← Migration SQL
claude/pos-system/n8n/scripts/n8n_<topic>.js  ← Helper scripts
~/.claude/.../memory/feedback_n8n_<topic>.md  ← Memory cá nhân (không vào git)
```

KHÔNG copy ra `~/Desktop/`, `~/Downloads/` (vi phạm IA mục G).

---

## ⚠️ Vi phạm em đã mắc + đã fix (cho session sau tránh lặp)

1. **Đoán "OA có 8 chain reply"** mà không grep prompt → V4 thật có 10 chain
2. **Build wf-40 vá víu 4 lần** không đọc skill `n8n-workflow` trước
3. **Copy file ra ~/Desktop/** (IA mục G cấm)
4. **Lưu plan/audit sai folder** (plans/ vs audits/)
5. **Hỏi Letri trực tiếp 5 câu liền** thay vì qua Opus filter (MANDATE-CEO)
6. **Mở UI workflow active** lúc audit (vi phạm rule 2 mới 2/5)
7. **Lưu file thiếu prefix `n8n_`** (Letri yêu cầu mọi file C11 prefix domain)
8. **Lưu file design vào `wiki/integration/`** (wiki = đang chạy, plan = chưa duyệt)

→ Lesson đầy đủ: `docs/lessons-learned/n8n/n8n_2026-05-02-c11-multiple-ia-violations.md`

---

## 💰 Cost log

- Wave 0 + Batch 1 + wf-50 Shopee: **~$2.50** thực tế
- 22 flow tổng dự toán: **~$8** (~210k VND)
- So thuê dev ngoài: 30-40tr VND → AI dispatch tiết kiệm 99%

---

## 🤝 Cross-CEO communication template

Khi cần CEO khác → ghi TASK_LOG entry `[C11-NNN REQUEST-FORWARD]`. Opus đọc + forward.

```markdown
#### REQ-CN → C<n>
**Cần từ C<n>**: ...
**Deadline**: ...
**Block**: ...
**Format output**: ...
```

---

## 📞 Liên hệ Letri (qua Opus filter — MANDATE-CEO)

KHÔNG hỏi Letri trực tiếp 5 câu. Format:
1. C11 ghi câu hỏi KỸ THUẬT vào TASK_LOG
2. Opus đọc → DỊCH đời thường ≤3 dòng
3. Opus đưa Letri 2-4 lựa chọn ngắn ("1"/"2"/"3")
4. Letri quyết → Opus dịch ngược → reply C11

---

*Handover C11 — 2026-05-08 EOD*
*Token session ~120k (Sonnet 4.6 + Opus 4.7 cho Shopee + 8 sub-agent worker)*
*9 workflow + 1 sub-workflow + 5 migration + 4 brief + 9 doc audit/plan*
