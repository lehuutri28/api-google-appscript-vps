# DESIGN SPEC — Header Context Selectors v1

Date: 2026-04-22
Owner: C9 UX/UI
Status: SPEC-READY — awaiting C1 implementation
Reporter: Letri (UX confusion reported 2026-04-22)

---

## Section 1: Problem Analysis

### Root Cause

**Vấn de 1 — Branch dropdown giống text tĩnh**

- Trigger button thiếu `ChevronDown` icon (▼) nên user không biết có thể click
- Không có `cursor: pointer` CSS rõ ràng
- Hover state không đổi background → không có affordance visual
- Không có `aria-haspopup="listbox"` nên screen reader cũng không nhận ra là control

**Vấn de 2 — "Kế Toán" badge không rõ là selector**

- Badge chỉ hiển thị text, không có icon mô tả loại mode
- Không có ChevronDown → user không biết có thể switch mode
- Không có tooltip giải thích "Kế Toán" là gì, dùng để làm gì
- Không có visual state phân biệt badge vs button

### Impact

User phải đoán mò → confusion → support overhead → churn risk.
Founder Letri xác nhận report trực tiếp 2026-04-22.

---

## Section 2: Wireframe ASCII — Header 3 Viewport

### Desktop 1440px — Full header

```
┌────────────────────────────────────────────────────────────────────────────────────┐
│ HEADER  bg:rgba(8,8,18,0.88)  h:56px  border-bottom:rgba(255,255,255,0.12)         │
│ backdrop-filter: blur(28px) saturate(180%)                                         │
├────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                    │
│  [≡]  Wecha ERP    [📅 2026 ▼]   [🏢 Vua An Toàn]   [🏪 Cần Thơ ▼]  [💼 Kế Toán ▼]  ···  [🔔 3]  [👤 Letri ▼]  │
│  logo              CSDL          tên công ty          chi nhánh       work mode         notif    avatar        │
│                    selector      (text-only,          selector        badge+dropdown                           │
│                    (clickable)   no dropdown)         (clickable)     (clickable)                              │
│                                                                                    │
└────────────────────────────────────────────────────────────────────────────────────┘

Trigger button anatomy (mỗi dropdown):
  ┌─────────────────────────┐
  │  [icon] Label text  [▼] │   h:32px  px:10px  py:6px  radius:8px
  └─────────────────────────┘
  └─ default: border:transparent bg:transparent text:--text-secondary
  └─ hover:   border:rgba(255,255,255,0.15) bg:rgba(255,255,255,0.08) text:--text-primary
  └─ open:    border:rgba(255,255,255,0.25) bg:rgba(255,255,255,0.12) text:--text-primary
```

### Tablet 768px — Compact header

```
┌──────────────────────────────────────────────────────┐
│  [≡]  Wecha          [🏪 Cần Thơ ▼]  [💼 KT ▼]  [👤▼] │
│  logo  (no company   chi nhánh       work mode   avatar  │
│         text)        VISIBLE         VISIBLE     (CSDL    │
│                                                  trong    │
│                                                  avatar   │
│                                                  menu)    │
└──────────────────────────────────────────────────────┘
```

Ẩn: "Vua An Toàn" company text, CSDL year button (chuyển vào avatar dropdown menu)
Giữ: Branch + Work Mode (critical selectors luôn hiển thị)

### Mobile 375px — Minimal header + bottom bar

```
Header top:
┌──────────────────────────┐
│  [≡]  Wecha ERP     [👤] │   h:52px
└──────────────────────────┘

Content area (scrollable)

Context bar bottom (fixed):
┌──────────────────────────┐
│  🏪 Cần Thơ | 💼 Kế Toán  [⚙] │   h:44px
└──────────────────────────┘
└─ bg:rgba(12,12,24,0.90)  border-top:rgba(255,255,255,0.12)
└─ tap anywhere → mở Sheet drawer để chọn lại context
```

---

## Section 3: Dropdown Selector Redesign

### 3A — Trigger Button (chung cho mọi dropdown)

```
Dimensions:   height 32px, padding 6px 10px, border-radius 8px
Icon:         ChevronDown 14px, marginLeft 6px, opacity 0.7
Transition:   all 0.15s ease
```

| State   | Background                  | Border                        | Text              |
|---------|-----------------------------|-------------------------------|-------------------|
| Default | transparent                 | transparent                   | --text-secondary  |
| Hover   | rgba(255,255,255,0.08)      | 1px solid rgba(255,255,255,0.15) | --text-primary |
| Open    | rgba(255,255,255,0.12)      | 1px solid rgba(255,255,255,0.25) | --text-primary |
| Focus   | transparent                 | 2px ring rgba(74,222,128,0.5) | --text-primary    |

### 3B — Dropdown Panel (chung)

```
bg:               rgba(12,12,24,0.95)
backdrop-filter:  blur(28px) saturate(180%)
border:           1px solid rgba(255,255,255,0.22)
border-radius:    12px
min-width:        180px
max-height:       300px
overflow-y:       auto
box-shadow:       0 8px 32px rgba(0,0,0,0.6)
z-index:          9999
```

Option item:
```
height:      36px
padding:     0 12px
hover bg:    rgba(255,255,255,0.07)
selected bg: rgba(58,143,0,0.25)
selected:    checkmark icon green #4CAF50 ở cuối phải
font-size:   14px
color:       --text-primary
```

### 3C — Branch Dropdown chi tiết

shadcn: `DropdownMenu` (cần custom template cho divider + link)

```
Trigger:  🏪 Cần Thơ ▼

Panel:
┌──────────────────────────┐
│  🏪 Cần Thơ          ✓  │  ← selected (rgba(58,143,0,0.25))
│  🏪 TP. Hồ Chí Minh     │
│  🏪 Hà Nội               │
│  ──────────────────────  │  ← separator
│  Quản lý chi nhánh →    │  ← link, chỉ hiện nếu role=admin
└──────────────────────────┘
```

Icon: `Building2` từ lucide-react, 14px, color --text-secondary

### 3D — Work Mode Badge + Dropdown chi tiết

shadcn: `DropdownMenu` với custom trigger styling

```
Trigger:  💼 Kế Toán ▼
          ↑ Tooltip (hover ≥300ms): glass card, arrow up

Panel:
┌────────────────────────────────────┐
│  💼 Kế Toán                    ✓  │
│     Báo cáo tài chính, sổ sách    │  ← 11px --text-muted
│  📦 Thủ Kho                       │
│     Nhập/xuất kho, kiểm kê        │
│  🏭 Sản Xuất                      │
│     Lệnh sản xuất, BOM            │
│  💰 POS Thu Ngân                  │
│     Bán hàng, thanh toán          │
│  👥 Nhân Sự                       │
│     Ca làm việc, lương            │
└────────────────────────────────────┘
```

Option layout:
```
┌─ flex row ─────────────────────────────────┐
│ [icon 16px]  flex-col                 [✓?] │
│              label 14px text-primary       │
│              description 11px text-muted   │
└────────────────────────────────────────────┘
height per option: 52px (vì có description)
```

### 3E — CSDL Year Dropdown

shadcn: `Select` (simple list, không cần custom template)

```
Trigger:  📅 2026 ▼

Options:
  2026  ✓
  2025
  2024
```

---

## Section 4: Tooltip Spec cho Work Mode Badge

shadcn: `Tooltip` + `TooltipProvider` (delay 300ms)

```
Trigger:    hover trên Work Mode trigger button
Delay:      300ms (delayDuration={300})
Side:       bottom (arrow pointing up về badge)
Sideoffset: 8px

Panel style:
  background:     rgba(12,12,24,0.96)
  border:         1px solid rgba(255,255,255,0.22)
  border-radius:  10px
  padding:        10px 14px
  max-width:      280px
  box-shadow:     0 4px 20px rgba(0,0,0,0.5)

Arrow: CSS border trick, same bg color

Content text (tiếng Việt):
  "Chế độ: Kế Toán"              ← bold, --text-primary 13px
  "Hiển thị báo cáo tài chính,   ← --text-secondary 12px
   sổ sách, giá thành."
  "Chuyển mode để đổi giao diện." ← --text-muted 11px italic

Mobile (375px): thay Tooltip bằng bottom Sheet info khi tap badge
  → Sheet drawer xuất hiện với text giải thích đầy đủ
```

---

## Section 5: Hover + Active States Token Table

| State    | Background                 | Border                           | Text color        | Transition   |
|----------|----------------------------|----------------------------------|-------------------|--------------|
| Default  | transparent                | transparent                      | --text-secondary  | —            |
| Hover    | rgba(255,255,255,0.08)     | 1px solid rgba(255,255,255,0.15) | --text-primary    | 0.15s ease   |
| Active   | rgba(255,255,255,0.12)     | 1px solid rgba(255,255,255,0.25) | --text-primary    | —            |
| Focused  | transparent                | 2px ring rgba(74,222,128,0.5)    | --text-primary    | 0.15s ease   |
| Disabled | transparent                | transparent                      | --text-muted      | —            |
| Selected | rgba(58,143,0,0.25)        | none                             | #4CAF50           | —            |

ChevronDown rotation:
- Closed: `rotate(0deg)`
- Open: `rotate(180deg)`
- Transition: `transform 0.15s ease`

---

## Section 6: Wizard Post-Login `/admin/select-context` — PHASE 2 DEFER

> **BADGE: PHASE 2 — Coming Soon. Không implement Sprint 4.**

Wireframe sơ lược (spec only):

```
┌──────────────────────────────────────────────────────┐
│  FULL SCREEN glass overlay  bg:rgba(0,0,0,0.6)       │
│                                                      │
│  ┌─────────────────────────────────────────────┐     │
│  │  Wecha ERP — Thiết lập môi trường làm việc  │     │
│  │  ● ○ ○  (progress dots: step 1/3)           │     │
│  │                                             │     │
│  │  Step 1: Chọn CSDL (Năm kế toán)           │     │
│  │  ┌──────────┐  ┌──────────┐                │     │
│  │  │  2026    │  │  2025    │  ← radio cards  │     │
│  │  │ (active) │  │          │                │     │
│  │  └──────────┘  └──────────┘                │     │
│  │                              [Tiếp theo →] │     │
│  └─────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────┘

Step 2: Chọn Chi nhánh — card grid 3 columns
Step 3: Chọn Work Mode — card grid 3 columns với description
Finish: redirect /admin/dashboard với context đã chọn
```

shadcn components: `Dialog` (fullscreen), `RadioGroup`, progress dots custom.

---

## Section 7: Context Bar Mobile 375px

Fixed bottom bar, hiển thị trên mobile, ẩn tablet+desktop.

```
┌──────────────────────────────────────┐
│  🏪 Cần Thơ   |   💼 Kế Toán   [⚙] │
└──────────────────────────────────────┘
```

Spec:
```
position:    fixed bottom-0 left-0 right-0
height:      44px
background:  rgba(12,12,24,0.90)
border-top:  1px solid rgba(255,255,255,0.12)
backdrop-filter: blur(20px)
z-index:     9990
padding:     0 16px
display:     flex align-items:center justify-content:space-between

Separator "|": 1px solid rgba(255,255,255,0.20), height 16px, mx 12px

Tap handler: mở shadcn Sheet (bottom) để chọn lại Branch + Work Mode
  Sheet: slide-up từ bottom, height 60vh, glass bg

Breakpoints:
  md (768px)+: display:none
  <md:         display:flex
```

---

## Section 8: shadcn/ui Component Mapping

| UI Element              | shadcn Component              | Notes                                           |
|-------------------------|-------------------------------|-------------------------------------------------|
| Branch dropdown         | `DropdownMenu`                | Custom option template, admin link ở cuối       |
| Work Mode badge+dropdown| `DropdownMenu`                | Custom trigger (badge), option có sub-description |
| CSDL year dropdown      | `Select`                      | Simple list, không cần custom template          |
| Work Mode tooltip       | `Tooltip` + `TooltipProvider` | delayDuration={300}, side="bottom"              |
| Mobile context drawer   | `Sheet`                       | side="bottom", rounded-top, height 60vh         |
| Wizard (Phase 2)        | `Dialog`                      | fullscreen, không implement Sprint 4            |
| Option checkmark        | `Check` icon (lucide)         | color #4CAF50, size 14px                        |

Import path chuẩn: `@/components/ui/dropdown-menu`, `@/components/ui/select`, etc.

---

## Section 9: Acceptance Criteria — 15 Items

Format: "Khi [điều kiện] thì [kết quả mong đợi]"

1. Khi hover Branch trigger button thì background chuyển `rgba(255,255,255,0.08)`, border xuất hiện `rgba(255,255,255,0.15)`, và `ChevronDown` icon hiển thị rõ ràng.

2. Khi click Branch trigger button thì `DropdownMenu` panel mở với danh sách chi nhánh, chi nhánh đang active có background `rgba(58,143,0,0.25)` và checkmark icon màu `#4CAF50`.

3. Khi click Work Mode trigger button thì panel mở với 5 options (Kế Toán, Thủ Kho, Sản Xuất, POS Thu Ngân, Nhân Sự), mỗi option có description text 11px màu `--text-muted`.

4. Khi hover Work Mode trigger button ≥300ms thì Tooltip xuất hiện với text giải thích mode hiện tại, max-width 280px, glass styling `rgba(12,12,24,0.96)`.

5. Khi click chọn work mode mới thì badge text trên header cập nhật ngay (cross-fade animation, không reload page) và panel đóng lại.

6. Khi click chọn chi nhánh mới thì header text "Cần Thơ" cập nhật, state lưu vào context/store, không reload page.

7. Khi dropdown đang mở và `ChevronDown` icon thì rotate `180deg` (transition 0.15s ease); khi đóng quay về `0deg`.

8. Khi viewport <768px thì Branch dropdown và Work Mode dropdown ẩn khỏi header, hiển thị trong Context Bar cố định dưới màn hình.

9. Khi user tap vào Context Bar bottom (mobile) thì Sheet drawer slide-up từ dưới, hiển thị selector cho Branch và Work Mode.

10. Khi dropdown panel mở thì animation `fade-in` + `translateY(-4px → 0)` trong 150ms; khi đóng `fade-out` 100ms.

11. Khi `prefers-reduced-motion: reduce` thì tất cả animation transforms bị tắt (không có translateY, chỉ fade).

12. Khi user là role `admin` thì Branch dropdown có link "Quản lý chi nhánh →" ở cuối panel, sau separator.

13. Khi trigger button ở trạng thái focused (tab navigation) thì xuất hiện `2px ring rgba(74,222,128,0.5)` theo WCAG 2.1 focus visible.

14. Khi viewport 768px (tablet) thì "Vua An Toàn" company text ẩn, CSDL year ẩn (chuyển vào avatar menu), Branch và Work Mode vẫn hiển thị trên header.

15. Khi hover option trong panel thì background chuyển `rgba(255,255,255,0.07)` (transition 0.1s), cursor là `pointer`.

---

## Section 10: Animation + Transition

```css
/* Dropdown open */
@keyframes dropdown-in {
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
}
animation: dropdown-in 150ms ease forwards;

/* Dropdown close */
@keyframes dropdown-out {
  from { opacity: 1; }
  to   { opacity: 0; }
}
animation: dropdown-out 100ms ease forwards;

/* Badge text cross-fade khi switch mode */
@keyframes text-crossfade {
  0%   { opacity: 1; }
  40%  { opacity: 0; }
  60%  { opacity: 0; }
  100% { opacity: 1; }
}
duration: 200ms

/* Tooltip appear */
@keyframes tooltip-in {
  from { opacity: 0; }
  to   { opacity: 1; }
}
animation: tooltip-in 120ms ease forwards;

/* ChevronDown rotate */
transition: transform 0.15s ease;

/* Reduced motion — override tất cả */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    transform: none !important;
  }
}
```

Framer Motion equivalent (nếu dự án dùng):
```tsx
variants={{
  open:   { opacity: 1, y: 0,  transition: { duration: 0.15 } },
  closed: { opacity: 0, y: -4, transition: { duration: 0.10 } }
}}
```

---

## Section 11: Localization — Tiếng Việt

### Label map

| Key              | Display VN         | Abbrev (mobile) |
|------------------|--------------------|-----------------|
| CSDL             | Cơ Sở Dữ Liệu     | CSDL            |
| branch           | Chi Nhánh          | CN              |
| work_mode        | Chế Độ Làm Việc    | Mode            |
| mode.accounting  | Kế Toán            | KT              |
| mode.warehouse   | Thủ Kho            | TK              |
| mode.production  | Sản Xuất           | SX              |
| mode.pos         | POS Thu Ngân       | POS             |
| mode.hr          | Nhân Sự            | NS              |

### Tooltip texts

```
mode.accounting:
  title: "Chế độ: Kế Toán"
  body:  "Hiển thị báo cáo tài chính, sổ sách, giá thành."
  hint:  "Chuyển mode để đổi giao diện làm việc."

mode.warehouse:
  title: "Chế độ: Thủ Kho"
  body:  "Quản lý nhập/xuất kho, kiểm kê tồn kho."
  hint:  "Chuyển mode để đổi giao diện làm việc."

mode.production:
  title: "Chế độ: Sản Xuất"
  body:  "Tạo lệnh sản xuất, quản lý BOM, theo dõi tiến độ."
  hint:  "Chuyển mode để đổi giao diện làm việc."

mode.pos:
  title: "Chế độ: POS Thu Ngân"
  body:  "Giao diện bán hàng tại quầy, thanh toán, in hóa đơn."
  hint:  "Chuyển mode để đổi giao diện làm việc."

mode.hr:
  title: "Chế độ: Nhân Sự"
  body:  "Quản lý ca làm việc, chấm công, tính lương."
  hint:  "Chuyển mode để đổi giao diện làm việc."
```

---

## Notes cho C1 Implementation

- File cần sửa: `apps/web/src/components/header.tsx` (lines 90-150)
- Tạo sub-components nếu cần: `HeaderBranchSelect.tsx`, `HeaderWorkModeSelect.tsx`
- Context store: đảm bảo state persist qua `sessionStorage` hoặc cookie (không mất khi F5)
- Không import thêm thư viện ngoài shadcn/ui + lucide-react (đã có sẵn)
- Test coverage: mỗi dropdown cần ít nhất 1 unit test cho open/close + select behavior

---

*Spec version: v1 | Tổng: ~200 dòng | Next: C1 implement header.tsx fix*
