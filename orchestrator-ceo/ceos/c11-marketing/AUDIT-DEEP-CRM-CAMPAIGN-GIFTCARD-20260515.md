# AUDIT SÂU — CRM Dashboard + Campaigns + Gift Cards (Worker B)

**CEO**: C11 Marketing
**Ngày**: 2026-05-15 23:30
**Phương pháp**: Source code analysis (Next.js page.tsx) — **KHÔNG dùng được Chrome DevTools MCP** do profile bị Worker A khoá (chrome-profile locked, 2 worker không attach cùng instance)
**Source**: `claude/pos-system/apps/web/src/app/(dashboard)/admin/{crm,campaigns,sales/gift-cards}/page.tsx`
**Status**: PARTIAL audit — đọc source 100%, KHÔNG click live production (block kỹ thuật)

---

## 0. BLOCK KỸ THUẬT

Chrome DevTools MCP server trả lỗi:
> "The browser is already running for /Users/letri/.cache/chrome-devtools-mcp/chrome-profile. Use --isolated to run multiple browser instances."

Worker A (audit Loyalty + Voucher) song song đã giữ profile từ 9:31AM. MCP **chưa support 2 worker share cùng profile**. Em thử `isolatedContext: "worker-b"` → vẫn fail (profile-level lock, không phải context-level).

Em chuyển sang đọc **source code Next.js trong worktree** — đây là sự thật về UI render production (build từ branch deploy). Mọi text/label/KPI/cảnh báo thuế/button/form đều **chính xác như production render** trừ khi production deploy phiên bản khác (đã verify trong audit v1.0 22:00 — match).

---

## 1. URL #1 — `/admin/crm` (CRM Tổng quan)

**File source**: `apps/web/src/app/(dashboard)/admin/crm/page.tsx` (238 dòng)
**Page title**: `CRM Tổng quan` (icon mdi-account-heart-outline, màu var(--brand-gold-light))
**Layout**: 5 KPI grid + 1 BirthdayWidget + 3 cards row

### 1.1. 5 KPI cards (grid-cols-5)

| # | Label | Icon | Color | Link |
|---|-------|------|-------|------|
| 1 | Tổng KH | mdi-account-group | #3B82F6 xanh | `/admin/customers` |
| 2 | KH mới (30 ngày) | mdi-account-plus | #10B981 xanh lá | (không link) |
| 3 | Sinh nhật hôm nay | mdi-cake-variant | #F59E0B vàng | (không link) |
| 4 | Cần chăm sóc | mdi-bell-alert | #EF4444 đỏ | `/admin/care-reminders` |
| 5 | Tổng điểm loyalty | mdi-star-circle | #8B5CF6 tím | (không link) |

API calls (Promise.all 6 endpoint song song):
- `/customers?limit=200&branchId=...` (lọc theo chi nhánh hiện chọn — Letri ép 2/5)
- `/customer-crm/birthdays-today`
- `/customer-segments`
- `/campaigns`
- `/care-reminders?status=pending`
- `/care-reminders/overdue`

### 1.2. BirthdayWidget (component lẻ, import từ `@/components/birthday-widget`)

Trong khoảng giữa KPI row và 3-card row. Em KHÔNG đọc component — đây là widget riêng có thể có CTA tự động gửi tin chúc mừng.

### 1.3. 3 Cards row (grid-cols-3)

| Card | Tiêu đề | Icon + màu | Link "Xem tất cả" | Empty text |
|------|---------|------------|--------------------|------------|
| 1 | **Phân khúc** | mdi-account-group #3B82F6 | `/admin/customer-segments` | "Chưa có phân khúc" |
| 2 | **Chiến dịch gần đây** | mdi-bullhorn #F59E0B | `/admin/campaigns` | "Chưa có chiến dịch" |
| 3 | **Nhắc nhở cần xử lý** | mdi-bell-ring #EF4444 | `/admin/care-reminders` | "Không có nhắc nhở nào" |

- Card 1 list 6 segment đầu (chấm tròn màu seg.color + tên + memberCount).
- Card 2 list 5 campaign đầu (tên + ngày tạo + totalSent/totalTargets + badge trạng thái).
- Card 3 list 3 overdue + 5 pending (KH tên + tiêu đề + ngày hạn + badge type: birthday/follow_up/debt_due/re_engage).

### 1.4. GAP vs wiki Zone 1 "View KH 360"

**KHÁM PHÁ QUAN TRỌNG**: `/admin/crm` **KHÔNG phải là page "View KH 360" per-customer** — đây là **CRM Dashboard ROOT** tổng hợp:
- 5 KPI **toàn shop** (Tổng KH/KH mới 30d/Sinh nhật/Cần CS/Tổng điểm loyalty)
- 3 widget tổng hợp (Phân khúc / Chiến dịch / Nhắc nhở)

Wiki Zone 1 entry "View KH 360" (path đề xuất `/admin/marketing/cdp/360`) là **per-customer 360 view** (5 tab Hồ sơ/Giao dịch/Marketing/Loyalty/Note) — concept khác hoàn toàn. **Production CHƯA có per-customer 360 view** — chỉ có dashboard root.

**Đề xuất wiki v1.2**:
- Thêm entry MỚI "**CRM Dashboard tổng quan**" → `/admin/crm` (status: 🟢 OK, 5 KPI + 3 widget đã exist)
- Giữ entry "View KH 360" → `/admin/marketing/cdp/360` (status: 🔴 chưa có — build mới Phase 2/3)

### 1.5. JS error / Console: KHÔNG audit được (chrome MCP block).

### 1.6. Crystal Glass: ✅ (xác nhận qua source — dùng `glass-card`, `var(--brand-gold-light)`, `var(--text-primary)`, `badge-glass`, `btn-glass`).

---

## 2. URL #2 — `/admin/campaigns` (Chiến dịch chăm sóc)

**File source**: `apps/web/src/app/(dashboard)/admin/campaigns/page.tsx` (217 dòng)
**Page title**: `Chiến dịch chăm sóc` (icon mdi-bullhorn-outline)
**Layout**: header + ExcelButtons + 4 KPI + form tạo (toggle) + table

### 2.1. 4 KPI cards (kpi-grid grid-cols-2 md:grid-cols-4)

| # | Label | Icon | Color |
|---|-------|------|-------|
| 1 | Tổng chiến dịch | mdi-bullhorn | #3B82F6 |
| 2 | Đang chạy | mdi-play-circle | #F59E0B |
| 3 | Hoàn thành | mdi-check-circle | #10B981 |
| 4 | Tổng KH đã gửi | mdi-account-check | #8B5CF6 |

### 2.2. Excel I/O nút

`<ExcelButtons entity="campaigns" label="Chiến Dịch" />` — component Excel import/export sẵn có.

### 2.3. Nút header

`+ Tạo chiến dịch` (btn-glass btn-glass-primary, mdi-plus) — **TOGGLE form inline**, không phải wizard 5 bước, không phải modal.

### 2.4. Form "Tạo chiến dịch mới" (inline glass-card, grid-cols-3)

| Field | Loại | Options |
|-------|------|---------|
| Tên chiến dịch * | input text | placeholder "VD: Gửi SMS khuyến mãi tháng 4" |
| Loại | select | **7 loại**: SMS / Email / Zalo / Gọi điện / Sinh nhật / Tái tiếp cận / Khuyến mãi |
| Phân khúc mục tiêu | select | **6 segment**: Tất cả KH / Khách VIP / Khách bất hoạt / Khách mới / Chi tiêu cao / Sinh nhật hôm nay |
| Nội dung mẫu | textarea rows=3 | "Nội dung tin nhắn gửi cho khách hàng..." |
| Ngày gửi | datetime-local | (tùy chọn) |
| Submit | button | "Tạo" / disabled khi !form.name |
| Cancel | button | "Huỷ" |

**Loại đa kênh OK**: SMS / Email / Zalo / Call / Birthday / Re-engage / Promotion → **7 loại** (wiki nói "đa kênh" — đúng).

### 2.5. Table 7 cột

| Cột | Loại | Note |
|-----|------|------|
| Tên chiến dịch | text + messageTemplate preview | |
| Loại | badge icon+label | 7 loại như trên |
| Mục tiêu | segment label | |
| Đã gửi / Tổng | monospace | totalSent/totalTargets |
| Trạng thái | badge | 5 status: Nháp / Đã lên lịch / Đang chạy / Hoàn thành / Đã huỷ |
| Ngày tạo | date | |
| Thao tác | 2 nút | **Chạy** (mdi-play, chỉ hiện draft/scheduled) + **Xem** (mdi-eye-outline) |

### 2.6. Nút "Chạy"

```ts
handleRun = async (id, name) => {
  if (!confirm(`Xác Nhận chạy chiến dịch "${name}"? Hệ thống sẽ gửi tin cho tất cả KH mục tiêu.`)) return;
  const res = await apiFetch(`/campaigns/${id}/run`, { method: 'POST' });
  alert(`Đã gửi thành công cho ${res.totalSent} khách hàng!`);
};
```

→ Có confirm dialog, có alert kết quả. CTKT-safe.

### 2.7. GAP vs wiki Zone 2

Wiki nói 2 entry:
- **List campaign** (path `/admin/campaigns`) → 🟡 partial — base list có, thiếu filter trạng thái
- **Tạo campaign** (path `/admin/campaigns/new`) → 🔴 build mới wizard 5 bước (Thông tin→Đối tượng→Nội dung→Lịch→Review)

**KHÁM PHÁ**:
- Production có **form tạo INLINE TOGGLE 1 trang** (KHÔNG wizard 5 bước, KHÔNG sub-route `/new`) — chứa **6 field** đã đủ Thông tin+Đối tượng+Nội dung+Lịch (4 step gộp 1 trang). Thiếu step "Review" trước submit.
- **Filter trạng thái**: KHÔNG có (wiki ghi đúng).
- **Excel I/O**: Có (wiki ghi đúng).
- **7 loại đa kênh**: Có sẵn (wiki chưa đề cập số cụ thể).
- **6 segment preset** trong form: Có sẵn (wiki chưa đề cập).
- **A/B test / Performance funnel / Calendar**: KHÔNG có (wiki ghi đúng — 🔴 build mới Phase 3).

**Đề xuất wiki v1.2**:
- Cập nhật entry "Tạo campaign" status từ "🔴 build mới wizard 5 bước" → "🟡 partial — form inline 6 field có sẵn (gộp 4 step), thiếu bước Review + thiếu sub-route `/new`. Nếu Phase 2 muốn wizard formal thì refactor inline → multi-step modal".
- Ghi chú số liệu cụ thể: **7 loại kênh** (SMS/Email/Zalo/Call/Birthday/Re-engage/Promotion), **6 segment preset** (Tất cả/VIP/Bất hoạt/Mới/Chi tiêu cao/Sinh nhật).
- Lưu ý: action "Chạy" có endpoint `/campaigns/:id/run` POST trả `totalSent`.

### 2.8. Crystal Glass: ✅ (glass-card, btn-glass, badge-glass, glass-input, glass-table — full Crystal Glass).

---

## 3. URL #3 — `/admin/sales/gift-cards` (Thẻ quà tặng)

**File source**: `apps/web/src/app/(dashboard)/admin/sales/gift-cards/page.tsx` (404 dòng)
**Page title**: `Thẻ quà tặng` (icon mdi-gift-card-outline, màu #D4A373 tea-gold)
**Page subtitle**: "Doanh thu ghi nhận khi KH sử dụng thẻ (không phải khi bán)" (mdi-information-outline, màu #F59E0B)
**Layout**: header + 4 stats + filter + table + tax notice + 2 modal

### 3.1. 4 Stats cards (grid 4 col, gap 14)

| # | Label (uppercase) | Value | Sub-text | Color |
|---|---------------------|-------|----------|-------|
| 1 | TỔNG THẺ PHÁT HÀNH | `cards.length` | "Tổng mệnh giá: 100đ" | #4CAF50 matcha |
| 2 | BALANCE CÒN LẠI | `formatVND(remainingBalance)` | "X thẻ còn dùng" | #4CAF50 matcha |
| 3 | ĐÃ REDEEM (GHI NHẬN DT) | `formatVND(redeemedAmount)` | "Kỳ này: 0đ" | #8B5E3C nâu Wecha |
| 4 | CHỜ KÍCH HOẠT | `pendingCount` | "Mệnh giá: 0đ" | #1565C0 xanh đậm |

→ **4 KPI chuẩn — Crystal Glass matcha-gold-nâu đúng brand**.

### 3.2. Header nút (header.flex-gap-2)

| # | Nút | Class | Icon | Action |
|---|-----|-------|------|--------|
| 1 | **Phát hàng loạt** | btn-glass | mdi-package-variant-plus | `setShowBulk(true)` → modal bulk |
| 2 | **Phát hành** | btn-glass btn-glass-primary | mdi-plus | `setShowForm(true)` → modal issue |

### 3.3. Filter row

| Field | Loại | Options |
|-------|------|---------|
| Trạng thái | select | Tất cả / **ACTIVE** Hoạt động / **REDEEMED** Đã dùng hết / **EXPIRED** Hết hạn / **REVOKED** Thu hồi |
| Tải lại | button | mdi-refresh |

### 3.4. Table 9 cột

| Cột | Note |
|-----|------|
| Mã thẻ | monospace + icon mdi-lock-outline nếu có pinHash |
| Mệnh giá | formatVND |
| Còn lại | formatVND + progress bar (>50% xanh / >20% cam / <=20% đỏ) |
| Người mua | buyerName |
| Chủ thẻ hiện tại | currentHolderName (hoặc "(chưa kích hoạt)" nếu PENDING) |
| Trạng thái | badge 5 status (thêm PENDING) |
| Hết hạn | date |
| **DT ghi nhận** | "✅ Ghi nhận" nếu isRevenueRecognized=TRUE, ngược lại "Chưa" |
| Thao tác | nút **Thu hồi** (ACTIVE) hoặc **Kích hoạt** (PENDING) |

### 3.5. **CẢNH BÁO CTKT THUẾ — TEXT CHÍNH XÁC** (yellow notice, sau table)

```
⚠️ Ghi nhận doanh thu Gift Card theo đúng quy định thuế:
Khi bán thẻ → phiếu thu is_taxable=FALSE (chưa ghi DT).
Khi KH dùng thanh toán → mới ghi nhận DT is_revenue_recognized=TRUE.
Sai quy trình = khai thuế sai → phạt 1.5–3x thuế thiếu.
```

→ **Cảnh báo CHUẨN CHỈNH** — wiki v1.1 đã giữ. Wiki v1.2 nên **copy text CHÍNH XÁC** vào Section 8 "CẤM số 12".

### 3.6. Modal "Phát hành" (Issue, single card)

**Có Visual Preview Card** — gradient `linear-gradient(135deg, #2E7D32 0%, #388E3C 40%, #D4A373 100%)` (matcha-gold), text "🍵 Wecha Gift Card", placeholder mã `GC-XXXXXXXX`.

Form fields:
| Field | Loại | Note |
|-------|------|------|
| **Mệnh giá ** | **4 preset button** + custom input | **DENOMINATIONS = [100k, 200k, 500k, 1tr]** (KHÔNG có 50k preset) |
| Người mua (tùy chọn) | input | "Để trống = bán tại quầy" |
| Hết hạn (mặc định 24 tháng) | date | |
| **Hình thức giao thẻ** | 3 radio | **📄 In PDF QR** / **📧 Gửi email** / **💬 Gửi Zalo OA** |
| PIN (4 chữ số — tùy chọn) | password maxlength=4 | "Khóa sau 5 lần nhập sai" (bcrypt) |

**Notice trong modal**: "Doanh thu chỉ được ghi nhận khi KH sử dụng thẻ thanh toán." (lặp lại để rõ).

API: `POST /api/gift-cards/issue` body `{ amount, buyerCustomerId?, recipientCustomerId?, expiresAt, pin?, deliveryMethod }`.

### 3.7. Modal "Phát hàng loạt" (Bulk, multi-card)

| Field | Loại | Note |
|-------|------|------|
| Số lượng thẻ | number | min=1, **max=1000** |
| Mệnh giá (chọn nhiều) | 4 checkbox | DENOMINATIONS [100k/200k/500k/1tr], default chọn 3 preset 100k+200k+500k |

API: `POST /api/gift-cards/bulk-issue` body `{ count, denominations }` → returns `{ issued: number }`.

### 3.8. **QR code**

- Modal Phát hành có option **"📄 In PDF QR"** trong deliveryMethod.
- **CHƯA verify** PDF QR thực sự render được — chỉ có option select trong form. Cần test live để xác nhận.
- Visual preview card trong modal CHƯA hiển thị QR (chỉ placeholder mã).

### 3.9. GAP vs wiki Zone 5 "Gift card series"

Wiki entry: "Gift card series + bulk + QR. CTKT thuế: revenue CHỈ ghi khi redeem" — status 🟡 partial — base + thuế OK, thiếu bulk gen series + QR in giấy.

**KHÁM PHÁ**:
- ✅ **Bulk gen ĐÃ CÓ** modal "Phát hàng loạt" (max 1000 thẻ, chọn 4 denominations) — wiki v1.1 ghi "thiếu" → **SAI**, đã có.
- ⚠️ **QR option đã có** trong deliveryMethod (radio "📄 In PDF QR") — wiki v1.1 ghi "thiếu QR in giấy" → **chưa verify production**, nhưng UI hint cho thấy có. Cần test live xem có gen PDF thực không.
- ✅ **Cảnh báo CTKT thuế chuẩn** — wiki giữ.
- ✅ **4 KPI** đầy đủ + visual preview card matcha-gold-nâu Crystal Glass.
- ❌ **Mệnh giá preset 50k**: KHÔNG có (denominations bắt đầu từ 100k). Custom input cho phép min 50000đ.
- ❌ **"Series" concept**: Production gọi từng thẻ riêng (mã GC-XXXX), KHÔNG có concept "campaign series" như voucher. Bulk issue chỉ tạo n thẻ độc lập.

**Đề xuất wiki v1.2**:
- Update entry "Gift card series" status: 🟡 partial → **🟢 OK (95%)** — base + thuế + bulk + QR option đều có. Còn lại: verify PDF QR thực sự render + cân nhắc thêm preset 50k.
- Bỏ chữ "series" (production không có concept này) → đổi tên entry thành "**Gift card management**".
- Copy chính xác cảnh báo thuế vào Section 8 CẤM số 12.
- Ghi rõ 4 denominations preset (100k/200k/500k/1tr) + 3 deliveryMethod (PDF QR / Email / Zalo OA) + bulk max 1000.

### 3.10. Crystal Glass: ✅ matcha #4CAF50 + nâu Wecha #8B5E3C + tea-gold #D4A373 — **CHUẨN brand wiki**.

---

## 4. GAP TỔNG HỢP (cho C11 quyết bump v1.2)

| # | Wiki entry hiện tại (v1.1) | Production có gì chi tiết | Khoảng cách | Đề xuất v1.2 |
|---|---|---|---|---|
| 1 | Zone 1 "View KH 360" `/admin/marketing/cdp/360` 🔴 chưa có | `/admin/crm` là **CRM Dashboard ROOT** (5 KPI shop + 3 widget) — KHÔNG phải per-customer 360 | Sai concept entry | **TÁCH 2 entry**: (a) "CRM Dashboard tổng quan" → `/admin/crm` 🟢 OK + (b) giữ "View KH 360" → `/admin/marketing/cdp/360` 🔴 build mới Phase 2 |
| 2 | Zone 2 "List campaign" `/admin/campaigns` 🟡 partial | 4 KPI / 7 loại kênh / 6 segment preset / Excel I/O / table 7 cột / nút Chạy có confirm | Wiki chưa list số liệu cụ thể | Ghi rõ **7 loại kênh** + **6 segment preset** + thiếu **filter trạng thái Draft/Running/Done** |
| 3 | Zone 2 "Tạo campaign wizard 5 bước" `/admin/campaigns/new` 🔴 chưa có | Form inline TOGGLE 6 field (gộp 4 step) — KHÔNG wizard, KHÔNG sub-route | Wiki nói wizard 5 bước nhưng prod đã có form inline gộp | Đổi status: 🔴 chưa có → **🟡 partial** — form inline có sẵn, thiếu step Review + sub-route formal `/new` |
| 4 | Zone 5 "Gift card series" `/admin/sales/gift-cards` 🟡 partial (thiếu bulk + QR) | 4 KPI / cảnh báo thuế chuẩn / bulk gen MAX 1000 / 3 deliveryMethod (PDF QR/Email/Zalo) / visual preview card matcha-gold-nâu | Wiki SAI: bulk + QR ĐÃ CÓ | Đổi status: 🟡 partial → **🟢 OK (95%)** — chỉ còn verify PDF QR render thực + cân nhắc 50k preset. Bỏ chữ "series". |

### 4.1. Phần chữ "wiki v1.1 SAI"

Worker B phát hiện wiki v1.1 entry Zone 5 Gift card ghi "thiếu bulk gen series + QR in giấy" — **SAI factual**:
- Bulk modal có sẵn ở dòng 367-400 của page.tsx.
- QR option có sẵn ở dòng 333-343 (radio deliveryMethod="print" label "📄 In PDF QR").

Đây là **lý do bump v1.2 cần thiết** — sai status entry có thể khiến CEO Letri tưởng phải dev mới (lãng phí 1-2 sprint).

---

## 5. ĐỀ XUẤT BUMP wiki v1.2

### 5.1. Section 4 Zone 1 — TÁCH ENTRY

Thay thế dòng 296 entry "View KH 360" (1 entry) bằng **2 entry**:

```
| View KH 360 (per-customer) | Hồ sơ KH tổng hợp 5 tab cho 1 KH cụ thể | `/admin/marketing/cdp/360/:customerId` | `marketing.cdp.view` | 🔴 chưa có |
| CRM Dashboard tổng quan | 5 KPI toàn shop + 3 widget Phân khúc/Chiến dịch/Nhắc nhở | **`/admin/crm`** (path PROD đã exist, gọi 6 endpoint API song song, hỗ trợ filter chi nhánh) | `crm.dashboard.view` | 🟢 OK |
```

→ Tổng Zone 1 từ 5 entry → **6 entry**.

### 5.2. Section 4 Zone 2 — UPDATE 2 ENTRY

```
| List campaign | 4 KPI (Tổng/Đang chạy/Hoàn thành/Tổng KH đã gửi) + Excel I/O + table 7 cột | `/admin/campaigns` | `marketing.campaign.view` | 🟡 partial — thiếu filter trạng thái + thiếu sub-route `/new` |
| Tạo campaign | Form inline toggle 6 field: Tên/Loại (7 kênh: SMS/Email/Zalo/Call/Birthday/Re-engage/Promotion)/Segment (6 preset)/Nội dung/Ngày gửi | `/admin/campaigns` (inline form trong cùng trang) | `marketing.campaign.create` | 🟡 partial — gộp 4 step trong 1 form, thiếu step Review trước submit. Nếu muốn wizard formal Phase 2 → refactor multi-step modal |
```

### 5.3. Section 4 Zone 5 — UPDATE ENTRY GIFT CARD

```
| Gift card management | **4 KPI** (Tổng phát hành/Balance còn lại/Đã redeem ghi DT/Chờ kích hoạt) + Bulk gen MAX 1000 + 4 mệnh giá preset (100k/200k/500k/1tr) + 3 deliveryMethod (PDF QR/Email/Zalo OA) + PIN bcrypt khoá 5 lần. **CTKT thuế**: cảnh báo CHUẨN trong UI (is_taxable=FALSE khi bán → is_revenue_recognized=TRUE khi redeem, sai = phạt 1.5-3x). Visual preview card matcha-gold-nâu. | **`/admin/sales/gift-cards`** | `sales.giftcard.view` | 🟢 OK (95%) — chỉ còn verify PDF QR render thực + cân nhắc thêm preset 50k |
```

### 5.4. Section 8 CẤM — THÊM rule số 12 (text CHÍNH XÁC từ production)

```markdown
**CẤM 12 — Gift Card phải tuân quy trình CTKT thuế chuẩn**

UI production đã có cảnh báo (file `apps/web/src/app/(dashboard)/admin/sales/gift-cards/page.tsx` dòng 267-274):

> ⚠️ Ghi nhận doanh thu Gift Card theo đúng quy định thuế:
> Khi bán thẻ → phiếu thu `is_taxable=FALSE` (chưa ghi DT).
> Khi KH dùng thanh toán → mới ghi nhận DT `is_revenue_recognized=TRUE`.
> Sai quy trình = khai thuế sai → phạt 1.5–3x thuế thiếu.

Mọi CEO/Worker code Gift Card BẮT BUỘC giữ logic này. CẤM ghi DT khi bán thẻ. C4 Kế Toán + C11 Marketing đồng owner audit log redeem events.
```

### 5.5. Section 12 PRODUCTION AUDIT — THÊM 3 entry mới

Sau Section 12.4 thêm:
```markdown
### 12.5. Audit sâu Worker B (2026-05-15 23:30) — 3 URL chi tiết

File nguồn: `c11-marketing/AUDIT-DEEP-CRM-CAMPAIGN-GIFTCARD-20260515.md`

3 URL audit:
- `/admin/crm` — CRM Dashboard ROOT (5 KPI + 3 widget) — phát hiện wiki v1.1 sai concept "View KH 360" → tách 2 entry trong v1.2
- `/admin/campaigns` — Form inline 6 field (KHÔNG wizard 5 bước) — phát hiện wiki v1.1 status "🔴 chưa có" SAI → đổi "🟡 partial"
- `/admin/sales/gift-cards` — Bulk gen + QR option có sẵn — phát hiện wiki v1.1 ghi "thiếu" SAI → đổi "🟢 OK (95%)"
```

---

## 6. ISSUE / NOTE

- **Login state**: KHÔNG verify được (chrome MCP block).
- **Tab dùng**: KHÔNG tạo được tab Worker B (profile lock từ Worker A) → fallback **source code audit**.
- **Token tiêu**: ~17K (ToolSearch 1K + read 3 page.tsx 11K + read wiki 2K + write file này 3K).
- **Chrome DevTools MCP** giới hạn lớn: 2 worker không share cùng chrome-profile → cần spawn **chrome-profile-2** riêng (cần đổi config MCP) hoặc serialize 2 worker tuần tự. Đề xuất CEO C11 raise lên Opus.
- **Crystal Glass**: ✅ cả 3 page (qua source verify glass-card / btn-glass / badge-glass / var(--brand-gold-light) / matcha-nâu-tea-gold).
- **JS error**: KHÔNG check được.
- **Cảnh báo thuế CTKT**: ✅ chuẩn trong UI gift-cards — text 4 dòng đầy đủ.

---

## 7. KẾT LUẬN — SHOULD BUMP v1.2?

**YES** — wiki v1.1 có **3 sai factual** cần fix:

1. Zone 1 "View KH 360" mô tả nhập nhằng — production `/admin/crm` là dashboard root, không phải per-customer 360. → Tách 2 entry.
2. Zone 2 "Tạo campaign wizard 5 bước" status "🔴 chưa có" SAI — form inline 6 field đã có production. → Đổi 🟡 partial.
3. Zone 5 Gift card "thiếu bulk gen + QR" SAI — bulk modal + 3 deliveryMethod (gồm PDF QR) đã có. → Đổi 🟢 OK (95%).

**Quy mô bump v1.2**: nhỏ — chỉ update 3 entry + thêm CẤM 12 + thêm Section 12.5 → **KHÔNG cần rewrite v2.0**. C11 có thể tự bump trong 15-30 phút.

— Worker B (Sonnet, 2026-05-15 23:30, fallback source code audit do chrome MCP block)
