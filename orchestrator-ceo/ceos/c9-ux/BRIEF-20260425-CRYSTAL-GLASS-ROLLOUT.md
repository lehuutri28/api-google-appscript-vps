# BRIEF C9 — Nhân rộng UI Wecha Crystal Glass (style POS landing) ra toàn hệ thống

**From**: Opus CEO
**To**: C9 UX (orchestrator, KHÔNG tự code)
**Ngày**: 2026-04-25
**ID**: C9-CRYSTAL-GLASS-ROLLOUT-20260425
**Loại**: PLAN + COORDINATE — C9 chia batch + dispatch worker, KHÔNG tự code

---

## 0. BỐI CẢNH

Letri xác nhận sáng 25/4: trang `/pos` mới (commit 7916747) có **lớp phủ + màu Wecha Crystal Glass + chip màu cam/xanh/đỏ + status bar dưới + nền tối + ánh kim** = **rất dịu mắt + đẹp + đúng định hướng thương hiệu**.

Yêu cầu: **chuẩn hoá toàn hệ thống theo style này**. Mọi trang admin còn lại phải nhìn cùng 1 ngôn ngữ thiết kế.

## 1. REFERENCE STYLE (file mẫu chuẩn)

- File code mẫu: `apps/web/src/app/(dashboard)/pos/page.tsx` (commit 7916747)
- File code mẫu khác đã fix theo pattern này: `admin/manufacturing/page.tsx`, `manufacturing/mrp/page.tsx`, `manufacturing/cost/page.tsx`, `manufacturing/warehouse/raw/page.tsx`, `manufacturing/haccp/page.tsx`, `manufacturing/certificates/page.tsx` (commits ca7a894, 97166e7)

### Thành phần cốt lõi của style
1. **Background**: nền tối (`var(--glass-sidebar)`) + ambient orbs ánh sáng vàng nhẹ (CSS gradient blur)
2. **Card**: `className="glass-card"` (định nghĩa trong `apps/web/src/app/globals.css`) — viền mảnh + backdrop-filter blur 20px + nền translucent
3. **Font**: `Be Vietnam Pro` (đã có trong `design-tokens.css`) — hỗ trợ tiếng Việt đầy đủ
4. **Tag/chip**: pill rounded với màu phụ (`#c89838` vàng, `#6b8e4e` xanh olive, `#c77b5a` đất nung) viền + nền tint nhẹ
5. **Status pill** (header): chấm tròn + text trạng thái nền translucent
6. **Badge "CA NÀY ĐỀ XUẤT"**: pill vàng góc trên phải card
7. **CTA button**: `glass-button` có gradient nhẹ theo accent color của card
8. **Sparkline mini**: SVG inline polyline màu accent (~80×30px)
9. **Quick action bar**: 4 pill button center dưới
10. **Status bar bottom**: dải xanh fixed bottom với KPI ngang (`CA HÔM NAY · DOANH THU · ĐƠN · KHÁCH MỚI`)
11. **Tiếng Việt**: text viết HOA SẴN có dấu (KHÔNG dùng `text-transform: uppercase` hoặc `className="uppercase"`)

### Token màu (đã có trong globals.css + design-tokens.css)
- `--glass-bg`, `--glass-effect`, `--glass-border`, `--glass-sidebar`
- `--text-primary`, `--text-muted`, `--text-secondary`
- Accent: `#c89838` vàng (F&B Bán lẻ), `#6b8e4e` xanh olive (B2B), `#c77b5a` đất nung (Học viện)

## 2. SCOPE — TRANG CẦN CHUẨN HOÁ

### Đợt 1 — P0 (high traffic, hay bị nhìn) — ~12 trang
- `/admin` (dashboard tổng)
- `/admin/databases` (CSDL)
- `/admin/branches` + `/admin/branches/[id]`
- `/admin/warehouses` + `/admin/warehouses/new` + `/admin/warehouses/[id]`
- `/admin/users` + `/admin/users/[id]`
- `/admin/customers` (nếu có)
- `/admin/products` (list)
- `/admin/orders` (list)

### Đợt 2 — P1 (chức năng nội bộ) — ~15 trang
- Manufacturing còn lại: `/admin/manufacturing/{schedule, stock-movements, warehouse/wip, maintenance, consumption, sop, rnd, shifts, planning, orders, equipment, qc, batches, waste, reports, qc-documents}`

### Đợt 3 — P2 (modules khác) — ~30+ trang
- HR (`/admin/hr/*`), Finance (`/admin/finance/*`), LMS, KB, Chatbot admin, Settings, Workflow, v.v.

### Skip
- POS sub-pages (`/pos/drinks`, `/pos/materials`, `/pos/courses`, `/pos/orders`) — cần Letri quyết riêng vì là frontline POS
- Login + Public pages — đã có style riêng

## 3. NHIỆM VỤ C9 (ORCHESTRATE, KHÔNG TỰ CODE)

### Bước 1 — AUDIT (dispatch worker-haiku)
Liệt kê tất cả file `page.tsx` trong `apps/web/src/app/(dashboard)/admin/**`. Mỗi file check:
- Còn import từ `@/components/ui/tea-garden`? (nếu có → cần fix)
- Có dùng `text-transform: uppercase` hoặc `className="uppercase"`? (cần fix)
- Có background image custom? (cần xoá)
- Đang dùng `glass-card` chuẩn chưa?

Output: bảng `ceos/c9-ux/audit/UI-AUDIT-20260425.md` — cột: file, có vi phạm pattern không, ưu tiên fix.

### Bước 2 — PLAN BATCHES
Chia 57 trang thành 3-5 batch (mỗi batch 8-15 trang) gửi Opus duyệt. Mỗi batch:
- File list
- ETA worker Sonnet (~30-50 phút/batch)
- Token budget (~30k/batch)
- Risk + mitigation (backup `.backup-20260425.tsx` mỗi file)

File: `ceos/c9-ux/PLAN-CRYSTAL-GLASS-ROLLOUT-20260425.md`

### Bước 3 — DISPATCH WORKER (sau Opus duyệt batch)
Mỗi batch: ghi BRIEF worker `prompts/CRYSTAL-GLASS-BATCH-<N>.md` — copy pattern từ commit 97166e7 (worker đã làm Wave B.1).

Worker template:
- Backup mỗi file `.backup-20260425.tsx`
- Bỏ `import ... from '@/components/ui/tea-garden'`
- Áp `<div className="glass-card">` thay GlassCard
- Modal/Dialog dùng nền kính
- Sửa UPPERCASE Vietnamese
- Build test + commit + báo cáo
- KHÔNG đổi data/API/route

### Bước 4 — REVIEW + DEPLOY
Sau worker xong batch:
- Opus dispatch worker-haiku review nhanh build OK + smoke test 3-5 trang random
- Opus deploy batch lên VPS (rsync + rebuild + restart + smoke)
- Báo Letri 1-2 dòng đời thường mỗi batch xong

## 4. RÀNG BUỘC

- KHÔNG đổi data structure / API endpoint / route
- KHÔNG add npm package mới
- KHÔNG đổi globals.css token (nếu cần đổi → hỏi Opus duyệt)
- Mỗi file backup `.backup-20260425.tsx` TRƯỚC khi sửa
- Commit nhỏ ≤300 dòng
- KHÔNG push main, KHÔNG SSH VPS — Opus deploy
- Ngân sách total: ≤ 200k token Sonnet, ETA 1-2 ngày làm việc song song 2-3 worker

## 5. CHECKPOINT OUTPUT

1. `ceos/c9-ux/audit/UI-AUDIT-20260425.md` (bước 1)
2. `ceos/c9-ux/PLAN-CRYSTAL-GLASS-ROLLOUT-20260425.md` (bước 2)
3. `ceos/c9-ux/prompts/CRYSTAL-GLASS-BATCH-{1..N}.md` (bước 3)
4. TASK_LOG entries `[C9→OPUS] [ĐỀ_XUẤT] [ID: C9-ROLLOUT-PLAN]`

## 6. PRIORITY

- Bước 1 (audit) → ngay hôm nay
- Bước 2 (plan) → ngay hôm nay
- Bước 3 (dispatch batch 1) → sau Opus duyệt plan, có thể chiều nay
- Bước 4 (deploy batch 1) → tối nay/sáng mai

---

**Chốt**: C9 KHÔNG tự code. Chỉ audit + plan + dispatch worker + báo Opus. Mục tiêu: trong 1-2 ngày toàn bộ admin nhìn cùng 1 ngôn ngữ Wecha Crystal Glass như /pos hiện tại.
