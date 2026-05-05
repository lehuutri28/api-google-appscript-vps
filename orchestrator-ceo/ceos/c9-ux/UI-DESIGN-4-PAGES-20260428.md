# UI DESIGN — 4 TRANG MỚI
**Ngày**: 2026-04-28
**Owner**: C9 UX (claude-sonnet-4-6)
**Status**: Draft — chờ Letri duyệt trước khi implement

---

## Quy ước chung (tất cả 4 trang)

- Theme: Wecha Crystal Glass — `var(--theme-glass-bg)`, `var(--text-primary)`
- Font: Be Vietnam Pro
- Màu chính: xanh moss `#3A8F00`, nâu `#8B5E3C`, vàng `#D4A373`
- Glass card: `rgba(255,255,255,0.10)` + `blur(28px)` + `border: 1px solid rgba(255,255,255,0.22)`
- KHÔNG hardcode `bg-white`, `color: #000`, `background: white`
- Sidebar luôn hiện, footer không che sidebar (regression rule)
- Responsive: desktop-first, hỗ trợ tablet 1024px

---

## TRANG 1 — `/admin/manufacturing/categories`
**Mục đích**: Admin nhà máy chọn loại hàng nào được phép đưa vào sản xuất.

### Wireframe ASCII

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ SIDEBAR │  HEADER: Danh mục hàng sản xuất                [🔔] [Avatar]       │
│         ├──────────────────────────────────────────────────────────────────── │
│  Nav    │  [🔍 Tìm tên / mã danh mục...]  [Cấp: Tất cả ▼]  [+ Xuất Excel]  │
│  Items  │                                                                      │
│         │  ┌─────────────────────────────── BULK BAR (hiện khi chọn) ──────┐ │
│         │  │ ☑ Đã chọn 3  [Bật SX]  [Tắt SX]  [Bỏ chọn]                  │ │
│         │  └──────────────────────────────────────────────────────────────┘ │
│         │                                                                      │
│         │  ┌───────────────────────────────────────────────── TREE TABLE ──┐ │
│         │  │ ☐  Tên danh mục          Mã      Số SP   SX?   Hành động     │ │
│         │  │────────────────────────────────────────────────────────────── │ │
│         │  │ ☐ ▶ Trà                  CAT-001  245    [●ON]  [...]         │ │
│         │  │ ☐   ├─ Trà đen           CAT-002   82    [●ON]  [...]         │ │
│         │  │ ☐   ├─ Trà xanh          CAT-003   54    [●ON]  [...]         │ │
│         │  │ ☐   ├─ Olong             CAT-004   42    [○OFF] [...]         │ │
│         │  │ ☐   └─ Trà trắng         CAT-005   67    [●ON]  [...]         │ │
│         │  │ ☐ ▶ Phụ gia              CAT-010   88    [●ON]  [...]         │ │
│         │  │ ☐   ├─ Hương liệu        CAT-011   24    [○OFF] [...]         │ │
│         │  │ ☐   └─ Chất bảo quản     CAT-012   16    [●ON]  [...]         │ │
│         │  │ ☐ ▶ Bao bì               CAT-020   33    [○OFF] [...]         │ │
│         │  │────────────────────────────────────────────────────────────── │ │
│         │  │  Hiển thị 1-9 / 42 danh mục  [< 1  2  3  4  5 >]             │ │
│         │  └──────────────────────────────────────────────────────────────┘ │
│         │                                                                      │
│         │  [DRAWER phải — hiện khi click [...]]:                              │
│         │  ┌───────────────────────────────────────────────────────────────┐  │
│         │  │ Trà đen (CAT-002)                                    [✕]     │  │
│         │  │ ─────────────────────────────────────────────────────────── │  │
│         │  │ Cho phép sản xuất:  [Toggle ●ON ]                           │  │
│         │  │ Cho phép bán:       [Toggle ●ON ]                           │  │
│         │  │ Cho phép mua:       [Toggle ●ON ]                           │  │
│         │  │ Cho phép dạy học:   [Toggle ○OFF]                           │  │
│         │  │ Số SP: 82 sản phẩm  → [Xem danh sách SP]                   │  │
│         │  │                                          [Lưu]  [Hủy]       │  │
│         │  └───────────────────────────────────────────────────────────── │  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Component List

| Component | Type | Ghi chú |
|---|---|---|
| `CategorySearchInput` | Input + debounce 300ms | Tìm tên hoặc mã |
| `LevelFilter` | Select dropdown | Cấp 1 / Cấp 2 / Tất cả |
| `BulkActionBar` | Sticky bar | Hiện khi checkbox > 0 |
| `TreeTable` | Custom table | Expand/collapse node cha |
| `ProductionToggle` | Toggle switch | Inline, call PATCH ngay |
| `RowMenu (...)` | Dropdown menu | Edit scope / Xem SP |
| `ScopesDrawer` | Right drawer | Chỉnh 4 cờ cùng lúc |
| `Pagination` | Standard | 20 rows/page |
| `ExportButton` | Button | Export Excel danh mục |

### Endpoint API cần

```
GET  /api/categories?is_for_production=true&parent_id=null&search=&page=
GET  /api/categories?parent_id={id}   → load con theo node
PATCH /api/categories/{id}            → { is_for_production: bool }
POST  /api/categories/bulk            → { ids: [], is_for_production: bool }
GET  /api/categories/{id}/products    → count + list SP thuộc danh mục
GET  /api/categories/export           → file Excel
```

### Schema DB cần thêm

Không cần thêm — cột `is_for_production` đã có từ migration 0078.

### Rule bảo mật

- Chỉ role `ADMIN`, `MANUFACTURING_MANAGER` mới thấy trang này
- Toggle inline ghi audit log: `{user_id, category_id, field: 'is_for_production', old, new, timestamp}`
- Bulk action tối đa 100 danh mục/lần tránh timeout

---

## TRANG 2 — `/admin/finance/payment-requests`
**Mục đích**: Nhân viên xin duyệt chi, quản lý phê duyệt, kế toán chi tiền, hệ thống tự ghi sổ quỹ.

### Wireframe ASCII — List view

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ SIDEBAR │  HEADER: Đề nghị thanh toán              [+ Tạo đề nghị]  [🔔][A] │
│         ├──────────────────────────────────────────────────────────────────── │
│  Nav    │  [Chờ duyệt (12)] [Đã duyệt (5)] [Từ chối (2)] [Đã chi (38)] [Tất cả] │
│         │                                                                      │
│         │  Filter:  [Ngày từ──đến]  [Chi nhánh ▼]  [Người đề nghị ▼]  [Xóa filter] │
│         │                                                                      │
│         │  ┌──────────────────────────────────────── TABLE ─────────────────┐ │
│         │  │ Số phiếu    Ngày    Người ĐN   Loại chi   Số tiền   TT     ⋮  │ │
│         │  │─────────────────────────────────────────────────────────────── │ │
│         │  │ PR-2026-001  28/4  Nguyễn A   NCC        5.200.000  🟡 Chờ  ⋮ │ │
│         │  │ PR-2026-002  28/4  Trần B     Vận hành   850.000    🟡 Chờ  ⋮ │ │
│         │  │ PR-2026-003  27/4  Lê C       Lương      12.000.000 🟢 Duyệt ⋮│ │
│         │  │ PR-2026-004  27/4  Phạm D     Khác       300.000    🔴 Từ chối│ │
│         │  │ PR-2026-005  26/4  Hoàng E    NCC        2.100.000  ✅ Đã chi ⋮│ │
│         │  │─────────────────────────────────────────────────────────────── │ │
│         │  │  Tổng đề nghị chờ: 24.750.000đ    [< 1  2  3 >]    20/trang  │ │
│         │  └──────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Wireframe ASCII — Form tạo mới (Modal full)

```
┌─────────────────────────── TẠO ĐỀ NGHỊ THANH TOÁN ──────────────────────────┐
│                                                                    [✕]        │
│  Loại chi:  [○ NCC]  [○ Lương]  [○ Vận hành]  [○ Khác]                      │
│                                                                               │
│  ┌───────────────────────────────┐  ┌───────────────────────────────────┐    │
│  │ Người nhận / Tên NCC          │  │ Chi nhánh                         │    │
│  │ [___________________________] │  │ [Hà Nội ▼                       ] │    │
│  └───────────────────────────────┘  └───────────────────────────────────┘    │
│                                                                               │
│  ┌───────────────────────────────┐  ┌───────────────────────────────────┐    │
│  │ Số tiền (VNĐ)                 │  │ Ngày cần chi                      │    │
│  │ [5.200.000                  ] │  │ [28/04/2026                     ] │    │
│  └───────────────────────────────┘  └───────────────────────────────────┘    │
│                                                                               │
│  Lý do / Mô tả:                                                               │
│  [Thanh toán hoá đơn NVL trà đen tháng 4...                               ]  │
│                                                                               │
│  Tài khoản ngân hàng người nhận:                                              │
│  [Tên NH ▼]  [Số TK: ________________________]  [Tên chủ TK: ___________]   │
│                                                                               │
│  Đính kèm hoá đơn / chứng từ:                                                 │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │  📎 Kéo thả file PDF/JPG/PNG vào đây hoặc [Chọn file]  (tối đa 5 file) │ │
│  │  [invoice-04-2026.pdf ✕]                                                │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                               │
│  Liên kết đơn mua hàng (tùy chọn):  [Tìm PO# ▼]                             │
│                                                                               │
│                                    [Hủy]  [Gửi đề nghị →]                    │
└───────────────────────────────────────────────────────────────────────────────┘
```

### Wireframe ASCII — Chi tiết & Workflow approval

```
┌─────────────────────────── CHI TIẾT PR-2026-001 ─────────────────────────────┐
│                                                                    [✕]        │
│  ┌──────────── THÔNG TIN ────────────┐  ┌──────────── WORKFLOW ──────────┐   │
│  │ Số phiếu: PR-2026-001             │  │ ① Tạo đề nghị     ✅ 28/4 10:00│   │
│  │ Người đề nghị: Nguyễn A           │  │    Nguyễn Anh                  │   │
│  │ Loại chi: NCC                     │  │                                 │   │
│  │ Số tiền: 5.200.000đ               │  │ ② Quản lý duyệt   🟡 Đang chờ │   │
│  │ Ngày cần chi: 30/04/2026          │  │    [Duyệt ✓]  [Từ chối ✗]     │   │
│  │ Chi nhánh: Hà Nội                 │  │    Ghi chú: [_______________]  │   │
│  │ Lý do: Thanh toán HĐ NVL...       │  │                                 │   │
│  │ TK nhận: VCB - 1234567890         │  │ ③ Kế toán chi     ⚫ Chưa tới  │   │
│  │                                   │  │                                 │   │
│  │ File đính kèm:                    │  │ ④ Đã thanh toán   ⚫ Chưa tới  │   │
│  │ [📄 invoice-04-2026.pdf]          │  │                                 │   │
│  └───────────────────────────────────┘  └─────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────────┘
```

### Component List

| Component | Type | Ghi chú |
|---|---|---|
| `StatusTabs` | Tab bar | Filter nhanh theo trạng thái |
| `DateRangeFilter` | Date picker range | |
| `BranchFilter` | Select | Multi-branch |
| `RequestorFilter` | Autocomplete | Tìm tên nhân viên |
| `PaymentRequestTable` | Table | Sort theo ngày, số tiền |
| `StatusBadge` | Badge | 4 màu trạng thái |
| `CreateRequestModal` | Modal | Full-screen trên mobile |
| `FileUploadZone` | Dropzone | PDF/JPG/PNG, max 5 file, 10MB |
| `BankAccountInput` | Compound input | NH + Số TK + Chủ TK |
| `WorkflowTimeline` | Vertical stepper | 4 bước: Tạo→Duyệt→Chi→Xong |
| `ApprovalActions` | Button group | Duyệt / Từ chối + textarea ghi chú |
| `CashbookLinkBadge` | Info badge | Hiện số phiếu sổ quỹ khi đã chi |

### Endpoint API cần

```
GET    /api/payment-requests?status=&branch=&from=&to=&page=
POST   /api/payment-requests                  → tạo mới
GET    /api/payment-requests/{id}             → chi tiết
PATCH  /api/payment-requests/{id}/approve     → { note? }   [MANAGER]
PATCH  /api/payment-requests/{id}/reject      → { note }    [MANAGER]
PATCH  /api/payment-requests/{id}/disburse    → { actual_amount, disburse_date } [ACCOUNTANT]
PATCH  /api/payment-requests/{id}/paid        → { ref_number } [ACCOUNTANT]
POST   /api/payment-requests/{id}/attachments → multipart upload
GET    /api/payment-requests/{id}/attachments/{file_id} → download
```

### Schema DB cần thêm

```sql
-- Bảng chính
CREATE TABLE payment_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number  TEXT UNIQUE NOT NULL,  -- PR-2026-001
  company_id      UUID NOT NULL,
  branch_id       UUID REFERENCES branches(id),
  requestor_id    UUID NOT NULL REFERENCES users(id),
  type            TEXT NOT NULL,         -- 'supplier' | 'salary' | 'operations' | 'other'
  amount          NUMERIC(18,0) NOT NULL,
  needed_by_date  DATE,
  description     TEXT,
  bank_name       TEXT,
  bank_account    TEXT,
  bank_account_name TEXT,
  purchase_order_id UUID,               -- liên kết PO (optional)
  status          TEXT NOT NULL DEFAULT 'pending',
    -- 'pending' | 'approved' | 'rejected' | 'disbursed' | 'paid'
  approved_by     UUID REFERENCES users(id),
  approved_at     TIMESTAMPTZ,
  approved_note   TEXT,
  disbursed_by    UUID REFERENCES users(id),
  disbursed_at    TIMESTAMPTZ,
  actual_amount   NUMERIC(18,0),
  paid_ref_number TEXT,                 -- số phiếu sổ quỹ / mã chuyển khoản
  cashbook_entry_id UUID,              -- link sang cashbook khi đã chi
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- File đính kèm
CREATE TABLE payment_request_attachments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id   UUID NOT NULL REFERENCES payment_requests(id) ON DELETE CASCADE,
  filename     TEXT NOT NULL,
  file_url     TEXT NOT NULL,
  file_size    INTEGER,
  mime_type    TEXT,
  uploaded_by  UUID REFERENCES users(id),
  uploaded_at  TIMESTAMPTZ DEFAULT now()
);

-- Index
CREATE INDEX idx_pr_status_branch ON payment_requests(status, branch_id);
CREATE INDEX idx_pr_requestor ON payment_requests(requestor_id);
CREATE INDEX idx_pr_created_at ON payment_requests(created_at DESC);
```

### Rule bảo mật

| Rule | Chi tiết |
|---|---|
| Tạo đề nghị | Mọi nhân viên có role `STAFF` trở lên |
| Duyệt / Từ chối | Chỉ `MANAGER`, `BRANCH_MANAGER` |
| Chi (disburse) | Chỉ `ACCOUNTANT`, `FINANCE_MANAGER` |
| Đánh dấu đã chi | Chỉ `ACCOUNTANT`, `FINANCE_MANAGER` |
| Xem tất cả chi nhánh | Chỉ `ADMIN`, `FINANCE_MANAGER` |
| Hạn mức tự duyệt | `BRANCH_MANAGER` tự duyệt ≤ 5.000.000đ; trên mức → escalate `FINANCE_MANAGER` |
| File đính kèm | URL signed, expire 1h, không public |
| Audit log | Mọi thay đổi status ghi log (user_id, old_status, new_status, timestamp) |

---

## TRANG 3 — `/admin/daily-reports`
**Mục đích**: Báo cáo cuối ca/ngày cho thu ngân, thủ kho, quản lý sản xuất và tổng hợp CEO.

### Wireframe ASCII — Layout chính

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ SIDEBAR │  HEADER: Báo cáo ngày       [Ngày: 28/04/2026 ▼]  [Chi nhánh ▼]   │
│         ├──────────────────────────────────────────────────────────────────── │
│  Nav    │  [Bán hàng]  [Kho]  [Sản xuất]  [Tổng hợp]                        │
│         │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│         │                                                                      │
│         │  ── TAB: BÁN HÀNG ──────────────────────────────────────────────   │
│         │                                                                      │
│         │  KPI Cards (4 box ngang):                                            │
│         │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│         │  │ 🛒 Đơn hàng│  │💰 DT    │  │↩ Hoàn trả│  │✅ Thu thực│           │
│         │  │  247      │  │ 18.2M   │  │  320K    │  │ 17.88M  │           │
│         │  │ ▲ +12%    │  │ ▲ +8%   │  │ ▼ -2%   │  │ ▲ +8%  │           │
│         │  └──────────┘  └──────────┘  └──────────┘  └──────────┘           │
│         │                                                                      │
│         │  ┌─────────────────────────────────────────────────────────────┐   │
│         │  │ Phân kênh: [🥧 POS 180đơn 73%]  [🌐 Online 67đơn 27%]      │   │
│         │  └─────────────────────────────────────────────────────────────┘   │
│         │                                                                      │
│         │  Bảng chi tiết theo nhân viên:                                       │
│         │  ┌──────────────────────────────────────────────────────────────┐  │
│         │  │ Nhân viên      Ca    Đơn  DT         Tiền mặt   CK          │  │
│         │  │──────────────────────────────────────────────────────────────│  │
│         │  │ Nguyễn Thu A   Sáng  82   6.200.000  4.100.000  2.100.000   │  │
│         │  │ Trần Thu B     Chiều 95   7.500.000  5.000.000  2.500.000   │  │
│         │  │ Lê Thu C       Tối   70   4.500.000  3.000.000  1.500.000   │  │
│         │  └──────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Wireframe ASCII — Tab Kho

```
│  ── TAB: KHO ───────────────────────────────────────────────────────────── │
│                                                                              │
│  KPI Cards:                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐       │
│  │ 📦 Nhập  │  │ 📤 Xuất  │  │ 🔄 Chuyển│  │ ⚠ Kiểm kê chênh lệch│       │
│  │ 124 phiếu│  │ 98 phiếu │  │  12 phiếu│  │     3 sản phẩm       │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────────┘       │
│                                                                              │
│  Bảng chi tiết phiếu nhập/xuất:                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Mã phiếu   Loại   Kho     SP chính    SL      Giá trị    Thủ kho    │   │
│  │ WH-001     Nhập   KHo-HN  Trà đen     500kg   15.000.000 Nguyễn X   │   │
│  │ WH-002     Xuất   Kho-HN  Trà xanh    200kg    6.000.000 Nguyễn X   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  Chênh lệch kiểm kê (highlight đỏ):                                          │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ SP                SKU         Tồn HT    Kiểm kê   Chênh    Ghi chú  │   │
│  │ [!] Trà đen 500g  SKU-001    120kg      115kg     -5kg     Đang xử lý│   │
│  └──────────────────────────────────────────────────────────────────────┘   │
```

### Wireframe ASCII — Tab Sản xuất

```
│  ── TAB: SẢN XUẤT ─────────────────────────────────────────────────────── │
│                                                                              │
│  KPI Cards:                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │ ✅ Lệnh HT│  │📦 Sản lượng│ │ ♻ Hao hụt│  │ 📊 OEE   │                   │
│  │ 8/10 lệnh │  │  2.450kg  │  │ 3.2%     │  │ 84.5%    │                   │
│  │           │  │           │  │ Mục tiêu │  │ 🎯 ≥80%  │                   │
│  │           │  │           │  │ <5%  ✅  │  │   ✅ OK  │                   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘                   │
│                                                                              │
│  Bảng lệnh sản xuất:                                                         │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Lệnh SX    SP đầu ra    SL kế hoạch  SL thực tế  Hao hụt  Trạng thái│   │
│  │ MO-2026-01  Trà đen 500g  500kg       498kg       2kg  0.4%  ✅ Xong │   │
│  │ MO-2026-02  Trà xanh 200g 200kg       192kg       8kg  4.0%  ✅ Xong │   │
│  │ MO-2026-03  Olong 250g    300kg         —          —         🔄 Đang  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
```

### Wireframe ASCII — Tab Tổng hợp

```
│  ── TAB: TỔNG HỢP ─────────────────────────────────────────────────────── │
│                                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │💰 Doanh thu│ │📦 Tồn kho│  │🏭 OEE SX │  │💳 Thu thực│                   │
│  │ 18.200.000│  │ 1.245 SKU│  │  84.5%   │  │17.880.000│                   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘                   │
│                                                                              │
│  ┌──────────────────────────────────────────────── CHART 7 NGÀY ─────────┐ │
│  │                                                                        │ │
│  │  20M │                          ●                                      │ │
│  │  18M │            ●        ●    ●  ●                                  │ │
│  │  16M │  ●    ●    ●   ●                                               │ │
│  │      └───────────────────────────────────────────────────             │ │
│  │       22/4  23/4  24/4  25/4  26/4  27/4  28/4                       │ │
│  │       — Doanh thu  --- Mục tiêu                                       │ │
│  └────────────────────────────────────────────────────────────────────── ┘ │
│                                                                              │
│  Sign-off cuối ngày:   [🖊 Ký duyệt báo cáo]   [📥 Xuất PDF]  [📥 Excel]   │
│  Đã ký: Nguyễn Manager — 28/4/2026 23:00                                    │
```

### Component List

| Component | Type | Ghi chú |
|---|---|---|
| `DatePicker` | Single date | Default = hôm nay |
| `BranchSelector` | Select | Multi nếu ADMIN |
| `ReportTabs` | Tab bar | 4 tab |
| `KPICard` | Card | Icon + số + % thay đổi so hôm qua |
| `ChannelSplitBar` | Horizontal bar | POS vs Online |
| `StaffSalesTable` | Table | Sort theo DT |
| `WarehouseMovementTable` | Table | Nhập/xuất/chuyển kho |
| `DiscrepancyHighlight` | Table row | Row đỏ khi chênh > 0 |
| `ProductionOrderTable` | Table | Kèm % hao hụt |
| `OEEGauge` | Gauge chart | Màu xanh ≥80%, vàng 60-79%, đỏ <60% |
| `RevenueChart` | Line chart | 7 ngày + đường target |
| `SignOffButton` | Button + confirm | Ghi nhận digital sign-off |
| `ExportButton` | Split button | PDF / Excel |

### Endpoint API cần

```
GET /api/reports/daily?date=2026-04-28&branch_id=
  → { sales: {...}, warehouse: {...}, production: {...}, summary: {...} }

GET /api/reports/daily/sales?date=&branch_id=
GET /api/reports/daily/warehouse?date=&branch_id=
GET /api/reports/daily/production?date=&branch_id=
GET /api/reports/daily/chart?from=2026-04-22&to=2026-04-28&branch_id=

POST /api/reports/daily/{date}/sign-off   → { branch_id }  [MANAGER]
GET  /api/reports/daily/{date}/export?format=pdf|excel
```

### Schema DB cần thêm

```sql
-- Sign-off cuối ngày
CREATE TABLE daily_report_signoffs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_date DATE NOT NULL,
  branch_id   UUID NOT NULL REFERENCES branches(id),
  signed_by   UUID NOT NULL REFERENCES users(id),
  signed_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE (report_date, branch_id)
);
```

Các số liệu bán hàng, kho, sản xuất lấy từ bảng hiện có (`orders`, `warehouse_movements`, `manufacturing_orders`) — không cần bảng mới, chỉ cần query tổng hợp.

### Rule bảo mật

- Xem báo cáo chi nhánh mình: `STAFF` trở lên
- Xem toàn bộ chi nhánh: `ADMIN`, `REGIONAL_MANAGER`
- Sign-off: `BRANCH_MANAGER`, `MANAGER`
- Export PDF/Excel: `MANAGER` trở lên
- Số liệu production (OEE, hao hụt): ẩn với role `CASHIER` — tránh leak công thức

---

## TRANG 4 — `/admin/warehouses/[id]/products`
**Mục đích**: Gán nhiều sản phẩm cùng lúc vào một kho, có filter theo danh mục/brand, chọn tất cả theo filter.

### Wireframe ASCII — Layout chính

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ SIDEBAR │  HEADER: Kho Hà Nội — Nguyên liệu          [← Quay lại kho]       │
│         │  Chi nhánh: Hà Nội  |  Loại kho: PRODUCTION  |  Tổng SP: 1.245    │
│         ├──────────────────────────────────────────────────────────────────── │
│         │  [SP đã có (1.245)]  [Thêm SP mới]                                 │
│         │  ─────────────────────────────────────────────────────────────────  │
```

### Wireframe ASCII — Tab "SP đã có"

```
│         │  ── TAB: SP ĐÃ CÓ TRONG KHO ──────────────────────────────────── │
│         │                                                                      │
│         │  [🔍 Tìm SP trong kho...]                     [Xoá khỏi kho (N)]   │
│         │                                                                      │
│         │  ┌──────────────────────────────────────────────────────────────┐  │
│         │  │ ☐  Tên SP               SKU        Tồn hiện tại  Hành động  │  │
│         │  │──────────────────────────────────────────────────────────────│  │
│         │  │ ☐  Trà đen Việt Nam 1kg  SKU-001   120 kg         [Xoá]     │  │
│         │  │ ☐  Olong Đài Loan 500g   SKU-002    45 kg         [Xoá]     │  │
│         │  │ ☐  Hương lài tổng hợp    SKU-011     8 kg         [Xoá]     │  │
│         │  │──────────────────────────────────────────────────────────────│  │
│         │  │  1.245 sản phẩm    [< 1  2  3  ... 63 >]                    │  │
│         │  └──────────────────────────────────────────────────────────────┘  │
```

### Wireframe ASCII — Tab "Thêm SP mới"

```
│         │  ── TAB: THÊM SP MỚI ──────────────────────────────────────────── │
│         │                                                                      │
│         │  ┌─── PANEL LỌC (trái 280px) ──────────┐  ┌── BẢNG SP (phải) ───┐ │
│         │  │ [🔍 Tìm tên / SKU...]               │  │ [Chọn tất cả trang] │ │
│         │  │                                      │  │ [Chọn theo filter]  │ │
│         │  │ Danh mục (tree multi-select):        │  │ [Bỏ chọn tất cả]   │ │
│         │  │ ☐ ▶ Trà (245)                       │  │                     │ │
│         │  │ ☐   ├─ Trà đen (82)                 │  │ ☐  Tên SP     SKU  │ │
│         │  │ ☐   ├─ Trà xanh (54)                │  │ ────────────────── │ │
│         │  │ ☐   └─ Olong (42)                   │  │ ☐  Trà đen    001  │ │
│         │  │ ☐ ▶ Phụ gia (88)                    │  │ ☐  Trà xanh   002  │ │
│         │  │ ☐ ▶ Bao bì (33)                     │  │ ☐  Olong      003  │ │
│         │  │                                      │  │ ☐  Trà trắng  004  │ │
│         │  │ Brand:                               │  │ ☐  Phụ gia X  011  │ │
│         │  │ ☐ Wecha  ☐ Passion Link             │  │ ☐  Hương lài  012  │ │
│         │  │ ☐ EOM    ☐ Khác                     │  │ ...                │ │
│         │  │                                      │  │ ─────────────────  │ │
│         │  │ Loại hàng:                           │  │ 845 SP / 1.143 tổng│ │
│         │  │ ☑ Cho SX  ☐ Cho bán  ☐ Cho học     │  │ [< 1  2 ... 43 >]  │ │
│         │  │                                      │  │                     │ │
│         │  │ [Xoá filter]  [Áp dụng]             │  │                     │ │
│         │  └──────────────────────────────────────┘  └─────────────────────┘ │
│         │                                                                      │
│         │  ┌────────────────── FOOTER STICKY ─────────────────────────────┐  │
│         │  │ ☑ Đã chọn 127 sản phẩm                    [Thêm vào kho →]  │  │
│         │  └──────────────────────────────────────────────────────────────┘  │
```

### Wireframe ASCII — Dialog xác nhận scope

```
┌──────────────── XÁC NHẬN THÊM VÀO KHO ────────────────────────┐
│                                                                  │
│  Kho đích: KHO-HN-NL (Nguyên liệu — PRODUCTION)                │
│                                                                  │
│  Bạn đang thêm 127 sản phẩm. Kiểm tra:                          │
│                                                                  │
│  ✅ 120 SP có is_for_production = true → Hợp lệ                 │
│  ⚠️   7 SP KHÔNG có is_for_production → Cần xác nhận           │
│                                                                  │
│  [ ] Tôi xác nhận thêm cả SP không phải NL sản xuất            │
│                                                                  │
│  [Thêm 120 SP hợp lệ thôi]   [Thêm cả 127]   [Hủy]            │
└──────────────────────────────────────────────────────────────────┘
```

### Component List

| Component | Type | Ghi chú |
|---|---|---|
| `WarehouseHeader` | Info bar | Tên kho, chi nhánh, loại, tổng SP — read-only |
| `ProductTabs` | 2 tabs | "Đã có" / "Thêm mới" |
| `ExistingProductTable` | Table + checkbox | Có nút Xoá từng dòng |
| `FilterPanel` | Left sidebar 280px | Cây danh mục, brand, loại hàng |
| `CategoryTreeMultiSelect` | Tree checkbox | Expand/collapse, tích parent tích tất cả con |
| `BrandCheckboxGroup` | Checkbox group | 5 brand chuẩn |
| `ProductScopeFilter` | Checkbox group | is_for_production / is_for_sale / is_for_teaching |
| `AddProductTable` | Table + checkbox | Hiện tồn hiện tại của từng SP |
| `SelectAllPageButton` | Button | Chọn 20 SP hiện trang |
| `SelectAllFilterButton` | Button | Chọn TẤT CẢ theo filter (max 500) |
| `ClearSelectionButton` | Button | Bỏ chọn hết |
| `StickyFooterBar` | Fixed bottom | "Đã chọn N SP" + nút thêm |
| `ScopeConfirmDialog` | Modal | Validate scope trước khi thêm |

### Endpoint API cần

```
GET  /api/warehouses/{id}                           → thông tin kho
GET  /api/warehouses/{id}/products?page=&search=    → SP đã có
DELETE /api/warehouses/{id}/products/{product_id}   → xoá 1 SP
DELETE /api/warehouses/{id}/products/bulk           → body: { product_ids: [] }

GET  /api/products?not_in_warehouse={id}&category=&brand=&is_for_production=&search=&page=
    → SP chưa có trong kho, theo filter

POST /api/warehouses/{id}/products/bulk             → { product_ids: [], force?: bool }
    → response: { added: N, skipped: M, skipped_details: [{id, name, reason}] }

GET  /api/products/count?not_in_warehouse={id}&category=&brand=&is_for_production=
    → { total } — để hiện "Chọn theo filter" biết chọn bao nhiêu
```

### Schema DB cần thêm

Không cần thêm bảng — endpoint dùng `branch_products` (junction table) hiện có.
Cần thêm index nếu chưa có:
```sql
CREATE INDEX IF NOT EXISTS idx_branch_products_warehouse
  ON branch_products(warehouse_id, product_id);
```

### Rule bảo mật

| Rule | Chi tiết |
|---|---|
| Xem trang | `WAREHOUSE_MANAGER`, `ADMIN` |
| Thêm SP | `WAREHOUSE_MANAGER`, `ADMIN` |
| Xoá SP | Chỉ `ADMIN` — xoá khỏi kho nguy hiểm nếu còn tồn |
| Kho NL NMVAT | Chỉ cho thêm SP có `is_for_production=true` trừ khi `force=true` và role `ADMIN` |
| Kho SALES | Chỉ cho thêm SP có `is_for_sale=true` |
| Kho TRAINING | Chỉ cho thêm SP có `is_for_teaching=true` |
| Select all filter | Giới hạn 500 SP/lần thêm để tránh timeout |
| Audit log | Ghi mỗi lần add/remove: `{user_id, warehouse_id, product_ids, action, timestamp}` |

---

## Tổng kết

| Trang | File design | Mockup HTML |
|---|---|---|
| Manufacturing Categories | UI-DESIGN-4-PAGES-20260428.md (trang này) | mockups-20260428/01-manufacturing-categories.html |
| Payment Requests | UI-DESIGN-4-PAGES-20260428.md | mockups-20260428/02-payment-requests.html |
| Daily Reports | UI-DESIGN-4-PAGES-20260428.md | mockups-20260428/03-daily-reports.html |
| Warehouse Products | UI-DESIGN-4-PAGES-20260428.md | mockups-20260428/04-warehouse-products.html |

**Model**: claude-sonnet-4-6
**Token budget used**: ~28k (est.)
**ETA**: Done trong 1 turn
