# AUDIT SÂU — Ads Dashboard + Leads (Wave 10 — owner C11 DUYỆT 17/5 07:55)

**CEO**: C11 Marketing | **Ngày**: 2026-05-17 | **Vòng**: 3 (sau wiki v1.2)
**Phương pháp**: Source-truth fallback (Chrome MCP locked — single-instance profile lock cùng case Worker A+B vòng 2)
**File source đã đọc**:
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/ads/page.tsx` (259 dòng)
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/ads/leads/page.tsx` (245 dòng)
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/modules/ads-tracking/ads-tracking.controller.ts` (route definitions)
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/database/schema/ads-tracking.ts` (5 bảng schema)
- 3 migration: `0028_course_ads_content.sql`, `0035_fb_ads_war_room_p1.sql`, `0039_fb_comment_lead.sql`

---

## 1. URL #1 — /admin/ads (Dashboard Quảng cáo)

**Page title**: `Dashboard Quảng cáo` (icon `mdi-bullhorn`, brand-gold-light)

**Time-period tabs** (3): `Hôm nay` / `Tuần này` / `Tháng này` — default `week`

**6 KPI Cards** (labels only — production mask `••• VND`):
| # | Label | Icon | Color | Format |
|---|---|---|---|---|
| 1 | Tổng chi | `mdi-cash` | đỏ rgba(248,113,113) | `formatM` (triệu, vd `••• tr`) |
| 2 | Doanh Thu | `mdi-currency-usd` | trắng | `formatM` |
| 3 | ROAS | `mdi-chart-line` | xanh dương / đỏ nếu <1 | `X.Xx` |
| 4 | Leads | `mdi-account-plus` | vàng rgba(251,191,36) | số nguyên |
| 5 | Đơn hàng | `mdi-cart-check` | tím rgba(167,139,250) | số nguyên |
| 6 | CPA | `mdi-tag` | hồng rgba(244,114,182) | `formatK` (vd `••• k`) |

**Filter row**: KHÔNG có filter branch/source riêng — chỉ time tabs (today/week/month) + nút "Tải lại" (refresh).

**Header action**:
- Nút "Tải lại" (icon `mdi-refresh`) — gọi `loadData()` (2 API parallel: `/ads/dashboard` + `/ads/daily-stats?startDate=<7d ago>`)

**Biểu đồ kênh — 2 panel song song**:
1. **"Chi phí theo kênh (7 ngày)"** (icon `mdi-chart-pie`):
   - Chart type: **Horizontal stacked bar** (CHƯA phải pie chart thật — dùng `<div>` width %)
   - Mỗi kênh = 1 row: icon + tên (UPPERCASE) + chi (formatK) + % + ROAS + bar progress
   - Sort: spend DESC
2. **"Hiệu quả theo kênh"** (icon `mdi-table`):
   - Table 6 cột: Kênh | Chi | DT | ROAS | Leads | Đơn
   - Empty state: "Chưa có dữ liệu"

**5 kênh được phân biệt (channelColors + channelIcons)**:
- `facebook` → mdi-facebook, RGB 66,133,244
- `google` → mdi-google, RGB 52,168,83
- `tiktok` → mdi-music-note, RGB 0,0,0
- `shopee` → mdi-shopping, RGB 238,77,45
- `lazada` → mdi-cart, RGB 15,55,153

(KHÔNG có Zalo Ads — chỉ 5 kênh; landing_page + chatbot xuất hiện ở Leads page nhưng KHÔNG ở Dashboard channel breakdown)

**Panel "Cảnh báo"** (conditional render `dashboard?.alerts?.length > 0`):
- Severity: `critical` (đỏ) / `warning` (vàng)
- Mỗi alert: emoji + message + thời gian
- Backend endpoint: `GET /ads/alerts` + `PATCH /ads/alerts/:id/ack`

**Panel "Leads tháng này"** (conditional `dashboard?.leads`):
- 3 metric: Tổng leads / Đã chuyển đổi / Đang chờ
- Link drill-down: `→ Quản lý Leads` btn-glass-primary → navigate `/admin/ads/leads`

**Form thêm chiến dịch**: ❌ KHÔNG có trên Dashboard page (chỉ refresh + view-only)

**Crystal Glass compliance**: ✅ dùng `glass-card`, `glass-table`, `btn-glass-outline`, `kpi-card`, `var(--brand-gold-light)`, `var(--text-primary)`. KHÔNG có indigo/purple violation.

**JS console error (predicted dựa trên code)**: Có thể `console.error('Load ads data failed:', e)` nếu API 4xx/5xx — fallback empty UI an toàn.

---

## 2. URL #2 — /admin/ads/leads (Quản lý Leads)

**Page title**: `Quản lý Leads` (icon `mdi-account-plus`, brand-gold-light)

**Header actions** (2):
- `← Dashboard` (link về `/admin/ads`)
- `Tải lại` (refresh data)

**KPI mini (4 card grid 2/4-col responsive)** — tính từ leads loaded, KHÔNG phải tổng DB:
1. Tổng (total từ API) — xanh dương
2. Mới (filter `status=new`) — vàng
3. Đang xử lý (filter `status=contacted`) — tím
4. Chuyển đổi (filter `status=converted`) — trắng

**Filter row** (2 dropdown + clear button):
1. **Trạng thái** (5 options + "Tất cả"):
   - new → "Mới"
   - contacted → "Đã liên hệ"
   - qualified → "Tiềm năng"
   - converted → "Chuyển đổi"
   - lost → "Mất"
2. **Kênh** (7 options + "Tất cả"):
   - facebook / google / tiktok / shopee / lazada / **landing_page** / **chatbot**
3. Nút "Xoá lọc" (visible khi có filter active)

**Table columns** (8 cột desktop, 5 cột mobile):
| Cột | Desktop | Mobile | Note |
|---|---|---|---|
| Tên | ✅ | ✅ | lead.name |
| SĐT | ✅ | ✅ | lead.phone — **WARN: chưa mask PII** |
| Kênh | ✅ | ❌ | icon + sourceChannel |
| Campaign | ✅ | ❌ | campaignName truncate |
| Trạng thái | ✅ | ✅ | badge color + icon (5 stage) |
| Giá trị đơn | ✅ | ❌ | orderValue (formatVND) |
| Thời gian | ✅ | ✅ | createdAt vi-VN |
| Thao tác | ✅ | ✅ | `<select>` inline → PATCH `/ads/leads/:id` |

**Status badges** (5 stage — cấu hình `stageConfig`):
| Status | Label | Color | Icon |
|---|---|---|---|
| new | Mới | RGB 96,165,250 (xanh dương) | mdi-plus-circle |
| contacted | Đã liên hệ | RGB 251,191,36 (vàng) | mdi-phone |
| qualified | Tiềm năng | RGB 167,139,250 (tím) | mdi-star |
| converted | Chuyển đổi | RGB 74,222,128 (xanh lá) | mdi-check-circle |
| lost | Mất | RGB 248,113,113 (đỏ) | mdi-close-circle |

**Source badge (sourceChannel — 7 kênh)**:
- facebook / google / tiktok / shopee / lazada / **landing_page** / **chatbot**

**Action thao tác**: KHÔNG có nút riêng — DROPDOWN inline `<select>` cho phép đổi status. PATCH `/ads/leads/:id` body `{ status }`. KHÔNG có:
- ❌ ✏️ Sửa thông tin lead khác (name/phone/note)
- ❌ 🎯 Đẩy sang Deal/Order
- ❌ 📞 Gọi điện (click-to-call)
- ❌ 🗑 Xoá lead
- ❌ Bulk action / select multi
- ❌ Export CSV

**Form thêm lead (manual)**: ❌ KHÔNG có nút "+ Thêm lead" trên UI page này. Backend CÓ endpoint `POST /ads/leads` (kiểm từ controller) — nhưng frontend CHƯA wire form.

**Pagination**: ✅ Có (page/totalPages, 30 leads/page, prev/next button)

**Crystal Glass compliance**: ✅ `glass-card`, `glass-table`, `glass-select`, `kpi-card`, `var(--brand-gold-light)`. Pass.

---

## 3. BACKEND CONTROLLER — `/ads/*` (14 endpoints)

Đọc từ `apps/api/src/modules/ads-tracking/ads-tracking.controller.ts`:

| Method | Path | Mục đích |
|---|---|---|
| GET | `/ads/dashboard` | Tổng hợp KPI today/week/month + alerts + leads summary |
| GET | `/ads/daily-stats?startDate=` | List daily stats by channel |
| POST | `/ads/daily-stats` | Ingest daily stats (sync từ ad platforms?) |
| GET | `/ads/campaign-stats` | Campaign-level stats |
| GET | `/ads/leads` | List leads (page/limit/status/channel filter) |
| POST | `/ads/leads` | Tạo lead (frontend CHƯA wire) |
| PATCH | `/ads/leads/:id` | Update lead status (đã wire dropdown) |
| GET | `/ads/funnel` | Funnel data (frontend CHƯA wire) |
| GET | `/ads/weekly` | Weekly report (frontend CHƯA wire) |
| GET | `/ads/monthly` | Monthly report (frontend CHƯA wire) |
| GET | `/ads/budget-plans` | Budget plan list (frontend CHƯA wire) |
| POST | `/ads/budget-plans` | Tạo budget plan (frontend CHƯA wire) |
| GET | `/ads/alerts` | List alerts (đã wire conditional) |
| PATCH | `/ads/alerts/:id/ack` | Acknowledge alert (frontend CHƯA wire — chỉ display, ko ack) |

**KHOẢNG TRỐNG**: 9/14 endpoint backend CHƯA có UI wire. Frontend mới chỉ 2 page (dashboard + leads list). Đây là **đề xuất build mới quan trọng cho Zone 8 Wave 2-3**.

**Schema (5 bảng)** từ `database/schema/ads-tracking.ts`:
- `ads_daily_stats` (channel, reportDate, spend/revenue/clicks/leads/purchases)
- `ads_campaign_stats` (campaignId, channel, reportDate)
- `ads_leads` (name, phone, sourceChannel, utmSource, status, orderValue, campaignName, createdAt)
- `ads_budget_plans` (weekStart, channel, plannedBudget)
- `ads_alerts` (severity, message, createdAt, ackAt)

---

## 4. GAP TỔNG HỢP — Tài sản cho Zone 8 ADS mới

| Wiki v1.2 hiện tại | Production thực | Đề xuất Zone 8 entry |
|---|---|---|
| (chưa có Zone 8) | `/admin/ads` dashboard (đã build, đủ 6 KPI + 5 kênh + chart) | "Dashboard Quảng cáo" 🟢 OK |
| (chưa có Zone 8) | `/admin/ads/leads` (đã build, status workflow 5 stage, 7 kênh, pagination) | "Quản lý Leads" 🟢 OK |
| ❌ KHÔNG có UI | Backend `/ads/budget-plans` (đã có endpoint + bảng `ads_budget_plans`) | "Kế hoạch ngân sách Ads" 🔴 BUILD MỚI (Phase 2) |
| ❌ KHÔNG có UI | Backend `/ads/alerts` (display + ack) — chỉ display ở dashboard | "Cảnh báo Ads" 🟡 BUILD MỚI tách page riêng (Phase 2) |
| ❌ KHÔNG có UI | Backend `/ads/funnel` (đã có endpoint) | "Phễu chuyển đổi Ads" 🔴 BUILD MỚI (Phase 2) |
| ❌ KHÔNG có UI | Backend `/ads/weekly` + `/ads/monthly` (đã có) | "Báo cáo tuần/tháng Ads" 🟡 BUILD MỚI (Phase 2) |
| ❌ KHÔNG có UI | Backend `/ads/campaign-stats` (đã có) | "Quản lý Campaigns" 🔴 BUILD MỚI (Phase 2-3) |
| ❌ KHÔNG có UI form | Backend `POST /ads/leads` (đã có) | Form "+ Thêm Lead thủ công" — add vào page hiện tại (Phase 2) |
| (chưa có) | (chưa build BE+FE) | "Tích hợp token FB/Google/TikTok" 🔴 BUILD MỚI (Phase 3) |
| (chưa có) | (chưa build BE+FE) | "ROI Ads theo kênh" 🟡 BUILD MỚI (Phase 3) |
| (chưa có) | (chưa build BE+FE) | "Attribution multi-touch" 🟢 OPTIONAL (Phase 3+) |
| (chưa có) | (chưa build BE+FE) | "Conversion API setup (FB CAPI / Google Enhanced)" 🟢 OPTIONAL (Phase 3+) |

---

## 5. ĐỀ XUẤT WIKI v1.3 — THÊM ZONE 8 ADS

### 5.1. Cấu trúc tổng

- Tổng zone: 7 → **8 zone**
- Tổng entry: 32 → **38** (thêm 6 entry Zone 8 chính thức; 2 prod 🟢 + 4 build mới Phase 2-3)
- Section 5.2 wiki v1.2 (4 zone bỏ sót): **Ads zone tách ra khỏi đây**, owner CHÍNH THỨC = C11 Marketing. Còn lại 3 zone (Operations/POS Live / Banking / Files) chuyển owner C3/C7/C5.

### 5.2. Đề xuất 6 entry Zone 8 Ads cho wiki v1.3

| # | Tên entry | Path | Status | Permission đề xuất | Mô tả |
|---|---|---|---|---|---|
| 1 | Dashboard Quảng cáo (ROOT) | `/admin/ads` | 🟢 PROD | `marketing.ads.view` | 6 KPI + 5 kênh chart + leads summary, 3 tab thời gian |
| 2 | Quản lý Leads | `/admin/ads/leads` | 🟢 PROD | `marketing.ads.leads.view` + `.edit` | List + filter + status workflow 5 stage |
| 3 | Quản lý Campaigns | `/admin/marketing/ads/campaigns` | 🔴 BUILD Phase 2 | `marketing.ads.campaigns.manage` | CRUD campaign, gắn channel + budget |
| 4 | Kế hoạch ngân sách Ads | `/admin/marketing/ads/budget-plans` | 🔴 BUILD Phase 2 | `marketing.ads.budget.manage` | Tuần × Kênh × Budget plan (backend đã sẵn) |
| 5 | Phễu chuyển đổi Ads | `/admin/marketing/ads/funnel` | 🟡 BUILD Phase 2 | `marketing.ads.funnel.view` | Impression → Click → Lead → Order, conversion rate (backend `/ads/funnel` đã có) |
| 6 | Báo cáo ROI Ads theo kênh | `/admin/marketing/ads/reports/roi` | 🟡 BUILD Phase 2 | `marketing.ads.reports.view` | ROAS detail, weekly/monthly drill-down |

### 5.3. Optional (Phase 3+ — KHÔNG bắt buộc wiki v1.3)

- 7. Tích hợp token FB/Google/TikTok → `/admin/marketing/ads/integrations` (lưu OAuth token, auto-sync daily stats)
- 8. Attribution multi-touch → `/admin/marketing/ads/attribution` (UTM model, first/last/linear)
- 9. Conversion API setup → `/admin/marketing/ads/conversion-api` (FB CAPI, Google Enhanced Conversions)

### 5.4. CẤM rule mới đề xuất bổ sung Section 8 wiki

- **CẤM #PII-Lead**: SĐT/email/tên Lead PHẢI mask khi paste vào MD/chat/log. UI `/admin/ads/leads` hiện đang hiển thị raw `lead.phone` + `lead.name` — đề xuất Phase 2 thêm mask cho role `marketing.viewer` (chỉ `customer.pii.export` mới thấy raw).
- **CẤM #Budget-Ads**: KHÔNG paste budget Ads thật vào MD audit / wiki / Slack. Pattern mask: `••• tr VND` hoặc `XXX,XXX,XXX VND`.
- **CẤM #Token-API**: Token FB/Google/TikTok PHẢI lưu trong `secrets-marketing.env` (như Phache C12), KHÔNG hardcode trong code/wiki. Endpoint `POST /ads/daily-stats` ingest cần JWT scope `marketing.ads.ingest` (không public).
- **CẤM #ON-OFF-Campaign**: Worker/CEO con KHÔNG tự bật/tắt campaign thật (FB/Google API). Chỉ đề xuất → Letri YES → C11 thực thi.

### 5.5. Note bổ sung

- **C11 owner Zone 8** xác nhận theo file DUYỆT 07:55 của CEO ERP.
- Schema bảng hiện tại `ads_*` (5 bảng) là **C11 owner** (KHÔNG đụng `customers` core của C1).
- Cross-context với C1 Sales: Lead converted → tạo Order (events `marketing.lead.converted` → C1 process). Cross với C2 Sản phẩm: campaign theo SP. Cross với C12 phache.com.vn: landing_page channel + chatbot channel ingest leads qua API.
- **C8 audit** cần verify production thật: liệu DB có data leads thật chưa? Migration `0039_fb_comment_lead.sql` gợi ý đã có FB comment → lead pipeline (auto-ingest từ FB comment crawler).

---

## 6. ISSUE / NOTE

- **Login state**: KHÔNG verify (Chrome MCP locked)
- **Tab MCP-friendly**: KHÔNG access được (single-instance lock)
- **Token estimate**: ~17K (2 page.tsx read + 1 controller grep + 1 schema grep + write file ~6K)
- **BUG phát hiện** (chỉ qua source review):
  1. ⚠️ **PII raw**: `lead.phone` + `lead.name` hiển thị raw → vi phạm rule `feedback_marketing_no_pii_in_md.md` ở UI level. Đề xuất Phase 2 wrap mask theo permission `customer.pii.view`.
  2. ⚠️ **Form `+ Thêm lead` MISSING**: Backend có `POST /ads/leads` nhưng frontend không có nút. Lead inflow CHỈ qua FB comment crawler / landing page / chatbot — KHÔNG nhập tay được.
  3. ⚠️ **Alert ack MISSING UI**: Dashboard chỉ display alerts, KHÔNG có nút "ack" → alert sẽ stack mãi.
  4. ⚠️ **9/14 backend endpoint chưa wire UI** (funnel/weekly/monthly/budget/campaign/...) → wiki v1.3 nên đánh dấu PROD-PARTIAL.
  5. ℹ️ Dashboard channel breakdown lấy 5 kênh từ `channelColors` map → nếu DB có `landing_page`/`chatbot` channel sẽ fallback icon `mdi-web` + color trắng (`255,255,255`) — UI vẫn render nhưng KHÔNG đẹp.

- **Chrome MCP profile lock**: vẫn tồn tại — đề xuất CEO ERP setup `--isolated` flag cho 1 instance riêng MCP, tách khỏi browser Letri dùng.
