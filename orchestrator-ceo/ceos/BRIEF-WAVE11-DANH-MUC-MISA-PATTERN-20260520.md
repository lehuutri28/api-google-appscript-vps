# 📋 BRIEF WAVE 11 — Cấu trúc Danh mục MISA Pattern

**Ngày**: 20/5/2026 16:55
**Trạng thái**: Letri DUYỆT toàn bộ 4 đề xuất CEO ERP ("ok tiến hành")
**Liên kết**:
- `wiki/GAP-QUAN-TRI-DANH-MUC-MISA-VS-ERP-20260520.md` (18 mục thiếu)
- `wiki/GAP-MENU-HIEN-TAI-VS-MISA-VITRI-DANH-MUC-20260520.md` (vị trí 10.8 + header)

---

## ✅ QUYẾT ĐỊNH LETRI

| # | Câu hỏi | Letri chốt |
|---|---|---|
| 1 | Vị trí Danh mục | 🅱️ **Vào 10.8 Quản trị + 🅲️ nút header bar** |
| 2 | Trang Danh mục tổng | **Làm Wave 11 với khung trống** — từng mục thêm dần |
| 3 | Nút "📋 Danh mục" header | **CÓ** |
| 4 | 18 mục thiếu | **Wave 11 (P0) → 12 (P1) → 13 (P2)** |

---

## 🎯 SCOPE WAVE 11 — 9 việc, chia 2 Phase

### Phase 11.A — KHUNG (sau Batch 2.3 deploy hôm nay)

Mục tiêu: Letri thấy được pattern MISA hoạt động — khung trống cũng được, từng mục thêm dần.

| # | Việc | Owner | File | ETA | Token |
|---|---|---|---|---|---|
| A1 | Trang tổng Danh mục — layout 4 cột × 10 nhóm | **C16** | `apps/web/src/app/(dashboard)/admin/master-data/page.tsx` (NEW) | 45p | ~25K |
| A2 | Thêm 10.8 Danh mục vào sidebar | **C16** | `apps/web/src/components/sidebar.tsx` (MOD) | 30p | ~15K |
| A3 | Thêm nút "📋 Danh mục" header bar | **C16** | `apps/web/src/components/header.tsx` hoặc `dashboard/layout.tsx` (MOD) | 20p | ~10K |

**Phase 11.A ETA tổng**: ~95p (1.5 giờ), token ~50K (1 worker Sonnet)

### Phase 11.B — 6 trang chi tiết P0 (song song với 11.A hoặc sau)

| # | Việc | Owner | Route | ETA | Token |
|---|---|---|---|---|---|
| B1 | Đơn vị tính (kg/lít/thùng...) | **C16** | `/admin/units` | 30p | ~20K |
| B2 | Nhóm nhà cung cấp | **C16** | `/admin/supplier-groups` | 30p | ~20K |
| B3 | Loại công cụ dụng cụ | **C16** | `/admin/finance/tool-types` | 30p | ~20K |
| B4 | Tài khoản kết chuyển | **C4** | `/admin/finance/account-transfer` | 45p | ~30K |
| B5 | Tài khoản ngầm định | **C4** | `/admin/finance/default-accounts` | 45p | ~30K |
| B6 | Loại chứng từ (danh mục) | **C4** | `/admin/finance/document-type-catalog` | 30p | ~25K |

**Phase 11.B ETA tổng**: ~3.5 giờ song song (C16 3 trang + C4 3 trang), token ~145K

---

## 🎨 LAYOUT TRANG TỔNG `/admin/master-data` (Phase 11.A — A1)

Bám 100% theo ảnh MISA Letri gửi (4 cột × 10 nhóm × các mục con).

```tsx
// apps/web/src/app/(dashboard)/admin/master-data/page.tsx
'use client';

import Link from 'next/link';

const CATEGORIES = [
  {
    heading: 'Đối tượng',
    items: [
      { label: 'Khách hàng', href: '/admin/customers' },
      { label: 'Nhà cung cấp', href: '/admin/suppliers' },
      { label: 'Nhân viên', href: '/admin/hr/employees' },
      { label: 'Nhóm khách hàng', href: '/admin/customer-groups' },
      { label: 'Nhóm nhà cung cấp', href: '/admin/supplier-groups', soon: true }, // chưa code
    ],
  },
  {
    heading: 'Vật tư hàng hoá',
    items: [
      { label: 'Vật tư hàng hoá', href: '/admin/products' },
      { label: 'Kho', href: '/admin/warehouses' },
      { label: 'Nhóm vật tư, hàng hoá, dịch vụ', href: '/admin/product-groups' },
      { label: 'Đơn vị tính', href: '/admin/units', soon: true },
    ],
  },
  {
    heading: 'Tài khoản',
    items: [
      { label: 'Hệ thống tài khoản', href: '/admin/finance/coa' },
      { label: 'Tài khoản kết chuyển', href: '/admin/finance/account-transfer', soon: true },
      { label: 'Tài khoản ngầm định', href: '/admin/finance/default-accounts', soon: true },
    ],
  },
  // ... 7 nhóm còn lại (Chi phí / Ngân hàng / Chi nhánh,phòng ban / Tài sản / Thuế / Khác / Tiền lương)
];

export default function MasterDataPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Danh mục</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-6">
        {CATEGORIES.map((cat) => (
          <div key={cat.heading}>
            <h2 className="text-base font-bold text-gray-900 mb-3">{cat.heading}</h2>
            <ul className="space-y-2">
              {cat.items.map((item) => (
                <li key={item.label}>
                  {item.soon ? (
                    <span className="text-gray-400 cursor-not-allowed">
                      {item.label} <span className="text-xs">(sắp có)</span>
                    </span>
                  ) : (
                    <Link href={item.href} className="text-blue-600 hover:underline">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
```

**Style**: Crystal Glass (memory `feedback_ui_wecha_crystal_glass.md`) — bg matcha xanh nhạt, heading đậm, link xanh dương, hover underline.

**Responsive**: 1 cột mobile / 2 cột tablet / 3-4 cột desktop.

---

## 🗂️ SIDEBAR — Mục 10.8 Danh mục (Phase 11.A — A2)

Vị trí: sau 10.7 Cấu hình hệ thống.

```tsx
// Trong sidebar.tsx menuGroups[15] (Quản trị) hoặc menuGroups[16] (Hệ thống)
{
  label: 'Danh mục',
  icon: 'mdi-format-list-bulleted',
  perm: 'master_data.view', // perm mới, gate cho admin + kế toán + HR manager
  children: [
    { label: 'Trang tổng', href: '/admin/master-data', icon: 'mdi-view-grid', perm: 'master_data.view' },
    {
      label: 'Đối tượng',
      icon: 'mdi-account-multiple',
      children: [
        { label: 'Khách hàng', href: '/admin/customers', perm: 'customers.view' },
        { label: 'Nhà cung cấp', href: '/admin/suppliers', perm: 'suppliers.view' },
        { label: 'Nhân viên', href: '/admin/hr/employees', perm: 'hr_employees.view' },
        { label: 'Nhóm KH', href: '/admin/customer-groups', perm: 'customers.view' },
      ],
    },
    {
      label: 'Vật tư hàng hoá',
      icon: 'mdi-package-variant',
      children: [
        { label: 'Sản phẩm', href: '/admin/products', perm: 'products.view' },
        { label: 'Kho', href: '/admin/warehouses', perm: 'warehouses.view' },
        { label: 'Nhóm SP', href: '/admin/product-groups', perm: 'products.view' },
      ],
    },
    // ... 8 nhóm còn lại — KHÔNG vi phạm MAX 6 cháu/con (10.8 có 11 con = vượt)
    //
    // GIẢI PHÁP: tổ chức lại cấu trúc — chỉ "Trang tổng" + max 7 nhóm sub-group, mỗi sub có max 5 chắt
  ],
}
```

**⚠️ Lưu ý vi phạm rule**:
- 10.8 có 11 con (10 nhóm MISA + 1 trang tổng) → vượt rule MAX 8 con/cha
- Mỗi nhóm có thể có nhiều chắt → vượt rule MAX 6 cháu/con

**Giải pháp**: Gom lại còn 7 sub-group hợp lý (gộp Tổ chức + Tài sản + Thuế + Khác thành 1; gộp Đối tượng + Tiền lương thành 1, v.v.) HOẶC chấp nhận sidebar dài hơn cho mục Danh mục (đặc biệt vì kế toán cần xem hết).

→ C16 quyết hoặc xin CEO ERP duyệt.

---

## 🎩 HEADER NÚT DANH MỤC (Phase 11.A — A3)

Vị trí: top bar, cạnh nút Tìm kiếm + chuông Thông báo + Avatar.

```tsx
// apps/web/src/app/(dashboard)/layout.tsx hoặc header component
<Link
  href="/admin/master-data"
  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-matcha-50 text-gray-700"
  title="Danh mục"
>
  <span className="text-base">📋</span>
  <span className="hidden md:inline text-sm font-medium">Danh mục</span>
</Link>
```

Style: Crystal Glass theme.

---

## 📑 6 TRANG CHI TIẾT (Phase 11.B)

### B1 — Đơn vị tính (`/admin/units`)

**Owner**: C16
**Schema**: `units` table (chưa có — cần migration)
- `id` (uuid)
- `code` (varchar, unique: KG, LIT, THUNG, CAI...)
- `name` (varchar: Kilogram, Lít, Thùng, Cái...)
- `description` (text, nullable)
- `is_active` (boolean, default true)
- `tenant_id`, `created_at`, `updated_at`

**Migration**: Số tiếp theo sau 0210 → **0211**

**FE**:
- Table: code | tên | mô tả | trạng thái | action
- Modal CRUD: thêm/sửa/xoá (soft delete)
- Search + filter active

**BE**:
- `apps/api/src/modules/units/` (NEW module)
- Controller + service + DTO + schema
- Endpoints: GET/POST/PATCH/DELETE `/api/units`

### B2 — Nhóm nhà cung cấp (`/admin/supplier-groups`)

**Owner**: C16
**Pattern**: copy `customer-groups` (đã có). Đổi tên `supplier_groups`.
**Migration**: **0212**

### B3 — Loại công cụ dụng cụ (`/admin/finance/tool-types`)

**Owner**: C16
**Schema**: `tool_types` — code, name, depreciation_method, useful_life_months
**Migration**: **0213**

### B4 — Tài khoản kết chuyển (`/admin/finance/account-transfer`)

**Owner**: C4
**Schema**: `account_transfer_rules` — from_account_code, to_account_code, period_type
**Migration**: **0214**

### B5 — Tài khoản ngầm định (`/admin/finance/default-accounts`)

**Owner**: C4
**Schema**: `default_accounts` — entity_type (revenue/expense/asset/...), account_code
**Migration**: **0215**

### B6 — Loại chứng từ danh mục (`/admin/finance/document-type-catalog`)

**Owner**: C4
**Pattern**: extend `/admin/finance/chung-tu` (hiện chỉ là trang nghiệp vụ — cần thêm trang Danh mục riêng)
**Migration**: KHÔNG cần — dùng bảng `voucher_types` đã có hoặc thêm trường nếu cần

---

## 🚧 CONSTRAINTS — Áp dụng cho C16 + C4

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — CẤM `git add .` / `git add apps/`
3. `pnpm tsc --noEmit` PASS API + Web TRƯỚC commit
4. Crystal Glass theme cho FE (matcha xanh + nâu + tea-gold, Be Vietnam Pro + Lexend)
5. RBAC perm gate mỗi route
6. Migration **idempotent**: `IF NOT EXISTS` cho column + index, **KHÔNG drop**
7. KHÔNG copy SAMPLE DATA từ design jsx (memory `feedback_no_hardcode_mock_data_in_production`)
8. KHÔNG dùng native HTML5 date input (memory `feedback_html5_date_input_must_have_picker`)
9. layout.tsx wrap Shell, page.tsx KHÔNG wrap (memory `feedback_page_must_not_wrap_layout_shell`)
10. Verify FE wire BE path khớp (memory `feedback_verify_be_deploy_with_fe`)
11. Test full user journey CRUD thật (memory `feedback_test_full_user_journey`)
12. Báo TASK-LOG-20260520.md entry mỗi worker DONE

---

## 📐 ACCEPTANCE — Phase 11.A (sau khi C16 báo DONE)

1. ✅ Click sidebar **Quản trị hệ thống → Danh mục → Trang tổng** → mở `/admin/master-data` → thấy 4 cột × 10 nhóm × các mục
2. ✅ Click nút **📋 Danh mục** ở header → mở `/admin/master-data`
3. ✅ Click link **Khách hàng** trong Trang tổng → mở `/admin/customers` (link cũ hoạt động)
4. ✅ Mục "Đơn vị tính" hiện text xám "(sắp có)" + KHÔNG click được (vì Phase B chưa làm)
5. ✅ Responsive: mobile 1 cột / tablet 2 cột / desktop 4 cột
6. ✅ Theme Crystal Glass + Be Vietnam Pro
7. ✅ RBAC: NV bình thường KHÔNG thấy mục Quản trị hệ thống → không vào được Trang tổng
8. ✅ tsc PASS

---

## ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| 17:00 hôm nay (sau khi Letri paste deploy Batch 2.3) | C16 + C3 LIVE prod |
| ~17:30 | C4 xong fix Wave 11 Phase A (FIN-002/004/005/007) — Batch 2.3.1 deploy |
| ~17:45 | Wave 11.A kickoff — C16 spawn 1 worker Sonnet (3 việc khung) |
| ~19:00 | Wave 11.A done — preview trang tổng + sidebar 10.8 + header |
| Ngày mai 21/5 sáng | Wave 11.B kickoff — C16 + C4 song song 6 trang chi tiết |
| Ngày mai 21/5 chiều | Wave 11.B done — Batch 2.4 deploy với 6 trang đầy đủ |

---

## 📞 BÁO VỀ CEO ERP

Pattern (`feedback_ceo_communicate_via_file_not_chat.md`):
- C16 → `ceos/c16-administration/TASK-LOG-20260520.md` entry mới `[HHMM] WAVE11.A KICKOFF` / `[HHMM] WAVE11.A DONE`
- C4 → `ceos/c4-finance/TASK-LOG-20260520.md` entry tương tự
- Nếu block → tạo `ESCALATION-*.md` riêng

---

— CEO ERP, 20/5/2026 16:55 sau Letri "ok tiến hành"
