# PLAN — Wecha Crystal Glass UI Rollout
**ID**: C9-CRYSTAL-GLASS-ROLLOUT-20260425  
**Ngày**: 25/04/2026  
**C9 UX Orchestrator** → Chờ Opus duyệt trước khi dispatch worker

---

## Tóm tắt Audit

| Vi phạm | Số file | Ghi chú |
|---------|---------|---------|
| V1 tea-garden import | 6 | Manufacturing — đã xong commit ca7a894/97166e7 (skip) |
| V2 textTransform:'uppercase' | 59 | Cần viết HOA text trực tiếp, xoá style inline |
| V3 Chưa dùng glass-card | 9 | admin root, dashboard, 8 manufacturing |
| V4 Custom background | 0 | ✅ Không vi phạm |
| ✅ Đã chuẩn | 125+ | Không cần sửa |

**Tổng cần fix**: ~62 files (V2 dominant)  
**Reference chuẩn**: `apps/web/src/app/(dashboard)/pos/page.tsx` (commit 7916747)

---

## Kế hoạch 5 Batch

### Batch 1 — P0 Admin Core (4 files) 🔴
**ETA**: 30 phút | **Token**: ~15k Sonnet | **Risk**: Thấp

| File | Vi phạm | Fix |
|------|---------|-----|
| admin/page.tsx | V2: 11 hits textTransform | Viết HOA text, xoá style inline |
| admin/dashboard/page.tsx | V3: không có glass-card | Thêm glass-card wrapper |
| admin/databases/page.tsx | V2: 5 hits + V3: không glass-card | Fix cả 2 |
| admin/orders/page.tsx | V2: 3 hits | Viết HOA text, xoá inline |

**Mitigation**: Backup .backup-20260425.tsx trước mỗi file

---

### Batch 2 — P1 Manufacturing glass-card (8 files) 🟡
**ETA**: 40 phút | **Token**: ~20k Sonnet | **Risk**: Thấp

| File | Vi phạm | Fix |
|------|---------|-----|
| manufacturing/schedule/page.tsx | V3 | Thêm glass-card |
| manufacturing/stock-movements/page.tsx | V3 | Thêm glass-card |
| manufacturing/warehouse/wip/page.tsx | V3 | Thêm glass-card |
| manufacturing/maintenance/page.tsx | V3 | Thêm glass-card |
| manufacturing/consumption/page.tsx | V3 | Thêm glass-card |
| manufacturing/sop/page.tsx | V3 | Thêm glass-card |
| manufacturing/rnd/page.tsx | V3 | Thêm glass-card |
| manufacturing/shifts/page.tsx | V3 | Thêm glass-card |

---

### Batch 3 — P1 Manufacturing uppercase (8 files) 🟡
**ETA**: 35 phút | **Token**: ~18k Sonnet | **Risk**: Thấp

Files: manufacturing/planning, manufacturing/orders, manufacturing/orders/[id], manufacturing/equipment, manufacturing/qc, manufacturing/waste, manufacturing/reports, manufacturing/qc-documents

Vi phạm V2 (uppercase). Tất cả đã có glass-card, chỉ fix text.

---

### Batch 4 — P2-A LMS uppercase (26 files) 🟢
**ETA**: 60 phút | **Token**: ~40k Sonnet | **Risk**: Trung bình (nhiều file)

Files: tất cả admin/lms/* có uppercase  
Chia 2 sub-batch nếu cần (lms-A: 13 files, lms-B: 13 files)

---

### Batch 5 — P2-B Các module còn lại (27+ files) 🟢
**ETA**: 60 phút | **Token**: ~40k Sonnet | **Risk**: Trung bình

Files: ads, all-orders, cashbook, chatbot, courses, customer-groups, customers/[id], einvoice, finance, improvement-requests, inventory*, knowledge, online-orders, platforms (lazada/shopee/tiki), reports, revenue-dashboard, stock-audits, wiki

---

## Timeline

| Batch | Khi nào | Điều kiện |
|-------|---------|-----------|
| Batch 1 (P0) | Ngay sau Opus duyệt plan | - |
| Batch 2 (P1-A mfg glass) | Song song hoặc sau B1 | Không depend B1 |
| Batch 3 (P1-B mfg uppercase) | Song song B2 | Không depend B2 |
| Batch 4 (P2-A LMS) | Sau B1+B2+B3 done | - |
| Batch 5 (P2-B Others) | Song song B4 | Không depend B4 |

**Tổng ETA**: 1 ngày làm việc (2-3 worker song song)  
**Tổng token**: ~133k Sonnet (trong budget ≤200k)

---

## Ràng buộc (nhắc lại)

- ✅ Backup `.backup-20260425.tsx` TRƯỚC mỗi file
- ✅ KHÔNG đổi data/API/route
- ✅ KHÔNG add npm
- ✅ KHÔNG đổi globals.css token
- ✅ Commit nhỏ ≤300 dòng
- ✅ KHÔNG push main — Opus deploy sau khi review
- ✅ Tiếng Việt HOA trực tiếp trong JSX, KHÔNG dùng textTransform

---

## Prompt files đã chuẩn bị

- `ceos/c9-ux/prompts/CRYSTAL-GLASS-BATCH-1.md` ✅
- `ceos/c9-ux/prompts/CRYSTAL-GLASS-BATCH-2.md` ✅
- `ceos/c9-ux/prompts/CRYSTAL-GLASS-BATCH-3.md` (viết sau Opus duyệt)
- `ceos/c9-ux/prompts/CRYSTAL-GLASS-BATCH-4.md` (viết sau Opus duyệt)
- `ceos/c9-ux/prompts/CRYSTAL-GLASS-BATCH-5.md` (viết sau Opus duyệt)

---

**[C9→OPUS]**: Duyệt plan → confirm dispatch Batch 1+2 ngay hôm nay?
