# CRYSTAL-GLASS-BATCH-1 — P0 Admin Core
**Dispatch**: C9 UX → Worker Sonnet  
**Ngày**: 25/04/2026  
**ETA**: 30 phút | Token budget: ≤15k

---

## Mục tiêu

Fix 4 file admin core theo Wecha Crystal Glass pattern. Reference: `apps/web/src/app/(dashboard)/pos/page.tsx` (commit 7916747).

## Base path

```
/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/
```

---

## File 1: `page.tsx` (admin root)

**Vi phạm**: V2 — 11 chỗ dùng `textTransform: 'uppercase'` inline

**Fix rule**:
- Tìm tất cả `textTransform: 'uppercase'` trong inline style
- Xoá property `textTransform: 'uppercase'` khỏi style object
- Giữ nguyên text content (đã là HOA tiếng Việt có dấu sẵn)
- KHÔNG đổi bất cứ thứ gì khác

**Ví dụ pattern fix**:
```tsx
// TRƯỚC (xoá textTransform)
<div style={{ color: 'rgba(248,113,113,.9)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
  Tổng đơn
</div>

// SAU
<div style={{ color: 'rgba(248,113,113,.9)', fontSize: 11, fontWeight: 700, letterSpacing: '0.6px' }}>
  Tổng đơn
</div>
```

---

## File 2: `dashboard/page.tsx`

**Vi phạm**: V3 — không dùng `glass-card`

**Fix rule**:
- Tìm container div ngoài cùng của page content (thường là `<div className="p-6">` hoặc tương tự)
- Thêm `glass-card` vào className chính của các card/section
- Pattern: `<div className="glass-card p-6">` thay vì `<div className="p-6">`
- KHÔNG đổi data/API/layout

---

## File 3: `databases/page.tsx`

**Vi phạm**: V2 (5 hits uppercase) + V3 (chưa glass-card)

**Fix rule**:
- Xoá `textTransform: 'uppercase'` khỏi tất cả inline style (giữ text content)
- Thêm `glass-card` vào các card section chính
- KHÔNG đổi logic

---

## File 4: `orders/page.tsx`

**Vi phạm**: V2 — 3 chỗ uppercase

**Fix rule**:
- Xoá `textTransform: 'uppercase'` từ 3 inline style
- Giữ nguyên text HOA

---

## Quy trình làm TỪNG FILE

### Bước 1: Backup
```bash
cp <file> <file>.backup-20260425.tsx
```

### Bước 2: Read file gốc

### Bước 3: Edit — chỉ fix vi phạm, KHÔNG đổi gì khác

### Bước 4: Verify — grep lại để confirm không còn vi phạm:
```bash
grep -c "textTransform.*uppercase" <file>  # phải = 0
grep -c "glass-card" <file>               # phải > 0 với file V3
```

### Bước 5: Commit
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git add apps/web/src/app/\(dashboard\)/admin/page.tsx [other files]
git commit -m "style(glass): P0 admin core — remove uppercase, add glass-card [Batch1]"
```

---

## KHÔNG ĐƯỢC làm

- ❌ Đổi data fetching / API call
- ❌ Đổi route / layout
- ❌ Thêm npm package
- ❌ Đổi globals.css
- ❌ Push main branch
- ❌ Đổi logic business

---

## Báo cáo khi xong

Ghi vào TASK_LOG.md:
```
### [2026-04-25] [WORKER] [KẾT_QUẢ] [ID: C9-ROLLOUT-BATCH-1]
- 4 files fixed: page.tsx, dashboard/page.tsx, databases/page.tsx, orders/page.tsx
- Backup: .backup-20260425.tsx ✅
- Build: OK/FAIL
- Commit: <hash>
```
