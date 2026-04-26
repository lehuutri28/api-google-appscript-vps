# BRIEF C1 — Upgrade POS Landing `/pos` theo mẫu Letri (V3 Tea Garden preserve)

**From**: Opus CEO
**To**: C1 Commerce
**Ngày**: 2026-04-24
**ID**: C1-POS-LANDING-UPGRADE-20260424
**Loại**: UI + DATA ENHANCEMENT (KHÔNG phá hệ thống)

---

## 0. NGUYÊN TẮC BẮT BUỘC

1. ✅ **GIỮ NGUYÊN phong cách V3 Tea Garden** — dùng CSS tokens + primitives có sẵn:
   - `apps/web/src/styles/tokens-v3-tea-garden.css`
   - `apps/web/src/components/ui/tea-garden/` (GlassCard/KpiTile/StatusPill/CategoryChip/QtyStepper/GradientButton)
2. ✅ **CHỈ ÁP BỐ TRÍ CLASS + THÊM TÍNH NĂNG** — không đổi token màu/font/radius
3. ✅ **KHÔNG phá hệ thống**: route `/pos` đang LIVE, phải BACKUP trước khi overwrite
   - File cũ: `apps/web/src/app/(dashboard)/pos/page.tsx`
   - Hiện đã có `page.old.tsx` — nếu chạm lại, lưu bản hôm nay thành `page.backup-20260424.tsx`
4. ✅ Đường vào 3 card (`/pos/materials`, `/pos/courses`, `/pos/drinks`) KHÔNG đổi
5. ✅ Tuân 10 rule bất biến + chờ Opus deploy

---

## 1. MỤC TIÊU (scope màn POS Bán hàng theo screenshot Letri)

Upgrade **`/pos` landing** để khớp layout mới:

### Header (top bar)
- Trái: nút `← Về trang chủ`
- Phải: StatusPill `● Hệ thống hoạt động bình thường` (xanh nếu health 200) + user badge `T · Thu Hà · Thu ngân` (avatar chữ cái + tên + role)

### Title block (center)
- Icon app POS (đã có)
- Tiêu đề lớn: **POS Bán hàng**
- Sub: `Chọn loại hình bán hàng để bắt đầu ca làm việc · <Brand> · <Branch>` (hiện tại: `Vua An Toàn · HCM`)
- Dòng thời gian: `🕐 HH:MM · Thứ X, DD/MM/YYYY · Ca <morning|afternoon|night> (HH:MM — HH:MM)`

### 3 cards (row, equal height, desktop 3 cột, mobile stack)
| Card | Tag top-right | Icon | Title | Mô tả | Chip tags | Dữ liệu |
|------|---------------|------|-------|-------|-----------|---------|
| 1 | `B2B · Bán sỉ` (xanh olive) | square tile olive | **Nguyên liệu · Dụng cụ · Máy móc** | Bán nguyên liệu pha chế, dụng cụ, thiết bị. Quét barcode, bảng giá sỉ/lẻ, quản lý kho nhiều chi nhánh. | `Barcode` `Sỉ/Lẻ` `Đa kho` | Doanh thu hôm nay + Δ% vs hôm qua + số đơn + TB/đơn + sparkline xanh |
| 2 | `Học viện · F&B` (đỏ gạch) | square tile đỏ gạch | **Khoá học · Đào tạo** | Đăng ký khoá pha chế, quản lý học viên, lịch học và thanh toán học phí theo đợt. | `Lịch học` `Học phí` `Chứng chỉ` | Tương tự (cho phép Δ âm màu đỏ) |
| 3 | `F&B · Bán lẻ` (vàng mustard) + **★ CA NÀY ĐỀ XUẤT** badge | square tile mustard | **Đồ uống · Bán tại quầy** | Menu đồ uống, chọn size/topping, ghi chú pha chế, hàng đợi chế biến theo thứ tự. | `Size/Topping` `Hàng đợi` `In bill` | Tương tự |

- Mỗi card: button full-width cuối `Bắt đầu bán →` (GradientButton theo màu card)
- Link `Xem báo cáo →` góc phải khối doanh thu
- Badge "★ CA NÀY ĐỀ XUẤT": chỉ hiện trên card tương ứng ca hiện tại (morning/afternoon/night dựa `Date.now()`)
  - Default rule: morning (06-11) → Card 2 khoá học; afternoon (12-17) → Card 3 đồ uống; night (18-23) → Card 1 nguyên liệu. Adjust theo data Letri duyệt sau.

### Quick action bar (dưới 3 cards, center)
4 pill buttons:
- `⌂ Trang chủ` → `/`
- `☰ Lịch sử đơn hàng` → `/pos/orders`
- `◷ Mở ca làm việc` → mở modal (nếu chưa có ca) hoặc link `/pos/shifts/open`
- `+ Khách hàng thân thiết` → `/admin/customers?tab=loyalty`

### Status bar (bottom, 1 dòng)
`Ca hôm nay:  Doanh thu <X>M  |  Đơn <N>  |  Khách mới <K>  |  Đang pha chế <Q> ly`

### Chat widget (bottom-left floating)
Giữ nguyên widget chatbot hiện có, chỉ đảm bảo không che status bar.

---

## 2. DATA / API

### Endpoint cần (ưu tiên reuse, tạo mới nếu chưa có):

```
GET /api/pos/landing/summary?branchId=<id>
→ {
  brand: { name, branchName, city },
  shift: { current: 'afternoon', window: '14:00-22:00', now: ISO },
  cashier: { name, role, initial },
  systemHealth: 'ok' | 'degraded',
  cards: {
    materials: { revenueToday, revenueYesterday, deltaPct, orders, avgTicket, sparkline:number[] },
    courses:   { revenueToday, revenueYesterday, deltaPct, orders, avgTicket, sparkline:number[] },
    drinks:    { revenueToday, revenueYesterday, deltaPct, orders, avgTicket, sparkline:number[] }
  },
  shiftTotals: { revenue, orders, newCustomers, pendingDrinks },
  recommended: 'materials' | 'courses' | 'drinks'
}
```

- C1 check `apps/api/src/modules/pos/*` đã có endpoint summary chưa. Có thì reuse/extend, không có thì tạo mới (KHÔNG schema/migration — chỉ controller/service aggregate từ bảng `orders`, `enrollments`, `shifts`).
- Fallback khi lỗi: card vẫn render, số liệu `—` và badge pill `Không tải được`. KHÔNG crash trang.

---

## 3. FLOW LÀM VIỆC C1 (3 bước)

### Bước 1 — PLAN nhỏ (30 phút, KHÔNG code)
Ghi `ceos/c1-commerce/docs/PLAN-POS-LANDING-UPGRADE-20260424.md`:
- Component tree mới (breakdown block nào là primitive có sẵn, block nào cần mới)
- List tính năng thêm (badge đề xuất, sparkline, status bar, quick actions)
- Endpoint summary: có sẵn hay tạo mới? SQL query aggregate ra sao
- Rủi ro + mitigate
Ghi TASK_LOG `[C1→OPUS] [ĐỀ_XUẤT] [ID: C1-POS-LANDING-PLAN]` → CHỜ Opus duyệt.

### Bước 2 — CODE (sau Opus duyệt plan)
- Branch: `feat/c1-pos-landing-upgrade` từ `feat/c1-v3-pos-landing`
- Backup: `cp page.tsx page.backup-20260424.tsx` trong folder `/pos`
- Component mới (nếu cần) đặt trong `apps/web/src/components/pos/landing/`:
  - `PosLandingHeader.tsx`
  - `PosLandingCard.tsx` (props: variant, tag, icon, title, desc, chips, metrics, sparkline, ctaLabel, recommended?)
  - `PosLandingQuickActions.tsx`
  - `PosLandingStatusBar.tsx`
  - `MiniSparkline.tsx` (SVG đơn giản, không thêm package)
- Ưu tiên reuse: `GlassCard`, `StatusPill`, `CategoryChip`, `GradientButton`, `KpiTile`
- Responsive: grid `md:grid-cols-3 gap-6` + mobile stack
- KHÔNG đổi token CSS, KHÔNG thêm dependency npm trừ khi cần biz quan trọng → lúc đó hỏi Opus trước

### Bước 3 — Commit + báo Opus
- Commit nhỏ ≤300 dòng (tách header / cards / quick actions / status bar / wiring API)
- Ghi TASK_LOG `[C1→OPUS] [KẾT_QUẢ] [ID: C1-POS-LANDING-CODE]` + screenshot preview
- Opus audit → deploy batch (KHÔNG tự push main, KHÔNG tự SSH VPS)

---

## 4. GIỚI HẠN

- Token tổng: ≤25k Sonnet
- ETA: 2-3h (plan 30 phút + code 1.5-2h + polish 30 phút)
- **KHÔNG động chạm**: các trang con `/pos/materials`, `/pos/courses`, `/pos/drinks`, `/pos/orders`, POS session/shift logic hiện có
- **KHÔNG tạo migration**: chỉ FE + BE summary endpoint (aggregate read-only)

---

## 5. CHECKPOINT

Sau khi xong sẽ có:
1. `ceos/c1-commerce/docs/PLAN-POS-LANDING-UPGRADE-20260424.md` (bước 1)
2. Branch `feat/c1-pos-landing-upgrade` với commits tách rõ
3. File `page.backup-20260424.tsx` tồn tại
4. TASK_LOG entries 2 điểm (plan + code)
5. Screenshot preview gửi Opus trước khi deploy

---

## 6. REFERENCE

- Screenshot mẫu Letri gửi 2026-04-24 (layout 3 card B2B/Học viện/F&B + header status + quick actions + status bar)
- V3 Tea Garden tokens: `apps/web/src/styles/tokens-v3-tea-garden.css`
- Primitives: `apps/web/src/components/ui/tea-garden/`
- Trang hiện tại: `apps/web/src/app/(dashboard)/pos/page.tsx` (+ `page.old.tsx` backup cũ)
- Handover: `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260424-EOD.md`

---

**Chốt**: Giữ V3 Tea Garden, chỉ thay bố trí + thêm data + 4 tính năng (badge đề xuất / sparkline / quick actions / status bar). Backup trước, plan trước, chờ Opus duyệt mới code. KHÔNG phá route con, KHÔNG đổi token, KHÔNG add npm package.
