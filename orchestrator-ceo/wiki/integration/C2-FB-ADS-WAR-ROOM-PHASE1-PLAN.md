# FB Ads War Room — Phase 1 Plan

**Tác giả**: Worker Sonnet 4.6 (C2)
**Ngày**: 2026-04-22
**Audit base**: C2-FB-ADS-DB-AUDIT.md (2026-04-22)

---

## North-Star

> "Mỗi đồng quảng cáo — không bỏ rơi 1 lead."

---

## Trạng thái Phase 1 (sau audit 2026-04-22)

### Đã xong

| Task | Kết quả |
|------|---------|
| T1: SSH connect VPS + audit n8n DB | 70 tables, 12 bảng FB/Ads tìm thấy |
| T2: Mapping spec vs DB thực tế | 7/8 bảng đã tồn tại; chỉ `ai_closing_log` cần tạo mới |
| T3: Cross-DB strategy decision | **Option C approved** — ERP read-only connect trực tiếp n8n Postgres |
| T5: Skeleton BE module (NestJS) | 10 files, 0 TS errors, chưa wire vào AppModule |

**Live data confirmed trong n8n DB:**
- `fb_referral_histories`: 7,187 rows (ads referral events)
- `fb_reaction_histories`: 5,302 rows (post reactions)
- `engagement_events`: 8,208 rows (scoring events)
- `n8n_chat_histories`: 57,054 rows (conversation history)
- `fb_bulk_templates`: 32 rows (message templates ready)
- `fb_post_mapping`: 10 rows (post→course mapping có, webhook chưa fill)
- `fb_pages_config`: 4 rows (4 FB pages, token đang trống)

### Đang làm (T4)

**T4: Wire DataSource + migration** — unblock mọi service tiếp theo.

Việc cần làm trong T4:
1. Tạo `n8n_readonly` user trên VPS (chờ Letri approve SQL)
2. Thêm `N8N_DB_*` env vars vào ERP API config
3. Register `N8nDataSource` (TypeORM second connection) trong `AppModule`
4. Wire `N8nDataSource` vào `FbAdsWarRoomModule`
5. Chạy migration 0035 tạo bảng `ai_closing_log`
6. Register `FbAdsWarRoomModule` vào `AppModule`
7. Cài `@nestjs/schedule` để kích hoạt `DangerAlertCron`

**Blocker hiện tại**: chờ Letri approve 4 action items bên dưới.

### Chờ Letri fill data (BLOCKING Phase 2)

| Item | Bảng | Hiện trạng | Impact nếu thiếu |
|------|------|------------|-----------------|
| `page_token` | `fb_pages_config` (4 rows) | EMPTY | Không gửi được Messenger message — mọi feature liên quan FB API die |
| `landing_workflow_webhook` | `fb_post_mapping` (10 rows) | EMPTY | Khi comment/reaction không route được đúng n8n workflow |
| Ad mapping | `fb_ads_course_mapping` (0 rows) | 0 rows | Không map được ad_id → course_sku → funnel dashboard rỗng |
| Deploy approve | Migration 0035 (`ai_closing_log`) | Chưa deploy | AI closing log không lưu được — C3 (AI agent) bị block |

---

## Architecture Decision

### Cross-DB Strategy: Option C (Direct Connect)

```
ERP API (NestJS)
  ├── DataSource: pos_db (PostgreSQL, write)       ← primary
  └── N8nDataSource: n8n DB (PostgreSQL, read-only) ← secondary
        host: 157.10.199.124:5432
        db: n8n
        user: n8n_readonly (cần tạo)
        pool: max=5 connections
        statement_timeout: 10s
```

**Lý do chọn Option C thay vì sync:**
- 7/8 bảng đã có live data trong n8n DB → tránh duplicate/lag
- n8n workflow là producer chính (ghi) → ERP chỉ cần đọc
- Không cần ETL pipeline → đơn giản hơn, ít failure point hơn
- Chỉ `ai_closing_log` là ERP ghi → cũng đặt trong n8n DB cho consistency

**Giới hạn đặt ra để bảo vệ n8n bot:**
- Pool max=5 connections (n8n bot không bị starve)
- `statement_timeout = 10s` trên mọi query từ ERP
- Index yêu cầu: `fb_referral_histories(psid)`, `n8n_chat_histories(session_id)`, `engagement_events(sender_id)` — verify trước khi deploy

### AI Closing: Human-Approval Mode

```
Staff click "Gợi ý AI đóng đơn"
  → POST /fb-ads-war-room/conversation/:psid/ai-close
  → ConversationService.requestAiClose()
  → Gemini 2.5 Flash (model: gemini-2.5-flash)
       credential: thaylehuutri
       project: project-0c52cf99-38a3-4ef0-869
  → Trả về suggested message (TEXT ONLY)
  → Staff review → copy → paste → gửi tay
```

**KHÔNG auto-send.** Cost cap $50/tháng hard limit. Token counter trong `ai_closing_log`.

### Cron: Danger Lead Detection

```
DangerAlertCron: */5 * * * * (mỗi 5 phút)
  → AlertService.scanDangerLeads()
  → Query: engagement_events WHERE score < threshold
               + fb_referral_histories WHERE no response > 30min
  → Kết quả → C6 (WebSocket push tới FE) + Telegram notify
```

---

## Skeleton BE đã tạo (Phase 1 T5)

| File | Loại | Mô tả |
|------|------|-------|
| `fb-ads-war-room.module.ts` | Module | Providers wired, chưa register vào AppModule |
| `fb-ads-war-room.controller.ts` | Controller | 10 endpoints, JWT + Permission guard |
| `services/dashboard.service.ts` | Service | getOverview(), getFunnelByPost() — stub |
| `services/conversation.service.ts` | Service | getConversation(), requestAiClose() — stub |
| `services/alert.service.ts` | Service | getDangerList() — stub, DangerSeverity enum |
| `services/bulk-template.service.ts` | Service | CRUD templates + enqueueBulkSend() — stub |
| `cron/danger-alert.cron.ts` | Cron | DangerAlertCron — @nestjs/schedule, stub |
| `dto/dashboard-query.dto.ts` | DTO | from, to, pageId, region |
| `dto/ai-suggestion.dto.ts` | DTO | mode: soft/aggressive/upsell, context |
| `dto/conversation-response.dto.ts` | DTO | psid, stage, messages[], score |

**Tất cả endpoints:**
```
GET  /fb-ads-war-room/overview              — dashboard metrics (ROAS, CPL, lead count)
GET  /fb-ads-war-room/funnel/:postId        — funnel breakdown by post/ad
GET  /fb-ads-war-room/danger-list           — danger leads paginated
GET  /fb-ads-war-room/conversation/:psid    — conversation context + stage
POST /fb-ads-war-room/conversation/:psid/ai-close  — AI close suggestion
POST /fb-ads-war-room/bulk-send             — enqueue bulk send
GET  /fb-ads-war-room/templates             — list templates
POST /fb-ads-war-room/templates             — create template
PUT  /fb-ads-war-room/templates/:id         — update template
DELETE /fb-ads-war-room/templates/:id       — delete template
```

---

## Phase 2 Plan (sau Letri approve + data fill)

**Điều kiện mở Phase 2**: T4 wire DataSource xong + Letri fill page_token + approve migration 0035.

| Task | Owner | ETA | Depends on |
|------|-------|-----|------------|
| T4: N8nDataSource + migration 0035 | C2 | 1 ngày | Letri approve SQL + env |
| BE services đầy đủ (dashboard/funnel/alert) | C2 | 3 ngày | T4 done |
| BE conversation + AI closing service | C2 | 2 ngày | T4 done + Gemini credential confirm |
| BE bulk-send + template CRUD | C2 | 1 ngày | T4 done |
| UX wireframe War Room (5 pages) | C9 | 2 ngày | Endpoint list (có từ skeleton) |
| AI closing agent config (Gemini Vertex) | C3 | 2 ngày | C2 conversation.service schema |
| FE 5 pages (Dashboard/Danger/Conversation/Bulk/Template) | C1 | 5 ngày | C2 endpoint stable + C9 spec |
| WebSocket real-time + Telegram alerts | C6 | 2 ngày | C2 alert.service interface xác định |
| QA smoke test (checklist UX Nav + HTTP) | C8 | 1 ngày | All above done |

**Tổng ETA Phase 2**: ~7 ngày làm việc (có parallel C2+C9+C3).

---

## Phase 3

| Feature | Mô tả | Phụ thuộc |
|---------|-------|----------|
| ads_leads → pos_db sync | Khi lead qualify → tạo customer + enrollment trong pos_db | C2 Phase 2 + C3 AI scoring |
| AI auto-suggest followup | AI đề xuất follow-up message dựa trên intent | C3 + learned_qa có data |
| ROAS tính thực (FB API) | Pull cost data từ FB Marketing API, tính ROAS thật | page_token Phase 2 |
| Bulk campaign scheduler | Staff lên lịch gửi bulk theo giờ, ngày | Phase 2 bulk-send stable |
| Dashboard export Excel | Export báo cáo CPL/ROAS theo campaign | Phase 2 dashboard stable |
| learned_qa auto-populate | AI đúc kết Q&A thành công vào learned_qa | C3 Phase 2 |

---

## Cross-CEO Dependency Map

```
C2 (backend) ──────────────┬──→ C1 (FE pages)
                            │         ↑
                            ├──→ C9 (UX wireframe) ──→ C1
                            │
                            ├──→ C3 (AI agent)
                            │       uses: ConversationService.requestAiClose()
                            │             ai_closing_log schema
                            │             Gemini: gemini-2.5-flash, thaylehuutri
                            │
                            └──→ C6 (WebSocket + Telegram)
                                    uses: AlertService interface
                                          WebSocket gateway (nginx WS config)
C8 (QA) ─────── depends on ALL above
```

**Interface contracts C2 phải lock trước:**
1. `AlertService.getDangerList()` return type → C6 cần để push WebSocket
2. `ConversationService.requestAiClose()` input/output schema → C3 cần để build AI agent
3. Endpoint list (đã stable từ controller) → C9 + C1 có thể bắt đầu song song

---

## Risk + Mitigation

| Risk | Xác suất | Impact | Mitigation |
|------|----------|--------|------------|
| n8n DB heavy query ảnh hưởng bot | Medium | High | `statement_timeout 10s` + pool max=5 + verify index trước khi deploy |
| `page_token` trống → FB API lỗi | **High** (hiện tại) | High | Guard check `page_token != null` trước mọi FB API call; trả 503 rõ ràng |
| `fb_ads_course_mapping` 0 rows → funnel rỗng | **High** (hiện tại) | Medium | Dashboard hiển thị "No ad mapping configured" thay vì crash |
| Gemini cost vượt $50/tháng | Low | Medium | Hard limit trong `ai_closing_log.token_count`; alert khi 80% |
| AI auto-send sai → mất khách | Critical | Critical | Human-approval mode KHÔNG thể tắt; confirm message trước khi gửi |
| `n8n_readonly` user chưa tạo → ERP không kết nối n8n DB | **High** (hiện tại) | Critical | Block Phase 2 hoàn toàn — Letri PHẢI tạo user này trước |
| WebSocket nginx chưa config → C6 bị block | Medium | Medium | C6 lo nginx WS config song song với C2 service |
| Schema `ai_closing_log` chưa deploy → C3 không log được | High (chờ approve) | Medium | C3 implement với graceful fallback nếu bảng chưa có |

---

## Letri Action Required (tuần này)

Theo thứ tự ưu tiên:

### 1. Tạo n8n_readonly user trên VPS (CRITICAL — unblock T4)

```sql
-- Chạy trên VPS: docker exec root-n8n-postgres16-1 psql -U n8n -d n8n
CREATE USER n8n_readonly WITH PASSWORD 'LETRI_SET_PASSWORD_HERE';
GRANT CONNECT ON DATABASE n8n TO n8n_readonly;
GRANT USAGE ON SCHEMA public TO n8n_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO n8n_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO n8n_readonly;
```

Sau đó add vào ERP `.env`:
```
N8N_DB_HOST=157.10.199.124
N8N_DB_PORT=5432
N8N_DB_NAME=n8n
N8N_DB_USER=n8n_readonly
N8N_DB_PASS=<password vừa tạo>
```

### 2. Fill page_token (CRITICAL — mọi FB API call đều fail nếu thiếu)

```sql
-- Lấy token từ Facebook Developer → Page Access Token
UPDATE fb_pages_config SET page_token = 'EAAxxxx...' WHERE page_id = '819409141517890';
-- Lặp cho 3 page còn lại (page_id từ audit: 4 rows trong fb_pages_config)
```

### 3. Fill fb_ads_course_mapping (IMPORTANT — dashboard funnel rỗng nếu thiếu)

```sql
-- Lấy ad_id từ FB Ads Manager → paste vào đây
INSERT INTO fb_ads_course_mapping (ad_id, fb_campaign_id, page_id, course_sku, ad_title, is_active)
VALUES
  ('120xxxxxxxx', 'campaign_id_here', '819409141517890', 'KHTH', 'Tên quảng cáo', true);
  -- ... thêm các ad đang chạy
```

### 4. Approve deploy migration 0035 — tạo bảng `ai_closing_log`

DDL (đã verify trong audit):
```sql
CREATE TABLE ai_closing_log (
  id          BIGSERIAL PRIMARY KEY,
  psid        TEXT NOT NULL,
  page_id     TEXT NOT NULL,
  session_id  TEXT,
  course_sku  TEXT,
  intent      TEXT,
  stage       TEXT,
  ai_action   TEXT NOT NULL,
  message_sent TEXT,
  user_response TEXT,
  outcome     TEXT,
  staff_id    TEXT,
  token_count INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_ai_closing_log_psid ON ai_closing_log(psid);
CREATE INDEX idx_ai_closing_log_created ON ai_closing_log(created_at);
```

---

## Files đã tạo Phase 1

### BE Module (skeleton — chưa wire AppModule)
```
claude/pos-system/apps/api/src/modules/fb-ads-war-room/
├── fb-ads-war-room.module.ts           ← Module definition
├── fb-ads-war-room.controller.ts       ← 10 endpoints, JWT + Permission guard
├── services/
│   ├── dashboard.service.ts            ← getOverview, getFunnelByPost
│   ├── conversation.service.ts         ← getConversation, requestAiClose (Gemini)
│   ├── alert.service.ts                ← getDangerList, DangerSeverity enum
│   └── bulk-template.service.ts        ← CRUD + enqueueBulkSend
├── cron/
│   └── danger-alert.cron.ts            ← */5 * * * * danger detection
└── dto/
    ├── dashboard-query.dto.ts           ← from, to, pageId, region
    ├── ai-suggestion.dto.ts             ← mode: soft/aggressive/upsell
    └── conversation-response.dto.ts    ← psid, stage, messages[], score
```

### Documentation
```
claude/pos-system/docs/wiki/integration/
└── C2-FB-ADS-DB-AUDIT.md               ← DB audit đầy đủ (T1+T2)

orchestrator-ceo/wiki/integration/
└── C2-FB-ADS-WAR-ROOM-PHASE1-PLAN.md  ← file này
```

---

## Checklist trước khi merge Phase 2

- [ ] Letri tạo `n8n_readonly` user + add env vars
- [ ] Letri fill `page_token` (4 pages)
- [ ] Letri fill `fb_ads_course_mapping` (ad mappings thật)
- [ ] Letri approve deploy migration 0035 (`ai_closing_log`)
- [ ] C9 confirm wireframe 5 pages (unblock C1)
- [ ] C6 confirm nginx WS config ready (unblock WebSocket)
- [ ] C2 wire `N8nDataSource` + register `FbAdsWarRoomModule` vào AppModule
- [ ] Verify index `n8n_chat_histories(session_id)` tồn tại trên n8n DB
- [ ] Smoke test connection pool với statement_timeout=10s
- [ ] C8 QA checklist: entry/escape/journey/standalone + HTTP 200 + UX Nav

---

*Last updated: 2026-04-22 by Worker Sonnet 4.6 (C2)*
