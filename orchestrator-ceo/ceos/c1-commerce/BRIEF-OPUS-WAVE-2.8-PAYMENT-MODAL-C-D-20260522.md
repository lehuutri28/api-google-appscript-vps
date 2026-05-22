# [Opus → C1 Commerce] BRIEF Wave 2.8 — Sửa 2 lỗi modal Thanh toán POS

**Từ**: Opus CEO ERP
**Đến**: C1 Commerce
**Ngày**: 22/5/2026 14:50
**Priority**: P1 (Letri phản ánh trực tiếp screenshot)
**ETA mong muốn**: 30-45 phút
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (HEAD `5c802a0`)
**Migration reserve cho em (nếu cần)**: 0232 (0227-0231 đã reserve cho W4/W5/W6 wave khác)

---

## 🎯 BỐI CẢNH

Letri vừa screenshot 2 lỗi trên modal Thanh toán POS Bán hàng B2B (`/pos/materials` → bấm THANH TOÁN):

### Lỗi C — Card cảnh báo "Lỗi: SP đã ngừng" vẫn NATIVE popup trắng
- Vị trí: khi tạo đơn có SP `lifecycleStatus !== 'active'` hoặc soft-deleted
- Hiện code dùng `alert('...')` JavaScript native — popup trắng iOS/Mac, vi phạm rule **W18 Glass UI** (`feedback_no_native_confirm_alert_prompt.md` ⭐⭐⭐⭐⭐⭐)
- Letri screenshot: "Lỗi: Sản phẩm 'Bột làm kem sữa chua - hàng mẫu' đã ngừng từ 2026-04-27 · | BULK SOFT-DELETE 2026-04-27 16:14: clean trước re-import 108 TP đúng (Letri OK)"

### Lỗi D — "Giao hàng" chưa auto-fill từ KH đã chọn
- Khi NV tick **"Giao hàng"** + đã có `selectedCustomer` → 3 ô (Người nhận / SĐT nhận / Địa chỉ giao) hiện TRỐNG
- Letri muốn: auto-fill từ `selectedCustomer.fullName`, `selectedCustomer.phone`, `selectedCustomer.address` 
- Phải có nút **"👤 Người khác — điền tay"** để override (giao cho người thân khách / địa chỉ khác)

---

## 📋 SCOPE FILE

| File | Hành động |
|---|---|
| `claude/pos-system/apps/web/src/app/(dashboard)/pos/materials/page.tsx` | Edit 2 block (CHỈ — KHÔNG đụng AddCustomerModal/Card grid/Cart) |

### Block sửa Lỗi C — Glass alert thay native
Grep `alert(` trong file → có 2 chỗ:
- Line ~880: `alert('Vui lòng chọn khách hàng trước khi tạo đơn khách đặt');`
- Line ~900: `alert('❌ Không thể tạo đơn khách đặt: ' + ...);`

Còn 1 chỗ KHÁC trong materials/page.tsx hoặc shared utility — verify bằng grep toàn file. Letri screenshot popup "Lỗi: SP đã ngừng" → có thể từ BE response → FE handle bằng alert. Tìm chỗ catch error trong handler THANH TOÁN (showPayment modal submit).

**Cách fix**:
- Import `GlassAlertDialog` (W18 component, kiểm tra `apps/web/src/components/ui/`)
- Nếu CHƯA có → coordinate với C6 Platform request build (xem BRIEF C6)
- Thay tất cả `alert(...)` thành `setAlertMessage(...)` + render `<GlassAlertDialog open={!!alertMessage} message={alertMessage} onClose={() => setAlertMessage('')} variant="error" />`

### Block sửa Lỗi D — Auto-fill người nhận
Tìm state `receiverName, receiverPhone, shippingAddress` + JSX form Giao hàng (sau khi tick `orderType === 'delivery'`).

Logic:
```typescript
// Khi user toggle orderType='delivery' VÀ có selectedCustomer
useEffect(() => {
  if (orderType === 'delivery' && selectedCustomer && !receiverName && !receiverPhone) {
    setReceiverName(selectedCustomer.fullName || '');
    setReceiverPhone(selectedCustomer.phone || '');
    setShippingAddress(selectedCustomer.address || '');
  }
}, [orderType, selectedCustomer]);

// State mới
const [receiverFromCustomer, setReceiverFromCustomer] = useState(true);
```

UI: cạnh group "Người nhận / SĐT" thêm 2 nút radio Glass:
- 📋 **Dùng KH đã chọn** (default — fill từ selectedCustomer, disabled 3 input)
- ✏️ **Người khác — điền tay** (clear 3 input, enable nhập)

Nếu KHÔNG có selectedCustomer → ẩn nút radio, hiện luôn 3 input trắng cho NV gõ tay.

---

## 🚨 RULES CỨNG (10 CẤM + Memory Rules)

1. **KHÔNG `window.confirm/alert/prompt` native** — bắt buộc Glass UI (rule W18)
2. **KHÔNG `git reset --hard`** — dùng `git revert` (memory `feedback_no_git_reset_hard`)
3. **KHÔNG `git add .` / `git add -A`** — add file cụ thể (memory `feedback_git_add_specific_files_only`)
4. KHÔNG sửa block AddCustomerModal (line 158-363) — W5 vừa fix
5. KHÔNG sửa Card grid (line 1027-1080) — W23 vừa fix
6. KHÔNG sửa Cart % input (line 776-820) — W23 vừa fix
7. KHÔNG `setTimeout(fn, > 24 days)` — Node cap về 1ms
8. KHÔNG `scp` full .env
9. KHÔNG comment `#` inline trong lệnh paste
10. KHÔNG bịa tên component — verify path `apps/web/src/components/ui/` trước import

---

## ✅ TỰ VERIFY TRƯỚC COMMIT

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
pnpm tsc --noEmit -p apps/web 2>&1 | tail -5    # PASS 0 error
pnpm --filter web build 2>&1 | tail -10          # PASS Compiled successfully
git status --short                                # chỉ 1 file: materials/page.tsx
```

---

## 📤 OUTPUT — Báo Opus qua TASK_LOG

Tạo entry trong `orchestrator-ceo/ceos/c1-commerce/TASK-LOG-20260522.md` cuối file:

```markdown
## [C1 → OPUS] [KẾT_QUẢ] [ID: C1-W2.8-CD-22052026]
- Việc: Wave 2.8 lỗi C (Glass alert) + D (auto-fill người nhận)
- Files modified: materials/page.tsx (lines: X-Y replace alert(), Z auto-fill effect, W-V UI radio người nhận)
- TSC: PASS / Build: PASS
- Commit hash: <hash>
- Branch: n8n/005-wecha-pos-zalo-keypos
- Push origin: ✅
- Sẵn sàng gom batch deploy Wave 2.8
```

C1 TỰ QUYẾT: dispatch worker-sonnet/haiku cho code hoặc tự code. KHÔNG cần xin Opus duyệt giữa chừng. Đụng vấn đề BLOCK → tạo file `ESCALATION-C1-W2.8-<lý do>.md`.

---

## 🔗 Cross-ref
- File code: `claude/pos-system/apps/web/src/app/(dashboard)/pos/materials/page.tsx`
- HEAD branch: `5c802a0` (Wave 2.7 vừa commit, push origin)
- Component Glass: kiểm tra `apps/web/src/components/ui/Glass*Dialog.tsx`
- Memory rule W18: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/feedback_no_native_confirm_alert_prompt.md`

— Opus, 22/5/2026 14:50
