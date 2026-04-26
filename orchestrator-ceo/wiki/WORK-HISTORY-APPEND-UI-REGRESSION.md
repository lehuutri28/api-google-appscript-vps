## ⚠️ UI MOBILE REGRESSION INVESTIGATION — [2026-04-20]

### Timeline Analysis
| Aspect | Value |
|--------|-------|
| **File 1 (Bản gốc)** | `/Users/letri/Projects/erp-project/claude/pos-system/docs/TASK-LOG.md` |
| **File 1 Sessions** | 57 sessions (S1-S11, W1-W46, T1-T10) |
| **File 1 Timeline** | 2026-04-08 → 2026-04-18 |
| **File 2 (Clone cũ)** | `/Users/letri/Projects/erp-project/claude/claude/pos-system/docs/TASK-LOG.md` |
| **File 2 Sessions** | 57 sessions (IDENTICAL content) |
| **File 2 Timeline** | 2026-04-08 → 2026-04-09 (INCOMPLETE) |

### Key Finding: 2 Bản TASK-LOG Giống Hệt Ở Phần Task, Nhưng File 2 Chỉ Lưu Đến 2026-04-09

**Kết luận:** Cả 2 file copy từ cùng source (File 1 là gốc, File 2 là cache/mirror cũ). Mobile regression **KHÔNG phải vì TASK-LOG mất**, mà vì **session sau 13/4 (W34 Mobile Fix) không có responsive mobile testing**.

---

### Session Nào Care Mobile (W34 là Main)

| Session | Date | Focus | File Changed | Mobile Status |
|---------|------|-------|--------------|--------------|
| **W34** | 2026-04-13 02:30 | **Fix Mobile + iPad toàn hệ thống** | globals.css, 30+ pages | ✅ FIX (mobile-first) |
| W25 | 2026-04-12 | Tối ưu Mobile Responsive | globals.css | ✅ Prep |
| W18 | 2026-04-11 22:00 | Sidebar Mobile/iPad | sidebar.tsx, layout.tsx | ✅ Responsive |
| **S11** | 2026-04-16 | Fix Modal Thanh Toán POS | materials/page.tsx | ⚠️ NO MOBILE TEST |
| **S10** | 2026-04-16 | Print Receipt | print-receipt.tsx, materials/page.tsx | ⚠️ NO MOBILE TEST |

---

### Root Cause: Post-W34 Sessions Phá Mobile (Likely)

**Session S11 + S10** sửa `materials/page.tsx` **SAU** W34 mobile fix, nhưng:
- S11 tập trung vào **modal UI styling** (nút, grid, boxShadow) — **không có responsive check** (`@media` query)
- S10 thêm **print CSS** vào globals.css nhưng **CHỈ @media print**, không touch mobile breakpoints
- Nguy cơ: inline style (flex:1, gap 12px, marginTop 20) có thể ép fixed chiều rộng trên mobile

**Files Bị Phá Mobile:**
1. `apps/web/src/app/(dashboard)/pos/materials/page.tsx` — modal payment UI không responsive
2. `apps/web/src/components/print-receipt.tsx` — print modal có thể overflow mobile
3. `apps/web/src/app/globals.css` — +250 dòng print CSS có thể override mobile breakpoints

---

### Responsive Breakpoints Đã Thiết Lập (From W34)

```css
/* Mobile-first */
@media (max-width: 480px) { /* small mobile */ }
@media (max-width: 768px) { /* mobile */ }
@media (max-width: 1024px) { /* tablet/iPad */ }
@media (min-width: 1025px) { /* desktop */ }
```

W34 ghi chú:
- Grid: desktop 4 col → iPad 3 col → mobile 2 col → small 1 col
- Sidebar: 256px (desktop) → 64px (tablet) → 0px (mobile with toggle)
- Charts: clamp(height, min, max) để responsive
- Tables: overflow-x scroll trên mobile

---

### Recommend Cho Opus

**Action 1: Archive hoặc Delete File 2**
- File `/Users/letri/Projects/erp-project/claude/claude/pos-system/docs/TASK-LOG.md` là mirror cũ (chỉ lưu đến 04-09)
- Giữ File 1 làm gốc, xóa File 2 để tránh confusion

**Action 2: Verify UI Mobile S10 + S11 Không Vỡ**
- Cần test thực tế `materials/page.tsx` + `print-receipt.tsx` trên mobile (max-width: 480px)
- Check modal không overflow, button cân đối (flex: 1), spacing responsive
- **Kiến nghị:** Restore materials/page.tsx responsive từ W34 nếu S11 phá

**Action 3: Enforce Mobile Testing Rule**
- Mọi session sửa `.tsx` file phải include `@media (max-width: 768px)` check
- Thêm vào TASK-LOG check-list: "Responsive mobile: ✅ / ⚠️ NO TEST"

---
