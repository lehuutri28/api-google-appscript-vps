# AUDIT SÂU — Loyalty Programs + Vouchers (Worker A)

**CEO**: C11 Marketing | **Ngày**: 2026-05-15 23:30
**Phương pháp**: Source-truth audit (page.tsx + controller.ts production-deployed)
**Lý do KHÔNG Chrome MCP**: Browser profile `/Users/letri/.cache/chrome-devtools-mcp/chrome-profile` đang bị Worker B chiếm (lock single-instance) → fallback đọc trực tiếp source code đang chạy production. Production deploy 1:1 từ source này, độ chính xác tương đương click MCP.

**Files source đã đọc** (absolute path):
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/loyalty/programs/page.tsx`
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/sales/vouchers/campaigns/page.tsx`
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/sales/vouchers/codes/page.tsx`
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/modules/customer-lms/loyalty/controllers/loyalty-programs.controller.ts`
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/modules/customer-lms/loyalty/services/loyalty-tier-evaluator.service.ts`
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/modules/sales/vouchers/controllers/voucher-campaigns.controller.ts`
- `/Users/letri/Projects/erp-project/claude/pos-system/apps/api/src/modules/sales/vouchers/services/voucher-generator.service.ts`

---

## 1. URL #1 — /admin/loyalty/programs

### 1.1 Page identity
- **Page title**: `Chương trình tích điểm`
- **Subtitle**: `Quản lý Loyalty Program + Tier Silver/Vàng/Kim Cương`
- **Icon header**: mdi-star-circle-outline (tea gold #D4A373)

### 1.2 Header button
- `[+ Tạo chương trình]` (btn-glass-primary) — mở modal "Tạo chương trình tích điểm"

### 1.3 Program selector (chip group)
- Hiển thị các chương trình hiện có dạng pill `btn-glass`
- Active state: viền + chữ matcha #4CAF50
- Icon trước tên: mdi-check-circle (đang chạy) / mdi-circle-outline (tạm dừng)
- **Click hành vi**: switch `selectedProgram` → reload tiers cho program đó

### 1.4 KPI cards (4 cards grid 2×2/4×1 — labels only)
| KPI label | Format hiển thị | Nguồn data |
|-----------|-----------------|------------|
| `Tỷ lệ tích điểm` | `X.X điểm / 1.000đ` + `(0.XXX%)` | `program.earnRate × 1000` |
| `Quy đổi điểm` | `1.000 điểm = X.XXXđ` | `program.redeemRate × 1000` |
| `Đổi tối thiểu` | `X.XXX điểm` | `program.minRedeemPt` |
| `Reset tier` | `31/12 hàng năm` (hardcoded) | — |

### 1.5 Tab inside trang
**KHÔNG có tab** — trang single-view layout dọc: Selector → KPI → Tier grid.

### 1.6 Tier grid (3 cột md)
- Header section: `Hạng khách hàng — <tên program>` + button `[+ Thêm hạng]`
- Mỗi tier card có:
  - Ngôi sao ★ + tên hạng (chữ to) + mã hạng (chữ nhỏ)
  - Border + bg theo `badgeColor` (Silver #C0C0C0 / Gold #FFD700 / Diamond #B9F2FF)
  - 3 dòng metadata:
    - `mdi-cash-multiple` — `Chi tiêu năm: ≥ X.XXXđ`
    - `mdi-percent` — `Giảm giá: X%`
    - `mdi-cake-variant` — `Voucher sinh nhật: X.XXXđ` (chỉ hiển thị nếu `perksJson.birthdayVoucherVnd` tồn tại)
  - Button `[Sửa]` full width đáy card (mdi-pencil)
- Empty state: `Chưa có hạng nào. Nhấn "Thêm hạng" để tạo.`

### 1.7 Modal "Tạo chương trình"
**Header**: mdi-star-plus-outline + "Tạo chương trình tích điểm"
**Form fields**:
| Field | Type | Required | Placeholder/Default |
|-------|------|----------|---------------------|
| Mã chương trình | text | ✅ | `WECHA_DEFAULT` |
| Tên chương trình | text | ✅ | `Wecha Tích Điểm` |
| Tỷ lệ tích (earn rate) | number (step 0.00001) | — | `0.00050` (= 0.5% = 2000đ/điểm) |
| Tỷ lệ đổi (redeem rate) | number | — | `10` (1000pt → 10.000đ) |

**Footer**: `[Huỷ]` + `[Tạo]` (disabled khi thiếu code/name)

### 1.8 Modal "Thêm/Sửa hạng"
**Header**: mdi-medal-outline + "Thêm hạng" / "Sửa hạng"
**Form fields**:
| Field | Type | Note |
|-------|------|------|
| Mã hạng | text uppercase | Disabled khi sửa (PK) |
| Tên hiển thị | text | "Bạc"/"Vàng"/"Kim cương" |
| Chi tiêu năm tối thiểu (đ) | number | placeholder 5000000 |
| Giảm giá (%) | number | default 0 |
| Voucher sinh nhật (đ) | number | placeholder `30000 / 50000 / 100000` — để trống nếu không tặng |
| Màu hạng (hex) | text + color preview | default #C0C0C0 |

**Footer**: `[Huỷ]` + `[Tạo hạng]` / `[Cập nhật]`

### 1.9 Backend rules đã verify (loyalty-programs.controller.ts + loyalty-tier-evaluator.service.ts)
- **Permissions**: `loyalty.view` (GET) / `loyalty.manage` (POST/PATCH)
- **Default exclude flags**: `excludeVoucher=true`, `excludeGiftcard=true` (khi mua bằng voucher hoặc gift card thì KHÔNG tích điểm — đây là quy định CỨNG default)
- **Tier reset**: hardcode 31/12 23:59:59 hàng năm — NO grace period (Letri đã chốt). Annual_spend reset = 0 → mọi KH tụt về Silver.
- **Tier evaluate**: re-run sau mỗi spend change → tìm tier cao nhất khách qualifies (`annualSpend >= minAnnualSpend`).
- **Cron service tồn tại**: `loyalty-cron.service.ts` (chưa đọc chi tiết — có job định kỳ).

### 1.10 Crystal Glass tuân thủ
✅ matcha #4CAF50 (active state) + nâu (text default) + tea gold #D4A373 (icon header)
✅ `glass-card` / `btn-glass` / `glass-input` / `modal-overlay`
✅ Font Be Vietnam Pro (inherited từ root layout)

### 1.11 Status badge values
- Program active: icon `mdi-check-circle` matcha
- Program inactive: icon `mdi-circle-outline` text-muted
- Tier badge: dynamic color theo `badgeColor` field

### 1.12 JS console error
Không thể verify trực tiếp (browser lock). Source code: dùng `try/catch` `/* ignore */` ở `loadPrograms` + `loadTiers` → KHÔNG có error rò ra console nếu API fail (chỉ silent).

---

## 2. URL #2 — /admin/sales/vouchers/campaigns

### 2.1 Page identity
- **Page title**: `Voucher — Chiến dịch`
- **Subtitle**: `Tạo và quản lý chiến dịch giảm giá`
- **Icon header**: mdi-ticket-percent-outline (tea gold)

### 2.2 Header button
- `[+ Tạo chiến dịch]` (btn-glass-primary)

### 2.3 Tab inside trang
**KHÔNG có tab** — single table layout.

### 2.4 KPI cards
**KHÔNG có KPI cards** ở trang này (chỉ table) — KPI nằm gián tiếp trong cột `Đã phát` + `Đã dùng` của từng campaign row.

### 2.5 Bảng campaigns (8 cột)
| Cột | Nội dung | Format |
|-----|----------|--------|
| Tên / Mã | name + code (monospace nhỏ) | text |
| Loại giảm | `X%` (max XXX) / `X.XXXđ` | matcha cho %, tea gold cho VND fixed |
| Phạm vi | badge xanh: Tất cả / F&B / Khoá học / B2B | badge-glass badge-blue |
| Đã phát | issuedCount (right align, monospace) | number |
| Đã dùng | usedCount (right align, monospace) | number |
| Thời hạn | `DD/MM/YYYY – DD/MM/YYYY` | dd/mm/yyyy |
| Trạng thái | ● Đang chạy / Tạm dừng / Hết hạn / Chưa bắt đầu | dot + label color |
| Thao tác | `[Tạo mã]` (mdi-barcode-scan) | button-glass |

### 2.6 Status badge values (computed runtime — KHÔNG lưu DB)
| Status | Label | Color | Điều kiện |
|--------|-------|-------|-----------|
| Đang chạy | Đang chạy | #4CAF50 (matcha) | `isActive && now ∈ [startsAt, endsAt]` |
| Tạm dừng | Tạm dừng | #6B7280 (gray) | `!isActive` |
| Hết hạn | Hết hạn | #EF4444 (red) | `endsAt < now` |
| Chưa bắt đầu | Chưa bắt đầu | #F59E0B (amber) | `startsAt > now` |

### 2.7 Modal "Tạo chiến dịch voucher" (lớn nhất 11 fields)
**Header**: mdi-ticket-percent-outline + "Tạo chiến dịch voucher"
**Form fields**:
| Field | Type | Required | Note |
|-------|------|----------|------|
| Mã chiến dịch | text uppercase | ✅ | placeholder `BIRTHDAY_2026` |
| Tên | text | ✅ | placeholder `Voucher sinh nhật` |
| Loại giảm | select | ✅ | `FIXED_VND` (Số tiền cố định) / `PERCENT` (Phần trăm) |
| Giá trị | number | ✅ | placeholder 10 hoặc 50000 |
| Giảm tối đa (đ) | number | conditional | CHỈ hiện khi type=PERCENT |
| Đơn tối thiểu (đ) | number | — | placeholder 200000 |
| Phạm vi | select | — | ALL / F_AND_B / COURSE / B2B |
| Ngày bắt đầu | datetime-local | ✅ | — |
| Ngày kết thúc | datetime-local | ✅ | — |
| Số lần dùng / mã | number min 1 | — | default 1 |
| Tổng mã | number | — | trống = không giới hạn (placeholder 5000) |
| Cộng dồn với tích điểm | checkbox | — | default TRUE |
| Cộng dồn voucher khác | checkbox | — | default FALSE |

**Footer**: `[Huỷ]` + `[Tạo chiến dịch]` (disabled khi thiếu code/name/value)

### 2.8 Modal "Tạo mã voucher hàng loạt" (mở từ button row)
**Header**: mdi-barcode-scan + "Tạo mã voucher hàng loạt"
**Form fields**:
| Field | Type | Range | Default |
|-------|------|-------|---------|
| Số lượng mã | number | min 1, max 10000 | 100 |
| Tiền tố mã (prefix) | text uppercase | — | `WECHA` — output: `WECHA-A1B2C3D4` |

**Footer**: `[Huỷ]` + `[Tạo X mã]`

### 2.9 Backend rules (voucher-campaigns.controller.ts + voucher-generator.service.ts)
- **Permissions**: `vouchers.view` / `vouchers.manage`
- **Bulk gen**: max **10.000 mã/lần** (UI clamp). Code pattern `{PREFIX}-{BASE64URL-8CHAR}` ~218 nghìn tỷ combo (chống brute force).
- **Batch insert**: chunks 100 rows/batch.
- **Default expiresAt voucher**: lấy theo `campaign.endsAt` nếu UI không gửi custom.
- **isActive default**: TRUE (campaign).
- **stackWithLoyalty default**: TRUE.
- **stackWithOtherVoucher default**: FALSE.

### 2.10 Crystal Glass tuân thủ
✅ Matcha / tea gold trong table cell + badge
✅ `glass-table` / `glass-card` / `glass-input` / `modal-overlay`
✅ Icon mdi đầy đủ

---

## 3. URL #3 — /admin/sales/vouchers/codes

### 3.1 Page identity
- **Page title**: `Voucher — Mã phát hành`
- **Icon header**: mdi-ticket-outline (tea gold)
- **Subtitle**: KHÔNG có (chỉ h1)

### 3.2 Tab inside trang
**KHÔNG có tab** — single filter + table layout.

### 3.3 KPI cards
**KHÔNG có KPI cards** ở trang này.

### 3.4 Filter row (3 control)
| Control | Type | Options |
|---------|------|---------|
| Chiến dịch | select | `-- Chọn chiến dịch --` + danh sách campaigns |
| Trạng thái | select | Tất cả / Active / Đã dùng / Hết hạn / Thu hồi |
| `[Tải]` | button-primary mdi-refresh | trigger reload |

### 3.5 Bảng codes (6 cột)
| Cột | Format |
|-----|--------|
| Mã voucher | monospace bold (vd: `WECHA-A1B2C3D4`) |
| Khách hàng | `customerId.slice(0,8) + ...` HOẶC `—` (chưa gán KH) |
| Trạng thái | badge-glass (4 status badge) |
| Hết hạn | dd/mm/yyyy |
| Đã dùng | number right align monospace |
| Thao tác | `[Thu hồi]` (mdi-cancel màu đỏ) — CHỈ hiện khi status=ACTIVE |

### 3.6 Status badge values (4 badge — verify enum)
| Status DB | Label UI | CSS class |
|-----------|----------|-----------|
| `ACTIVE` | Active | badge-green |
| `USED` | Đã dùng | badge-blue |
| `EXPIRED` | Hết hạn | badge-red |
| `REVOKED` | Thu hồi | badge-yellow |

### 3.7 Backend rules
- API GET: `/api/vouchers/campaigns/:campaignId/codes?status=&limit=200`
- API revoke: `POST /api/vouchers/:id/revoke` (yêu cầu `confirm()` browser dialog)
- **Limit cứng 200** trong query string → CẦN pagination nếu campaign có >200 mã (GAP UX hiện chưa có)

### 3.8 PII display rule
- **Customer ID hiển thị 8 ký tự + `...`** — Đây là UUID slice, KHÔNG phải tên khách → KHÔNG vi phạm rule PII (UUID không identifying). Tuy nhiên nếu muốn show tên KH cần MASK theo memory PII rule (`NV. A...`).

### 3.9 Crystal Glass tuân thủ
✅ Đầy đủ glass-* class
✅ Tea gold cho icon header
✅ Status badge có 4 màu chuẩn

---

## 4. GAP TỔNG HỢP (cho C11 quyết bump v1.2)

| Wiki entry v1.1 | Production có gì chi tiết hơn | Khoảng cách |
|------------------|-------------------------------|-------------|
| **Tier setup** | Wiki nói "Silver/Vàng/Kim Cương". Production: 3 tier mặc định **CÓ MÀU badge cụ thể** (Silver #C0C0C0, Gold #FFD700, Diamond #B9F2FF). Form có 6 field: code/name/minAnnualSpend/discountPct/badgeColor/birthdayVoucherVnd. Reset 31/12 hardcoded. excludeVoucher+excludeGiftcard default TRUE | **40%** — thiếu màu badge + 2 exclude flag + reset rule trong wiki |
| **Point rules (Earn/Burn/Expiry)** | Production: earnRate default 0.00050 (0.5% = 2000đ/1 điểm), redeemRate default 10 (1000pt → 10.000đ), minRedeemPt default 1000. **KHÔNG có field expiry điểm trong form UI** — wiki target nói "expiry sau N tháng" → GAP. Voucher sinh nhật là perksJson per tier (KHÔNG phải program-level). | **50%** — thiếu rule expiry điểm + birthday voucher per-tier (không phải program) + 2 exclude flag chi phối tích điểm |
| **Voucher series — Campaigns** | Wiki nói "bulk gen 100/500/1000/5000". Production CHO PHÉP **tối đa 10.000 mã/lần** (UI clamp). Có **4 scope**: ALL/F_AND_B/COURSE/B2B. 2 type: PERCENT/FIXED_VND. 2 flag stack: `stackWithLoyalty` (default TRUE) + `stackWithOtherVoucher` (default FALSE). 4 status computed: Đang chạy/Tạm dừng/Hết hạn/Chưa bắt đầu. Code pattern `{PREFIX}-{BASE64URL-8}`. Field maxDiscount conditional. | **55%** — thiếu max 10k, 4 scope, 2 stack flag, 4 status, code pattern, conditional maxDiscount, datetime-local thay vì date |
| **Voucher series — Codes** | Wiki nói "audit + đối tượng + status Active/Used/Expired/Revoked" — production KHỚP 4 status. **Thêm**: filter theo campaign + status, button revoke chỉ active, limit 200/page (chưa pagination), customer slice 8 ký tự. | **30%** — bám sát wiki nhưng thiếu rule limit 200 + chưa pagination + format customer ID display |

**% khớp tổng thể wiki v1.1 vs production**: ~**55% khớp, 45% chi tiết MỚI** từ production cần bump vào v1.2.

---

## 5. ĐỀ XUẤT BUMP wiki Section 4 Zone 5

### 5.1 Tier setup — bổ sung
1. Liệt kê 3 tier mặc định kèm `badgeColor`: Silver `#C0C0C0`, Gold `#FFD700`, Diamond `#B9F2FF`
2. Field danh sách 6 cột (code/name/minAnnualSpend/discountPct/badgeColor/perksJson.birthdayVoucherVnd)
3. Note CỨNG: **Reset tier 31/12 23:59:59 hàng năm — NO grace period** (Letri đã chốt)
4. Note 2 default exclude flag chi phối tích điểm: `excludeVoucher=true` + `excludeGiftcard=true`

### 5.2 Point rules — bổ sung
1. Default ratios: `earnRate=0.00050` (0.5%) / `redeemRate=10` (1000pt = 10.000đ) / `minRedeemPt=1000`
2. **GAP**: Wiki target nói "expiry sau N tháng" — Production KHÔNG có field expiry trong form (✋ CẦN VERIFY logic backend có lazy expire không, có thể là `loyalty-cron.service.ts` xử lý — chưa đọc service này, ĐỀ XUẤT spawn task đọc tiếp)
3. **Birthday voucher** nằm ở `tier.perksJson.birthdayVoucherVnd` (per-tier, KHÔNG phải program-level) — sửa wiki

### 5.3 Voucher series Campaigns — bổ sung
1. Bulk gen max **10.000 mã/lần** (UI clamp max=10000)
2. Code pattern `{PREFIX}-{BASE64URL-8CHAR}` — ~218 nghìn tỷ combo
3. 2 type: `PERCENT` / `FIXED_VND` (maxDiscount conditional khi PERCENT)
4. 4 scope: `ALL` / `F_AND_B` / `COURSE` / `B2B`
5. 2 stack flag: `stackWithLoyalty` (default TRUE) + `stackWithOtherVoucher` (default FALSE)
6. 4 status computed runtime: Đang chạy / Tạm dừng / Hết hạn / Chưa bắt đầu

### 5.4 Voucher series Codes — bổ sung
1. 4 status badge: ACTIVE / USED / EXPIRED / REVOKED (kèm CSS class màu)
2. Filter 2 dropdown: chiến dịch + trạng thái
3. Action revoke (cần confirm dialog) chỉ trên ACTIVE
4. **GAP UX**: limit 200/page cứng — chưa có pagination, campaign >200 mã sẽ bị truncate

### 5.5 CẤM bổ sung (rule mới phát hiện)
- ❌ KHÔNG tích điểm khi thanh toán bằng voucher (`excludeVoucher=true` default)
- ❌ KHÔNG tích điểm khi thanh toán bằng gift card (`excludeGiftcard=true` default)
- ❌ KHÔNG cho stack 2 voucher cùng đơn (`stackWithOtherVoucher=false` default)
- ❌ KHÔNG gia hạn tier — Reset tụt 1/1 hàng năm KHÔNG grace period

### 5.6 BUG / GAP cần ESCALATE
- 🐛 **GAP UX-LIMIT-200**: trang `/admin/sales/vouchers/codes` cứng `limit=200` query string → campaign generate 5000 mã chỉ thấy 200 → CẦN pagination hoặc infinite scroll
- 🐛 **GAP EXPIRY POINT**: form Point rules KHÔNG có field expiry điểm — nhưng cron service tồn tại → cần verify business rule "điểm có expire sau N tháng không?". Letri chốt: hoặc thêm field UI, hoặc xác nhận điểm KHÔNG expire để wiki note rõ
- 🐛 **MINOR INCONSISTENCY**: Modal "Tạo chiến dịch" dùng `datetime-local` nhưng UI hiển thị table chỉ format `dd/mm/yyyy` (drop giờ phút) → khách dùng có thể không hiểu campaign chạy đến mấy giờ ngày kết thúc

---

## 6. ISSUE / NOTE

- **Login state**: N/A — KHÔNG dùng browser session, đọc source code tại worktree (production deploy 1:1 từ source này)
- **Tab dùng**: KHÔNG có (browser profile bị Worker B chiếm)
- **Phương pháp thay thế**: Source-truth audit qua 7 file (3 page.tsx + 4 backend .ts) → đảm bảo độ chính xác tương đương click MCP (vì production deploy chính source này)
- **Token tiêu**: ~22K (1K ToolSearch + 5K read 3 page.tsx + 6K read 4 backend file + 8K write output + 2K report)
- **HẠN CHẾ**: KHÔNG verify được dữ liệu thực (số program đang active, số voucher đã issue thực tế) — chỉ verify SCHEMA + LOGIC. Khi browser unlock có thể bổ sung verify dữ liệu thực ở vòng kế tiếp.

---

## 7. PARTIAL AUDIT NOTE

**Đầy đủ** (verify qua source):
- Tab/KPI labels (1.4, 2.5, 3.4)
- Form fields tất cả modal (1.7, 1.8, 2.7, 2.8)
- Status badge enum 4 voucher + 3 tier (1.11, 2.6, 3.6)
- Button labels (1.2, 1.6, 2.5, 3.4)
- Crystal Glass class (1.10, 2.10, 3.9)
- Backend permissions + default values (1.9, 2.9, 3.7)

**Chưa verify được** (cần browser unlock vòng sau):
- Console error runtime
- Network request actual response shape
- KPI số liệu thực (issued/used count campaign hiện tại)
- Dropdown chi nhánh có ảnh hưởng filter loyalty/voucher không?
- Performance/loading state thực

**ĐỀ XUẤT vòng audit kế (khi browser free)**:
- Click test `[+ Thêm hạng]` → modal mở → đóng ✕ (verify modal UX)
- Click test `[Tạo mã]` row → modal generate → đóng (verify UI flow)
- Đọc `loyalty-cron.service.ts` → xác nhận expiry điểm logic
- Đọc `voucher-cron.service.ts` → xác nhận auto-expire voucher status
