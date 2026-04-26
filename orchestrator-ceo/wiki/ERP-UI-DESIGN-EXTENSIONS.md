# ERP UI DESIGN EXTENSIONS — 8 Patterns

> Bổ sung 8 UI pattern **ERP-specific** cho hệ thống Quản Lý F&B Wecha — **KHÔNG lặp** với file base `lms-ui-design-system.md` (sections 1-41).
> Các pattern dưới được sử dụng trực tiếp cho RBAC, Dashboard, Position Management, Invoice UI, v.v.

---

## 1. MODAL HEADER GRADIENT GREEN

**Hình mẫu:** Modal "Sửa Chức Vụ — Sếp Tổng" có header với gradient xanh lá, icon action, nút X đóng.

```html
<div class="modal-overlay" id="editPosModal" onclick="if(event.target===this)this.remove()">
  <div class="modal">
    <div class="modal-header-gradient">
      <div style="display:flex;align-items:center;gap:10px">
        <i class="mdi mdi-pencil" style="font-size:18px"></i>
        <h3>Sửa Chức Vụ</h3>
      </div>
      <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
        <i class="mdi mdi-close"></i>
      </button>
    </div>
    <div class="modal-body">
      <!-- Form content -->
    </div>
  </div>
</div>

<style>
.modal-header-gradient {
  background: linear-gradient(135deg, #2E8B57 0%, #1a6b3a 100%);
  color: #fff;
  padding: 16px 20px;
  border-radius: 16px 16px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}
.modal-header-gradient h3 {
  margin: 0;
  font-size: 15px;
  color: #fff;
}
</style>
```

**Ghi chú:** Gradient xanh lá (#2E8B57 → #1a6b3a) dùng cho action modal (edit/create). Icon + title flex row căn giữa.

---

## 2. BADGE CHIP MÃ CODE (CV001, ND027, Q001, SL014...)

**Hình mẫu:** Cột "Mã" trong table hiển thị chip monospace, nền tối nhẹ, border subtle, màu gold light.

```html
<td>
  <span class="badge-code">CV001</span>
</td>
<td>
  <span class="badge-code">ND027</span>
</td>
<td>
  <span class="badge-code">Q001</span>
</td>

<style>
.badge-code {
  font-family: 'Courier New', monospace;
  font-size: 10px;
  background: rgba(255,255,255,.06);
  border: 1px solid rgba(255,255,255,.12);
  padding: 3px 8px;
  border-radius: 6px;
  color: var(--brand-gold-light, #FFC107);
  letter-spacing: .3px;
  display: inline-block;
  font-weight: 600;
}
</style>
```

**Ghi chú:** Chip code ngắn gọn, dễ scan trong bảng. Màu gold-light để nổi bật trên kính.

---

## 3. PERMISSION CHIP OVERFLOW "+N"

**Hình mẫu:** Cột "QUYỀN HẠN" trong table Chức Vụ: "Q001 Q002 Q003... +11" — nhiều chip xếp ngang, quá 7 chip wrap thành "+N".

```html
<td>
  <div class="perm-chip-group">
    <span class="perm-chip">Q001</span>
    <span class="perm-chip">Q002</span>
    <span class="perm-chip">Q003</span>
    <span class="perm-chip">Q004</span>
    <span class="perm-chip">Q005</span>
    <span class="perm-chip">Q006</span>
    <span class="perm-chip">Q007</span>
    <span class="perm-chip-overflow">+11</span>
  </div>
</td>

<style>
.perm-chip-group {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
}
.perm-chip {
  font-family: monospace;
  font-size: 9px;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.10);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--brand-gold-light, #FFC107);
  letter-spacing: .2px;
  white-space: nowrap;
}
.perm-chip-overflow {
  font-size: 9px;
  background: rgba(212,163,115,.18);
  border: 1px solid rgba(212,163,115,.35);
  padding: 2px 6px;
  border-radius: 12px;
  color: var(--brand-gold, #D4A373);
  font-weight: 600;
  white-space: nowrap;
}
</style>

<script>
// Mini helper: limit chip display to N, show +overflow
function limitPermChips(container, maxShow = 7) {
  const chips = Array.from(container.querySelectorAll('.perm-chip'));
  const overflow = chips.length - maxShow;
  chips.forEach((c, i) => {
    c.style.display = i < maxShow ? '' : 'none';
  });
  if (overflow > 0) {
    const overflowEl = container.querySelector('.perm-chip-overflow');
    if (overflowEl) overflowEl.textContent = `+${overflow}`;
  }
}
// Gọi: limitPermChips(document.querySelector('.perm-chip-group'));
</script>
```

**Ghi chú:** Giới hạn 7 chip, phần còn lại thành "+N". Hover "+N" có thể show tooltip danh sách đầy đủ.

---

## 4. STAT CARD VỚI ICON TINTED BG CIRCLE

**Hình mẫu:** Dashboard stat card "64 Tổng Học Sinh" có icon trong circle tinted matching màu icon.

```html
<div class="stat-card-with-icon">
  <div class="stat-icon-tinted" style="--icon-color: #4CAF50">
    <i class="mdi mdi-account-multiple" style="color: rgba(76,175,80,.9)"></i>
  </div>
  <div>
    <div class="stat-label">Tổng Học Sinh</div>
    <div class="stat-number">64</div>
  </div>
</div>

<div class="stat-card-with-icon">
  <div class="stat-icon-tinted" style="--icon-color: #FFC107">
    <i class="mdi mdi-cash" style="color: rgba(251,191,36,.9)"></i>
  </div>
  <div>
    <div class="stat-label">Tổng Doanh Thu</div>
    <div class="stat-number">12.5M</div>
  </div>
</div>

<div class="stat-card-with-icon">
  <div class="stat-icon-tinted" style="--icon-color: #E91E63">
    <i class="mdi mdi-alert-circle" style="color: rgba(233,30,99,.9)"></i>
  </div>
  <div>
    <div class="stat-label">Cảnh Báo</div>
    <div class="stat-number">3</div>
  </div>
</div>

<style>
.stat-card-with-icon {
  display: flex;
  gap: 14px;
  align-items: center;
  background: var(--glass-bg);
  backdrop-filter: var(--glass-effect);
  border: var(--glass-border);
  border-radius: 16px;
  padding: 16px;
}
.stat-icon-tinted {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(76,175,80,.15);
  border: 1px solid rgba(76,175,80,.25);
  display: flex;
  align-items: center;
  justify-content: center;
}
.stat-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: .5px;
  color: var(--text-muted);
  margin-bottom: 4px;
  font-weight: 600;
}
.stat-number {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
}
</style>
```

**Ghi chú:** Icon trong circle tinted — 5 variant: green (xanh), gold (vàng), red (đỏ), blue (xanh dương), purple (tím). Tint bg = 15% opacity màu icon.

---

## 5. SIDEBAR NESTED GROUP VỚI SECTION DIVIDER

**Hình mẫu:** Sidebar nav chia thành 4 group: "THI & CHỨNG CHỈ" / "HỆ THỐNG" / "RBAC / TÀI KHOẢN" / "KẾ TOÁN", mỗi group có heading separator.

```html
<nav class="sidebar-nav">
  <!-- Group 1 -->
  <div class="nav-section-divider">THI & CHỨNG CHỈ</div>
  <a href="#" class="nav-link">
    <i class="mdi mdi-pencil-outline"></i> Đề Thi
  </a>
  <a href="#" class="nav-link">
    <i class="mdi mdi-certificate"></i> Chứng Chỉ
  </a>

  <!-- Group 2 -->
  <div class="nav-section-divider">HỆ THỐNG</div>
  <a href="#" class="nav-link">
    <i class="mdi mdi-cog-outline"></i> Cấu Hình
  </a>
  <a href="#" class="nav-link">
    <i class="mdi mdi-database"></i> Sao Lưu
  </a>

  <!-- Group 3 -->
  <div class="nav-section-divider">RBAC / TÀI KHOẢN</div>
  <a href="#" class="nav-link">
    <i class="mdi mdi-shield-account-outline"></i> Chức Vụ & Quyền
  </a>
  <a href="#" class="nav-link">
    <i class="mdi mdi-account-tie"></i> Người Dùng
  </a>

  <!-- Group 4 -->
  <div class="nav-section-divider">KẾ TOÁN</div>
  <a href="#" class="nav-link">
    <i class="mdi mdi-receipt"></i> Hoá Đơn
  </a>
  <a href="#" class="nav-link">
    <i class="mdi mdi-cash-register"></i> Thanh Toán
  </a>
</nav>

<style>
.nav-section-divider {
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: rgba(212,163,115,.5);
  padding: 18px 14px 6px;
  font-weight: 600;
  margin-top: 8px;
}
</style>
```

**Ghi chú:** Section divider là label uppercase nhẹ (gold-light mờ), không clickable. Giống group label Figma. Tạo visual hierarchy trong sidebar.

---

## 6. PERMISSION CHECKBOX GROUPED BY MODULE

**Hình mẫu:** Modal Sửa Chức Vụ: list permission chia heading module "HỌC SINH" / "TÀI CHÍNH" / "HỌC TẬP", mỗi group checkbox.

```html
<div class="perm-group">
  <div class="perm-group-title">HỌC SINH</div>
  <div class="perm-checkbox-row">
    <div class="perm-checkbox-item" data-checked="false">
      <div class="checkbox-custom"></div>
      <label>Q001 — Xem Danh Sách</label>
    </div>
    <div class="perm-checkbox-item" data-checked="false">
      <div class="checkbox-custom"></div>
      <label>Q002 — Thêm Mới</label>
    </div>
    <div class="perm-checkbox-item" data-checked="true">
      <div class="checkbox-custom"></div>
      <label>Q003 — Sửa Thông Tin</label>
    </div>
  </div>
</div>

<div class="perm-group">
  <div class="perm-group-title">TÀI CHÍNH</div>
  <div class="perm-checkbox-row">
    <div class="perm-checkbox-item" data-checked="false">
      <div class="checkbox-custom"></div>
      <label>Q005 — Xem Hoá Đơn</label>
    </div>
    <div class="perm-checkbox-item" data-checked="false">
      <div class="checkbox-custom"></div>
      <label>Q006 — Lập Hoá Đơn</label>
    </div>
    <div class="perm-checkbox-item" data-checked="false">
      <div class="checkbox-custom"></div>
      <label>Q007 — Duyệt Thanh Toán</label>
    </div>
  </div>
</div>

<style>
.perm-group {
  margin-bottom: 20px;
}
.perm-group-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: rgba(74,222,128,.9);
  margin-bottom: 10px;
  padding-left: 2px;
  letter-spacing: .5px;
}
.perm-checkbox-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.perm-checkbox-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(255,255,255,.10);
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all .15s;
}
.perm-checkbox-item:hover {
  background: rgba(255,255,255,.08);
}
.perm-checkbox-item[data-checked="true"] {
  background: rgba(74,222,128,.12);
  border-color: rgba(74,222,128,.4);
}
.checkbox-custom {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: rgba(96,165,250,.15);
  border: 1px solid rgba(96,165,250,.35);
  display: flex;
  align-items: center;
  justify-content: center;
}
.perm-checkbox-item[data-checked="true"] .checkbox-custom {
  background: rgba(74,222,128,.3);
  border-color: rgba(74,222,128,.6);
}
.perm-checkbox-item[data-checked="true"] .checkbox-custom::before {
  content: '✓';
  color: rgba(74,222,128,.95);
  font-size: 10px;
  font-weight: 700;
}
.perm-checkbox-item label {
  font-size: 12px;
  color: var(--text-primary);
  cursor: pointer;
  margin: 0;
  font-weight: normal;
  text-transform: none;
}
</style>
```

**Ghi chú:** Group title xanh lá (success color), checkbox item hover → bg nhẹ hơn, checked → green tint. Label không uppercase (khác group title).

---

## 7. TABLE ROW HOVER GOLD GLOW + BORDER UNDERLINE

**Hình mẫu:** Table row hover có glow vàng + border-bottom gold sáng hơn, transition smooth.

```html
<table class="data-table">
  <thead>
    <tr>
      <th>Mã Chức Vụ</th>
      <th>Tên Chức Vụ</th>
      <th>Người Dùng</th>
      <th></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><span class="badge-code">CV001</span></td>
      <td>Sếp Tổng</td>
      <td>Nguyễn Văn A</td>
      <td><button class="btn-table-action"><i class="mdi mdi-pencil"></i></button></td>
    </tr>
  </tbody>
</table>

<style>
.data-table tbody tr {
  transition: all .15s ease;
}
.data-table tbody tr:hover {
  background: rgba(212,163,115,.08);
  box-shadow: inset 0 -2px 0 rgba(212,163,115,.35);
}
</style>
```

**Ghi chú:** Box-shadow inset tạo underline gold sáng. Hover bg = gold 8% opacity. Transition .15s smooth.

---

## 8. PAGE TITLE VỚI ICON GOLD + DROP-SHADOW

**Hình mẫu:** "🛡️ Chức Vụ & Quyền" có icon MDI trước title, title gold-light #FFC107, size 17px, icon có drop-shadow subtle.

```html
<div class="page-title-with-icon">
  <i class="mdi mdi-shield-account-outline"></i>
  <h2>Chức Vụ & Quyền</h2>
</div>

<style>
.page-title-with-icon {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}
.page-title-with-icon h2 {
  font-size: 17px;
  font-weight: 700;
  color: var(--brand-gold-light, #FFC107);
  margin: 0;
}
.page-title-with-icon i {
  font-size: 22px;
  color: rgba(251,191,36,.95);
  filter: drop-shadow(0 2px 4px rgba(251,191,36,.3));
}
</style>
```

**Ghi chú:** Icon màu gold-light, drop-shadow nhẹ tạo depth. Title cũng gold-light. Size 17px follow heading h2 font size chuẩn.

---

## 9. BONUS — ACTION BUTTON ICON-ONLY TRÊN TABLE ROW

**Hình mẫu:** Cột "Thao tác" có button icon (edit/view/delete) với bg subtle, hover làm sáng.

```html
<td style="white-space: nowrap; gap: 4px; display: flex;">
  <button class="btn-table-action" title="Sửa">
    <i class="mdi mdi-pencil"></i>
  </button>
  <button class="btn-table-action" title="Xem">
    <i class="mdi mdi-eye-outline"></i>
  </button>
  <button class="btn-table-action btn-table-action-danger" title="Xoá">
    <i class="mdi mdi-delete"></i>
  </button>
</td>

<style>
.btn-table-action {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.12);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all .15s;
  flex-shrink: 0;
}
.btn-table-action:hover {
  background: rgba(255,255,255,.10);
  color: var(--text-primary);
}
.btn-table-action-danger {
  background: rgba(248,113,113,.15);
  border-color: rgba(248,113,113,.35);
  color: rgba(248,113,113,.95);
}
.btn-table-action-danger:hover {
  background: rgba(248,113,113,.25);
  border-color: rgba(248,113,113,.5);
}
</style>
```

**Ghi chú:** Icon button 32x32, border subtle, hover bg nhẹ hơn. Danger variant đỏ. Transition .15s smooth.

---

## 10. BONUS — EMPTY STATE CHO TABLE

**Hình mẫu:** Khi bảng rỗng, hiển thị icon lớn + message thân thiện + nút CTA.

```html
<div class="empty-state">
  <i class="mdi mdi-inbox-outline" style="font-size: 56px; color: rgba(212,163,115,.4); margin-bottom: 16px; display: block;"></i>
  <div class="empty-state-message">Chưa có Chức Vụ nào</div>
  <div class="empty-state-subtitle">Tạo chức vụ mới để bắt đầu quản lý quyền hạn.</div>
  <button class="btn btn-primary" style="margin-top: 16px;">
    <i class="mdi mdi-plus"></i> Thêm Chức Vụ
  </button>
</div>

<style>
.empty-state {
  padding: 48px 24px;
  text-align: center;
  background: rgba(255,255,255,.04);
  border: 1px dashed rgba(255,255,255,.15);
  border-radius: 16px;
}
.empty-state-message {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 6px;
}
.empty-state-subtitle {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 8px;
}
</style>
```

**Ghi chú:** Icon lớn 56px gold mờ, message + subtitle nhẹ, nút CTA primary xanh lá. Border dashed để thể hiện empty state.

---

## 11. REFERENCE

**File base (80% design system đã xong):**
- `/Users/letri/Projects/erp-project/claude/skills/lms-ui-design-system.md` — sections 1-41 (sections 1-31 là nền tảng, 32-41 mobile + common mistakes)

**Hình mẫu UI từ session orchestrator (CEO xem khi mở session):**
- Screenshot "Chức Vụ & Quyền" — modal gradient green + badge code + permission overflow
- Screenshot "Dashboard Stats" — icon tinted bg circle card
- Screenshot "Sidebar nav" — section divider group
- Screenshot "Permission modal" — checkbox grouped by module
- Screenshot "Invoice table" — row hover gold glow + action button

**Rule bất biến (KHÔNG được vi phạm):**
- `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/CONTEXT-PACK-INVARIANT-RULES.md`

**Mobile responsive rules (bắt buộc check trước commit):**
- `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/UI-MOBILE-RULES.md`

---

> **Cập nhật:** 2026-04-20 — File bổ sung 8 pattern ERP UI + 2 bonus pattern.
> **Dùng với:** CEO C1-C7 copy snippet vào trang, C9 audit theo checklist mobile-safe.

