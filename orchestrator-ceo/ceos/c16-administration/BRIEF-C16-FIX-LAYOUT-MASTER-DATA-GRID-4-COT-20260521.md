# 🔧 BRIEF C16 — Fix Layout Trang tổng Danh mục `/admin/master-data` Grid 4 cột

**Ngày**: 21/5/2026 15:15
**Trigger**: Letri screenshot — trang tổng Danh mục (Wave 11.A1 C16 commit 90ac1c5) hiện layout 1 cột dọc → SAI design MISA mẫu (phải 4 cột × 10 nhóm)
**Mức**: 🟠 P1 — visual rõ ràng
**Phụ thuộc**: KHÔNG (C6 Wave 15 chạy song song, C16 wait tsc sau khi C6 update menuGroups xong)

---

## ⚠️ SAI HIỆN TẠI vs ĐÚNG MISA

### Sai (hiện tại):
```
┌──────────────────────────────────────┐
│ 👥 ĐỐI TƯỢNG                          │
│   • Khách hàng                        │
│   • Nhà cung cấp                      │
│   • Nhân viên                         │
│   • Nhóm khách hàng                   │
│   • Nhóm nhà cung cấp                 │
└──────────────────────────────────────┘
┌──────────────────────────────────────┐
│ 📦 VẬT TƯ HÀNG HOÁ                    │
│   • ...                               │
└──────────────────────────────────────┘
┌──────────────────────────────────────┐
│ 🏛️ TÀI KHOẢN                          │
│   • ...                               │
└──────────────────────────────────────┘
```
→ Xếp dọc → cuộn dài + xấu.

### Đúng (theo design MISA ảnh Letri đã gửi):
```
┌──────────────┬──────────────┬──────────────┬──────────────┐
│ Đối tượng    │ Vật tư hàng h│ Tài khoản    │ Chi phí      │
│ • Khách hàng │ • Vật tư hh  │ • Hệ thống TK│ • ĐT tập hợp │
│ • Nhà CC     │ • Kho        │ • TK kết chuy│ • Khoản mục  │
│ • Nhân viên  │ • Nhóm vật tư│ • TK ngầm đị │ • Công trình │
│ • Nhóm KH/CC │ • Đơn vị tính│              │ • Loại CT    │
├──────────────┼──────────────┼──────────────┼──────────────┤
│ Ngân hàng    │ Chi nhánh,PB │ Tài sản      │ Thuế         │
│ • Ngân hàng  │ • Cơ cấu     │ • Loại CCDC  │ • Biểu TTĐB  │
│ • TK NH      │              │ • Loại TSCĐ  │ • Biểu TN    │
├──────────────┼──────────────┴──────────────┴──────────────┤
│ Khác         │ Tiền lương                                  │
│ • Điều khoản │ • Ký hiệu chấm công                         │
│ • Mục thu/chi│ • Biểu tính thuế TN                         │
│ • Mã thống kê│                                             │
│ • Loại tiền  │                                             │
│ • Loại CT    │                                             │
└──────────────┴─────────────────────────────────────────────┘
```
→ 4 cột grid responsive: mobile 1 / tablet 2 / desktop 3-4 cột.

---

## 🎯 SCOPE — 1 worker FE Sonnet (~15K, 30p)

**File MOD**: `apps/web/src/app/(dashboard)/admin/master-data/page.tsx`

### Code fix

```tsx
'use client';

import Link from 'next/link';

interface CategoryItem {
  label: string;
  href: string;
  soon?: boolean;  // 'sắp có'
}

interface CategoryGroup {
  heading: string;
  icon: string;
  items: CategoryItem[];
}

const CATEGORIES: CategoryGroup[] = [
  {
    heading: 'Đối tượng',
    icon: '👥',
    items: [
      { label: 'Khách hàng', href: '/admin/customers' },
      { label: 'Nhà cung cấp', href: '/admin/suppliers' },
      { label: 'Nhân viên', href: '/admin/hr/employees' },
      { label: 'Nhóm khách hàng', href: '/admin/customer-groups' },
      { label: 'Nhóm nhà cung cấp', href: '/admin/supplier-groups' },
    ],
  },
  {
    heading: 'Vật tư hàng hoá',
    icon: '📦',
    items: [
      { label: 'Vật tư, hàng hoá', href: '/admin/products' },
      { label: 'Kho', href: '/admin/warehouses' },
      { label: 'Nhóm vật tư, hàng hoá, dịch vụ', href: '/admin/product-groups' },
      { label: 'Đơn vị tính', href: '/admin/units' },
    ],
  },
  {
    heading: 'Tài khoản',
    icon: '🏛️',
    items: [
      { label: 'Hệ thống tài khoản', href: '/admin/finance/coa' },
      { label: 'Tài khoản kết chuyển', href: '#', soon: true },
      { label: 'Tài khoản ngầm định', href: '#', soon: true },
    ],
  },
  {
    heading: 'Chi phí',
    icon: '💸',
    items: [
      { label: 'Đối tượng tập hợp chi phí', href: '#', soon: true },
      { label: 'Khoản mục chi phí', href: '#', soon: true },
      { label: 'Công trình', href: '#', soon: true },
      { label: 'Loại công trình', href: '#', soon: true },
    ],
  },
  {
    heading: 'Ngân hàng',
    icon: '🏦',
    items: [
      { label: 'Ngân hàng', href: '#', soon: true },
      { label: 'Tài khoản ngân hàng', href: '#', soon: true },
    ],
  },
  {
    heading: 'Chi nhánh, phòng ban',
    icon: '🏢',
    items: [
      { label: 'Cơ cấu tổ chức', href: '/admin/companies' },
    ],
  },
  {
    heading: 'Tài sản',
    icon: '🪑',
    items: [
      { label: 'Loại công cụ dụng cụ', href: '/admin/finance/tool-types' },
      { label: 'Loại tài sản cố định', href: '/admin/assets' },
    ],
  },
  {
    heading: 'Thuế',
    icon: '📊',
    items: [
      { label: 'Biểu thuế tiêu thụ đặc biệt', href: '#', soon: true },
      { label: 'Biểu thuế tài nguyên', href: '#', soon: true },
    ],
  },
  {
    heading: 'Khác',
    icon: '📂',
    items: [
      { label: 'Điều khoản thanh toán', href: '#', soon: true },
      { label: 'Mục thu/chi', href: '#', soon: true },
      { label: 'Mã thống kê', href: '#', soon: true },
      { label: 'Loại tiền', href: '#', soon: true },
      { label: 'Loại chứng từ', href: '/admin/finance/chung-tu' },
    ],
  },
  {
    heading: 'Tiền lương',
    icon: '💰',
    items: [
      { label: 'Ký hiệu chấm công', href: '#', soon: true },
      { label: 'Biểu tính thuế thu nhập', href: '#', soon: true },
    ],
  },
];

export default function MasterDataPage() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          📋 Danh mục
        </h1>
        <p className="text-gray-300 text-sm mt-1">
          Quản lý toàn bộ danh mục hệ thống theo chuẩn MISA AMIS
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-8">
        {CATEGORIES.map((cat) => (
          <div key={cat.heading} className="space-y-3">
            <h2 className="text-base font-bold text-matcha-100 uppercase tracking-wide flex items-center gap-2">
              <span>{cat.icon}</span>
              <span>{cat.heading}</span>
            </h2>
            <ul className="space-y-2">
              {cat.items.map((item) => (
                <li key={item.label}>
                  {item.soon ? (
                    <span className="text-gray-500 cursor-not-allowed flex items-center gap-2">
                      {item.label}
                      <span className="text-xs px-1.5 py-0.5 bg-tea-gold/20 text-tea-gold rounded">
                        sắp có
                      </span>
                    </span>
                  ) : (
                    <Link
                      href={item.href}
                      className="text-blue-400 hover:text-blue-300 hover:underline transition-colors"
                    >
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

---

## 📋 CONSTRAINTS

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add apps/web/src/app/(dashboard)/admin/master-data/page.tsx` cụ thể
3. `pnpm tsc --noEmit -p apps/web` PASS
4. KHÔNG `git push` — gộp Batch 2.5
5. **Đợi C6 Wave 15 xong** (sidebar active + breadcrumb + contrast) trước commit để verify đồng bộ
6. Style: text-white title (contrast 13:1) + text-gray-300 mô tả + text-blue-400 link (contrast 6:1) — đáp ứng WCAG AA

---

## ✅ ACCEPTANCE

1. ✅ Mở `/admin/master-data` → thấy layout **grid 4 cột × 10 nhóm** trên desktop
2. ✅ Resize browser → mobile 1 cột / tablet 2 cột / desktop 4 cột
3. ✅ Title "📋 Danh mục" màu trắng đậm — đọc rõ
4. ✅ Mỗi nhóm có heading uppercase + icon emoji + danh sách link xanh
5. ✅ Mục chưa code (vd "Tài khoản kết chuyển") hiện text xám + badge "sắp có" tea-gold — KHÔNG click được
6. ✅ Click link "Đơn vị tính" → navigate `/admin/units`
7. ✅ Sidebar active highlight "Trang tổng" (sau khi C6 fix)
8. ✅ Breadcrumb hiện `🏠 Trang chủ › 🛡️ Quản trị hệ thống › 📋 Danh mục › Trang tổng` (sau khi C6 fix)
9. ✅ tsc PASS

---

## ⏰ TIMELINE

- ~15:15 (bây giờ): C16 đọc brief
- ~16:00: C6 Wave 15 sidebar + breadcrumb DONE
- ~16:15: C16 spawn 1 worker fix layout (30p)
- ~16:45: tsc PASS → C16 commit
- ~17:00: CEO ERP gộp Batch 2.5 deploy (C6 + C16 + C2 + C4 + C10 tuỳ ai xong kịp)

---

— CEO ERP, 21/5/2026 15:15
