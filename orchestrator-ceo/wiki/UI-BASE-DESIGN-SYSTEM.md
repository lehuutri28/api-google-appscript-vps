# 🎨 LMS UI DESIGN SYSTEM — Glass Morphism

> Hướng dẫn xây dựng giao diện cho hệ thống Quản Lý Học Sinh (Google Apps Script SPA).
> Áp dụng phong cách **Crystal Glass Morphism** — nền ảnh mờ, thẻ kính trong suốt, màu sắc nổi bật.

---

## 1. NỀN TRANG (Background)

```css
/* Body background — ảnh thực phẩm/pha chế làm nền */
background: url('https://phache.com.vn/upload/gallery/file-2026-04-01t153432-171.jpg')
            center/cover no-repeat fixed;

/* Lớp phủ tối nhẹ lên trên ảnh */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: 0;
  background: rgba(0,0,0,0.22);
}
```

> **Nguyên tắc:** Mọi nội dung đặt trên nền phải dùng glass card để nội dung nổi lên rõ ràng.

---

## 2. BIẾN MÀU (CSS Variables)

```css
:root {
  /* ── Glass Effect ─────────────────────────────── */
  --glass-bg:     rgba(255,255,255,0.10);
  --glass-effect: blur(28px) saturate(180%) brightness(1.08);
  --glass-border: 1px solid rgba(255,255,255,0.22);

  /* ── Background layers ───────────────────────── */
  --bg-card:      rgba(255,255,255,0.08);
  --bg-secondary: rgba(255,255,255,0.08);
  --bg-primary:   rgba(255,255,255,0.04);
  --bg-hover:     rgba(255,255,255,0.05);

  /* ── Text (opacity-based cho glass) ─────────── */
  --text-primary:   rgba(255,255,255,0.92);
  --text-secondary: rgba(255,255,255,0.70);
  --text-muted:     rgba(255,255,255,0.52);

  /* ── Brand Colors ────────────────────────────── */
  --primary:            #4CAF50;          /* Xanh lá */
  --brand-green:        #3A8F00;
  --brand-green-dark:   #2F6F00;
  --brand-brown:        #8B5E3C;          /* Nâu cà phê */
  --brand-gold:         #D4A373;          /* Vàng đất */
  --brand-gold-light:   #FFC107;
  --brand-navy:         #1a365d;

  /* ── Semantic Colors ─────────────────────────── */
  --success:  rgba(74,222,128,0.9);       /* Xanh thành công */
  --danger:   rgba(248,113,113,0.9);      /* Đỏ lỗi */
  --warning:  rgba(251,191,36,0.9);       /* Vàng cảnh báo */
  --info:     rgba(96,165,250,0.9);       /* Xanh info */
  --purple:   rgba(167,139,250,0.9);      /* Tím KPI */

  /* ── Shadow ──────────────────────────────────── */
  --shadow-soft:  0 10px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08);
  --shadow-hover: 0 20px 60px rgba(0,0,0,0.20);
  --radius-md:    12px;
}
```

---

## 3. GLASS CARD — Thẻ Kính Cơ Bản

```html
<div style="
  background: var(--glass-bg);
  backdrop-filter: var(--glass-effect);
  -webkit-backdrop-filter: var(--glass-effect);
  border: var(--glass-border);
  border-radius: 16px;
  padding: 20px 22px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.18);
">
  Nội dung thẻ kính
</div>
```

**KPI Card (thẻ số liệu lớn):**
```html
<div style="background:var(--glass-bg);backdrop-filter:var(--glass-effect);
  -webkit-backdrop-filter:var(--glass-effect);border:var(--glass-border);
  border-radius:16px;padding:20px 22px;display:flex;flex-direction:column;gap:6px;min-width:155px;flex:1">
  <div style="color:rgba(96,165,250,.9);font-size:11px;font-weight:700;
    text-transform:uppercase;letter-spacing:.6px">
    <i class="mdi mdi-account-plus-outline" style="font-size:15px"></i> Tiêu Đề
  </div>
  <div style="font-size:30px;font-weight:700;color:var(--text-primary);line-height:1.1">42</div>
  <div style="font-size:12px;color:var(--text-muted)">Phụ đề / giải thích</div>
</div>
```

> Màu icon KPI cards: **blue** `rgba(96,165,250,.9)` · **green** `rgba(74,222,128,.9)` · **purple** `rgba(167,139,250,.9)` · **gold** `rgba(251,191,36,.9)`

---

## 4. PAGE HEADER — Đầu Trang

```html
<div class="page-header">
  <h1><i class="mdi mdi-chart-line"></i> Tên Trang</h1>
  <div class="header-actions">
    <button class="btn btn-primary"><i class="mdi mdi-plus"></i> Thêm</button>
    <button class="btn btn-outline btn-sm"><i class="mdi mdi-refresh"></i> Làm mới</button>
  </div>
</div>
```

CSS đã có sẵn trong KieuDang.html — `position:sticky;top:0;z-index:100`, tiêu đề màu `var(--brand-gold-light)`.

---

## 5. NÚT BẤM (Buttons)

```html
<!-- Primary (xanh lá) -->
<button class="btn btn-primary"><i class="mdi mdi-check"></i> Lưu</button>

<!-- Outline (viền trắng mờ) -->
<button class="btn btn-outline"><i class="mdi mdi-pencil"></i> Sửa</button>

<!-- Danger (đỏ) -->
<button class="btn btn-danger"><i class="mdi mdi-delete"></i> Xoá</button>

<!-- Small -->
<button class="btn btn-outline btn-sm"><i class="mdi mdi-refresh"></i> Làm mới</button>

<!-- Icon only -->
<button class="btn btn-outline btn-icon"><i class="mdi mdi-eye-outline"></i></button>
```

**Màu inline (khi cần custom):**
```html
<!-- Pill button (dùng trong filter) -->
<button style="padding:5px 13px;border-radius:20px;
  border:1px solid rgba(96,165,250,.7);
  background:rgba(96,165,250,.18);
  color:rgba(96,165,250,.95);
  font-size:12px;font-weight:600;cursor:pointer">
  Active Pill
</button>

<button style="padding:5px 13px;border-radius:20px;
  border:1px solid rgba(255,255,255,.15);
  background:rgba(255,255,255,.05);
  color:var(--text-secondary);
  font-size:12px;font-weight:600;cursor:pointer">
  Inactive Pill
</button>
```

---

## 6. MODAL / POPUP

### 6.1 Dùng hệ thống có sẵn (openModal)

```html
<!-- HTML Structure -->
<div class="modal-overlay" id="myModal" onclick="if(event.target===this)closeModal('myModal')">
  <div class="modal"> <!-- max-width:600px mặc định -->
    <div class="modal-header">
      <h3><i class="mdi mdi-pencil"></i> Tiêu Đề Modal</h3>
      <button class="modal-close" onclick="closeModal('myModal')">
        <i class="mdi mdi-close"></i>
      </button>
    </div>
    <div class="modal-body">
      <!-- Nội dung form -->
    </div>
    <div class="modal-footer">
      <button class="btn btn-outline" onclick="closeModal('myModal')">Huỷ</button>
      <button class="btn btn-primary" onclick="saveForm()">Lưu</button>
    </div>
  </div>
</div>

<!-- JS: Mở/đóng -->
<script>
openModal('myModal');   // Hiện modal
closeModal('myModal');  // Ẩn modal
</script>
```

### 6.2 Modal động (tạo bằng JS — không cần HTML sẵn)

```javascript
function showMyPopup(data) {
  const old = document.getElementById('myPopupWrap');
  if (old) old.remove();

  const w = document.createElement('div');
  w.id = 'myPopupWrap';
  w.innerHTML = `
    <div class="modal-overlay" style="display:flex"
         onclick="if(event.target===this)this.parentNode.remove()">
      <div class="modal" style="max-width:720px;width:95%">
        <div class="modal-header">
          <h3><i class="mdi mdi-information"></i> Tiêu Đề</h3>
          <button class="modal-close"
            onclick="document.getElementById('myPopupWrap').remove()">
            <i class="mdi mdi-close"></i>
          </button>
        </div>
        <div class="modal-body">
          ${data.content}
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary"
            onclick="document.getElementById('myPopupWrap').remove()">
            Đóng
          </button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(w);
}
```

### 6.3 Full-screen Modal (slide/presentation)

```javascript
function showFullScreen(content) {
  const div = document.createElement('div');
  div.id = 'fullScreenModal';
  div.style.cssText = `
    position:fixed;inset:0;z-index:9999;opacity:0;
    transition:opacity .28s ease;
    display:flex;flex-direction:column;
    background:rgba(8,8,16,0.97);
    backdrop-filter:blur(32px);-webkit-backdrop-filter:blur(32px);
    overflow:hidden`;
  div.innerHTML = content;
  document.body.appendChild(div);
  requestAnimationFrame(() => { div.style.opacity = '1'; });
}

function closeFullScreen() {
  const m = document.getElementById('fullScreenModal');
  if (m) {
    m.style.opacity = '0';
    setTimeout(() => m.remove(), 300);
  }
}
```

---

## 7. CONFIRM DIALOG — Cảnh Báo Xoá

**BẮT BUỘC dùng `showConfirm()` — KHÔNG dùng `confirm()` native của browser.**

```javascript
// Cú pháp:
if (!(await showConfirm('🗑️ Tiêu Đề', 'Nội dung HTML <strong>in đậm</strong> được.'))) return;

// Ví dụ thực tế:
async function deleteItem(id, name) {
  if (!(await showConfirm(
    '🗑️ Xoá Bản Ghi',
    `Xác nhận xoá <strong>"${name}"</strong>?<br>
     <span style="color:rgba(248,113,113,.9)">Hành động không thể hoàn tác.</span>`
  ))) return;

  try {
    await API.call('deleteItem', id);
    showToast('Xoá thành công!');
    loadData();
  } catch(e) {
    showToast('Lỗi: ' + e.message, 'error');
  }
}
```

---

## 8. TOAST NOTIFICATION

```javascript
showToast('Lưu thành công!');                    // success (mặc định)
showToast('Có lỗi xảy ra', 'error');             // đỏ
showToast('Vui lòng kiểm tra lại', 'warning');   // vàng
showToast('Đang xử lý...', 'info');              // xanh
showToast('Thông báo quan trọng', 'info', 5000); // hiện 5 giây
```

---

## 9. LOADING

```javascript
showLoading('Đang tải dữ liệu...');  // Hiện full-page loader
hideLoading();                        // Ẩn loader
```

---

## 10. BADGE

```html
<span class="badge badge-primary">Đang học</span>    <!-- xanh lá -->
<span class="badge badge-success">Hoàn thành</span>  <!-- xanh đậm -->
<span class="badge badge-danger">Nghỉ học</span>     <!-- đỏ -->
<span class="badge badge-warning">Chờ xử lý</span>  <!-- vàng -->
<span class="badge badge-info">Chi nhánh HCM</span>  <!-- xanh dương -->
<span class="badge badge-secondary">Khác</span>      <!-- nâu -->
```

---

## 11. AVATAR

```html
<!-- Chữ cái đầu tên -->
<div class="avatar">N</div>

<!-- Có ảnh -->
<div class="avatar"><img src="url" alt="name"></div>

<!-- Avatar lớn -->
<div class="avatar avatar-lg">A</div>
```

---

## 12. BẢNG DỮ LIỆU (Table)

```html
<div style="overflow-x:auto">
  <table class="data-table">
    <thead>
      <tr>
        <th>Mã</th>
        <th>Họ Tên</th>
        <th>Chi Nhánh</th>
        <th>Trạng Thái</th>
        <th></th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>HS001</strong></td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="avatar">N</div>
            <strong>Nguyễn Văn A</strong>
          </div>
        </td>
        <td><span class="badge badge-info">HCM</span></td>
        <td><span class="badge badge-success">Đang học</span></td>
        <td style="white-space:nowrap">
          <button class="btn btn-outline btn-sm btn-icon"
            onclick="editItem('HS001')">
            <i class="mdi mdi-pencil"></i>
          </button>
          <button class="btn btn-danger btn-sm btn-icon"
            onclick="deleteItem('HS001','Nguyễn Văn A')">
            <i class="mdi mdi-delete"></i>
          </button>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

---

## 13. FORM

```html
<!-- Form row 2 cột -->
<div class="form-row">
  <div class="form-group">
    <label>Họ Tên <span class="required">*</span></label>
    <input type="text" class="form-control" id="hoTen" placeholder="Nhập họ tên...">
  </div>
  <div class="form-group">
    <label>Số Điện Thoại</label>
    <input type="text" class="form-control" id="sdt" placeholder="0901234567">
  </div>
</div>

<!-- Dropdown select -->
<div class="form-group">
  <label>Chi Nhánh</label>
  <select class="form-control" id="chiNhanh">
    <option value="">-- Chọn chi nhánh --</option>
    <option value="HCM">Hồ Chí Minh</option>
    <option value="HN">Hà Nội</option>
  </select>
</div>

<!-- Textarea -->
<div class="form-group">
  <label>Ghi Chú</label>
  <textarea class="form-control" id="ghiChu" rows="3"
    placeholder="Ghi chú tuỳ chọn..."></textarea>
</div>
```

---

## 14. TOOLBAR / BỘ LỌC

```html
<div class="toolbar">
  <!-- Ô tìm kiếm -->
  <div class="search-box">
    <i class="mdi mdi-magnify search-icon"></i>
    <input type="text" placeholder="Tìm kiếm..."
      oninput="filterTable(this.value)">
  </div>

  <!-- Dropdown lọc -->
  <select class="filter-select" onchange="filterByStatus(this.value)">
    <option value="">-- Tất cả trạng thái --</option>
    <option value="active">Đang học</option>
    <option value="inactive">Nghỉ học</option>
  </select>

  <!-- Nút action -->
  <button class="btn btn-primary" onclick="openAddModal()">
    <i class="mdi mdi-plus"></i> Thêm Mới
  </button>
</div>
```

---

## 15. ALERT / THÔNG BÁO NỘI TUYẾN

```html
<!-- Cảnh báo vàng -->
<div style="background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.4);
  border-radius:12px;padding:14px 18px;display:flex;gap:12px;align-items:flex-start;
  margin-bottom:20px">
  <i class="mdi mdi-alert-circle-outline"
    style="font-size:22px;color:rgba(251,191,36,.9);flex-shrink:0;margin-top:1px"></i>
  <div>
    <div style="font-size:14px;font-weight:700;color:rgba(251,191,36,.95);margin-bottom:4px">
      Tiêu đề cảnh báo
    </div>
    <div style="font-size:13px;color:var(--text-secondary);line-height:1.5">
      Nội dung mô tả chi tiết với <strong>chữ in đậm</strong>.
    </div>
  </div>
</div>

<!-- Info xanh -->
<div style="background:rgba(96,165,250,.1);border:1px solid rgba(96,165,250,.35);
  border-radius:12px;padding:14px 18px;display:flex;gap:10px;align-items:center">
  <i class="mdi mdi-information-outline"
    style="font-size:20px;color:rgba(96,165,250,.9)"></i>
  <span style="font-size:13px;color:var(--text-secondary)">Thông tin tham khảo.</span>
</div>

<!-- Success xanh lá -->
<div style="background:rgba(74,222,128,.1);border:1px solid rgba(74,222,128,.35);
  border-radius:12px;padding:12px 16px;display:flex;gap:10px;align-items:center">
  <i class="mdi mdi-check-circle-outline"
    style="font-size:20px;color:rgba(74,222,128,.9)"></i>
  <span style="font-size:13px;color:var(--text-secondary)">Dữ liệu đã được lưu.</span>
</div>
```

---

## 16. BADGE TĂNG/GIẢM (Trend Badge)

```html
<!-- Tăng: xanh lá -->
<span style="display:inline-flex;align-items:center;gap:3px;font-size:12px;
  font-weight:700;color:rgba(74,222,128,.9);background:rgba(74,222,128,.12);
  padding:2px 7px;border-radius:20px">
  <i class="mdi mdi-trending-up" style="font-size:12px"></i>+15%
</span>

<!-- Giảm: đỏ -->
<span style="display:inline-flex;align-items:center;gap:3px;font-size:12px;
  font-weight:700;color:rgba(248,113,113,.9);background:rgba(248,113,113,.12);
  padding:2px 7px;border-radius:20px">
  <i class="mdi mdi-trending-down" style="font-size:12px"></i>-8%
</span>
```

---

## 17. LOADING SPINNER INLINE (kính trong suốt)

```javascript
// Spinner overlay lên element có sẵn (không che toàn trang)
function showGlassSpinner(parentEl, message = 'Đang tải...') {
  const spin = document.createElement('div');
  spin.className = '_glassSpinner';
  spin.style.cssText = `position:absolute;inset:0;z-index:200;
    display:flex;align-items:center;justify-content:center;
    background:rgba(8,8,16,0.60);
    backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
    border-radius:inherit;transition:opacity .2s`;
  spin.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:16px;
      padding:28px 40px;background:rgba(255,255,255,0.08);
      border:var(--glass-border);border-radius:20px">
      <div style="position:relative;width:56px;height:56px">
        <div style="position:absolute;inset:0;border-radius:50%;
          border:2px solid rgba(255,255,255,.10)"></div>
        <div style="position:absolute;inset:0;border-radius:50%;border:2px solid transparent;
          border-top-color:rgba(255,255,255,.65);
          animation:_glSpin .75s linear infinite"></div>
      </div>
      <div style="font-size:13px;color:var(--text-secondary)">${message}</div>
    </div>
    <style>@keyframes _glSpin{to{transform:rotate(360deg)}}</style>`;
  parentEl.style.position = 'relative';
  parentEl.appendChild(spin);
  return spin; // trả về để remove sau
}
// Dùng: const s = showGlassSpinner(cardEl); ... s.remove();
```

---

## 18. CẤU TRÚC TRANG MỚI (Template)

```javascript
// Đăng ký trang mới vào SPA router
registerPage('ten-trang', async function(container) {

  // 1. Render khung HTML
  container.innerHTML = `
    <div class="page-header">
      <h1><i class="mdi mdi-icon-name"></i> Tên Trang</h1>
      <div class="header-actions">
        <button class="btn btn-primary" id="btnAdd">
          <i class="mdi mdi-plus"></i> Thêm
        </button>
      </div>
    </div>

    <!-- Thanh lọc -->
    <div class="toolbar">
      <div class="search-box" style="max-width:300px">
        <i class="mdi mdi-magnify search-icon"></i>
        <input type="text" id="search" placeholder="Tìm kiếm...">
      </div>
      <select class="filter-select" id="filterCN">
        <option value="">🏢 Tất cả chi nhánh</option>
      </select>
    </div>

    <!-- Nội dung chính -->
    <div id="mainContent">
      <div style="padding:32px;text-align:center;color:var(--text-muted)">
        <i class="mdi mdi-loading mdi-spin" style="font-size:28px"></i>
      </div>
    </div>`;

  // 2. Load data
  let data;
  try {
    data = await API.call('getMyData', {});
  } catch(e) {
    document.getElementById('mainContent').innerHTML =
      `<div style="padding:32px;text-align:center;color:rgba(248,113,113,.8)">
        <i class="mdi mdi-alert-circle" style="font-size:28px;display:block;margin-bottom:8px"></i>
        Lỗi: ${e.message}
      </div>`;
    return;
  }

  // 3. Render kết quả
  renderData(data);

  // 4. Gắn events
  document.getElementById('btnAdd').addEventListener('click', () => openAddModal());
  document.getElementById('search').addEventListener('input', e => filterData(e.target.value));
});
```

---

## 19. API CALL PATTERN

```javascript
// Gọi GAS function từ frontend
const data = await API.call('functionName', { param1: 'value', param2: 123 });

// Nhiều call song song
const [tvList, cnList, hsList] = await Promise.all([
  API.call('getTuVan', {}),
  API.call('getChiNhanh'),
  API.call('getHocSinh', {})
]);
```

---

## 20. ICONS (Material Design Icons)

Dùng prefix `mdi mdi-*`. Các icon thông dụng trong dự án:

```
Trang:       mdi-chart-line · mdi-account-tie · mdi-account-school
             mdi-book-open-variant · mdi-calendar-month · mdi-cash
Action:      mdi-plus · mdi-pencil · mdi-delete · mdi-refresh
             mdi-magnify · mdi-download · mdi-upload · mdi-eye-outline
Status:      mdi-check-circle · mdi-alert-circle · mdi-information
             mdi-trending-up · mdi-trending-down · mdi-alert
Navigation:  mdi-chevron-left · mdi-chevron-right · mdi-close
             mdi-arrow-left · mdi-arrow-right
```

---

## 21. RESPONSIVE PATTERN

```html
<!-- Grid cards tự xuống hàng -->
<div style="display:flex;flex-wrap:wrap;gap:14px">
  <!-- Cards sẽ tự co khi màn hình nhỏ -->
</div>

<!-- Grid 2 cột trên desktop, 1 cột mobile -->
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">
</div>

<!-- Bảng cuộn ngang trên mobile -->
<div style="overflow-x:auto">
  <table class="data-table">...</table>
</div>
```

---

## 22. QUICK REFERENCE — RGBA PALETTE

| Mục đích | Màu |
|---|---|
| Blue info / primary | `rgba(96,165,250,.9)` |
| Green success | `rgba(74,222,128,.9)` |
| Red danger | `rgba(248,113,113,.9)` |
| Yellow warning | `rgba(251,191,36,.9)` |
| Purple KPI | `rgba(167,139,250,.9)` |
| Glass bg nhẹ | `rgba(255,255,255,.04)` |
| Glass bg vừa | `rgba(255,255,255,.08)` |
| Glass bg đậm | `rgba(255,255,255,.12)` |
| Border kính | `rgba(255,255,255,.22)` |
| Text chính | `rgba(255,255,255,.92)` |
| Text phụ | `rgba(255,255,255,.70)` |
| Text mờ | `rgba(255,255,255,.52)` |

---

> **File gốc cần đọc khi cần chi tiết hơn:**
> - CSS: `KieuDang.html`
> - JS utils: `TienIchJS.html`
> - Router + registerPage: `SpaRouter.html`
> - Template trang: `SpaPages.html` → `createTablePage()`

---

## 23. FONT SIZE CHUẨN (F&B HRM)

```css
/* Body / table / input / select */
body, td, th, input, select, textarea { font-size: 12px; }

/* Mô tả nhỏ / subtitle / badge / legend */
small, .text-sm, .subtitle, .badge, .legend-item { font-size: 10px; }

/* Headings */
h1 { font-size: 20px; }
h2, .page-title { font-size: 17px; }
h3, .section-title { font-size: 14px; }
h4 { font-size: 13px; }

/* Table header: uppercase nhỏ */
th, .table-header { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; }

/* Labels form: uppercase nhỏ */
label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; }

/* Stat number lớn */
.stat-number { font-size: 24px; font-weight: 700; }
.stat-label { font-size: 10px; text-transform: uppercase; }
```

---

## 24. GLASS OPACITY CHUẨN (Layers)

```
Layer 0: Body overlay          rgba(0,0,0, 0.42)
Layer 1: Sidebar               rgba(6,6,18, 0.72) + blur(32px)
Layer 2: Header                rgba(8,8,20, 0.55) + blur(28px)
Layer 3: Section / Container   rgba(255,255,255, 0.03) + blur(12px)
Layer 4: Card                  rgba(255,255,255, 0.05) + blur(16px)
Layer 5: Card hover            rgba(255,255,255, 0.08)
Layer 6: Input / Select        rgba(255,255,255, 0.06) + blur(8px)
Layer 7: Input focus           rgba(255,255,255, 0.10)
Layer 8: Table header          rgba(255,255,255, 0.04)
Layer 9: Table row border      rgba(255,255,255, 0.04)
Layer 10: Badge bg             rgba(color, 0.15-0.20)
Layer 11: Button outline       rgba(255,255,255, 0.05)
Layer 12: Button hover         rgba(255,255,255, 0.10)
```

---

## 25. MENU SIDEBAR GLASS

```css
.sidebar {
  background: rgba(6,6,18,0.72);
  backdrop-filter: blur(32px) saturate(200%);
  border-right: 1px solid rgba(255,255,255,0.18);
}

.nav-link {
  font-size: 12px;
  padding: 9px 14px;
  border-radius: 10px;
  color: var(--text-secondary);      /* rgba(255,255,255,0.65) */
  border: 1px solid transparent;
}
.nav-link i { font-size: 14px; opacity: 0.7; }

.nav-link:hover {
  background: rgba(255,255,255,0.06);
  border-color: rgba(255,255,255,0.08);
  color: var(--text-primary);
  transform: translateX(2px);
}

.nav-item.active .nav-link {
  background: rgba(96,165,250,0.15);      /* Xanh dương — KHÔNG dùng cam */
  border: 1px solid rgba(96,165,250,0.35);
  box-shadow: 0 4px 16px rgba(96,165,250,0.15);
  color: var(--text-primary);
}
.nav-item.active .nav-link i { color: rgba(96,165,250,0.95); opacity: 1; }

.nav-divider span {
  font-size: 9px;
  letter-spacing: 1.2px;
  color: rgba(255,255,255,0.28);
}
```

---

## 26. HR CARD GLASS

```css
.hr-card {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 10px;
  padding: 14px;
  backdrop-filter: blur(12px);
}
.hr-card-title { font-size: 13px; font-weight: 600; }
.hr-card-subtitle { font-size: 10px; color: var(--text-muted); }
.hr-card-body { font-size: 11px; color: var(--text-secondary); }
```

---

## 27. HR TABLE GLASS

```css
.hr-table { font-size: 12px; }
.hr-table th {
  background: rgba(255,255,255,0.04);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);           /* rgba(255,255,255,0.42) */
  border-bottom: 1px solid rgba(255,255,255,0.08);
  padding: 8px 10px;
}
.hr-table td {
  font-size: 12px;
  color: var(--text-secondary);       /* rgba(255,255,255,0.65) */
  border-bottom: 1px solid rgba(255,255,255,0.04);
  padding: 8px 10px;
}
```

---

## 28. HR BADGE SIZES

```css
.hr-badge {
  font-size: 9px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}
```

---

## 29. STAT CARD GLASS

```css
.hr-stat-card {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: 12px;
  padding: 16px 14px;
  backdrop-filter: blur(16px);
}
.hr-stat-number { font-size: 24px; font-weight: 700; }
.hr-stat-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); }
```

---

## 30. FORM INPUTS GLASS

```css
.form-input, .form-select {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  color: var(--text-primary);
  font-size: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  backdrop-filter: blur(8px);
}
.form-input:focus, .form-select:focus {
  background: rgba(255,255,255,0.10);
  border-color: rgba(96,165,250,0.5);
  box-shadow: 0 0 0 3px rgba(96,165,250,0.15);
}
label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
  color: var(--text-muted);
}
```

---

## 31. MÀU ACTIVE STATE — KHÔNG DÙNG CAM

```
❌ KHÔNG: rgba(255,107,53) — cam quá nổi trên kính
✅ DÙNG:  rgba(96,165,250)  — xanh dương nhẹ
✅ DÙNG:  rgba(74,222,128)  — xanh lá success
✅ DÙNG:  rgba(167,139,250) — tím KPI
✅ DÙNG:  rgba(212,163,115) — vàng đất brand
```

---

> **Cập nhật:** 2026-04-10 — Thêm sections 23-31 cho HRM F&B Glass UI

---

## 32. RESPONSIVE MOBILE — QUY TẮC BREAKPOINT

Hệ thống dùng **2 breakpoint** trong `KieuDang.html`:

| Breakpoint | Áp dụng cho |
|---|---|
| `@media (max-width: 768px)` | Tablet + Mobile — layout chính |
| `@media (max-width: 480px)` | Mobile nhỏ — thu gọn thêm |

---

## 33. BẢNG → CARD TRÊN MOBILE (Table Responsive)

**Quy tắc bắt buộc:** Mọi `<table>` trên trang phải thêm class `data-table responsive`.
Mỗi `<td>` phải có attribute `data-label="Tên Cột"`.

```html
<table class="data-table responsive">
  <thead>
    <tr>
      <th>Mã</th>
      <th>Họ Tên</th>
      <th>Chi Nhánh</th>
      <th>Trạng Thái</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td data-label="Mã"><strong>HS001</strong></td>
      <td data-label="Họ Tên">Nguyễn Văn A</td>
      <td data-label="Chi Nhánh"><span class="badge badge-info">HCM</span></td>
      <td data-label="Trạng Thái"><span class="badge badge-success">Đang học</span></td>
    </tr>
  </tbody>
</table>
```

> Trên mobile: `thead` bị ẩn, mỗi `<tr>` trở thành card kính, mỗi `<td>` hiển thị `data-label` bên trái.

---

## 34. TOOLBAR → XUỐNG HÀNG TRÊN MOBILE

```css
/* ≤768px: toolbar tự xuống hàng, stretch full width */
@media (max-width: 768px) {
  .toolbar            { flex-direction: column; align-items: stretch; }
  .search-box         { max-width: none !important; width: 100% !important; }
  .filter-select      { width: 100% !important; }
  input[type="date"]  { flex: 1 1 calc(50% - 4px); }
  .form-row           { grid-template-columns: 1fr; }
  .chart-grid         { grid-template-columns: 1fr; }
}
```

**Khi viết toolbar inline style**, dùng pattern sau để tự wrap trên mobile:
```html
<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
  <!-- Các filter items — tự xuống hàng khi hẹp -->
</div>
```

---

## 35. MODAL FULL-SCREEN TRÊN MOBILE

```css
/* ≤768px: modal chiếm toàn màn hình */
@media (max-width: 768px) {
  .modal {
    width: 100%;
    max-width: none;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
    background: rgba(255,255,255,0.16);
  }
  .modal-header { border-radius: 0; }
  .modal-footer { border-radius: 0; }
}
```

---

## 36. STAT GRID TRÊN MOBILE

```css
/* Desktop: auto-fit 220px */
.stat-grid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }

/* ≤768px: 2 cột */
@media (max-width: 768px) {
  .stat-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
}

/* ≤480px: 1 cột */
@media (max-width: 480px) {
  .stat-grid { grid-template-columns: 1fr; }
}
```

**KPI Cards inline (không dùng .stat-grid)** — dùng flex-wrap:
```html
<div style="display:flex;flex-wrap:wrap;gap:14px">
  <div style="min-width:155px;flex:1">Card 1</div>
  <div style="min-width:155px;flex:1">Card 2</div>
  <div style="min-width:155px;flex:1">Card 3</div>
</div>
<!-- min-width:155px đảm bảo xuống hàng 2 cột trên mobile -->
```

---

## 37. PAGE HEADER MOBILE

```css
/* ≤768px */
.page-header {
  padding: 12px 16px 12px 60px; /* 60px trái chừa chỗ hamburger */
}
.page-header h1 { font-size: 16px; }
```

> Hamburger icon hiện tự động trên `≤768px` — không cần viết thêm.

---

## 38. SIDEBAR MOBILE

```css
/* Desktop: luôn hiện */
/* ≤768px: ẩn trái, hiện khi .open */
.sidebar            { transform: translateX(-100%); }
.sidebar.open       { transform: translateX(0); }
.sidebar-overlay.show {
  display: block;
  background: rgba(43,27,16,0.4);
  backdrop-filter: blur(2px);
}
.main-content       { margin-left: 0; }
```

---

## 39. CHECKLIST KHI VIẾT TRANG MỚI CHO MOBILE

- [ ] **Table**: thêm class `responsive`, mọi `<td>` có `data-label`
- [ ] **Toolbar**: dùng `flex-wrap:wrap` hoặc class `.toolbar`
- [ ] **Grid 2 cột**: dùng `flex-wrap:wrap` + `min-width` thay vì `grid` cứng
- [ ] **Form row**: dùng class `.form-row` (tự 1 cột trên mobile)
- [ ] **Modal**: dùng class `.modal` (tự full-screen trên mobile)
- [ ] **Bảng rộng**: bọc trong `<div style="overflow-x:auto">` nếu KHÔNG dùng responsive cards
- [ ] **KPI cards**: `min-width:155px;flex:1` để tự wrap 2 cột trên mobile 375px
- [ ] **Filter selects**: dùng class `.filter-select` (tự full-width trên mobile)

---

## 40. PATTERN INLINE STYLE CHO CONTAINER MOBILE-SAFE

```html
<!-- Grid xuống hàng tự nhiên -->
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">
</div>

<!-- Flex wrap 2 cột trên mobile -->
<div style="display:flex;flex-wrap:wrap;gap:12px">
  <div style="flex:1;min-width:200px">...</div>
  <div style="flex:1;min-width:200px">...</div>
</div>

<!-- Bảng cuộn ngang (khi không cần card mode) -->
<div style="overflow-x:auto;-webkit-overflow-scrolling:touch">
  <table class="data-table" style="min-width:600px">...</table>
</div>

<!-- Form 2 cột → 1 cột mobile (dùng class) -->
<div class="form-row">
  <div class="form-group">...</div>
  <div class="form-group">...</div>
</div>
```

---

> **Cập nhật:** 2026-04-10 — Thêm sections 32-40 Mobile Responsive Rules

---

## 41. SAI SÓT UI THƯỜNG GẶP — BÀI HỌC TỪ HRquanFNB

### 41.1. onclick function có dấu gạch ngang
```html
<!-- SAI — JS parse "ca - lam - viec" thành phép trừ -->
<button onclick="_save_ca-lam-viec(false)">Lưu</button>

<!-- ĐÚNG — dùng window['...'] -->
<button onclick="window['_save_ca-lam-viec'](false)">Lưu</button>
```
**Quy tắc:** Mọi page name có dấu `-` → onclick PHẢI dùng `window['fn_name']()`.

### 41.2. Loading overlay khi navigate
```javascript
// Mọi navigate PHẢI hiện loading toàn màn hình
showLoading('Đang tải dữ liệu...');
// ... render page ...
hideLoading();
```

### 41.3. Checkbox Glass Morphism (thay native checkbox)
```html
<!-- Native checkbox xấu trên glass UI -->
<input type="checkbox"> <!-- ← KHÔNG dùng -->

<!-- Glass checkbox bo tròn -->
<div style="width:22px;height:22px;border-radius:50%;
  border:2px solid rgba(96,165,250,.5);
  background:rgba(96,165,250,.15);
  backdrop-filter:blur(8px);
  display:flex;align-items:center;justify-content:center">
  <i class="mdi mdi-check" style="font-size:12px;color:rgba(96,165,250,.95)"></i>
</div>
```

### 41.4. Spinner khi tick checkbox/button async
```javascript
// Bấm checkbox → hiện spinner → save → hiện kết quả
el.innerHTML = '<div style="width:20px;height:20px;border:2px solid rgba(255,255,255,.1);border-top-color:rgba(74,222,128,.8);border-radius:50%;animation:_routerSpin .6s linear infinite"></div>';
// ... await API.call() ...
el.innerHTML = '<i class="mdi mdi-check">'; // done
```

### 41.5. Error display chuẩn
```javascript
// KHÔNG chỉ hiện 1 dòng lỗi
// PHẢI hiện: icon + tiêu đề + mô tả + hướng dẫn + nút reload
window.errorHTML = function(msg) {
  return `<div style="padding:32px;text-align:center">
    <i class="mdi mdi-alert-circle" style="font-size:36px;color:rgba(248,113,113,.6)"></i>
    <div>Không tải được dữ liệu</div>
    <div>${msg}</div>
    <div>Bấm nút 🔄 ở góc phải để tải lại</div>
  </div>`;
};
```

### 41.6. Format giờ từ Google Sheets
```javascript
// Sheets lưu "06:00" → Date object 1899-12-30T06:00:00
// PHẢI format lại:
FMT.time = function(v) {
  if (!v) return '';
  if (typeof v === 'string' && !v.includes('T')) return v;
  const d = new Date(v);
  return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
};
```

### 41.7. Filter tiếng Việt
```javascript
// SAI — encoding có thể không match
filter(r => r['Trạng thái'] === 'Đang làm việc')

// ĐÚNG — exclude thay vì include
filter(r => r['Trạng thái'] !== 'Đã nghỉ việc')
```

### 41.8. API result null safety
```javascript
// MỌI API.call PHẢI check:
const result = await API.call('getData');
const data = Array.isArray(result) ? result : [];

// MỌI getElementById PHẢI check:
const el = document.getElementById('myEl');
if (!el) return;
```

### 41.9. Sau khi save → reload fresh data
```javascript
// SAI — chỉ update local
localData.push(newItem);
render();

// ĐÚNG — reload từ server
await API.call('saveData', params);
const fresh = await API.call('getData');
localData = Array.isArray(fresh) ? fresh : [];
render();
```

### 41.10. Password Google Sheets
```
123456% → Sheets tự convert thành number 1234.56
Fix: Set cột format = Plain Text (@)
Hoặc: resetPassword dùng setNumberFormat('@') trước setValue
```

---

> **Cập nhật:** 2026-04-10 — Thêm section 41: Sai sót UI từ dự án HRquanFNB
