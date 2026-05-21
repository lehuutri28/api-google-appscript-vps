# 🔴 NHẮC C11 — FIX 3 BUG NÚT trang `/admin/customers` NGAY

**Ngày**: 21/5/2026 15:40
**Trigger**: Letri click LIVE prod `/admin/customers` (C11 Wave 11 Phase D commit `6e3da1a`) — 3 BUG nút cùng lúc, ép em "rule code từng nút"
**Mức**: 🔴 P0 — User THẤY NGAY, không click được tính năng cơ bản

---

## 🐛 3 BUG cụ thể Letri báo

### Bug 1 — Nút **Excel** click → LỖI (tab trắng/404)

**File**: `apps/web/src/app/(dashboard)/admin/customers/page.tsx` line 245-250

```typescript
// SAI (placeholder):
const handleExcelExport = () => {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  window.open(`/api/customers/export?${params}`, '_blank');  // ❌ Endpoint chưa wire BE
};
```

**Fix**:
1. Verify endpoint BE `/api/customers/export` đã có chưa:
   ```bash
   grep -rE "@Get.*export|export.*Customer" apps/api/src/modules/customers/
   ```
2. Nếu CHƯA → spawn worker BE bổ sung (~15K, 30p):
   ```typescript
   // apps/api/src/modules/customers/customers.controller.ts
   @Get('export')
   @RequirePermission('customers.view')
   async export(@Query() q: ExportFilter, @Res() res, @Req() req) {
     const buffer = await this.service.exportExcel(req.user.tenantId, q);
     res.set({
       'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
       'Content-Disposition': `attachment; filename="khach-hang-${Date.now()}.xlsx"`,
     });
     res.send(buffer);
   }
   ```
3. **Fix FE** dùng `<a href={url} download>` thay vì `window.open` (tránh popup blocker):
   ```tsx
   <a href={`/api/customers/export?${params}`} download className="btn-glass">
     Excel
   </a>
   ```

### Bug 2 — Nút **Tiện ích ▾** chỉ hiện 1 ô chọn

**File**: `apps/web/src/components/customers/CustomerToolbar.tsx`

**Fix**: Tiện ích dropdown PHẢI có ≥ 5 option:
```tsx
<DropdownMenu>
  <DropdownMenuTrigger>
    <button className="btn-glass">Tiện ích ▾</button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={onColumnSettings}>⚙️ Tuỳ chỉnh cột</DropdownMenuItem>
    <DropdownMenuItem onClick={onPrint}>🖨 In danh sách</DropdownMenuItem>
    <DropdownMenuItem onClick={onPdfExport}>📄 Xuất PDF</DropdownMenuItem>
    <DropdownMenuItem onClick={onCsvExport}>📊 Xuất CSV</DropdownMenuItem>
    <DropdownMenuItem onClick={onClipboardCopy}>📋 Copy danh sách</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem onClick={onShowGuide}>❓ Hướng dẫn</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### Bug 3 — Nút **+ Thêm** popup ẩn DƯỚI card bảng

**File**: `customers/page.tsx` line 413-471

**Nguyên nhân**: Form thêm KH dùng inline `{showForm && (<div className="glass-card p-5 mb-4">...form...</div>)}` — render giữa Toolbar và bảng → cuộn xuống mới thấy + bị overlap dropdown Tiện ích/Excel.

**Fix BẮT BUỘC**: Chuyển sang Modal full-screen với z-index 50:
```tsx
{showForm && (
  <Dialog open={showForm} onOpenChange={(o) => !o && setShowForm(false)}>
    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto z-50">
      <DialogHeader>
        <DialogTitle>{editingId ? '✏️ Sửa khách hàng' : '➕ Thêm khách hàng mới'}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        {/* ... 36 trường MISA 4 tab: Cơ bản / Liên hệ / Thuế / Công nợ ... */}
      </DialogBody>
      <DialogFooter>
        <Button variant="outline" onClick={() => setShowForm(false)}>Huỷ</Button>
        <Button onClick={handleSave} disabled={!form.fullName || saving}>
          {saving ? '⏳ Đang lưu...' : (editingId ? '💾 Cập nhật' : '➕ Tạo mới')}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}
```

→ Z-index 50 cao hơn Toolbar/card bảng → KHÔNG bị che.

---

## 📋 BẮT BUỘC TUÂN — CHECKLIST 10 ĐIỂM trước commit

Em vừa cập nhật memory rule `feedback_test_each_button_before_deploy.md` ⭐⭐⭐⭐⭐ thêm 10 checklist BẮT BUỘC mỗi trang FE:

```
☐ 1. DevTools Console → click TẤT CẢ button → 0 error/warning
☐ 2. Mỗi button có phản hồi visible (toast/modal/navigate/loading) — KHÔNG silent
☐ 3. Mỗi dropdown ▾ mở phải có ≥ 2 option (KHÔNG hiện 1 ô trống)
☐ 4. Modal/Popup z-index cao hơn card bảng + sidebar
☐ 5. Excel/PDF export click → DOWNLOAD file thật (KHÔNG tab trắng)
☐ 6. Form submit validate FE — KHÔNG cho submit thiếu required
☐ 7. Loading state có Skeleton (KHÔNG để màn trắng)
☐ 8. Empty state có icon + text + CTA
☐ 9. Nút "Lưu" disable khi đang submit (chống double-click)
☐ 10. Responsive 375/768/1920 — KHÔNG vỡ
```

→ C11 paste checklist vào TASK-LOG SAU khi fix + verify từng dòng.

---

## ⏰ ETA

1 worker FE Sonnet, ~25K token, **45p**:
- Fix Bug 1: Excel export (verify BE + dùng `<a download>`)
- Fix Bug 2: Tiện ích dropdown 5 option
- Fix Bug 3: Chuyển form inline → Modal full-screen z-50

**Acceptance**:
- Click Excel → download file `khach-hang-*.xlsx` thật
- Click Tiện ích ▾ → dropdown 5 option
- Click + Thêm → Modal full-screen hiện CHÍNH GIỮA màn hình, z-index trên card

---

## 🎖️ Bonus DUYỆT: C11 W4-Phase E2 bổ sung Excel format thật

C11 đã có commit `b1644b6` "Wave 11 Phase E — FE Excel template 36 cột". Nhưng đó là **template Excel rỗng để user tải về** (download template). Còn endpoint **export data thật** (`/api/customers/export?filter=...`) thì CHƯA wire → đó là Bug 1.

→ C11 phải bổ sung **endpoint BE `/api/customers/export`** + service `exportExcel(tenantId, filter)`:
- Query customers theo filter
- Generate XLSX với 36 cột MISA
- Stream về client

---

## 📞 BÁO CEO ERP

C11 commit local → tsc PASS → CEO ERP gộp Batch 2.5 deploy cùng C6 Wave 15 + C16 master-data + C2 + C4 + C5 + C10.

— CEO ERP, 21/5/2026 15:40 sau Letri ép "code từng nút"
