# 🚨 BROADCAST WAVE 18 — Fix 128 file dùng window.confirm/alert NATIVE → Glass UI

**Ngày**: 22/5/2026 08:00
**Trigger**: Letri 07:55 screenshot `/admin/units` xoá đơn vị tính → hiện popup trắng sáng native vi phạm Crystal Glass brand
**Memory rule mới**: `feedback_no_native_confirm_alert_prompt.md` ⭐⭐⭐⭐⭐⭐

---

## 🔢 Audit 128 file vi phạm toàn hệ

```bash
grep -rln "window\.confirm\|window\.alert\|window\.prompt" apps/web/src/app/\(dashboard\)/admin/ --include="*.tsx" --exclude="*.bak"
# → 128 file
```

---

## 🎯 PHASE 18.A — C6 BUILD 2 COMPONENT CHUNG (30-45p, ~25K)

C6 Platform spawn 1 worker FE Sonnet build:

### 1. `apps/web/src/components/ui/GlassConfirmDialog.tsx` (mới)
- Props: `open`, `onOpenChange`, `title`, `message`, `confirmText`, `cancelText`, `variant` (danger/warning/info), `onConfirm`
- Overlay: `bg-black/50 backdrop-blur-md z-100`
- Content: matcha border + tea-gold accent + text-white
- Esc key + click outside = cancel
- Focus trap

### 2. `apps/web/src/components/ui/GlassAlertDialog.tsx` (mới)
- Props: `open`, `title`, `message`, `variant` (success/error/warning/info), `buttonText`
- Icon emoji theo variant
- Style Glass tương tự

### 3. Verify Toast component đã có
- Reuse `useToast()` hiện tại — replace `alert("success")` → `showToast('success', '...')`

### Acceptance C6:
- ✅ 2 component standalone
- ✅ Test storybook hoặc demo route `/admin/_demo/glass-dialog`
- ✅ Letri OK xem mockup trước khi 14 C dùng

---

## 🎯 PHASE 18.B — 14 C PARALLEL REPLACE TRONG SCOPE

**Mỗi C grep + replace trong scope mình OWNER**:

```bash
# C1 (Commerce) — 5 file
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/{products,orders,online-orders,sales,purchase-orders,catalog}/ --include="*.tsx"

# C4 (Finance) — ~3 file
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/{finance,einvoice,debts,cashbook,payments}/ --include="*.tsx"

# C5 (LMS) — ~10 file
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/{lms,customer-lms,courses}/ --include="*.tsx"

# C7 (Knowledge) — ~2 file
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/{improvement-requests,knowledge}/ --include="*.tsx"

# C9 (HR) — ~5 file
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/hr/ --include="*.tsx"

# C10 (Manufacturing) — ~15 file  
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/manufacturing/ --include="*.tsx"

# C11 (Marketing) — ~5 file
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/{customers,customer-groups,customer-segments,campaigns,ads,care-reminders}/ --include="*.tsx"

# C16 (Admin) — ~10 file
grep -rln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/{units,supplier-groups,workflows,roles,audit-logs,users,companies,databases,warehouses,master-data}/ --include="*.tsx"
```

### Pattern REPLACE chuẩn

**Trước (SAI)**:
```tsx
if (!confirm('Xoá đơn vị tính "TEST"?')) return;
await api.deleteUnit(id);
alert('Đã xoá');
```

**Sau (ĐÚNG)**:
```tsx
const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
const { showToast } = useToast();

<button onClick={() => setDeleteConfirm(id)}>Xoá</button>

<GlassConfirmDialog
  open={!!deleteConfirm}
  onOpenChange={(o) => !o && setDeleteConfirm(null)}
  title="Xoá đơn vị tính?"
  message={`Xoá "${unitName}" — hành động này không thể hoàn tác.`}
  confirmText="Xoá"
  cancelText="Huỷ"
  variant="danger"
  onConfirm={async () => {
    await api.deleteUnit(deleteConfirm);
    showToast('success', 'Đã xoá đơn vị tính');
    setDeleteConfirm(null);
    reload();
  }}
/>
```

---

## 📋 CONSTRAINTS

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — KHÔNG `git add .`
3. `pnpm tsc --noEmit -p apps/web` PASS
4. **`pnpm --filter web build` PASS LOCAL** (rule mới — production build, KHÔNG chỉ tsc)
5. Verify package `react-day-picker` + `date-fns` đã có trong package.json nếu dùng (rule mới)
6. KHÔNG `git push` — CEO ERP gộp Batch 2.6 deploy
7. **CHỈ replace trong scope mình owner** — KHÔNG đụng file C khác
8. Grep verify `0 match` window.confirm/alert/prompt trong scope sau khi xong

---

## ✅ ACCEPTANCE (CEO ERP audit sau Batch 2.6)

```bash
# Toàn hệ
grep -rln "window\.confirm\|window\.alert\|window\.prompt" apps/web/src/app/\(dashboard\)/admin/ --include="*.tsx" --exclude="*.bak" 2>/dev/null | wc -l
# → phải = 0
```

---

## ⏰ TIMELINE

| Mốc | Việc | Owner |
|---|---|---|
| 08:00 | Letri paste broadcast cho 14 C | Letri |
| 08:05 | C6 spawn worker Phase 18.A build 2 component | C6 |
| 08:35 | C6 báo DONE → demo route mockup | C6 |
| 08:40 | Letri review mockup OK | Letri |
| 08:45 | 14 C parallel Phase 18.B replace native → Glass | 14 C |
| 10:45 | 14 C báo DONE → CEO ERP grep verify | 14 C + CEO ERP |
| 11:00 | Batch 2.6 deploy + C1 orders refactor + 3 C dở | CEO ERP |

---

## 📞 BÁO CEO ERP

Mỗi C tạo file `c<N>/FIX-W18-NATIVE-DIALOG-C<N>-20260522.md`:
```markdown
# FIX W18 native dialog — C<N> — 22/5/2026

## Trang fix
- /admin/.../page1.tsx (N chỗ confirm + M alert)
- /admin/.../page2.tsx (...)

## Grep verify sau fix
```bash
grep -ln "window\.confirm\|window\.alert" apps/web/src/app/\(dashboard\)/admin/<my-module>/ --include="*.tsx"
# → 0 file
```

## Production build PASS
- pnpm --filter web build → ✅ no error
```

---

— CEO ERP, 22/5/2026 08:00 — Letri ép sau screenshot /admin/units popup trắng native
