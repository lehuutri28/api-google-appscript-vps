# HANDOVER C11 — Phase 1 Sub-layout Marketing

**CEO**: C11 — Khách hàng & Marketing
**Worker**: Sonnet 4.6 (Worker 5 đêm 15/5)
**Session**: 2026-05-16 ~00:30
**Phase**: 1 — Skeleton sub-layout (5 file FE, KHÔNG cần backend)
**Trạng thái**: HOÀN TẤT
**Commit**: `e4bde73` — branch `n8n/005-wecha-pos-zalo-keypos`
**Báo về**: CEO ERP (Opus) qua file này — KHÔNG báo Letri trực tiếp

---

## 1. KẾT QUẢ

### 1.1 File đã tạo / sửa

| File | Loại | Trạng thái |
|---|---|---|
| `apps/web/src/contexts/marketing-context.tsx` | Context mới | ✅ created |
| `apps/web/src/components/marketing/MarketingHeader.tsx` | Header component | ✅ created |
| `apps/web/src/components/marketing/MarketingSidebar.tsx` | Sidebar 7 zone | ✅ created |
| `apps/web/src/app/(dashboard)/admin/marketing/layout.tsx` | Sub-layout wrapper | ✅ created |
| `apps/web/src/app/(dashboard)/admin/marketing/page.tsx` | Stub dashboard | ✅ created |
| `apps/web/src/app/(dashboard)/layout.tsx` | +1 dòng isInSubLayout | ✅ modified |

### 1.2 Commit

```
e4bde73 feat(admin/marketing): Phase 1 sub-layout Marketing — header + sidebar 7 zone × 31 entry + perm gate (C11 Worker 5)
```

- 6 files | 1172 insertions (+1 deletion)
- Pre-commit hooks: PASS toàn bộ
- `npx tsc --noEmit`: 0 error
- KHÔNG git push — chờ CEO ERP gộp Wave

---

## 2. CẤU TRÚC ĐÃ BUILD

### 2.1 MarketingContext

- `activeBranchId` + `activeBranchName` persist localStorage (`marketing_active_context`)
- Fetch `/branches` (all active, không filter factory như MfgContext)
- Chỉ fetch khi có `accessToken` → tránh 401 spam ở /login
- Reset `activeBranchId` nếu branch bị xoá/ẩn

### 2.2 MarketingHeader

- Trái: icon `mdi-heart-multiple-outline` + label "Marketing / CDP · Campaign · Loyalty"
- Giữa: `BranchDropdown` — chọn chi nhánh để lọc data (matcha green #4CAF50 border)
- Phải: link "Dashboard" → `/admin/marketing`
- Màu sắc: Crystal Glass matcha green (border `#4CAF50`, tea gold text `#c89838`)

### 2.3 MarketingSidebar — 7 zone × 31 entry

| Zone | Entry | Perm pattern |
|---|---|---|
| KH 360 (CDP) | 5 | `marketing.cdp.*` |
| Campaign Marketing | 5 | `marketing.campaign.*` |
| Email Marketing | 4 | `marketing.email.*` |
| SMS / Zalo OA / Push | 4 | `marketing.sms.*` / `marketing.zalo.*` / `marketing.messaging.*` |
| Loyalty & Referral | 5 | `marketing.loyalty.*` / `loyalty.program.view` |
| NPS / Survey / Feedback | 4 | `marketing.survey.*` |
| Báo cáo Marketing | 4 | `marketing.report.*` |

**Path đúng theo wiki v1.1** — 6 entry dùng prod path thật (KHÔNG đẩy vào /admin/marketing/*):
- Segmentation AI → `/admin/customer-segments` (prod partial)
- List campaign → `/admin/campaigns` (prod partial)
- Tier setup → `/admin/loyalty/programs` (prod partial skeleton)
- Voucher series → `/admin/sales/vouchers/campaigns` (prod partial)
- Gift card series → `/admin/sales/gift-cards` (prod partial — GIỮ cảnh báo thuế)
- Tạo campaign → `/admin/campaigns/new` (mở rộng prod path)

### 2.4 Layout pattern

- Bám 100% pattern `ManufacturingLayout` (commit 8ca3a3f)
- `Suspense` wrap header (chuẩn Next.js App Router)
- Mobile: drawer + backdrop + auto-close khi pathname thay đổi
- Tablet (1024px): sidebar collapsed 64px icon-only
- Desktop: sidebar 232px full label

### 2.5 isInSubLayout — đã thêm `/admin/marketing`

```ts
// apps/web/src/app/(dashboard)/layout.tsx
function isInSubLayout(pathname: string): boolean {
  return (
    pathname.startsWith('/admin/lms') ||
    pathname.startsWith('/admin/commerce') ||
    pathname.startsWith('/admin/finance') ||
    pathname.startsWith('/admin/manufacturing') ||
    pathname.startsWith('/admin/marketing')  // ← thêm dòng này
  );
}
```

---

## 3. EDGE CASE ĐÃ XỬ LÝ

1. **Prod path conflict**: 6 entry dùng đúng prod path theo wiki v1.1 (KHÔNG tạo duplicate)
2. **No factory filter**: branches fetch all active (không filter `isFactory=true` như MfgContext vì marketing lọc theo CN bán hàng)
3. **accessToken guard**: không fetch nếu chưa login
4. **Collapsed tablet**: icon-only sidebar 64px, zone divider là đường kẻ
5. **Mobile drawer**: backdrop click-to-close + auto-close khi pathname thay đổi
6. **SSR safe**: localStorage chỉ access khi `window !== undefined`

---

## 4. VERIFY

- `npx tsc --noEmit -p apps/web/tsconfig.json`: **0 error**
- Pre-commit hooks: **PASS** (formatter / linter / type-check / block-secrets / tenant_id / product-naming)

---

## 5. KHÔNG LÀM (defer Phase 2)

- Backend: migration 17 bảng `marketing.*` (Phase 2)
- Seed 31 perm code vào `auth.permissions` (Phase 2)
- Wire API cho 31 trang (Phase 2-4)
- Test browser MCP (chờ CEO ERP merge + deploy)

---

## 6. NEXT STEP CHO C11

Phase 2 cần:
1. Tạo migration SQL `apps/api/drizzle/<số tiếp theo>_marketing_schema.sql` — 17 bảng `marketing.*`
2. Build 25 trang skeleton `/admin/marketing/*` còn lại (6 entry dùng prod path đã có)
3. Seed 31 perm code
4. Test browser MCP 31 entry render đúng sau deploy

---

## 7. 11 CẤM TUÂN THỦ

| CẤM | Trạng thái |
|---|---|
| git push | KHÔNG push |
| drizzle-kit push prod | KHÔNG đụng migration |
| paste SĐT/email KH thật | KHÔNG có PII |
| động n8n Docker | KHÔNG động |
| git add . / -A | Đã add file cụ thể |
| báo Letri trực tiếp | File này gửi CEO ERP |
| sửa sidebar.tsx chính ngoài task | KHÔNG đụng |
| duplicate entry sidebar | 6 entry dùng prod path thật, KHÔNG tạo /admin/marketing/* clone |
| hardcode CN | Dùng `activeBranchId` context |
| bypass safe-deploy | KHÔNG deploy |
| xoá file cũ | KHÔNG xoá |

---

— **C11 KH & Marketing**, Worker 5 Sonnet 4.6, 2026-05-16 ~00:30
