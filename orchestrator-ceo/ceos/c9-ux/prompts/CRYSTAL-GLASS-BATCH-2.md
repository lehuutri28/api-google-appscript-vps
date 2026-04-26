# CRYSTAL-GLASS-BATCH-2 — P1 Manufacturing glass-card
**Dispatch**: C9 UX → Worker Sonnet  
**Ngày**: 25/04/2026  
**ETA**: 40 phút | Token budget: ≤20k

---

## Mục tiêu

Thêm `glass-card` className vào 8 file manufacturing đang thiếu. Reference pattern từ `manufacturing/page.tsx` (đã chuẩn — commit 97166e7).

## Base path

```
/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/
```

---

## 8 file cần fix (đều thiếu glass-card)

1. `schedule/page.tsx`
2. `stock-movements/page.tsx`
3. `warehouse/wip/page.tsx`
4. `maintenance/page.tsx`
5. `consumption/page.tsx`
6. `sop/page.tsx`
7. `rnd/page.tsx`
8. `shifts/page.tsx`

---

## Fix pattern

**Đọc file `manufacturing/page.tsx` làm reference** để hiểu cách dùng glass-card đúng.

Với mỗi file trong danh sách:

### Pattern áp dụng

```tsx
// Tìm card sections trong JSX — thường là:
<div className="rounded-xl border bg-card ...">
// hoặc
<div className="bg-white/10 rounded-xl ...">
// hoặc
<div style={{ background: '...', borderRadius: '...' }}>

// Đổi thành:
<div className="glass-card p-4">   // hoặc p-6 tùy context
```

### Trường hợp page wrapper (toàn trang chưa có nền):
```tsx
// Nếu page content chưa có gì — wrap toàn bộ section:
<div className="space-y-6">
  <div className="glass-card p-6">
    {/* nội dung */}
  </div>
</div>
```

---

## Quy trình làm từng file

```bash
BASE=/Users/letri/Projects/erp-project/claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing

# Backup
cp $BASE/schedule/page.tsx $BASE/schedule/page.tsx.backup-20260425.tsx

# Read → Edit → Verify
grep -c "glass-card" $BASE/schedule/page.tsx  # phải > 0 sau fix
```

---

## Commit

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git add apps/web/src/app/\(dashboard\)/admin/manufacturing/
git commit -m "style(glass): P1 manufacturing — add glass-card to 8 remaining pages [Batch2]"
```

---

## KHÔNG ĐƯỢC làm

- ❌ Đổi data/API/route
- ❌ Xoá component nào
- ❌ Đổi logic
- ❌ Thêm npm
- ❌ Push main

---

## Báo cáo khi xong

```
### [2026-04-25] [WORKER] [KẾT_QUẢ] [ID: C9-ROLLOUT-BATCH-2]
- 8 files manufacturing added glass-card
- Files: schedule, stock-movements, warehouse/wip, maintenance, consumption, sop, rnd, shifts
- Backup: .backup-20260425.tsx ✅
- Build: OK/FAIL
- Commit: <hash>
```
