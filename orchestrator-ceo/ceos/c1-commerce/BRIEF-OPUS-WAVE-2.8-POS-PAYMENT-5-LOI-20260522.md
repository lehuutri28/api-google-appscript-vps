# [Opus → C1 Commerce] BRIEF Wave 2.8 — 5 LỖI Modal Thanh toán POS Bán Hàng

**Từ**: Opus CEO ERP
**Đến**: C1 Commerce (OWNER hệ Bán Hàng — POS / Products / Orders / Customers / Inventory / FE general)
**Ngày**: 22/5/2026 15:00
**Priority**: P1 (Letri screenshot trực tiếp, ép sửa)
**ETA mong muốn**: 2-3 giờ (em dispatch song song nhiều worker)
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (HEAD `5c802a0` Wave 2.7 đã push)
**Migration reserve**: 0230, 0231 (em dùng theo nhu cầu)

---

## ⚖️ NGUYÊN TẮC OWNERSHIP

Letri 22/5/2026 chốt: **POS = hệ Bán Hàng = C1 own TẤT CẢ**.

C1 có quyền tham vấn (KHÔNG giao việc) C khác khi cần:
- C2 Integration: hỏi pattern Payment integration (đã có VNPay/MoMo) — KHÔNG giao việc, chỉ tham vấn
- C4 Finance: hỏi pattern audit log + bút toán nợ — KHÔNG giao việc, chỉ tham vấn  
- C6 Platform: hỏi pattern Glass UI component (GlassAlertDialog đã có hay chưa) — KHÔNG giao việc, chỉ verify

C1 tự dispatch worker (haiku/sonnet/opus) song song để TỐC ĐỘ. Letri không có thời gian chờ.

---

## 🎯 5 LỖI CẦN FIX (Letri screenshot)

### Lỗi A — QR ngân hàng theo chi nhánh (Chuyển khoản)
- Bấm "Chuyển khoản" → chưa hiện gì
- Cần: hiện QR + tên TK + số TK + chủ TK + số tiền + nội dung CK gợi ý
- Mỗi CN (CT/HN/HCM/ĐN/NMVAT) có TK NH riêng → master-data theo chi nhánh
- Schema mới: `branch_bank_accounts` (id, tenant_id, branch_id, bank_name, bank_code, account_number, account_holder, qr_image_url, is_default, is_active, sort_order)
- Lib gợi ý: VietQR generate (npm `qrcode` hoặc API vietqr.io)
- Cần thêm CRUD page admin `/admin/branches/[id]/bank-accounts`

### Lỗi B — Ghi công nợ + Check creditLimit
- Phương thức thanh toán thiếu option **"Ghi nợ"**
- Schema `customers` đã có `creditLimit` + `totalDebt` (đã verify)
- Logic check: `totalDebt + orderTotal ≤ creditLimit` → OK / vượt → cảnh báo
- Tạo bảng audit `customer_debt_transactions` (append-only, REVOKE UPDATE/DELETE):
  - id, tenant_id, customer_id, order_id, type ('debt_increase'|'payment_received'|'adjustment'), amount, balance_after, reason, created_by, created_at
- Endpoint `POST /customers/:id/debt-payment` để KH trả nợ
- Permission: `customer_debt.create`, `customer_debt.read`, `customer_debt.collect`

### Lỗi C — Glass alert thay native popup trắng
- Letri screenshot popup "Lỗi: SP đã ngừng từ 2026-04-27" — popup trắng NATIVE iOS/Mac
- Vi phạm rule W18 (memory `feedback_no_native_confirm_alert_prompt`)
- Grep `alert(` trong materials/page.tsx → 2-3 chỗ (line ~880, 900, có thể chỗ khác trong handler showPayment submit)
- Thay bằng `<GlassAlertDialog>` (verify component đã có ở `apps/web/src/components/ui/`)
- Nếu CHƯA CÓ: C1 build mới (template trong cuối BRIEF này) — KHÔNG cần xin C6

### Lỗi D — Auto-fill người nhận từ KH đã chọn
- Khi tick **"Giao hàng"** + có `selectedCustomer` → 3 ô (Người nhận / SĐT nhận / Địa chỉ giao) hiện TRỐNG
- Cần: useEffect auto-fill từ `selectedCustomer.fullName/.phone/.address`
- Thêm 2 nút radio Glass:
  - 📋 **Dùng KH đã chọn** (default, disabled 3 input)
  - ✏️ **Người khác — điền tay** (clear + enable input)

### Lỗi E — Book đẩy đơn qua DV vận chuyển (ADR)
- **CHỈ VIẾT TÀI LIỆU ADR**, KHÔNG code Wave 2.8
- So sánh GHN / GHTK / J&T / ViettelPost (phí, tốc độ, coverage, API doc, đối soát COD, khó tích hợp)
- Đề xuất: chọn 1 hoặc 2 NCC ưu tiên
- Schema gợi ý: `shipping_orders` + `carrier_credentials` + `shipping_webhooks_logs`
- Threat model (rule 01 A10): rate limit, HMAC verify webhook, PII redact
- Letri quyết phương án A/B/C → Wave riêng triển khai sau

---

## 📋 FILE SCOPE (CHỈ C1 ĐỘNG)

### Backend
| File | Hành động |
|---|---|
| `claude/pos-system/apps/api/src/database/migrations/0230_branch_bank_accounts.sql` + `_down.sql` | NEW (Lỗi A) |
| `claude/pos-system/apps/api/src/database/migrations/0231_customer_debt_transactions.sql` + `_down.sql` | NEW (Lỗi B) |
| `apps/api/src/database/schema/branch-bank-accounts.ts` | NEW |
| `apps/api/src/database/schema/customer-debt-transactions.ts` | NEW |
| `apps/api/src/database/schema/index.ts` | + export 2 file mới |
| `apps/api/src/modules/branch-bank-accounts/` | NEW (module + service + controller CRUD) |
| `apps/api/src/modules/customer-debts/` | NEW (module + service + controller) |
| `apps/api/src/modules/orders/orders.service.ts` | MODIFY — thêm logic `paymentMethod==='credit'` check creditLimit + transaction + audit |
| `apps/api/src/app.module.ts` | + register 2 module mới |

### Frontend  
| File | Hành động |
|---|---|
| `claude/pos-system/apps/web/src/components/ui/GlassAlertDialog.tsx` | NEW nếu chưa có (Lỗi C) — template bên dưới |
| `apps/web/src/app/(dashboard)/pos/materials/page.tsx` | MODIFY 4 block: payment methods (thêm 'credit'), QR display modal (Lỗi A), shipping receiver auto-fill (Lỗi D), thay alert() bằng GlassAlertDialog (Lỗi C) |
| `apps/web/src/app/(dashboard)/admin/branches/[branchId]/bank-accounts/page.tsx` | NEW (Lỗi A — CRUD admin) |

### ADR (chỉ tài liệu)
| File | Hành động |
|---|---|
| `docs/adr/<NN>-shipping-integration-provider.md` | NEW (Lỗi E) — KHÔNG code |

---

## 🛠 TEMPLATE GlassAlertDialog (nếu chưa có)

File `apps/web/src/components/ui/GlassAlertDialog.tsx`:
```typescript
'use client';
import { useEffect } from 'react';

interface Props {
  open: boolean;
  title?: string;
  message: string;
  variant?: 'info'|'success'|'warning'|'error';
  confirmLabel?: string;
  onClose: () => void;
}

const COLORS = {
  info:    { color: 'rgba(96,165,250,0.95)', bg: 'rgba(96,165,250,0.08)',  border: 'rgba(96,165,250,0.3)',  icon: 'mdi-information-outline' },
  success: { color: 'rgba(74,222,128,0.95)', bg: 'rgba(74,222,128,0.08)',  border: 'rgba(74,222,128,0.3)',  icon: 'mdi-check-circle-outline' },
  warning: { color: 'rgba(251,191,36,0.95)', bg: 'rgba(251,191,36,0.10)',  border: 'rgba(251,191,36,0.3)',  icon: 'mdi-alert-outline' },
  error:   { color: 'rgba(248,113,113,0.95)', bg: 'rgba(248,113,113,0.10)', border: 'rgba(248,113,113,0.3)', icon: 'mdi-alert-circle-outline' },
};

export function GlassAlertDialog({ open, title, message, variant='info', confirmLabel='Đóng', onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;
  const v = COLORS[variant];

  return (
    <div role="dialog" aria-modal="true" onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position:'fixed', inset:0, zIndex:100, background:'rgba(0,0,0,0.65)', backdropFilter:'blur(8px)', display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
      <div className="glass-card" style={{ width:'100%', maxWidth:420, background:'rgba(15,35,25,0.97)', border:`1px solid ${v.border}`, borderRadius:14, overflow:'hidden' }}>
        <div className="flex items-center gap-3 px-5 py-4" style={{ background:v.bg, borderBottom:`1px solid ${v.border}` }}>
          <i className={`mdi ${v.icon}`} style={{ fontSize:24, color:v.color }} />
          <h3 style={{ fontSize:14, fontWeight:700, color:'var(--text-primary)', flex:1 }}>
            {title || (variant === 'error' ? 'Có lỗi xảy ra' : variant === 'warning' ? 'Cảnh báo' : variant === 'success' ? 'Thành công' : 'Thông báo')}
          </h3>
        </div>
        <div style={{ padding:'16px 20px', color:'var(--text-secondary)', fontSize:13, lineHeight:1.6, maxHeight:'60vh', overflowY:'auto' }}>{message}</div>
        <div className="flex justify-end px-5 py-3" style={{ borderTop:`1px solid ${v.border}` }}>
          <button type="button" autoFocus onClick={onClose}
            style={{ padding:'8px 20px', borderRadius:8, background:`linear-gradient(135deg, ${v.color} 0%, ${v.border} 100%)`, border:`1px solid ${v.border}`, color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer' }}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
```

---

## 🚨 RULES CỨNG (10 CẤM + Memory Rules)

1. **KHÔNG `window.confirm/alert/prompt` native** — bắt buộc Glass UI (rule W18)
2. **KHÔNG `git reset --hard`** — dùng `git revert` (memory rule)
3. **KHÔNG `git add . / -A`** — add file cụ thể (memory rule)
4. KHÔNG sửa block AddCustomerModal materials/page.tsx (line 158-363) — vừa fix W5
5. KHÔNG sửa Card grid (line 1027-1080) — vừa fix W23
6. KHÔNG sửa Cart % input (line 776-820) — vừa fix W23
7. KHÔNG `setTimeout(fn, > 24 days)` — Node cap 1ms
8. KHÔNG `scp` full .env
9. KHÔNG comment `#` inline trong lệnh paste
10. KHÔNG bịa schema permissions — verify roles.permissions JSONB (đã verify Wave 2.7 W5)
11. RLS bật cho mọi table mới
12. REVOKE UPDATE/DELETE cho `customer_debt_transactions` (append-only — rule 11)
13. Money DECIMAL(15,2) — KHÔNG float
14. Transaction wrap mọi multi-step DB (rule 03)
15. Audit log mọi action `paymentMethod==='credit'` + `debt_payment` (rule 11)

---

## ✅ TỰ VERIFY TRƯỚC COMMIT (BẮT BUỘC)

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
pnpm tsc --noEmit -p apps/api 2>&1 | tail -5    # PASS 0 error
pnpm tsc --noEmit -p apps/web 2>&1 | tail -5    # PASS 0 error
pnpm --filter web build 2>&1 | tail -10          # PASS Compiled successfully
git status --short                                # đúng files
```

**TEST CASES BẮT BUỘC** (Lỗi B):
- KH A creditLimit=1tr, totalDebt=500k → order 600k credit → throw 422 vượt mức
- KH A creditLimit=1tr, totalDebt=500k → order 400k credit → success, totalDebt=900k
- POST /customers/A/debt-payment {amount: 900k} → totalDebt=0

---

## 📤 OUTPUT — Báo Opus qua TASK_LOG

Append vào `orchestrator-ceo/ceos/c1-commerce/TASK-LOG-20260522.md`:

```markdown
## [C1 → OPUS] [KẾT_QUẢ] [ID: C1-W2.8-FULL-22052026]
- Wave 2.8 = 5 lỗi modal Thanh toán POS (A QR + B Ghi nợ + C Glass alert + D Auto-fill + E ADR)
- Migration: 0230 branch_bank_accounts, 0231 customer_debt_transactions
- Files NEW BE: [list]
- Files NEW FE: [list]
- File MODIFIED: materials/page.tsx (block: payment methods, QR display, shipping receiver, alert→GlassAlertDialog)
- Test cases: [3/3 pass cho Lỗi B]
- ADR: docs/adr/<NN>-shipping-integration-provider.md (Lỗi E — chờ Letri quyết)
- Commit hash: <hash>
- Branch: n8n/005-wecha-pos-zalo-keypos
- Push origin: ✅
- TSC + Build: PASS
- Sẵn sàng gom batch deploy
```

C1 TỰ QUYẾT: dispatch nhiều worker song song (file isolation tốt giữa BE module mới + FE block khác nhau). Tham vấn C2/C4/C6 nếu cần — qua chat hoặc poll TASK_LOG. BLOCK → tạo `ESCALATION-C1-W2.8-<lý do>.md`.

---

## 🔗 Cross-ref

- Schema customers (creditLimit/totalDebt đã verify): `apps/api/src/database/schema/customers.ts`
- Pattern customer-groups (làm mẫu cho 2 module mới): `apps/api/src/modules/customer-groups/`
- materials/page.tsx HEAD `5c802a0` sau Wave 2.7 (Card+Cart+Lưu nháp+Nguồn KH đã fix)
- Permission JSONB pattern (đã verify W5): migration 0229 + 0171
- Memory rule W18: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_no_native_confirm_alert_prompt.md`
- Rule audit: `.claude/rules/11-logging-observability.md`
- Rule money: `.claude/rules/03-database-drizzle.md`

— Opus, 22/5/2026 15:00
