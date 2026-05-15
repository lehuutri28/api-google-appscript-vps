# AUDIT PRODUCTION CRM & MARKETING — Wecha ERP

**CEO**: C11 Marketing
**Ngày**: 2026-05-15
**Worker**: general-purpose Sonnet (1M context)
**Tham chiếu wiki**: `KIEN-TRUC-MENU-KHACH-HANG-MARKETING-WECHA.md` v1.0 (commit `a090787`, 19:15 ngày 15/5/2026)
**Phương pháp**: Chrome MCP — browser `màn trái` đã login admin, tab dedicated MCP, navigate + get_page_text + read_page

---

## 1. SETUP

- Browser connected: `màn trái` (deviceId b365cd1b-…, macOS local)
- Admin logged in: tab MCP đầu mất cookie session → tab MCP THỨ HAI có session (tự pickup cookie từ Letri's profile)
- Tab dedicated: tabId 327799357 (đã đóng cuối session)
- Login status: **OK** — sidebar /admin render đầy đủ menu CRM/Marketing

---

## 2. CẤU TRÚC 8 URL CHÍNH (yêu cầu trong broadcast)

| # | URL | Status | Sidebar phụ? | Entry/Nội dung trong trang | CRUD nút | Crystal Glass | Note |
|---|-----|--------|--------------|-----------------------------|----------|----------------|------|
| 1 | `/admin/customer-crm` | **404** | n/a | Trang không tồn tại | n/a | n/a | Wiki C11 nói có (cdp/360 5 tab) — PROD **CHƯA BUILD** |
| 2 | `/admin/customer-segments` | **200** | sidebar chính (no sub) | "Phân khúc khách hàng" — 1 seed "Khách mới (30d)" — 0 KH | Tạo phân khúc / Làm mới / Xóa phân khúc | Có (matcha) | Đã build, dữ liệu rỗng |
| 3 | `/admin/customer-groups` | **200** | sidebar chính | "Nhóm khách hàng" — 18 nhóm (Shopee/Lazada/TikTok/FB/Zalo/Google/Passion Link/Học viên/Khách lẻ/Khách sỉ B2B 10%/Khách VIP 5%/Khách lẻ TX 3%/Khách mới 0%/CTV Đại lý 15%) | Thêm nhóm | Có | **DUPLICATE entry** — Khách sỉ B2B/VIP/lẻ TX/mới/CTV xuất hiện 2 lần trong UI (bug cần fix) |
| 4 | `/admin/care-reminders` | **200** | sidebar chính | "Nhắc chăm sóc KH" — 3 KPI (Cần xử lý/Quá hạn/HT hôm nay = 0/0/0) — table rỗng | Tự tạo nhắc nhở / Thêm nhắc nhở | Có | Đã build |
| 5 | `/admin/promotions` | **200** | sidebar chính | "Khuyến mãi & Voucher" — table rỗng | Tạo khuyến mãi | Có | Đã build, KHÁ ĐƠN GIẢN (1 list + 1 nút) |
| 6 | `/admin/vouchers` | **404** | n/a | n/a | n/a | n/a | Wiki nói 🟡 mở rộng từ C1 — **PROD KHÔNG có path này**. Path THẬT = `/admin/sales/vouchers/campaigns` + `/admin/sales/vouchers/codes` |
| 7 | `/admin/giftcards` | **404** | n/a | n/a | n/a | n/a | Wiki nói 🟡 mở rộng từ C1 — **PROD KHÔNG có path này**. Path THẬT = `/admin/sales/gift-cards` |
| 8 | `/admin/loyalty` | **404** | n/a | n/a | n/a | n/a | Wiki nói build mới — đúng nhưng **path THẬT** = `/admin/loyalty/programs` (đã exist, skeleton) |

---

## 3. PHÁT HIỆN BỔ SUNG (qua sidebar /admin/customer-segments)

Sidebar phát hiện **24 entry CRM/Marketing thật trong production** mà wiki C11 KHÔNG đề cập đúng:

### 3.1 Zone Khách hàng (C1 nominally own)

| URL | Trạng thái | Mô tả |
|-----|-----------|-------|
| `/admin/customers` | exist | "Danh sách KH" — C1 core |
| `/admin/crm` | **exist + có data skeleton** | "CRM Tổng quan" — 5 KPI (Tổng KH/KH mới 30d/Sinh nhật/Cần chăm sóc/Tổng điểm loyalty = 0) + 3 widget (Phân khúc/Chiến dịch/Nhắc nhở). **WIKI BỎ SÓT trang dashboard CRM tổng này** |
| `/admin/customer-groups` | exist | (đã audit URL #3) |
| `/admin/customer-segments` | exist | (đã audit URL #2) |
| `/admin/care-reminders` | exist | (đã audit URL #4) |
| `/admin/customers/operations` | exist (chưa test) | "Thiết lập KH" |
| `/admin/customer-lms/deposits` | exist (chưa test) | "Sổ đặt cọc khoá" |
| `/admin/customer-lms/refunds` | exist (chưa test) | "Sổ hoàn cọc khoá" |
| `/admin/lms/crm-students` | exist (chưa test) | "CRM Khoá học" — overlap với LMS C5 |
| `/admin/lms/student-stats` | exist (chưa test) | "Thống kê HV" |

### 3.2 Zone Marketing & Sales Tools

| URL | Trạng thái | Mô tả |
|-----|-----------|-------|
| `/admin/promotions` | exist | (URL #5) |
| `/admin/loyalty/programs` | **exist (skeleton)** | "Chương trình tích điểm — Quản lý Loyalty Program + Tier Silver/Vàng/Kim Cương" — 0 chương trình |
| `/pos/loyalty/input` | exist (POS) | "Đổi điểm POS" |
| `/admin/sales/vouchers/campaigns` | **exist** | "Voucher — Chiến dịch" — 0 chiến dịch |
| `/admin/sales/vouchers/codes` | **exist** | "Voucher — Mã phát hành" — filter chiến dịch + 4 status (Active/Used/Expired/Revoked) |
| `/admin/sales/gift-cards` | **exist + CHẤT LƯỢNG** | "Thẻ quà tặng" — 4 KPI + cảnh báo thuế chuẩn (revenue chỉ ghi khi redeem). **Wiki C11 BỎ SÓT khía cạnh thuế quan trọng này** |
| `/admin/campaigns` | **exist** | "Chiến dịch chăm sóc" — 4 KPI + Excel import/export. Đây là Zone 2 wiki C11 dự đoán — **ĐÃ TỒN TẠI** ở `/admin/campaigns` chứ không phải `/admin/marketing/campaigns` |
| `/admin/ads` | **exist + ĐẦY ĐỦ** | "Dashboard Quảng cáo" — 6 KPI (chi/DT/ROAS/Leads/Đơn/CPA) + biểu đồ kênh + Leads tháng. **WIKI C11 BỎ SÓT toàn bộ module Ads** |
| `/admin/ads/leads` | exist (chưa test) | "Quản lý Leads" |

### 3.3 Zone Conversation/Chatbot (cross với CS/Conversational)

| URL | Trạng thái | Mô tả |
|-----|-----------|-------|
| `/admin/chatbot/live` | exist (chưa test) | "Live Chat" |
| `/admin/chatbot/config` | **exist** | "Cấu hình Chatbot" — 5 tab (FAQ/Mẫu trả lời/Thống kê/Khách hàng/Nội bộ) |
| `/admin/conversations` | exist (chưa test) | "Theo dõi chat" |
| `/admin/conversations/chat` | exist (chưa test) | "Xem tin nhắn" |
| `/admin/conversations/zalo` | exist (chưa test) | "Zalo cá nhân" |

### 3.4 Zone CSKH (Customer Support)

| URL | Trạng thái | Mô tả |
|-----|-----------|-------|
| `/admin/support/tickets` | **exist** | "Tickets Khách Hàng" — 4 filter (All/Mine/SLA vi phạm/Closed) |

---

## 4. GAP TABLE — Wiki v1.0 (31 entry) vs Production

### 4.1 Khớp đúng path (✅)

| Wiki entry | Wiki path | Production path | Match |
|------------|-----------|------------------|-------|
| — | — | — | **0/31** |

**KHÔNG có entry nào của wiki khớp path đúng** — vì wiki dùng namespace `/admin/marketing/*` còn production dùng paths thẳng (`/admin/promotions`, `/admin/crm`, `/admin/campaigns`, `/admin/sales/vouchers/*`, `/admin/loyalty/programs`, etc.)

### 4.2 Khớp concept nhưng SAI path (🟡)

| Wiki entry (concept) | Wiki path | Production path THẬT | Severity |
|---|---|---|---|
| CDP 360 view | `/admin/marketing/cdp/360` | KHÔNG có 360 view, có `/admin/crm` dashboard tổng | **path SAI hoàn toàn** |
| CDP Segments | `/admin/marketing/cdp/segments` | `/admin/customer-segments` (C1 namespace, không phải marketing) | path SAI |
| Campaign list | `/admin/marketing/campaigns` | `/admin/campaigns` (no marketing prefix) | path SAI |
| Loyalty Tiers | `/admin/marketing/loyalty/tiers` | `/admin/loyalty/programs` (gộp tier + program 1 trang) | path SAI |
| Voucher mở rộng | `/admin/marketing/loyalty/vouchers` | `/admin/sales/vouchers/campaigns` + `codes` (namespace `sales` chứ không phải `marketing/loyalty`) | path SAI |
| Gift cards mở rộng | `/admin/marketing/loyalty/gift-cards` | `/admin/sales/gift-cards` | path SAI |

**6 entry khớp concept** nhưng path namespace sai 100%.

### 4.3 Wiki nói có — Production CHƯA build (🔴)

| Wiki entry | Wiki path |
|---|---|
| Timeline KH | `/admin/marketing/cdp/timeline` |
| CLV | `/admin/marketing/cdp/clv` |
| Churn | `/admin/marketing/cdp/churn` |
| Campaign wizard 5 step | `/admin/marketing/campaigns/new` |
| A/B Tests | `/admin/marketing/campaigns/ab-tests` |
| Campaign performance | `/admin/marketing/campaigns/performance` |
| Calendar | `/admin/marketing/campaigns/calendar` |
| Email templates | `/admin/marketing/email/templates` |
| Email subscribers | `/admin/marketing/email/subscribers` |
| Email send | `/admin/marketing/email/send` |
| Email flows (visual builder) | `/admin/marketing/email/flows` |
| SMS templates | `/admin/marketing/messaging/sms-templates` |
| Zalo templates | `/admin/marketing/messaging/zalo-templates` |
| Broadcast | `/admin/marketing/messaging/broadcast` |
| Conversion tracking | `/admin/marketing/messaging/conversion` |
| Point rules | `/admin/marketing/loyalty/point-rules` |
| Referrals | `/admin/marketing/loyalty/referrals` |
| Survey new | `/admin/marketing/survey/new` |
| Survey responses | `/admin/marketing/survey/responses` |
| NPS | `/admin/marketing/survey/nps` |
| Survey insights | `/admin/marketing/survey/insights` |
| ROI report | `/admin/marketing/reports/roi` |
| CAC report | `/admin/marketing/reports/cac` |
| Funnel report | `/admin/marketing/reports/funnel` |
| Cohort report | `/admin/marketing/reports/cohort` |

**25 entry wiki dự kiến Phase 1-3 (build mới hoàn toàn)** — production chưa có. ĐÚNG là roadmap nhưng namespace `/admin/marketing/*` cần đổi.

### 4.4 Production CÓ — Wiki BỎ SÓT (♻️)

| Production entry | Production path | Wiki có nhắc? |
|---|---|---|
| CRM Tổng quan (dashboard 5 KPI) | `/admin/crm` | **KHÔNG** — wiki chỉ có cdp/360 view chứ không có dashboard root |
| Nhóm KH (18 nhóm seed) | `/admin/customer-groups` | wiki có nhưng đặt zone C1 — đây là Marketing tool quan trọng |
| Dashboard Ads (ROAS/CPA) | `/admin/ads` | **KHÔNG** — wiki không có zone Ads tracking |
| Quản lý Leads | `/admin/ads/leads` | **KHÔNG** |
| Chatbot config (FAQ + AI mẫu) | `/admin/chatbot/config` | **KHÔNG** — wiki có Zone Email/SMS/Zalo nhưng bỏ Chatbot |
| Live Chat | `/admin/chatbot/live` | **KHÔNG** |
| Conversations (chat/zalo personal) | `/admin/conversations/*` | **KHÔNG** |
| Tickets CSKH | `/admin/support/tickets` | **KHÔNG** — wiki không có CS zone |
| Customer LMS deposits/refunds | `/admin/customer-lms/*` | **KHÔNG** — cross với LMS C5 nhưng Marketing cần biết |
| Thiết lập KH (operations) | `/admin/customers/operations` | **KHÔNG** |

**10 entry production thật BỎ SÓT trong wiki** — riêng Ads + Chatbot + Tickets + Conversations là 3-4 zone lớn missing.

---

## 5. % LỆCH + RECOMMENDATION

### 5.1 Tính toán

| Loại | Count |
|------|-------|
| Wiki tổng entry | 31 |
| Khớp path 100% (✅) | 0 |
| Khớp concept SAI path (🟡) | 6 |
| Wiki có — Prod CHƯA build (🔴 Phase 1-3 roadmap hợp lệ) | 25 |
| Production có — Wiki BỎ SÓT (♻️) | 10 zone mới |

### 5.2 Công thức lệch

- Lệch path (cần rewrite namespace): 6/31 = 19% — **nhỏ**
- Lệch roadmap (25 entry chưa build): 25/31 = 81% — **lớn (chấp nhận vì là roadmap Phase 1-3)**
- Bỏ sót (10 entry/zone prod có mà wiki không có): 10 entry không trùng wiki 31 → **+32% missing scope**

**% LỆCH tổng**:
- Mẫu số = 31 wiki + 10 prod-only-missing = 41 entry "đáng có"
- Sai/thiếu = 6 path sai + 10 bỏ sót = 16/41 = **39%**

### 5.3 Recommendation

**REWRITE SECTION + bump v1.1** (vì 30-50% range):

1. **Đổi namespace toàn wiki**: bỏ `/admin/marketing/*` — production dùng paths thẳng. Đề xuất giữ namespace `marketing` CHỈ cho 25 entry Phase 1-3 build mới (CDP/Email/SMS/Survey/Reports), còn entry đã exist ở production thì giữ path prod (`/admin/crm`, `/admin/promotions`, `/admin/campaigns`, `/admin/loyalty/programs`, `/admin/sales/vouchers/*`, `/admin/sales/gift-cards`, `/admin/customer-segments`, `/admin/customer-groups`, `/admin/care-reminders`).

2. **Thêm 4 zone bỏ sót**:
   - Zone Ads (dashboard ROAS + Leads) — `/admin/ads/*` đã exist
   - Zone Chatbot/Conversational (Live Chat + FAQ AI + Conversations Zalo/Chat) — `/admin/chatbot/*` + `/admin/conversations/*` đã exist
   - Zone CSKH/Support (Tickets SLA) — `/admin/support/tickets` đã exist
   - Zone Customer LMS (Deposits/Refunds + CRM Khoá học) — `/admin/customer-lms/*` + `/admin/lms/crm-students` đã exist (cross-boundary với C5 LMS)

3. **Thêm Section "Production Audit + GAP"** trong wiki v1.1 — paste table mục 2 + 3 + 4 trên.

4. **Fix bug duplicate sidebar entry Nhóm KH** — `/admin/customer-groups` show 5 nhóm bị duplicate (Khách sỉ B2B/VIP/lẻ TX/mới/CTV xuất hiện 2 lần) — báo C1 owner fix.

5. **Cảnh báo CTKT thuế Gift Cards** — Wiki v1.1 phải nhắc revenue recognition Gift Card (chỉ ghi DT khi redeem, không ghi khi bán) — production đã có warning chuẩn.

### 5.4 KHÔNG cần REWRITE v2.0

Vì:
- Roadmap 25 entry Phase 1-3 (CDP/Email/SMS/Survey/Reports) vẫn HỢP LỆ về concept
- Chỉ cần đổi namespace + thêm 4 zone + thêm section audit
- Core thinking (7 zone marketing) vẫn đúng hướng

---

## 6. ISSUE/NOTE

- ✅ Không click Export/Delete/Submit — chỉ navigate + đọc
- ✅ Không paste PII — data toàn rỗng (0 KH/0 campaign/0 voucher)
- ✅ Không động dropdown chi nhánh
- ✅ Không retry login
- ⚠️ Tab MCP đầu tiên (327799343) mất cookie session — đã tạo tab thứ 2 (327799357) lấy session OK
- ⚠️ Lỗi `get_page_text` 1 lần trên `/admin/crm` do page có loading state — retry ngay sau OK
- ⚠️ **BUG production thật**: `/admin/customer-groups` duplicate 5 entry — báo C1
- ⚠️ **Wiki C11 v1.0 missing 3-4 zone lớn** (Ads/Chatbot/CSKH/Customer LMS) — cần thêm v1.1

---

## 7. FILE GENERATED

- `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/c11-marketing/AUDIT-PRODUCTION-CRM-MARKETING-20260515.md` (this file)
