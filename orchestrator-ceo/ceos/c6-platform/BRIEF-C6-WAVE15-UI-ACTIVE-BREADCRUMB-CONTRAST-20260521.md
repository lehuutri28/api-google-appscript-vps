# 🎨 BRIEF C6 — WAVE 15: Fix 3 lỗi UI CHUNG TOÀN HỆ (Sidebar + Breadcrumb + Contrast)

**Ngày**: 21/5/2026 15:15
**Trigger**: Letri screenshot `/admin/units` + `/admin/master-data` thấy ~80% trang ERP vi phạm 3 luật UX:
1. Sidebar không nổi khối menu chứa
2. Header không có breadcrumb cha→con→cháu→trang
3. Chữ trùng màu nền (contrast quá thấp)

**Memory rule mới**: `feedback_ui_active_breadcrumb_contrast.md` ⭐⭐⭐⭐⭐ (em vừa ghi)

---

## 🎯 SCOPE — 3 worker spawn parallel (~2h, 70K token)

### Worker 1 — Fix Sidebar Active State (~20K, 45p)

**File**: `apps/web/src/components/sidebar.tsx`

#### Task A: Audit + bổ sung route mới vào menuGroups

Verify các route Wave 11.B + 10 + LIVE Batch 2.4 đã có trong sidebar chưa:
```bash
grep -E "'/admin/(units|supplier-groups|master-data|hr/contract-alerts)'" apps/web/src/components/sidebar.tsx
```

Nếu thiếu → bổ sung vào group đúng (theo `wiki/KIEN-TRUC-MENU-ERP-WECHA.md` v2.4 + `wiki/GAP-MENU-HIEN-TAI-VS-MISA-VITRI-DANH-MUC-20260520.md`):

```tsx
// Group 10 "Quản trị hệ thống" — thêm 10.8 Danh mục
{
  label: '📋 Danh mục',
  icon: 'mdi-format-list-bulleted',
  perm: 'master_data.view',
  children: [
    { label: 'Trang tổng', href: '/admin/master-data', perm: 'master_data.view' },
    {
      label: 'Đối tượng',
      children: [
        { label: 'Khách hàng', href: '/admin/customers', perm: 'customers.view' },
        { label: 'Nhà cung cấp', href: '/admin/suppliers', perm: 'suppliers.view' },
        { label: 'Nhân viên', href: '/admin/hr/employees', perm: 'hr_employees.view' },
        { label: 'Nhóm KH', href: '/admin/customer-groups', perm: 'customers.view' },
        { label: 'Nhóm NCC', href: '/admin/supplier-groups', perm: 'suppliers.view' },  // ← MỚI
      ],
    },
    {
      label: 'Vật tư hàng hoá',
      children: [
        { label: 'Sản phẩm', href: '/admin/products', perm: 'products.view' },
        { label: 'Kho', href: '/admin/warehouses', perm: 'warehouses.view' },
        { label: 'Nhóm SP', href: '/admin/product-groups', perm: 'products.view' },
        { label: 'Đơn vị tính', href: '/admin/units', perm: 'master_data.view' },  // ← MỚI
      ],
    },
    {
      label: 'Tài sản',
      children: [
        { label: 'Loại TSCĐ', href: '/admin/assets', perm: 'finance.assets.view' },
        { label: 'Loại CCDC', href: '/admin/finance/tool-types', perm: 'finance.assets.view' },  // ← MỚI
      ],
    },
    // ... 7 nhóm còn lại (DEFER Wave 16 khi có trang chi tiết)
  ],
},
```

Group 8 HR — thêm Cảnh báo HĐLĐ:
```tsx
// Trong group 8 "Nhân sự (HR)"
{ label: '⚠️ Cảnh báo hết HĐLĐ', href: '/admin/hr/contract-alerts', perm: 'hr_employees.view', badge: 'pendingHrAlertsCount' },
```

#### Task B: Style active state nổi rõ

```tsx
// CSS active item
const activeStyle = {
  background: 'linear-gradient(90deg, rgba(76,175,80,0.18) 0%, rgba(76,175,80,0.05) 100%)',
  borderLeft: '3px solid #D4A373',  // tea-gold
  fontWeight: 600,
  color: '#fff',  // contrast 13:1
};

const activeIconStyle = {
  color: '#7CD389',  // matcha sáng (contrast 6:1)
};
```

Auto-expand nhóm cha khi vào trang con (verify code dòng 513-516 đã hoạt động đúng).

#### Acceptance Worker 1
- ✅ Mở `/admin/units` → sidebar tự expand "Quản trị hệ thống → Danh mục → Vật tư hàng hoá" + highlight "Đơn vị tính"
- ✅ Mở `/admin/master-data` → highlight "Trang tổng"
- ✅ Mở `/admin/hr/contract-alerts` → highlight "Cảnh báo hết HĐLĐ" trong HR
- ✅ 5 route random test → active đúng

---

### Worker 2 — Build Breadcrumb component (~25K, 1h)

**File NEW**: `apps/web/src/components/ui/Breadcrumb.tsx`

```tsx
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { menuGroups } from '@/components/sidebar';  // export menuGroups từ sidebar

interface BreadcrumbNode {
  label: string;
  href: string;
  icon?: string;
}

function buildPath(pathname: string): BreadcrumbNode[] {
  const path: BreadcrumbNode[] = [
    { label: 'Trang chủ', href: '/admin', icon: '🏠' },
  ];
  
  // Walk menuGroups → find matching group + sub + leaf
  for (const group of menuGroups) {
    if (group.href && pathname === group.href) {
      path.push({ label: group.label, href: group.href, icon: group.icon });
      return path;
    }
    if (group.children) {
      const matched = findInChildren(group.children, pathname);
      if (matched) {
        path.push({ label: group.label, href: '#', icon: group.icon });
        path.push(...matched);
        return path;
      }
    }
  }
  
  return path;
}

function findInChildren(children: any[], pathname: string): BreadcrumbNode[] | null {
  for (const child of children) {
    if (child.href && (pathname === child.href || pathname.startsWith(child.href + '/'))) {
      return [{ label: child.label, href: child.href, icon: child.icon }];
    }
    if (child.children) {
      const matched = findInChildren(child.children, pathname);
      if (matched) {
        return [{ label: child.label, href: '#', icon: child.icon }, ...matched];
      }
    }
  }
  return null;
}

export function Breadcrumb() {
  const pathname = usePathname();
  const nodes = buildPath(pathname);
  
  if (nodes.length <= 1) return null;  // Trang chủ → không cần breadcrumb
  
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm px-6 py-3 border-b border-white/10">
      {nodes.map((node, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="w-4 h-4 text-gray-500" />}
          {node.href !== '#' && i < nodes.length - 1 ? (
            <Link 
              href={node.href} 
              className="text-gray-300 hover:text-matcha-300 hover:underline transition-colors"
            >
              <span>{node.icon} {node.label}</span>
            </Link>
          ) : (
            <span className={i === nodes.length - 1 ? 'text-white font-medium' : 'text-gray-400'}>
              {node.icon} {node.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
```

**MOD**: `apps/web/src/app/(dashboard)/layout.tsx`

Thêm `<Breadcrumb />` ngay dưới header:
```tsx
<Header />
<Breadcrumb />  {/* ← MỚI */}
{children}
```

#### Acceptance Worker 2
- ✅ Mở `/admin/units` → thấy `🏠 Trang chủ › 🛡️ Quản trị hệ thống › 📋 Danh mục › Vật tư hàng hoá › 📏 Đơn vị tính`
- ✅ Click "Quản trị hệ thống" → navigate về `/admin/system` (hoặc node href)
- ✅ Trang cuối (Đơn vị tính) KHÔNG clickable (đang ở đây)
- ✅ Mở `/admin` → KHÔNG render Breadcrumb (chỉ có Trang chủ)

---

### Worker 4 — Fix Header Dropdown context selector CHƯA CHẠY (~15K, 30p) — BỔ SUNG 15:35

**File**: `apps/web/src/components/header.tsx` + các trang Wave 11.B (`/admin/units`, `/admin/supplier-groups`, `/admin/finance/tool-types`, `/admin/hr/contract-alerts`, `/admin/master-data`)

**Lỗi**: 7 nút header context selector (TÀI CHÍNH / CSDL / PHẠM VI BÁO CÁO / NĂM TÀI CHÍNH / CHẾ ĐỘ KẾ TOÁN / Sổ quỹ hôm nay) có dấu ▾ nhưng **KHÔNG drop xuống khi click**.

**Fix**:
1. Mỗi nút có dấu ▾ phải mở dropdown khi click (Radix Popover hoặc native)
2. Nội dung dropdown:
   - **TÀI CHÍNH ▾**: list 4-5 module finance shortcut (Sổ quỹ / Đề nghị TT / Thanh toán / Công nợ / Báo cáo)
   - **CSDL ▾**: list các năm DB (2024 / 2025 / 2026 hiện tại) → click chuyển năm
   - **PHẠM VI BÁO CÁO ▾**: chọn CN cụ thể vs Tổng CTY hợp nhất
   - **NĂM TÀI CHÍNH ▾**: 2024/2025/2026/2027
   - **CHẾ ĐỘ KẾ TOÁN ▾**: TT133 / TT200 / TT99 / TT80
   - **Sổ quỹ hôm nay**: link tắt → `/admin/cashbook?period=today`
3. Click ngoài → đóng dropdown
4. Style Crystal Glass: bg matcha-glass + border tea-gold, item hover tea-gold/20

### Worker 3 — Fix Theme Contrast WCAG AA (~25K, 1h)

**File MOD**: `apps/web/src/app/globals.css` + `tailwind.config.ts`

#### Task A: Update theme tokens

Trong `globals.css`:
```css
:root {
  /* Text colors — contrast WCAG AA (≥4.5:1 vs bg #1a1a1a) */
  --color-text-primary: #ffffff;          /* contrast 13:1 — title, heading */
  --color-text-body: #e0e0e0;             /* contrast 9:1 — body text */
  --color-text-secondary: #b0b0b0;        /* contrast 6:1 — secondary */
  --color-text-placeholder: #9a9a9a;      /* contrast 4.6:1 — placeholder */
  --color-text-disabled: #666666;         /* contrast 3.5:1 — disabled only */
  
  /* Link colors */
  --color-link: #7CD389;                  /* matcha sáng contrast 6:1 */
  --color-link-hover: #A5E6B0;            /* lighter on hover */
  
  /* Border */
  --color-border: rgba(255,255,255,0.12);
  --color-border-strong: rgba(255,255,255,0.20);
  
  /* Brand giữ nguyên */
  --color-matcha: #4CAF50;
  --color-tea-gold: #D4A373;
  --color-brown: #8B5E3C;
}
```

#### Task B: Audit + Fix các trang có contrast thấp

```bash
# Tìm text color tối trong codebase
grep -rEn "text-gray-(500|600|700|800|900)|text-zinc-(500|600|700|800|900)|color.*#(7|8|9)[a-f0-9]{2}" apps/web/src/app/\(dashboard\)/ --include="*.tsx" | head -30
```

Replace pattern:
- `text-gray-500` → `text-gray-300` (lighter trên dark)
- `text-gray-600` → `text-gray-400`
- `text-gray-700` → `text-gray-300`
- Inline `color: '#777'` → `color: 'var(--color-text-secondary)'`

#### Task C: aria-label cho icon-only buttons

```bash
grep -rEn "<button[^>]*>[\s\n]*<(svg|Icon|[A-Z][a-zA-Z]+Icon)" apps/web/src/ --include="*.tsx" | head -20
```

Mỗi nút icon-only thêm aria-label rõ ràng.

#### Acceptance Worker 3
- ✅ Title "Danh mục" trên `/admin/master-data` → màu trắng, đọc rõ
- ✅ Placeholder input "Tìm mã / tên đơn vị tính..." trên `/admin/units` → contrast ≥ 4.5:1
- ✅ Chạy Lighthouse Accessibility trên 5 trang → score ≥ 90 mỗi trang
- ✅ Mỗi nút icon-only có aria-label

---

## 📋 CONSTRAINTS (cả 3 worker)

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — KHÔNG `git add .`
3. `pnpm tsc --noEmit -p apps/web` PASS TRƯỚC commit
4. KHÔNG `git push` — CEO ERP gộp Batch 2.5 deploy
5. KHÔNG đụng business logic — CHỈ UI/UX layer
6. Token mỗi worker ≤ 30K
7. Báo TASK-LOG-20260521.md entry mỗi worker DONE

---

## ⏰ TIMELINE

| Phase | Worker | ETA | Token |
|---|---|---|---|
| W1 Sidebar active | 1 worker FE Sonnet | 45p | 20K |
| W2 Breadcrumb | 1 worker FE Sonnet | 1h | 25K |
| W3 Contrast | 1 worker FE Sonnet | 1h | 25K |
| **Tổng** | 3 parallel | **~1h wall-clock** | **70K** |

---

## 🎯 SAU KHI XONG — Domino effect

Sau khi C6 build xong 3 component này:
- **C16** chỉ cần fix layout `/admin/master-data` grid 4 cột (brief riêng) — auto inherit sidebar active + breadcrumb + contrast
- **C10** Wave 14 fix mock + Wave 13 wire attachment → auto inherit
- **Mọi C khác** trang mới chỉ cần add route vào `sidebar.tsx menuGroups` → tự động đẹp

---

— CEO ERP, 21/5/2026 15:15
