# 🎨 PROMPT cho AI Claude Design — Mockup UI Phân hệ MUA HÀNG (Wecha ERP)

**Ngày**: 21/5/2026
**Mục đích**: Đưa prompt này cho Claude (Opus MAX / Sonnet / agent design) để TẠO MOCKUP UI hiện đại cho 11 màn Mua hàng TRƯỚC KHI code.
**Output mong đợi**: 11 file `.html` (single-file HTML/Tailwind) hoặc `.jsx` (React + Tailwind) — Letri xem mockup → duyệt → mới giao C17 code.
**Reference**: `KIEN-TRUC-MUA-HANG-GAP-MISA-VS-ERP-20260521.md` (kiến trúc)

---

## 📋 PROMPT (paste vào Claude Design)

```
Bạn là Senior UI/UX Designer chuyên ERP cho doanh nghiệp Việt Nam. 
Yêu cầu: Thiết kế MOCKUP UI hiện đại cho 11 màn của phân hệ MUA HÀNG 
trong hệ thống ERP Wecha (chuỗi F&B 5 chi nhánh, kế toán dùng MISA AMIS).

══════════════════════════════════════════════════════
🎨 1. THƯƠNG HIỆU + STYLE GUIDE BẮT BUỘC
══════════════════════════════════════════════════════

**Tên thương hiệu**: Wecha
**Ngành**: F&B + Đào tạo pha chế (Passion Link)
**Theme chuẩn**: Crystal Glass — pha cảm giác trong veo + ấm áp

**Màu chính**:
- Matcha xanh: #4CAF50 (primary)
- Nâu cà phê: #8B5E3C (secondary)
- Tea gold: #D4A373 (accent — KPI cards, highlights)
- Bg matcha nhạt: #F0F7E9 (background)
- Glass white: rgba(255,255,255,0.7) + backdrop-blur 12px

**Font**:
- Sans-serif: Be Vietnam Pro (tiếng Việt body)
- Display: Lexend (heading)
- KHÔNG dùng: Inter / Segoe UI / Arial

**Spacing**: 4/8/16/24/32 px scale
**Border radius**: 8px (input/button) / 16px (card)
**Shadow**: 0 2px 8px rgba(76,175,80,0.08) (soft matcha glow)

**KHÔNG được dùng**:
- Indigo / purple / dark blue (vi phạm brand)
- Border đậm 2px (chỉ 1px subtle)
- Font Inter / Roboto / Segoe UI

══════════════════════════════════════════════════════
🌐 2. THỊ TRƯỜNG NGƯỜI DÙNG
══════════════════════════════════════════════════════

**Đối tượng chính**:
- Kế toán Vua An Toàn (chuyên MISA AMIS — quen pattern MISA 100%)
- Quản lý mua hàng (NV trẻ, lazada gen)
- Letri (chủ — không biết code, cần UX trực quan)

**Trên thiết bị**:
- Desktop 1920×1080 (kế toán dùng chính)
- Laptop 14" 1366×768 (NV mua hàng)
- Tablet 10" landscape (kiểm hàng)
- Mobile responsive (xem báo cáo + duyệt PR ngoài văn phòng)

**Pattern user quen**:
- MISA AMIS: sidebar trái + sub-tabs trên + table chính + modal full-screen
- Excel: filter dropdown đa cấp, sort, group by, freeze pane
- Zalo/Facebook: thông báo bell có badge số, command palette Cmd+K

══════════════════════════════════════════════════════
📐 3. LAYOUT KHUNG ÁP DỤNG TẤT CẢ 11 MÀN
══════════════════════════════════════════════════════

```
┌────────────────────────────────────────────────────────────┐
│ Top bar: [Logo Wecha] [chi nhánh▼] [🔍 search] [🛒] [🔔3] │
│                                          [💡 hint] [Avatar▼]│
├────────┬───────────────────────────────────────────────────┤
│        │ Breadcrumb: Mua hàng > Chứng từ NK > NK00805      │
│ SIDE   ├───────────────────────────────────────────────────┤
│ BAR    │ Page Header                          [Action btns]│
│ DỌC    ├───────────────────────────────────────────────────┤
│        │                                                   │
│ - DB   │           MAIN CONTENT                            │
│ - PR   │           (KPI + Filter + Table / Form)           │
│ - HĐ   │                                                   │
│ - NK ⭐│                                                   │
│ - HĐ N │                                                   │
│ - TLM  │                                                   │
│ - GG   │                                                   │
│ - VAT  │                                                   │
│ - BC   │                                                   │
│        │                                                   │
└────────┴───────────────────────────────────────────────────┘
```

**Sidebar Mua hàng** (subsidebar phụ — như LMS pattern):
- Dashboard
- Quy trình
- Đơn mua hàng (PR)
- Hợp đồng mua hàng
- Chứng từ NK ⭐ (cốt lõi)
- Nhận hóa đơn
- Trả lại hàng mua
- Giảm giá hàng mua
- Xử lý HĐ đầu vào 🆕
- Báo cáo (6 sub)
- Danh mục (NCC + Nhóm + ĐK TT)

**Top bar bổ sung Mua hàng**:
- Nút "+ Thêm nhanh" (modal command palette: PR / GR / Invoice...)
- Filter chip "Đầu năm tới hiện tại" (đổi period)
- Nút AI assistant "💡" (gợi ý NCC tốt + so sánh giá)

══════════════════════════════════════════════════════
🖼️ 4. CHI TIẾT 11 MÀN — Thiết kế mockup
══════════════════════════════════════════════════════

### 🖼️ MÀN 1 — Dashboard Mua hàng

**Mục đích**: Tổng quan KPI + biểu đồ mua hàng

**Hero section** (4 KPI cards trên cùng):
```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ 💰 1.97 tỷ   │ │ ⏳ 425 tr    │ │ 📥 12 đơn    │ │ ✅ 87%       │
│ Mua YTD      │ │ Công nợ NCC  │ │ Đang chờ     │ │ Đã nhận HĐ   │
│ +12% vs cùng │ │ -8% tháng    │ │ Cần xử lý    │ │ Mục tiêu 95% │
│ kỳ           │ │ trước        │ │              │ │              │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

**Charts row** (3 charts):
- Trái: Line chart "Mua theo tháng" (12 tháng)
- Giữa: Bar chart "Top 10 NCC theo giá trị" (horizontal bar)
- Phải: Donut "Tỷ trọng nhóm hàng" (5 nhóm lớn)

**Tables row** (2 tables):
- "5 đơn cần duyệt gấp" — quick approve buttons
- "5 hóa đơn sắp đến hạn TT" — link sang Phiếu Chi

**Empty state nếu DB rỗng**: 
- Icon shopping cart pastel
- Text: "Chưa có dữ liệu mua hàng — bắt đầu bằng cách Tạo đơn đầu tiên"
- CTA: "+ Tạo đơn mua hàng" + "📤 Import Excel mẫu"

---

### 🖼️ MÀN 2 — Quy trình Mua hàng

**Mục đích**: Sơ đồ visual flow + click jump

**Hero**: Hero illustration với 4 bước (icon + label):
```
[📋 Đơn mua hàng] → [📦 Nhận hàng hóa] → [🧾 Xử lý HĐ] → [💰 Trả tiền theo HĐ]
                                                 ↓
                                          [📝 Hợp đồng] [↩️ Trả lại] [🏷️ Giảm giá]
```

**Side panel phải**: "Báo cáo" list 6 links clickable

**Footer panel**: 5 quick links (Tiện ích / Tùy chọn / Master data)

**Interaction**:
- Hover icon → tooltip giải thích bước
- Click icon → navigate to màn tương ứng

**Reference**: ảnh 3 MISA Letri gửi

---

### 🖼️ MÀN 3 — Đơn mua hàng (PR list)

**Filter bar**:
- Period dropdown (Đầu năm / Tháng này / Tháng trước / Tự chọn)
- Status chips (Tất cả / Nháp / Đã gửi / Duyệt / Từ chối / Chuyển PO)
- Search box (mã PR / NCC / SP)
- Filter sidebar mở từ phải: Chi nhánh, Phòng ban, Người tạo, Khoảng giá trị

**Table** (sticky header + frozen first col):
```
| ☐ | Mã PR | Ngày tạo | Người tạo | Phòng ban | Mặt hàng | Giá trị est | Status |  Action  |
|---|-------|----------|-----------|-----------|----------|-------------|--------|----------|
| ☐ |PR2601 | 21/05    | NV.A      | Sản xuất  | 3 mặt    | 12,500,000  | 🟡Duyệt| [Duyệt] [✏️] [👁] |
```

**Bulk actions** khi có ≥1 row chọn:
- "✅ Duyệt cả lô"
- "❌ Từ chối"
- "🔁 Chuyển PO"

**Modal "Tạo PR mới"** (full-screen):
- Tab 1: Thông tin chung (ngày, phòng ban, lý do)
- Tab 2: Danh sách hàng (inline edit table, có nút "+ Thêm dòng")
- Tab 3: Đính kèm file (drag-drop multi)

---

### 🖼️ MÀN 4 — Hợp đồng mua hàng

**Filter**: Status (active/expired/draft), NCC, contract_type (annual/frame/spot)

**Table**:
```
| Số HĐ | NCC | Loại | Ngày BD | Ngày KT | Giá trị | TT con đã tạo | Status |
```

**Detail view**: Sidebar phải mở khi click row — hiện chi tiết HĐ + danh sách PO con + file scan PDF preview

---

### 🖼️ MÀN 5 — Chứng từ NK (Goods Receipt) ⭐ CỐT LÕI

**Đây là màn dùng nhiều nhất — design cẩn thận theo ảnh 1+2 MISA Letri gửi**

**Tab bar trên top** (giống MISA — 9 tabs):
```
[Quy trình][Biểu đồ][Đơn mua hàng][HĐ mua hàng][Báo cáo]
[Mua hàng ⭐][Nhận hóa đơn][Trả lại hàng mua][Giảm giá hàng mua][Xử lý HĐ đầu vào 🆕]
```

**Filter bar**:
- "Thực hiện hàng loạt" (button)
- "Lọc" (filter dropdown)
- "Đầu năm tới hiện tại" (period chip)
- Search ô bên phải
- Refresh button
- Excel export button (icon Excel xanh)
- Settings gear
- "Thêm" button (chính) + "Thêm bằng AI" (badge tím)

**Table chính** (như ảnh 1 — 186 bản ghi, 9 cột):
```
| ☐ | Ngày HT | Số CT | Số HĐ | NCC | Tổng tiền TT | Chi phí MH | Giá trị nhập kho | TT nhận HĐ | TT TT | Chức năng |
|---|---------|-------|-------|-----|--------------|-----------|------------------|-----------|-------|-----------|
| ☐ | 02/04/26| NK00805|1056  |CTY..|22,125,150    | 0         |20,486,250        |Đã nhận HĐ |Chưa   |[Trả tiền▼]|
| ☐ | 01/04/26| NK00802|0794  |CTY..|22,000,000    | 0         |20,370,370        |Đã nhận HĐ |Đã TT  |[Xem▼]     |
```

**Highlight row đang chọn** (background matcha nhạt #F0F7E9)

**Bottom**: Tổng cộng row (tổng tiền + chi phí + giá trị kho) — sticky bottom

**Right panel**: Notification panel (toggle "<" để mở)

**Footer pagination**: "20 bản ghi trên 1 trang ▼" | Trước | 1 2 3 ... 10 | Sau

---

### 🖼️ MÀN 5.1 — Modal Chi tiết Chứng từ NK (như ảnh 2)

**Full-screen modal** với header:
```
Chứng từ mua hàng NK00805 [▼ Mua hàng trong nước nhập kho][▼ Nhập số HĐ mua...] [? HD][⚙][❌]
```

**Radio buttons trên**:
- ◯ Chưa thanh toán  ◯ Thanh toán ngay [▼ Tiền mặt] [▼ Nhận kèm hóa đơn]

**Tabs**: Phiếu nhập / Hóa đơn

**Form header** (4 cột × 3 row):
```
┌─────────────────────────┬─────────────────────────┬─────────────────────────┐
│ Mã NCC: Q11.2170 [+][$]│ Tên NCC: CT TNHH SXTM..│ Ngày HT: 02/04/26 [📅]│
├─────────────────────────┼─────────────────────────┼─────────────────────────┤
│ Người giao hàng:        │ Địa chỉ: 153 Tạ Uyên..  │ Ngày CT: 02/04/26 [📅]│
├─────────────────────────┼─────────────────────────┼─────────────────────────┤
│ NV mua hàng: [+]        │ Diễn giải: Mua hàng của │ Số PN: NK00805        │
└─────────────────────────┴─────────────────────────┴─────────────────────────┘
```

**Kèm theo + Tham chiếu**:
- Số lượng kèm theo: 5
- Chứng từ gốc: Tham chiếu **1056**

**Điều khoản TT** (collapsible):
- Điều khoản: [+]
- Số ngày được nợ: ___
- Hạn TT: DD/MM/YYYY [📅]

**Tab "Hàng tiền"** (table chính):
```
| # | Mã hàng | Tên hàng | Kho | TK Kho | TK Công nợ | ĐVT | SL    | Đơn giá | Thành tiền | %Thuế | Tiền thuế | TK thuế | Nhóm HHDV | 🗑 |
|---|---------|----------|-----|--------|-----------|-----|-------|---------|-----------|-------|-----------|---------|-----------|----|
| 1 |KKSKRK35 |Nguyên liệu|KHH-HM|156   | 331       | kg  |375,00 | 54,630  |20,486,250 | 8     | 1,638,900 | 1331    | 1         | 🗑 |
```

**Footer "Thêm dòng" | "Thêm ghi chú" | "Xóa hết dòng"**

**Tax lookup section**:
- Mã tra cứu HĐĐT: ___
- Đường dẫn tra cứu HĐĐT: ___

**Đính kèm**: Drag-drop area "Kéo/thả tệp vào đây hoặc bấm vào đây" + max 5MB

**Right sidebar** (KPI):
- Tổng tiền TT: **22,125,150 VND** (matcha green large)
- Tổng tiền hàng: 20,486,250
- Thuế GTGT: 1,638,900
- Chi phí MH: 0
- Giá trị nhập kho: 20,486,250

**Footer modal**:
- Chi nhánh lập CT: TỔNG HỢP (badge)
- [< prev] [next >] | "Lập phiếu xuất thẳng" (button outline)
- Right: [In▼] [Tiện ích] [☑ Hiển thị tài khoản] | [Sửa nhanh] [Bỏ ghi] (red)

**Reference**: ảnh 2 MISA Letri gửi (modal NK00805)

---

### 🖼️ MÀN 6-8 — Nhận hóa đơn / Trả lại / Giảm giá

**Pattern giống MÀN 5** (table list + modal CRUD)

**Riêng biệt**:
- Nhận hóa đơn: thêm OCR scan section (drag-drop ảnh → auto parse số HĐ + ngày + amount)
- Trả lại hàng: form mặc định negative quantity, link với GR gốc
- Giảm giá: form chỉ amount + lý do (không có Items)

---

### 🖼️ MÀN 9 — Xử lý hóa đơn đầu vào (VAT input)

**Workflow**:
1. List hóa đơn pending VAT processing
2. Mỗi HĐ có nút "Phân loại": 
   - 🟢 Khấu trừ
   - 🟡 Không khấu trừ
   - 🟠 Phân bổ
3. Bulk processing: chọn nhiều HĐ → click "Phân loại hàng loạt"

**Insight panel**: Tổng VAT khấu trừ tháng / Tổng KHÔNG khấu trừ / Đề nghị phân bổ

---

### 🖼️ MÀN 10 — Báo cáo Mua hàng (6 reports)

**Layout grid** (như Trang tổng Danh mục):
- 6 cards (mỗi card 1 báo cáo)
- Mỗi card có: icon + tên + mô tả ngắn + nút "Xem báo cáo"

**Khi click vào báo cáo**:
- Filter bar trên (period + chi nhánh + NCC + chi tiết)
- Bảng kết quả + chart bên phải
- Export Excel / PDF

---

### 🖼️ MÀN 11 — Master data (collapsed quick access)

3 tab:
- Nhà cung cấp (link `/admin/suppliers`)
- Nhóm NCC (link `/admin/supplier-groups`)
- Điều khoản TT (link `/admin/finance/payment-terms`)

══════════════════════════════════════════════════════
✨ 5. MODERN UI PATTERNS BẮT BUỘC
══════════════════════════════════════════════════════

1. **Skeleton loading**: KHÔNG dùng spinner — dùng skeleton có matcha shimmer
2. **Empty state**: illustration pastel + CTA rõ ràng (không text khô)
3. **Toast notifications**: top-right, auto-dismiss 4s, có icon + close button
4. **Modal**: full-screen cho form lớn (≥10 field), drawer cho quick view, dialog nhỏ cho confirm
5. **Command palette**: Cmd+K / Ctrl+K → fuzzy search "NK00805" / "Lập đơn mua" / "Báo cáo công nợ"
6. **Inline edit**: click vào cell → biến input → blur save (giống Notion)
7. **Drag-drop**: cho upload file (chấp nhận PDF/JPG/PNG/XLSX max 10MB)
8. **Bulk select**: checkbox column trái + sticky toolbar bottom khi có select
9. **Activity timeline**: mỗi GR có timeline (Tạo → Duyệt → Nhận HĐ → TT) — drawer phải
10. **Print preview**: PDF render giống MISA template
11. **Filter chips**: active filter hiện chip có nút x xoá nhanh
12. **Sticky bottom totals**: row tổng cố định cuối table
13. **Frozen columns**: 2 cột đầu cố định khi scroll ngang
14. **Mobile responsive**: collapse table → stacked cards
15. **Dark mode** (optional): toggle moon icon, preserve matcha vibe

══════════════════════════════════════════════════════
♿ 6. ACCESSIBILITY (WCAG AA)
══════════════════════════════════════════════════════

- Tất cả button có aria-label
- Form field có label + error message rõ
- Color contrast ≥ 4.5:1 (matcha #4CAF50 vs white pass)
- Keyboard navigation: Tab/Shift+Tab logic, Enter submit, Esc close modal
- Focus ring 2px matcha + offset 2px
- Screen reader: aria-live cho toast + table updates

══════════════════════════════════════════════════════
📱 7. RESPONSIVE BREAKPOINTS
══════════════════════════════════════════════════════

- **Mobile** (< 640px): Single column, table → card, sidebar drawer
- **Tablet** (640-1024px): Sidebar collapsible, table 2 cột chính + sub
- **Desktop** (1024-1920px): Full sidebar + table full
- **Wide** (≥ 1920px): Max-width container 1600px, sidebar dock left

══════════════════════════════════════════════════════
📤 8. OUTPUT MONG ĐỢI
══════════════════════════════════════════════════════

Mỗi màn 1 file `.html` hoặc `.jsx` single-file:

**Option A — HTML/Tailwind/Vanilla JS** (cho preview nhanh):
- Self-contained: `<head>` import Tailwind CDN + Be Vietnam Pro Google Fonts
- Mock data inline (KHÔNG fetch API)
- Interactive: dropdown open, modal toggle, tab switch hoạt động

**Option B — React/TSX + Tailwind** (cho code thẳng):
- Single file `.tsx` exports default component
- Mock data inline `const MOCK = [...]`
- Tailwind classes
- KHÔNG dùng shadcn/Radix (mockup chỉ visual)

**Tên file**:
- `01-dashboard.html`
- `02-quy-trinh.html`
- `03-don-mua-hang-list.html`
- `04-hop-dong-mua-hang.html`
- `05-chung-tu-NK-list.html`
- `05.1-chung-tu-NK-modal.html` ⭐
- `06-nhan-hoa-don.html`
- `07-tra-lai-hang-mua.html`
- `08-giam-gia-hang-mua.html`
- `09-xu-ly-vat-input.html`
- `10-bao-cao-mua-hang.html`

**Folder**: `orchestrator-ceo/design-mockups/mua-hang-misa/`

══════════════════════════════════════════════════════
📚 9. REFERENCE
══════════════════════════════════════════════════════

1. **Ảnh MISA AMIS** Letri đã gửi:
   - Ảnh 1: List 186 chứng từ NK
   - Ảnh 2: Modal chi tiết NK00805 đầy đủ
   - Ảnh 3: Sơ đồ Quy trình Mua hàng

2. **File mẫu Excel**: `/Users/letri/Downloads/mua_hang_trong_nuoc_full.xls` (57 cột)

3. **Crystal Glass theme master**: `lms-english/KieuDang.html` trong repo Wecha

4. **Pattern menu chuẩn**: `orchestrator-ceo/wiki/KIEN-TRUC-MENU-ERP-WECHA.md` v2.4

5. **MISA pattern chuẩn (memory rule)**:
   - Sidebar trái + sub-tabs trên
   - Form modal full-screen với tabs
   - Table có frozen first col + sticky header
   - Bulk action toolbar bottom

══════════════════════════════════════════════════════
🚫 10. CẤM TUYỆT ĐỐI
══════════════════════════════════════════════════════

1. **CẤM hardcode 5 chi nhánh** trong UI (Cần Thơ/Đà Nẵng/HN/HCM/NMVAT) — chi nhánh = top dropdown
2. **CẤM mock số tiền QUÁ thật** (vd "1,976,948,341 đ") — dùng số mock obvious như "1,234,567 đ"
3. **CẤM dùng `<input type="date">`** native (lỗi iOS) — dùng custom date picker component (vẽ inline trong mockup được)
4. **CẤM duplicate menu entry** sidebar
5. **CẤM bg-fixed** (vỡ mobile)
6. **CẤM Indigo / Purple / Dark blue** — vi phạm Wecha brand

══════════════════════════════════════════════════════
🎯 11. ACCEPTANCE CRITERIA
══════════════════════════════════════════════════════

Mockup PASS khi đạt 100%:

1. ✅ 11 file HTML/JSX độc lập, mở được trên Chrome
2. ✅ Hiển thị đúng theme Crystal Glass (matcha + tea-gold + Be Vietnam Pro)
3. ✅ Mỗi màn có header + sidebar + main content + (modal nếu có)
4. ✅ Empty state mock được (hiện khi data rỗng)
5. ✅ Filter bar + table + bulk action toolbar mock được
6. ✅ Modal Chứng từ NK00805 (MÀN 5.1) giống ảnh 2 MISA Letri gửi ≥ 90%
7. ✅ Responsive: kéo nhỏ trình duyệt thấy chuyển từ table → card
8. ✅ Comment trong code rõ ràng vị trí cần wire API thật sau

══════════════════════════════════════════════════════
🚀 12. BẮT ĐẦU
══════════════════════════════════════════════════════

Bắt đầu với MÀN 5 (Chứng từ NK list) + MÀN 5.1 (Modal NK00805) vì đây là CỐT LÕI 
kế toán dùng nhiều nhất. Sau khi 2 màn này PASS Letri review → tiếp tục 9 màn còn lại.

Output: 1 màn / 1 message. Mỗi message kèm screenshot mô tả + giải thích design decision.
```

---

## 📋 HƯỚNG DẪN LETRI DÙNG PROMPT

### Bước 1: Mở 1 tab Claude mới (Opus MAX hoặc Sonnet 4.6)

### Bước 2: Paste **toàn bộ prompt** từ trên (đoạn trong dấu ```...```)

### Bước 3: Đính kèm 3 ảnh MISA Letri đã gửi cho em (làm reference)

### Bước 4: Đính kèm file mẫu Excel:
```
/Users/letri/Downloads/mua_hang_trong_nuoc_full.xls
```

### Bước 5: Đợi AI render 11 mockup, từng cái một

### Bước 6: Letri review → cho phép em fix gì → mới chuyển C17 code

---

## 🎯 LƯU Ý

- **KHÔNG để AI Design tự code thẳng vào ERP** — chỉ tạo mockup HTML/JSX độc lập
- **Mockup lưu folder riêng**: `orchestrator-ceo/design-mockups/mua-hang-misa/`
- **Sau khi Letri OK mockup** → C17 mới code thật (NestJS BE + Next.js FE)
- **Workflow chuẩn**: GAP → Mockup → Letri duyệt → C17 spawn worker code → tsc PASS → CEO ERP gộp batch deploy

---

— CEO ERP, 21/5/2026 — sau Letri yêu cầu kiến trúc + prompt design AI
