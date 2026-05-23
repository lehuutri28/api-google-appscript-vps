# GAP Analysis — Wave 13 Quản lý Leads FULL (23/5/2026)

**Người viết**: C11 Marketing
**Trigger**: Opus brief Wave 13 — Letri ép "Khách hàng tiềm năng LMS thiếu chức năng"
**Files audit**:
- `apps/api/src/database/schema/ads-tracking.ts` — table `ads_leads` đã có 24 cột (Wave 10)
- `apps/api/src/modules/ads-tracking/ads-tracking.controller.ts` — 14 endpoint Wave 10

---

## 1. QUYẾT ĐỊNH KIẾN TRÚC

**Table**: Dùng table CŨ `ads_leads` (Wave 10) thay vì tạo `leads` mới → EXTEND bằng migration 0251.

**Lý do**:
- `ads_leads` đã có 1673 row có thể có data prod
- Đã có index phone/status/channel/campaign
- Tránh dup table — bảng `leads` mới sẽ trùng schema

**Option Letri ép**: **A** — filter `lead_type='lms'` trong trang chung `/admin/marketing/leads` (KHÔNG tách `/admin/lms/prospects`).

---

## 2. SCHEMA AUDIT — ads_leads hiện có 24 cột

| Có sẵn | Brief đề xuất | Trạng thái |
|--------|---------------|-----------|
| `name`, `phone`, `email` | name, phone, email | ✅ |
| `sourceChannel` (string) | source_channel | ✅ |
| `campaignId`, `campaignName`, `adsetName`, `adName` | campaign_id | ✅ (UUID enrich) |
| UTM 4 cột | — | ✅ |
| `status` (new/contacted/qualified/converted/lost) | lead_status (new/contacted/interested/quoted/converted/lost) | ⚠️ thêm 'interested', 'quoted' |
| `contactedAt`, `qualifiedAt`, `convertedAt` | last_contacted_at | ✅ |
| `orderId` → orders | converted_customer_id → customers | ❌ THIẾU customer link |
| `orderValue` | estimated_value | ⚠️ giữ orderValue + thêm estimated_value |
| `notes`, `lostReason` | notes | ✅ |
| `createdAt`, `updatedAt` | + deleted_at | ⚠️ thiếu soft delete |
| — | **lead_type** (general/lms/b2b/retail) | ❌ THIẾU |
| — | **assigned_to** | ❌ THIẾU |
| — | **lead_score** (0-100) | ❌ THIẾU |
| — | **next_follow_up_at** | ❌ THIẾU |
| — | **metadata** JSONB | ❌ THIẾU |

**7 cột thiếu cần migration 0251**:
1. `lead_type` varchar(20)
2. `assigned_to` uuid → users
3. `lead_score` int default 0
4. `estimated_value` numeric(15,2)
5. `converted_customer_id` uuid → customers
6. `next_follow_up_at` timestamptz
7. `metadata` jsonb default `{}`
8. `deleted_at` timestamptz (bonus)
9. Mở rộng `status` enum: thêm 'interested', 'quoted'

---

## 3. BẢNG MỚI CẦN TẠO

| Migration | Bảng | Mục đích |
|-----------|------|----------|
| 0252 | `lead_touchpoints` | Timeline mỗi tương tác (call/SMS/email/Zalo/meeting/note) |
| 0253 | `lead_scoring_rules` | Engine rule-based scoring (+/- điểm theo điều kiện) |
| 0254 | `lead_channel_configs` | Config sync FB/Google/Zalo/Landing (access_token, webhook url) |

---

## 4. BE ENDPOINT GAP

### Đã có (Wave 10 — adsTrackingController):
- GET `/ads/leads` (list + paginate)
- POST `/ads/leads` (create manual)
- PATCH `/ads/leads/:id` (update)
- POST `/ads/leads/:id/convert` (bridge LMS Wave 10) ✅

### Cần thêm Wave 13:
| Endpoint | Mục đích |
|----------|----------|
| GET `/ads/leads/:id` | Detail + touchpoints + scoring history |
| POST `/ads/leads/import` | Multipart Excel/CSV + mapping |
| POST `/ads/leads/export` | Excel selective cols |
| POST `/ads/leads/sync/:channel` | Manual trigger |
| POST `/ads/leads/:id/assign` | Gán NV |
| POST `/ads/leads/bulk-status` | Đổi status hàng loạt |
| GET `/ads/leads/:id/touchpoints` | List touchpoints |
| POST `/ads/leads/:id/touchpoints` | Log call/SMS/email |
| PATCH `/ads/leads/:id/touchpoints/:tid` | Update touchpoint |
| GET `/lead-scoring/rules` | List rules |
| POST `/lead-scoring/rules` | Tạo rule |
| PATCH `/lead-scoring/rules/:id` | Update rule |
| POST `/lead-scoring/recompute` | Recompute all leads |
| GET `/lead-channels` | List 4 channel config |
| POST `/lead-channels/:channel` | Upsert config |
| POST `/webhooks/lead-sync/facebook` | FB Ads Lead Form |
| POST `/webhooks/lead-sync/google` | Google Ads |
| POST `/webhooks/lead-sync/zalo` | Zalo OA |
| POST `/webhooks/lead-sync/landing` | phache.com.vn enrollment |

**Tổng**: 18 endpoint mới + extend 4 endpoint cũ.

---

## 5. FE GAP

### Trang hiện có
- `/admin/ads/leads/page.tsx` (Wave 10) — list table 8 cột, filter cơ bản, modal Convert HV

### Cần build mới Wave 13
| Trang | Mô tả |
|-------|-------|
| `/admin/marketing/leads` | REFACTOR list cũ + 4 KPI + chart funnel + filter lead_type/score/value/date + tiện ích mega-menu |
| `/admin/marketing/leads/[id]` | Detail + 4 tab (Thông tin/Touchpoints/Scoring history/Tài liệu) + nút Convert |
| `/admin/marketing/leads/import` | Wizard 4 phase (reuse pattern `customer-import-wizard.tsx` Wave 12) |
| `/admin/marketing/leads/channels` | 4 card config sync (FB/Google/Zalo/Landing) |
| `/admin/marketing/leads/scoring` | Engine config + recompute + histogram |

---

## 6. MOCKUP PHASE A — 5 FILE HTML

Folder: `claude design/design_mockups_leads_management/`

| File | Mô tả |
|------|-------|
| `01-leads-list.html` | List 4 KPI + chart funnel + filter advanced + bulk + tiện ích mega-menu (reuse pattern Wave 12) |
| `02-lead-detail-timeline.html` | Detail 4 tab + timeline touchpoint + nút convert + form assign NV |
| `03-lead-import-wizard.html` | 4 phase wizard (giống customers Wave 12 nhưng schema lead) |
| `04-lead-sync-channels.html` | 4 card sync FB/Google/Zalo/Landing + form access_token + test sync |
| `05-lead-scoring-rules.html` | List rules + form add/edit + recompute progress + histogram |

---

## 7. ESTIMATE TOKEN + ETA

| Phase | Worker | Token | ETA |
|-------|--------|-------|-----|
| 13A Mockup | 1 worker design | 80K | 150p |
| 13B Migration + Schema | 1 worker BE | 25K | 60p |
| 13C 3 BE module + webhook | 3 worker BE parallel | 120K | 150p |
| 13D 5 FE trang | 5 worker FE parallel | 200K | 180p |
| **Tổng** | ~10 worker | **425K** | **wall-clock 3-4h** |

---

## 8. SẴN SÀNG PHASE B

Sau khi Letri DUYET 5 mockup Phase A → spawn workers Phase B/C/D parallel.

---

_C11 Marketing — 23/5/2026 17:00_
_GAP DONE. Spawn worker mockup ngay._
