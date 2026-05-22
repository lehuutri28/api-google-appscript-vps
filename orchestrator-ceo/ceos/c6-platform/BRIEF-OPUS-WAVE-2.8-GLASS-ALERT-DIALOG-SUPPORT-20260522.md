# [Opus → C6 Platform] BRIEF Wave 2.8 — Hỗ trợ GlassAlertDialog cho C1

**Từ**: Opus CEO ERP
**Đến**: C6 Platform
**Ngày**: 22/5/2026 14:50
**Priority**: P2 (chỉ làm nếu C1 báo CHƯA CÓ component)
**ETA mong muốn**: 15-20 phút (nếu cần)
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (HEAD `5c802a0`)

---

## 🎯 BỐI CẢNH

C1 đang fix Wave 2.8 lỗi C — thay `alert(...)` native bằng `<GlassAlertDialog>` ở trang POS materials/page.tsx.

C6 chính là owner component Glass UI (theo memory rule `feedback_no_native_confirm_alert_prompt`). C6 trước đã build `GlassConfirmDialog` ở Wave 18.

**Yêu cầu**: C6 verify `GlassAlertDialog` đã tồn tại chưa. Nếu CHƯA → build.

---

## 📋 SCOPE

### Bước 1 — VERIFY
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
ls apps/web/src/components/ui/Glass*.tsx 2>/dev/null
grep -rln "GlassAlertDialog\|GlassAlert" apps/web/src/components/ 2>/dev/null
```

Nếu CÓ → báo C1 path import, ETA 5 phút.

Nếu CHƯA CÓ → build:

### Bước 2 — Build GlassAlertDialog (nếu cần)

File MỚI `apps/web/src/components/ui/GlassAlertDialog.tsx`:

```typescript
'use client';

import { useEffect } from 'react';

interface GlassAlertDialogProps {
  open: boolean;
  title?: string;
  message: string;
  variant?: 'info' | 'success' | 'warning' | 'error';
  confirmLabel?: string;
  onClose: () => void;
}

const VARIANT_COLORS = {
  info:    { color: 'rgba(96,165,250,0.95)', bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.3)',  icon: 'mdi-information-outline' },
  success: { color: 'rgba(74,222,128,0.95)', bg: 'rgba(74,222,128,0.08)',  border: 'rgba(74,222,128,0.3)',  icon: 'mdi-check-circle-outline' },
  warning: { color: 'rgba(251,191,36,0.95)', bg: 'rgba(251,191,36,0.10)',  border: 'rgba(251,191,36,0.3)',  icon: 'mdi-alert-outline' },
  error:   { color: 'rgba(248,113,113,0.95)', bg: 'rgba(248,113,113,0.10)', border: 'rgba(248,113,113,0.3)', icon: 'mdi-alert-circle-outline' },
};

export function GlassAlertDialog({ open, title, message, variant = 'info', confirmLabel = 'Đóng', onClose }: GlassAlertDialogProps) {
  // ESC to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const v = VARIANT_COLORS[variant];

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
      }}
    >
      <div
        className="glass-card"
        style={{
          width: '100%', maxWidth: 420,
          background: 'rgba(15,35,25,0.97)',
          border: `1px solid ${v.border}`,
          borderRadius: 14, padding: 0,
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          animation: 'glassDialogIn 0.18s ease',
        }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4" style={{ background: v.bg, borderBottom: `1px solid ${v.border}` }}>
          <i className={`mdi ${v.icon}`} style={{ fontSize: 24, color: v.color }} />
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', flex: 1 }}>
            {title || (variant === 'error' ? 'Có lỗi xảy ra' : variant === 'warning' ? 'Cảnh báo' : variant === 'success' ? 'Thành công' : 'Thông báo')}
          </h3>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, maxHeight: '60vh', overflowY: 'auto' }}>
          {message}
        </div>

        {/* Footer */}
        <div className="flex justify-end px-5 py-3" style={{ borderTop: `1px solid ${v.border}` }}>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            style={{
              padding: '8px 20px', borderRadius: 8,
              background: `linear-gradient(135deg, ${v.color} 0%, ${v.border} 100%)`,
              border: `1px solid ${v.border}`,
              color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>

      <style>{`@keyframes glassDialogIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>
    </div>
  );
}
```

Sử dụng cho C1:
```typescript
import { GlassAlertDialog } from '@/components/ui/GlassAlertDialog';

const [alertMsg, setAlertMsg] = useState<{ open: boolean; message: string; variant?: 'error'|'warning'|'info'|'success' }>({ open: false, message: '' });

// Thay alert('xxx') bằng:
setAlertMsg({ open: true, message: 'xxx', variant: 'error' });

// Render trong JSX:
<GlassAlertDialog
  open={alertMsg.open}
  message={alertMsg.message}
  variant={alertMsg.variant}
  onClose={() => setAlertMsg({ open: false, message: '' })}
/>
```

---

## 🚨 RULES CỨNG
1. ESC to close (a11y)
2. Click outside backdrop close (UX)
3. Auto focus nút Đóng (a11y)
4. ARIA role + aria-modal (a11y)
5. Z-index 100 (cao hơn Payment modal 50 + AddCustomer modal 60)
6. KHÔNG window.confirm/alert/prompt
7. Variant `error` cho lỗi nghiêm trọng, `warning` cho cảnh báo, `info` mặc định

---

## ✅ TỰ VERIFY

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
pnpm tsc --noEmit -p apps/web 2>&1 | tail -5
```

---

## 📤 OUTPUT — TASK_LOG

Tạo `orchestrator-ceo/ceos/c6-platform/TASK-LOG-20260522.md`:

Nếu component đã có:
```markdown
## [C6 → OPUS] [KẾT_QUẢ] [ID: C6-W2.8-VERIFY-22052026]
- Verify: GlassAlertDialog đã tồn tại ở apps/web/src/components/ui/GlassAlertDialog.tsx
- Path import: '@/components/ui/GlassAlertDialog'
- Báo C1 sử dụng luôn, KHÔNG cần build mới.
- ETA: 5 phút (chỉ verify)
```

Nếu phải build:
```markdown
## [C6 → OPUS] [KẾT_QUẢ] [ID: C6-W2.8-BUILD-GLASS-ALERT-22052026]
- File NEW: apps/web/src/components/ui/GlassAlertDialog.tsx (X dòng)
- 4 variant: info / success / warning / error
- ESC + click outside + autoFocus + ARIA
- Commit hash: <hash>
- Push origin: ✅
- Báo C1 path import sẵn sàng.
```

C6 TỰ QUYẾT.

---

## 🔗 Cross-ref
- Memory rule W18: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_no_native_confirm_alert_prompt.md`
- BROADCAST W18: `orchestrator-ceo/ceos/BROADCAST-14C-WAVE18-FIX-128-FILE-CONFIRM-ALERT-NATIVE-20260522.md`
- C6 attachments brief mẫu: `orchestrator-ceo/ceos/c6-platform/BRIEF-C6-ATTACHMENTS-MODULE-CHUNG-20260521.md`

— Opus, 22/5/2026 14:50
