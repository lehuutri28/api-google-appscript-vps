# DESIGN SPEC — Users Form Full (Multi-tab) v1

```
Date:   2026-04-23
Owner:  C9 UX/UI
Status: SPEC-READY — awaiting C1 implementation
Ticket: TASK-USERS-FORM-FULL-001
Problem: Current edit form has 6 fields — Letri reported ~15+ missing fields
         editForm = { fullName, phone, password, roleId, branchId, isActive }
         Target: 21+ fields across 3 tabs, full HR profile, cascade org hierarchy
```

---

## 1. Tổng quan + UX Decision

### 1.1 Tại sao dùng Tab thay vì single long form

- 21+ field tổng → single form cuộn quá dài, user mất định hướng
- Tab nhóm theo context (Tài khoản / Tổ chức / Hồ sơ) → user scan nhanh hơn
- Tab cho phép validate per-tab trước khi sang tab khác
- Mobile: tab ngang scroll → vertical accordion (không vỡ layout)

### 1.2 Container

Sử dụng shadcn `Sheet` từ phải (right side panel):

| Viewport | Behaviour |
|----------|-----------|
| Desktop ≥1024px | width 640px, overlay phải |
| Tablet 768–1023px | width 80% (≈512px), overlay phải |
| Mobile ≤767px | full-screen, slide up |

Sheet được chọn thay vì full-page vì: user cần xem danh sách nhân viên phía sau khi sửa.

Sheet Header: `"Sửa nhân viên — [Tên nhân viên]"` + avatar 32px circle + badge role + nút `×`.

### 1.3 Auto-save Draft

- Trigger: `onChange` bất kỳ field (debounce 5 giây)
- API: `PATCH /api/users/:id/draft` với body `Partial<UserDetail>`
- Indicator nằm footer Sheet (căn trái, 11px):

| Trạng thái | Text | Màu |
|-----------|------|-----|
| Đang lưu | `⟳ Đang lưu...` (icon spin) | `--text-muted` |
| Đã lưu | `✓ Đã lưu lúc 14:32` | `--text-muted` |
| Lỗi | `⚠ Lưu thất bại — Thử lại` (clickable) | `--warning` |
| Dirty | `● Chưa lưu` | `--warning` |

- Khi user click `×` đóng Sheet với `isDirty === true` → `ConfirmDialog variant="warning"` (xem Section 6.6)

---

## 2. Layout Wireframe ASCII — 3 Viewport

### 2.1 Desktop (≥1024px) — Sheet right panel

```
┌─────────────────────────────────────┬──────── SHEET 640px ───────────────────────────────────┐
│                                     │ ┌──────────────────────────────────────────────────────┐ │
│   [Users table danh sách ...]       │ │ SHEET HEADER                                         │ │
│                                     │ │ [avatar 32px]  Sửa nhân viên                        │ │
│                                     │ │ Nguyễn Văn A   [badge: Thủ Kho]          [× Đóng]  │ │
│                                     │ ├──────────────────────────────────────────────────────┤ │
│                                     │ │ TAB BAR                                              │ │
│                                     │ │  [🔑 Tài khoản]  [🏢 Tổ chức]  [📋 Hồ sơ]          │ │
│                                     │ ├──────────────────────────────────────────────────────┤ │
│                                     │ │ TAB CONTENT (scrollable, padding 24px)               │ │
│                                     │ │                                                      │ │
│                                     │ │   (form fields — xem Section 3/4/5)                 │ │
│                                     │ │                                                      │ │
│                                     │ ├──────────────────────────────────────────────────────┤ │
│                                     │ │ FOOTER sticky bottom                                 │ │
│                                     │ │ ✓ Đã lưu lúc 14:32        [Huỷ]  [Lưu thay đổi]   │ │
│                                     │ └──────────────────────────────────────────────────────┘ │
└─────────────────────────────────────┴────────────────────────────────────────────────────────┘
```

### 2.2 Tablet (768–1023px)

- Sheet chiếm 80% màn hình, overlay 20% trái mờ
- Tab vẫn horizontal, shrink tab text nếu cần (icon + text ngắn)
- Form: grid 2 cột → 1 cột

### 2.3 Mobile (≤767px)

```
┌──────────────────────────────────────┐
│ SHEET full-screen, slide up          │
│ ┌────────────────────────────────┐   │
│ │ [← Back]  Sửa nhân viên  [×]  │   │
│ ├────────────────────────────────┤   │
│ │ ACCORDION (thay Tab):          │   │
│ │                                │   │
│ │ [▼ 🔑 Tài khoản           ]   │   │ ← expanded (mặc định)
│ │   [form fields — 1 cột]        │   │
│ │                                │   │
│ │ [▶ 🏢 Tổ chức             ]   │   │ ← collapsed
│ │                                │   │
│ │ [▶ 📋 Hồ sơ nhân sự      ]   │   │ ← collapsed
│ │                                │   │
│ ├────────────────────────────────┤   │
│ │ ✓ Đã lưu lúc 14:32            │   │
│ │ [Lưu thay đổi — full width]   │   │
│ └────────────────────────────────┘   │
└──────────────────────────────────────┘
```

---

## 3. TAB 1 — Tài Khoản

**Scope**: Thông tin đăng nhập + trạng thái tài khoản + avatar

### 3.1 Wireframe ASCII

```
┌────────────────────────────────────────────────────────────┐
│  ── Thông tin đăng nhập ──────────────────────────────    │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Họ và tên *               │  │ Email *               │  │
│  │ [Nguyễn Văn A           ] │  │ [nva@wecha.vn       ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Số điện thoại             │  │ Trạng thái           │  │
│  │ [0901234567             ] │  │ [● Hoạt động ▼     ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ── Mật khẩu ─────────────────────────────────────────   │
│  ℹ️ Bỏ trống nếu không muốn đổi mật khẩu                 │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Mật khẩu mới              │  │ Xác nhận mật khẩu    │  │
│  │ [••••••••           👁  ] │  │ [••••••••      👁   ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│  [weak ░░░░░░░░] [medium ██████░░] [strong ████████]       │
│   (strength bar realtime — chỉ hiện khi đang gõ)          │
│                                                            │
│  ── Ảnh đại diện ─────────────────────────────────────   │
│  ┌────────────────────────────────────────────────────┐   │
│  │                                                    │   │
│  │   [  avatar circle 80px  ]                         │   │
│  │   (preview hoặc placeholder icon)                  │   │
│  │                                                    │   │
│  │   [📷 Chọn ảnh]   [🗑️ Xoá ảnh]                    │   │
│  │                                                    │   │
│  │   Tối đa 2MB · JPG / PNG / WEBP                   │   │
│  └────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────┘
```

### 3.2 Fields Spec Tab 1

| Field | Component | Required | Validation | Ghi chú |
|-------|-----------|----------|------------|---------|
| Họ và tên | `Input` text | ✓ | min 2 ký tự | |
| Email | `Input` email | ✓ | regex email format | readonly nếu user đăng nhập bằng Google SSO |
| Số điện thoại | `Input` text | ✗ | regex `/(0[35789])\d{8}/` | onBlur validate |
| Trạng thái | `Select` | ✓ | — | Options: Hoạt động (green dot) / Tạm khoá (yellow) / Đã nghỉ (red) |
| Mật khẩu mới | `Input` password | ✗ | min 8 ký tự nếu điền | show/hide toggle icon |
| Xác nhận mật khẩu | `Input` password | ✗ | === mật khẩu mới | chỉ validate nếu password mới được điền |
| Avatar | `FileUploadGlass` | ✗ | ≤ 2MB, jpg/png/webp | preview trước khi lưu |

### 3.3 Inline Validation Chi Tiết

- **Email**: kiểm tra format `onBlur` → border đỏ + `"Email không hợp lệ"` bên dưới input
- **SĐT**: regex VN `onBlur` → `"Số điện thoại không đúng định dạng VN (0[35789]XXXXXXXX)"`
- **Password**: strength indicator bar (weak / medium / strong) realtime `onChange`
- **Confirm password**: so sánh realtime → `"Mật khẩu không khớp"` nếu khác

---

## 4. TAB 2 — Tổ Chức

**Scope**: Phân cấp tổ chức cascade 5 tầng + vai trò multi-role với branch scope

### 4.1 Wireframe ASCII

```
┌────────────────────────────────────────────────────────────┐
│  ── Phân cấp tổ chức (Cascade) ───────────────────────   │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ CSDL (năm kế toán) *      │  │ Công ty *             │  │
│  │ [2026                ▼  ] │  │ [Vua An Toàn    ▼   ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Chi nhánh *               │  │ Phòng ban             │  │
│  │ [Cần Thơ             ▼  ] │  │ [Kinh doanh    ▼   ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Vị trí công việc          │  │ Quản lý trực tiếp    │  │
│  │ [NV bán hàng        ▼  ] │  │ [Trần Thị B    ▼   ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ── Vai trò & Quyền hạn ────────────────────────────     │
│                                                            │
│  Vai trò (có thể chọn nhiều) *                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │ [Thủ Kho ×]  [Kế Toán ×]  [+ Thêm vai trò]          │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                            │
│  Scope chi nhánh theo vai trò:                            │
│  ┌──────────────────────────────────────────────────────┐ │
│  │  [badge Thủ Kho]  →  [Cần Thơ ×]  [HCM ×]  [+ CN]  │ │
│  │  [badge Kế Toán]  →  [Cần Thơ ×]            [+ CN]  │ │
│  └──────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

### 4.2 Cascade Select Logic

Hierarchy: **CSDL** → **Công ty** → **Chi nhánh** → **Phòng ban** → **Vị trí / Manager**

| Bước | Select | Filter source | API endpoint |
|------|--------|---------------|-------------|
| 1 | CSDL | luôn load tất cả | `GET /api/databases` |
| 2 | Công ty | theo CSDL | `GET /api/companies?dbId=X` |
| 3 | Chi nhánh | theo Công ty | `GET /api/branches?companyId=X` |
| 4 | Phòng ban | theo Chi nhánh | `GET /api/departments?branchId=X` |
| 5 | Vị trí | theo Phòng ban | `GET /api/positions?departmentId=X` |
| 6 | Manager | theo Phòng ban | `GET /api/users?departmentId=X&role=manager` |

**Cascade Reset Rule** (khi đổi parent, clear toàn bộ children):

```
Đổi CSDL       → clear: Công ty, Chi nhánh, Phòng ban, Vị trí, Manager
Đổi Công ty    → clear: Chi nhánh, Phòng ban, Vị trí, Manager
Đổi Chi nhánh  → clear: Phòng ban, Vị trí, Manager
Đổi Phòng ban  → clear: Vị trí, Manager
```

**Loading state**: Select con disabled + spinner icon bên trong khi đang fetch.

### 4.3 Vai trò Multi-select Spec

- `GET /api/roles` → danh sách roles
- Hiển thị dạng tag chips (không phải checkbox list)
- Mỗi chip có `×` để remove
- Sau khi chọn role → hiển thị scope row bên dưới (role-branch pairs)
- Mỗi scope row: `[Role badge]` → `[Multi-select branch chips]` + `[+ Thêm chi nhánh]`
- User có thể giữ 1 role ở nhiều chi nhánh (e.g., Thủ Kho ở Cần Thơ + HCM)

### 4.4 Fields Spec Tab 2

| Field | Component | Required | Cascade từ | API |
|-------|-----------|----------|-----------|-----|
| CSDL | `Select` | ✓ | — | GET /api/databases |
| Công ty | `Select` | ✓ | CSDL | GET /api/companies?dbId=X |
| Chi nhánh | `Select` | ✓ | Công ty | GET /api/branches?companyId=X |
| Phòng ban | `Select` | ✗ | Chi nhánh | GET /api/departments?branchId=X |
| Vị trí công việc | `Select` | ✗ | Phòng ban | GET /api/positions?departmentId=X |
| Quản lý trực tiếp | `Select` | ✗ | Phòng ban | GET /api/users?departmentId=X&role=manager |
| Vai trò | multi-select chips | ✓ min 1 | — | GET /api/roles |
| Branch scope/role | multi-select chips | ✓ per role | — | inline per role |

---

## 5. TAB 3 — Hồ Sơ Nhân Sự

**Scope**: Thông tin cá nhân + giấy tờ + hợp đồng + lương + liên hệ khẩn cấp

### 5.1 Wireframe ASCII

```
┌────────────────────────────────────────────────────────────┐
│  ── Thông tin cá nhân ─────────────────────────────────   │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Ngày sinh                 │  │ Giới tính            │  │
│  │ [📅 dd/mm/yyyy          ] │  │ [Nam ▼             ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Địa chỉ thường trú                                 │   │
│  │ [123 Nguyễn Văn Cừ, P4, Q5, HCM                ] │   │
│  └────────────────────────────────────────────────────┘   │
│                                                            │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Quê quán                                           │   │
│  │ [An Giang                                        ] │   │
│  └────────────────────────────────────────────────────┘   │
│                                                            │
│  ── Giấy tờ tuỳ thân ──────────────────────────────────  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Số CCCD                   │  │ Ngày cấp             │  │
│  │ [012345678901           ] │  │ [📅 dd/mm/yyyy     ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Nơi cấp                                            │   │
│  │ [Cục CSQLHC về TTXH — Công an TP. HCM           ] │   │
│  └────────────────────────────────────────────────────┘   │
│                                                            │
│  ── Hợp đồng lao động ─────────────────────────────────  │
│                                                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐  │
│  │ Loại hợp đồng   │  │ Số hợp đồng     │  │ Ngày ký  │  │
│  │ [Chính thức ▼ ] │  │ [HD-2025-001  ] │  │ [📅 dt ] │  │
│  └─────────────────┘  └─────────────────┘  └──────────┘  │
│                                                            │
│  ┌───────────────────────────┐                            │
│  │ Ngày vào làm *            │                            │
│  │ [📅 dd/mm/yyyy          ] │                            │
│  └───────────────────────────┘                            │
│                                                            │
│  ── Thông tin lương & BHXH ────────────────────────────  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Lương cơ bản              │  │ Số tài khoản NH      │  │
│  │ [5,000,000         VND  ] │  │ [1234567890123     ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Chi nhánh ngân hàng       │  │ Mã số BHXH           │  │
│  │ [Vietcombank HCM        ] │  │ [1234567890        ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ── Học vấn & Chuyên môn ──────────────────────────────  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Trình độ học vấn          │  │ Chuyên ngành         │  │
│  │ [Đại học ▼             ] │  │ [Quản trị KD       ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ── Liên hệ khẩn cấp ──────────────────────────────────  │
│                                                            │
│  ┌───────────────────────────┐  ┌──────────────────────┐  │
│  │ Họ tên người liên hệ      │  │ Mối quan hệ          │  │
│  │ [Nguyễn Thị B           ] │  │ [Vợ/Chồng ▼       ] │  │
│  └───────────────────────────┘  └──────────────────────┘  │
│                                                            │
│  ┌───────────────────────────┐                            │
│  │ SĐT khẩn cấp              │                            │
│  │ [0901234567             ] │                            │
│  └───────────────────────────┘                            │
└────────────────────────────────────────────────────────────┘
```

### 5.2 Fields Spec Tab 3

| Field | Component | Required | Validation | Ghi chú |
|-------|-----------|----------|------------|---------|
| Ngày sinh | `DatePickerGlass` | ✗ | ≤ today - 15 năm | Glass DatePicker custom |
| Giới tính | `Select` | ✗ | — | Nam / Nữ / Khác |
| Địa chỉ | `Input` text | ✗ | max 200 ký tự | full width |
| Quê quán | `Input` text | ✗ | max 100 ký tự | |
| Số CCCD | `Input` text | ✗ | 9 hoặc 12 chữ số | |
| Ngày cấp CCCD | `DatePickerGlass` | ✗ | maxDate = today | |
| Nơi cấp CCCD | `Input` text | ✗ | max 200 ký tự | full width |
| Ngày vào làm | `DatePickerGlass` | ✓ | maxDate = today | |
| Loại hợp đồng | `Select` | ✗ | — | Thử việc / Chính thức / Thời vụ / Cộng tác viên |
| Số hợp đồng | `Input` text | ✗ | — | |
| Ngày ký hợp đồng | `DatePickerGlass` | ✗ | — | |
| Lương cơ bản | `Input` number | ✗ | ≥ 0 | Format VND: 5,000,000 |
| Số TK ngân hàng | `Input` text | ✗ | 6–19 chữ số | |
| Chi nhánh ngân hàng | `Input` text | ✗ | — | |
| Mã số BHXH | `Input` text | ✗ | 10 chữ số | |
| Trình độ học vấn | `Select` | ✗ | — | THPT / Trung cấp / CĐ / ĐH / ThS / TS |
| Chuyên ngành | `Input` text | ✗ | — | |
| Họ tên khẩn cấp | `Input` text | ✗ | — | |
| Mối quan hệ | `Select` | ✗ | — | Bố/Mẹ / Vợ/Chồng / Anh/Chị/Em / Bạn bè / Khác |
| SĐT khẩn cấp | `Input` text | ✗ | regex VN | |

---

## 6. UX Patterns Chi Tiết

### 6.1 Auto-save Draft

```
Trigger:   onChange bất kỳ field (debounce 5s)
API:       PATCH /api/users/:id/draft  { field: value }
Location:  Sheet footer, căn trái, font-size 11px

States:
  IDLE     →  (không hiển thị gì)
  DIRTY    →  "● Chưa lưu"         --warning
  SAVING   →  "⟳ Đang lưu..."      --text-muted  (icon spin)
  SAVED    →  "✓ Đã lưu lúc 14:32" --text-muted
  ERROR    →  "⚠ Lưu thất bại — Thử lại"  --warning  (click = retry)
```

### 6.2 Tab Validation Trước Khi Switch

Khi user click tab khác:

1. Validate current tab (required fields + format)
2. Nếu pass → switch tab bình thường
3. Nếu fail → show inline errors + shake animation tab header + KHÔNG switch

**Tab header states**:

| State | Text color | Indicator |
|-------|-----------|-----------|
| Default | `--text-secondary` | — |
| Active | `--text-primary` | border-bottom 2px `#4CAF50` |
| Error | `--danger` | badge đỏ `(2)` bên phải label |
| Complete | `--success` | dấu `✓` nhỏ bên phải label |

### 6.3 Cascade Select Loading State

```
Sequence:
  User chọn Chi nhánh mới
  ↓
  Phòng ban → disabled + "Đang tải..." + spinner icon bên trong Select
  ↓
  GET /api/departments?branchId=X resolve
  ↓
  Phòng ban → enabled + list options mới
```

Khi parent thay đổi, children select phải:
- `disabled = true`
- `value = undefined`
- Hiện spinner icon trong trigger button

### 6.4 DatePickerGlass (Component Mới)

Component custom vì shadcn không có DatePicker mặc định.

**Trigger** (Input style):
- Glass-input styling, Calendar icon bên phải
- Click icon hoặc click input → mở popover
- Display format: `dd/mm/yyyy` (VN standard)

**Popover Calendar**:

```
┌────────────────────────────────┐
│  ‹  Tháng 4 / 2026  ›         │
├────────────────────────────────┤
│  CN  T2  T3  T4  T5  T6  T7   │
│                 1   2   3   4  │
│   5   6   7   8   9  10  11   │
│  12  13  14  15  16  17  18   │
│  19  20  21  22  23  24  25   │
│  26  27  28  29  30           │
└────────────────────────────────┘
```

**Visual tokens**:

| Element | CSS |
|---------|-----|
| Popover background | `rgba(12,12,24,0.95)`, blur(28px) |
| Selected day | `bg: #4CAF50`, rounded-full, text white |
| Today | `border: 1px dashed rgba(255,255,255,0.4)` |
| Hover | `bg: rgba(255,255,255,0.08)` |
| Disabled day | `color: --text-muted`, `cursor: not-allowed` |

**Keyboard navigation**:
- `Arrow` keys: di chuyển ngày
- `Enter`: chọn ngày + đóng popover
- `Esc`: đóng popover không chọn

**Props interface**:

```typescript
interface DatePickerGlassProps {
  value?: Date;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
}
```

### 6.5 FileUploadGlass (Component Mới — Avatar)

**Design drop zone**:

```
┌──────────────────────────────────────────┐
│                                          │
│       [circle avatar 80px]               │
│       (preview / placeholder)            │
│                                          │
│   Kéo thả ảnh vào đây hoặc             │
│   [📷 Chọn từ máy tính]                 │
│                                          │
│   JPG · PNG · WEBP · Tối đa 2MB        │
│                                          │
└──────────────────────────────────────────┘
```

**States**:

| State | Border | Background |
|-------|--------|-----------|
| Default | `2px dashed rgba(255,255,255,0.22)` | transparent |
| Drag over | `2px dashed #4CAF50` | `rgba(74,222,128,0.05)` |
| Has image | `2px solid rgba(255,255,255,0.22)` | transparent |
| Error | `2px dashed rgba(248,113,113,0.9)` | `rgba(248,113,113,0.05)` |

**Preview**: circular crop 80px, overlay `×` button (top-right, --danger bg) khi hover.

**Error messages** (inline, bên dưới zone):
- File > 2MB → `"File quá lớn (tối đa 2MB)"`
- Sai định dạng → `"Định dạng không hợp lệ (JPG/PNG/WEBP)"`

**Props interface**:

```typescript
interface FileUploadGlassProps {
  value?: File | string; // File object hoặc URL string (existing avatar)
  onChange: (file: File | null) => void;
  maxSizeMB?: number;    // default: 2
  accept?: string;       // default: "image/jpeg,image/png,image/webp"
  disabled?: boolean;
}
```

### 6.6 Unsaved Changes Guard

```typescript
// Trigger: user click × đóng Sheet khi isDirty === true
const handleSheetClose = async () => {
  if (!isDirty) {
    closeSheet();
    return;
  }
  const confirmed = await confirmDialog({
    variant: 'warning',
    title: 'Huỷ thay đổi?',
    description: 'Các thay đổi chưa được lưu sẽ bị mất.',
    confirmText: 'Huỷ thay đổi',
    cancelText: 'Tiếp tục chỉnh sửa',
  });
  if (confirmed) {
    resetForm();
    closeSheet();
  }
};
```

---

## 7. Component Reuse Map

| Task cần | Component | Status |
|----------|-----------|--------|
| Xác nhận xoá user | `ConfirmDialog variant="danger"` | OK — Spec C9-DIALOG-SYSTEM-001 |
| Unsaved changes guard | `ConfirmDialog variant="warning"` | OK — Spec C9-DIALOG-SYSTEM-001 |
| Save success / error | `AlertToast` | OK — Spec C9-DIALOG-SYSTEM-001 |
| Date fields | `DatePickerGlass` | NEW — xem Section 6.4 |
| Avatar upload | `FileUploadGlass` | NEW — xem Section 6.5 |
| Tab container (desktop) | `Tabs` shadcn | OK — available |
| Sheet container | `Sheet` shadcn (side right) | OK — available |
| Mobile sections | `Accordion` shadcn | OK — available |
| Cascade dropdown | `Select` shadcn + `useEffect` | OK — composition pattern |
| Multi-select role chips | `CommandInput` + badge + chips | OK — custom composition |
| Password strength bar | inline div (custom CSS) | OK — simple implementation |

---

## 8. API Contract

```typescript
// GET /api/users/:id — load form data (pre-fill all tabs)
interface UserDetail {
  id: string;

  // Tab 1 — Tài khoản
  fullName: string;
  email: string;
  phone?: string;
  isActive: 'active' | 'locked' | 'resigned';
  avatarUrl?: string;

  // Tab 2 — Tổ chức
  dbId?: string;
  companyId?: string;
  branchId: string;
  departmentId?: string;
  positionId?: string;
  managerId?: string;
  roles: {
    roleId: string;
    roleName: string;
    branchIds: string[];
  }[];

  // Tab 3 — Hồ sơ nhân sự
  dob?: string;                    // ISO date "YYYY-MM-DD"
  gender?: 'male' | 'female' | 'other';
  address?: string;
  hometown?: string;
  nationalId?: string;
  nationalIdDate?: string;
  nationalIdPlace?: string;
  startDate?: string;              // required on save
  contractType?: 'probation' | 'official' | 'seasonal' | 'collaborator';
  contractNumber?: string;
  contractDate?: string;
  baseSalary?: number;
  bankAccount?: string;
  bankBranch?: string;
  socialInsuranceId?: string;
  education?: 'high_school' | 'intermediate' | 'college' | 'university' | 'master' | 'phd';
  major?: string;
  emergencyName?: string;
  emergencyRelation?: string;
  emergencyPhone?: string;
}

// PATCH /api/users/:id — lưu toàn bộ khi click "Lưu thay đổi"
// Body: Partial<UserDetail>
// Response 200: { success: true } → đóng Sheet + AlertToast success
// Response 4xx/5xx: { error: string } → AlertToast error + KHÔNG đóng Sheet

// PATCH /api/users/:id/draft — auto-save từng field
// Body: Partial<UserDetail> (1 hoặc vài field thay đổi)
// Response 200: { savedAt: string } → cập nhật indicator
// Response 4xx: cập nhật indicator "⚠ Lưu thất bại"

// Cascade APIs
// GET /api/databases
// GET /api/companies?dbId=X
// GET /api/branches?companyId=X
// GET /api/departments?branchId=X
// GET /api/positions?departmentId=X
// GET /api/users?departmentId=X&role=manager
// GET /api/roles
```

---

## 9. Mobile Accordion Spec (≤767px)

Thay Tab bằng shadcn `Accordion`:

```typescript
<Accordion type="single" defaultValue="account" collapsible>
  <AccordionItem value="account">
    <AccordionTrigger>
      🔑 Tài khoản
      {accountErrors > 0 && <Badge variant="destructive">{accountErrors}</Badge>}
    </AccordionTrigger>
    <AccordionContent>
      {/* Tab 1 fields — 1 cột 100% width */}
    </AccordionContent>
  </AccordionItem>

  <AccordionItem value="org">
    <AccordionTrigger>
      🏢 Tổ chức
      {orgErrors > 0 && <Badge variant="destructive">{orgErrors}</Badge>}
    </AccordionTrigger>
    <AccordionContent>
      {/* Tab 2 fields */}
    </AccordionContent>
  </AccordionItem>

  <AccordionItem value="profile">
    <AccordionTrigger>
      📋 Hồ sơ nhân sự
      {profileErrors > 0 && <Badge variant="destructive">{profileErrors}</Badge>}
    </AccordionTrigger>
    <AccordionContent>
      {/* Tab 3 fields */}
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

**Mobile-specific rules**:
- Tất cả fields: `width: 100%`, 1 cột
- Không có horizontal scroll
- Nút "Lưu thay đổi": sticky bottom, full width, height 48px (thumb-friendly)
- Auto-save indicator: trên nút lưu, căn giữa
- Sheet animation: `slide-up` từ bottom

**Accordion header styling**:

```css
AccordionTrigger {
  background: rgba(255,255,255,0.04);
  border-bottom: 1px solid rgba(255,255,255,0.08);
  color: var(--text-primary);
  padding: 16px;
  font-size: 15px;
  font-weight: 500;
}
```

---

## 10. Acceptance Criteria (20 Items)

1. Khi mở Sheet "Sửa nhân viên" thì hiển thị 3 tab (Tài khoản / Tổ chức / Hồ sơ), mặc định active Tab 1 "Tài khoản"
2. Khi Tab 1 có lỗi validation thì tab header hiển thị badge đỏ với số lỗi, ví dụ `"Tài khoản (2)"`
3. Khi user click tab khác mà Tab hiện tại có required field trống thì không switch tab + inline error hiển thị bên dưới field thiếu
4. Khi user thay đổi bất kỳ field nào thì sau 5 giây indicator `"⟳ Đang lưu..."` xuất hiện → chuyển `"✓ Đã lưu lúc HH:MM"` khi draft PATCH trả 200
5. Khi user click `×` đóng Sheet với `isDirty=true` thì `ConfirmDialog variant="warning"` xuất hiện với text "Huỷ thay đổi?"
6. Khi user chọn Công ty mới thì Chi nhánh, Phòng ban, Vị trí, Manager đều reset về placeholder (cascade clear)
7. Khi user chọn Chi nhánh thì Phòng ban Select disabled + spinner → sau khi API trả về thì enable với options mới
8. Khi user thêm vai trò "Thủ Kho" thì xuất hiện scope row với multi-select chi nhánh bên dưới panel vai trò
9. Khi user nhập email sai format và blur thì border input chuyển đỏ + `"Email không hợp lệ"` hiển thị bên dưới input
10. Khi user nhập SĐT không khớp regex VN `/(0[35789])\d{8}/` và blur thì `"Số điện thoại không đúng định dạng (0[35789]XXXXXXXX)"`
11. Khi user đang gõ Mật khẩu mới thì strength bar hiển thị realtime (weak đỏ / medium vàng / strong xanh)
12. Khi Xác nhận mật khẩu khác Mật khẩu mới thì `"Mật khẩu không khớp"` hiển thị realtime khi đang gõ confirm field
13. Khi user click "Lưu thay đổi" và PATCH `/api/users/:id` trả 200 thì Sheet đóng + `AlertToast variant="success"` `"Cập nhật thành công"`
14. Khi PATCH trả 4xx/5xx thì `AlertToast variant="error"` hiển thị + Sheet KHÔNG đóng (user giữ nguyên thay đổi để sửa lại)
15. Khi viewport ≤ 767px thì Tab được thay bằng shadcn Accordion, mặc định mở section "Tài khoản"
16. Khi user click Calendar icon trên DatePickerGlass thì popover glass-card hiện lịch tháng hiện tại với đúng VN format
17. Khi user chọn ngày trên DatePickerGlass thì popover đóng + input hiển thị `dd/mm/yyyy`
18. Khi user drag ảnh vào Avatar dropzone thì border chuyển `#4CAF50` + text `"Thả ảnh tại đây"` xuất hiện
19. Khi user chọn ảnh > 2MB thì `"File quá lớn (tối đa 2MB)"` hiển thị inline bên dưới dropzone, ảnh không được upload
20. Khi user hover row nhân viên trong bảng danh sách thì nút "Sửa" visible + click mở Sheet với form pre-filled đúng dữ liệu user đó

---

## 11. New Components Cần C1 Tạo

### 11.1 DatePickerGlass

```
File:   src/components/ui/date-picker-glass.tsx
Deps:   date-fns (format/parse/isValid), @radix-ui/react-popover (hoặc shadcn Popover)
```

**Checklist implementation**:
- [ ] Trigger input với Calendar icon, glass-input style
- [ ] Popover với calendar grid tháng hiện tại
- [ ] Navigation tháng trước/sau (arrow buttons)
- [ ] Click header tháng/năm → chuyển sang month picker overlay
- [ ] Selected day: `bg #4CAF50`, rounded-full
- [ ] Today highlight: border dashed
- [ ] Disabled days: muted + `cursor: not-allowed`
- [ ] `minDate` / `maxDate` enforcement
- [ ] Keyboard: Arrow/Enter/Esc
- [ ] Output format: `dd/mm/yyyy` display, `Date` object onChange

### 11.2 FileUploadGlass

```
File:   src/components/ui/file-upload-glass.tsx
Deps:   native <input type="file"> (không cần react-dropzone)
```

**Checklist implementation**:
- [ ] Drop zone với dashed border, glass background
- [ ] `onDragOver` / `onDrop` handlers
- [ ] Native `<input type="file" accept="...">` hidden, trigger khi click zone
- [ ] Circular preview 80px nếu có ảnh (File object → `URL.createObjectURL`)
- [ ] Existing avatar: nhận string URL → hiển thị `<img>` preview
- [ ] `×` overlay button để xoá ảnh (gọi `onChange(null)`)
- [ ] Validation: size check + MIME type check trước khi gọi `onChange`
- [ ] Error message inline bên dưới zone
- [ ] Drag-over state: border xanh lá + text thay đổi
- [ ] `disabled` prop: vô hiệu hoá toàn bộ interactions

---

## 12. Crystal Glass Tokens Reference

```css
/* Background & Surface */
--glass-bg:       rgba(12, 12, 24, 0.78);
--glass-effect:   blur(28px) saturate(180%) brightness(1.08);
--glass-border:   1px solid rgba(255, 255, 255, 0.22);

/* Text */
--text-primary:   rgba(255, 255, 255, 0.92);
--text-secondary: rgba(255, 255, 255, 0.70);
--text-muted:     rgba(255, 255, 255, 0.52);

/* Brand Colors */
--primary:           #4CAF50;
--brand-gold-light:  #FFC107;

/* Semantic */
--danger:   rgba(248, 113, 113, 0.9);
--warning:  rgba(251, 191, 36,  0.9);
--success:  rgba(74,  222, 128, 0.9);
--info:     rgba(96,  165, 250, 0.9);

/* Sheet width */
--sheet-width-desktop: 640px;
--sheet-width-tablet:  80vw;
--sheet-width-mobile:  100vw;
```

---

## 13. Implementation Notes cho C1

1. **Form state management**: Dùng `react-hook-form` + `zodResolver` — tạo 3 schema riêng per tab, merge khi submit
2. **Cascade**: Mỗi cascade field dùng `useEffect` watch parent value → reset child + fetch mới. Bọc trong custom hook `useCascadeSelect`
3. **isDirty tracking**: `react-hook-form` có sẵn `formState.isDirty` — dùng để guard Sheet close
4. **Auto-save debounce**: `useDebounce(watchAll, 5000)` + `useEffect` gọi draft PATCH
5. **Tab error badge**: Đếm `formState.errors` per tab section bằng field path prefix
6. **Password**: field `newPassword` và `confirmPassword` — chỉ đưa vào PATCH body nếu `newPassword !== ''`
7. **Avatar upload**: Submit form nếu có File mới → `PUT /api/users/:id/avatar` (multipart) trước khi PATCH profile → nhận URL mới → điền vào `avatarUrl`
8. **Mobile detect**: `useMediaQuery('(max-width: 767px)')` → render Accordion thay Tabs

---

*Spec version 1 — C9 UX/UI — 2026-04-23*
*Tổng field: 21 field (Tab1: 7, Tab2: 8, Tab3: 20 — một số overlap với org)*
*New components cần tạo: DatePickerGlass, FileUploadGlass*
*Component tái sử dụng: ConfirmDialog, AlertToast, Sheet, Tabs, Accordion, Select, Input, Badge, Avatar*
