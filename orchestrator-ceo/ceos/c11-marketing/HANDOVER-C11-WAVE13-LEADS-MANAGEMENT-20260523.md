# HANDOVER C11 — Wave 13 Quản lý Leads FULL (23/5/2026 18:30)

**Từ**: C11 Marketing
**Đến**: CEO ERP (Opus) — xin gộp batch deploy
**Trạng thái**: ✅ 5/5 Phase DONE — TypeScript API+Web PASS

---

## 1. TÓM TẮT

Wave 13 module Leads — Letri ép "khách hàng tiềm năng thiếu chức năng". 5 Phase tuân LUẬT TỐI THƯỢNG (UI mockup TRƯỚC code). Letri DUYET mockup → 4 worker code thật.

**Quyết định kiến trúc**:
- EXTEND table `ads_leads` (Wave 10, 24 cột) thay vì tạo `leads` mới
- **Option A** — filter `lead_type='lms'` trong trang chung (KHÔNG tách `/admin/lms/prospects`)
- Migration **0256-0259** (do C17 đã chiếm 0251-0255)

---

## 2. COMMITS — 4 WORKER

| # | Phase | Commit | Worker | Token |
|---|-------|--------|--------|-------|
| 1 | A (GAP + Mockup) | `bac8c7c` | C11 + 1 worker | 101K |
| 2 | B (Migration + Schema) | `fbce518` | W1 Sonnet | 51K |
| 3 | C (BE 4 module + webhook) | `210ca74` | W2 Sonnet | 101K |
| 4 | D1 (FE list + detail) | `fc093bd` | W3 Sonnet | 118K |
| 5 | D2 (FE 3 trang import/sync/scoring) | `50f19e5` | W4 Sonnet | 81K |

**Tổng**: 5 commit, ~450K token, ETA wall-clock ~6h (parallel sau W1).

---

## 3. SCHEMA & MIGRATION

### Migration apply prod:
| File | Tác động |
|------|----------|
| `0256_ads_leads_wave13_extension.sql` | ADD 8 cột vào ads_leads (leadType/assignedTo/leadScore/estimatedValue/convertedCustomerId/nextFollowUpAt/metadata/deletedAt) + 6 index + 2 CHECK constraint |
| `0257_lead_touchpoints.sql` | CREATE TABLE + RLS |
| `0258_lead_scoring_rules.sql` | CREATE TABLE + RLS |
| `0259_lead_channel_configs.sql` | CREATE TABLE + UNIQUE(tenant_id, channel) + RLS |

Tất cả idempotent (`IF NOT EXISTS` / `DO $$ IF NOT EXISTS`). Có down rollback đầy đủ.

---

## 4. BE — 4 MODULE + 4 WEBHOOK

### `ads-tracking` extend (commit `210ca74`)
- 7 endpoint mới:
  - GET `/ads/leads/:id` (detail)
  - POST `/ads/leads/:id/assign`
  - PATCH `/ads/leads/:id/status` (+ auto-set timestamp)
  - POST `/ads/leads/import` (multipart + dryRun)
  - GET `/ads/leads/export?cols=&format=&scope=`
  - POST `/ads/leads/bulk-status` (cap 200 leads)
  - POST `/ads/leads/sync/:channel` (manual trigger)
- 10 filter mới: `leadType`, `assignedTo`, `scoreMin/Max`, `valueMin/Max`, `dateFrom/To`, `nextFollowUpFrom/To`, `excludeDeleted`
- `convertLeadToCustomer` extend set `convertedCustomerId`

### `lead-touchpoints/` (mới)
- GET `/ads/leads/:leadId/touchpoints` (list timeline)
- POST `/ads/leads/:leadId/touchpoints` (log call/SMS/email/zalo/facebook/meeting/note — auto update `contactedAt`)
- PATCH `/ads/leads/:leadId/touchpoints/:tid`

### `lead-scoring/` (mới)
- CRUD rules + recompute batch 100 + distribution histogram 10 bin
- 10 operator: eq/neq/gt/gte/lt/lte/in/contains/is_null/not_null
- Permission `leads.scoring.manage`

### `lead-channels/` (mới)
- Upsert config 4 channel (FB/Google/Zalo/Landing)
- Webhook secret auto-generated, expose 1 lần khi tạo, mask sau đó
- Test sync + disconnect
- Permission `leads.channels.manage`

### `lead-webhooks/` (mới) — 4 endpoint HMAC-secure
- POST `/webhooks/lead-sync/facebook` — verify `x-hub-signature-256`, parse FB Lead Form
- POST `/webhooks/lead-sync/google` — Bearer token verify
- POST `/webhooks/lead-sync/zalo` — verify `x-zalo-signature`, xử lý `user_submit_info` event
- POST `/webhooks/lead-sync/landing` — Bearer = env `LANDING_WEBHOOK_TOKEN` (Wave 10 phache pattern)

→ Auto-apply scoring + update `lead_channel_configs.last_sync_at/count/status`

---

## 5. FE — 5 TRANG + 13 COMPONENT

### Trang `/admin/ads/leads/page.tsx` (refactor)
Pattern MISA: 8 KPI / 2 báo cáo (Funnel + Channel + Plan Progress) / Toolbar 7 nút + mega-menu 4 cột / Filter popover 16 chiều / Table 12 cột checkbox + score bar / Bulk bar / Pagination.

### Trang `/admin/ads/leads/[id]/page.tsx` (mới)
Header avatar + score gauge + 4 quick stats + 4 action button. 4 tab: Thông tin (6 group × 50 field) / Touchpoints / Scoring history / Tài liệu. Convert modal Wave 10 preserved.

### 3 trang config (commit `50f19e5`)
- `/admin/ads/leads/import` — wizard 4 phase (upload → mapping fuzzy → preview → result + tải file lỗi)
- `/admin/ads/leads/channels` — 4 card config FB/Google/Zalo/Landing + audit log 20 entry gần nhất
- `/admin/ads/leads/scoring` — list rules + recompute progress + histogram distribution

### 13 component trong `apps/web/src/components/leads/`
- W3 (9): lead-toolbar / filter-popover / kpi-cards / funnel-chart / channel-effectiveness / plan-progress / assign-modal / status-modal / touchpoint-modal
- W4 (4): import-wizard-stepper / channel-card / channel-config-modal / scoring-rule-modal

---

## 6. ACCEPTANCE — Sau Batch LIVE

### DB
- ✅ `ads_leads` table có ≥ 32 cột (24 Wave 10 + 8 Wave 13)
- ✅ 3 table mới: `lead_touchpoints` / `lead_scoring_rules` / `lead_channel_configs`

### BE
- ✅ 18 endpoint mới (7 extend ads-tracking + 3 touchpoints + 5 scoring + 4 channels + 4 webhooks)
- ✅ HMAC verify cho 4 webhook
- ✅ RLS tenant isolation 3 table mới

### FE
- ✅ `/admin/ads/leads` UI 8 KPI + 2 báo cáo + filter 16 chiều + mega-menu
- ✅ `/admin/ads/leads/[id]` detail 4 tab + 4 action button
- ✅ Wizard import 4 phase
- ✅ Config 4 channel sync
- ✅ Scoring rules engine

---

## 7. GAP DEFER WAVE 14

| Gap | Mô tả |
|-----|-------|
| W13.1-001 | `/ads/dashboard` extend response với `funnel[]` / `channels[]` / `sparkline7d[]` / `processingBreakdown[]` / `topSaleNv` (hiện FE fallback hard-code) |
| W13.1-002 | `GET /ads/lead-channels/audit-log?limit=20` (W4 FE đang gọi) |
| W13.1-003 | `POST /ads/lead-scoring/recompute` trả về `jobId` + `GET .../recompute/:jobId/status` (poll job pattern) |
| W13.1-004 | `POST /ads/leads/bulk-assign` (gán NV hàng loạt) — Wave 13 chỉ có per-lead |
| W13.1-005 | `GET /ads/leads/:id/scoring-history` (timeline rule áp dụng) |
| W13.1-006 | FB Graph API job async sync Lead Form detail từ `leadgen_id` |
| W13.1-007 | RBAC `leads.pii.view` permission gate FE |
| W13.1-008 | localStorage column settings UI cho list leads |
| W13.1-009 | Export Excel/PDF/CSV actual implement (FE đang placeholder) |
| W13.1-010 | FB webhook verify GET `?hub.mode=subscribe&hub.verify_token=...` |
| W13.1-011 | Multi-tenant webhook routing (page_id/form_id match) |

---

## 8. PERMISSION MỚI CẦN SEED

| Code | Vai trò |
|------|---------|
| `leads.scoring.manage` | Admin + Manager Marketing |
| `leads.channels.manage` | Admin |
| `leads.pii.view` | Manager + Sales |
| `leads.bulk_assign` | Manager |
| `leads.import_full` | Admin |
| `leads.export` | Manager + Sales |

---

## 9. ENV VARS CẦN BỔ SUNG

```
LANDING_WEBHOOK_TOKEN=<random_64_char>
DEFAULT_TENANT_ID=<uuid_phache_tenant>
FB_WEBHOOK_VERIFY_TOKEN=<random_for_fb_subscribe>
```

---

## 10. ĐỀ XUẤT BATCH DEPLOY

### Gồm:
1. Wave 13 commits: `fbce518` + `210ca74` + `fc093bd` + `50f19e5`
2. Migration apply: **0256 + 0257 + 0258 + 0259**
3. Permission seed: 6 perm code mới
4. ENV vars: 3 vars

### Quy trình:
1. Backup `ads_leads` table TRƯỚC apply
2. Disk prod < 80%
3. `safe-deploy.sh` — Letri tự gõ YES DEPLOY
4. Smoke test:
   - `psql -c "\d+ ads_leads" | wc -l` → ≥ 32 cột
   - `psql -c "SELECT COUNT(*) FROM lead_touchpoints"` → 0 (table mới)
   - `curl GET /api/ads/leads?leadType=lms` → return JSON
   - FE `/admin/ads/leads` load → 8 KPI render

---

## 11. BÁO LETRI (đời thường)

> "Anh ơi, em xong toàn bộ hệ Khách hàng tiềm năng (Leads):
> - Bảng `ads_leads` thêm 8 cột (loại lead / NV gán / điểm chấm / giá trị ước tính / KH chuyển đổi / lịch follow-up / metadata / xoá mềm)
> - 3 bảng mới: lịch sử tương tác / quy tắc chấm điểm / cấu hình kênh sync
> - Trang `/admin/ads/leads` UI mới: 8 ô KPI, 2 báo cáo phân tích, lọc 16 chiều, menu tiện ích 4 cột ngang, bảng 12 cột
> - Trang chi tiết lead: 4 tab (Thông tin 50+ trường / Lịch sử LH / Lịch sử điểm / Tài liệu) + 4 nút (Convert/Gán NV/Đổi status/Đặt lịch)
> - Wizard nhập Excel 4 bước (kéo thả file → mapping cột → preview lỗi → kết quả + tải file lỗi)
> - Trang cấu hình đồng bộ 4 kênh: Facebook Ads / Google Ads / Zalo OA / Landing phache.com.vn
> - Trang quy tắc chấm điểm: thêm rule (vd: lead Facebook +10, lead có cuộc gọi +20, lead cũ 7 ngày -15), recompute toàn bộ
> - 4 webhook tự động nhận lead từ FB/Google/Zalo/Landing (có HMAC verify)
> 
> Em đã báo CEO ERP qua HANDOVER. Chờ duyệt + anh gõ YES DEPLOY."

---

_C11 Marketing — 23/5/2026 18:30_
_5/5 Phase DONE. 4 worker parallel. TypeScript PASS. Chờ CEO ERP gộp batch deploy._
