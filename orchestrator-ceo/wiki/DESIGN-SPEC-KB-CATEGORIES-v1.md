# DESIGN SPEC — KB Categories Page v1
Date: 2026-04-22
Owner: C9 UX/UI
Status: SPEC-READY — awaiting C1 implementation
Reviewer: Letri (pending approval)

---

## Section 1: Overview

**Route**: `/admin/knowledge/categories`
**Permission required**: `ADMIN` hoặc `BRANCH_ADMIN` (staff thường redirect về `/admin/knowledge`)
**Mô tả**: Trang quản lý toàn bộ category tree của Knowledge Base — tạo, sửa, archive, sắp xếp lại thứ tự (drag-reorder), và merge category. Phase 2 sẽ bổ sung phân quyền xem theo role.

**Relation với /admin/knowledge**:
- Sidebar Knowledge menu có link `Danh mục` → route này
- Khi user click vào một category node → panel bên phải hiển thị article list preview (tương đương filter `?category=<id>` ở `/admin/knowledge`)
- Breadcrumb: `Knowledge > Danh mục`

**API Endpoints**:
| Method | Path | Mô tả |
|--------|------|--------|
| GET | `/api/knowledge-categories?tree=true` | Lấy toàn bộ cây category dạng nested |
| POST | `/api/knowledge-categories` | Tạo category mới |
| PATCH | `/api/knowledge-categories/:id` | Sửa tên / mô tả / icon / parent / order |
| DELETE | `/api/knowledge-categories/:id` | Soft archive (set `archived_at`) |
| PATCH | `/api/knowledge-categories/:id/merge` | Merge category vào target |

---

## Section 2: Layout Wireframes — 3 Viewport

### 2.1 Desktop (1440px)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER: [ERP Wecha logo]     [Chi nhánh HCM ▼]     [avatar] [Nguyễn Văn A ▼] │
├──────────────────┬──────────────────────────────────────────────────────────┤
│  SIDEBAR 240px   │  MAIN CONTENT (max-width 1200px, mx-auto)                │
│  glass-card      │                                                           │
│  ─────────────── │  ┌─────────────────────────────────────────────────────┐ │
│  Dashboard       │  │ PAGE TITLE: "Danh mục bài viết"  [#FFC107, 24px]   │ │
│  ─────────────── │  │ Breadcrumb: Knowledge > Danh mục  [--text-muted]   │ │
│  Knowledge       │  └─────────────────────────────────────────────────────┘ │
│  > Bài viết      │                                                           │
│  > Danh mục ◀   │  ┌─────────────────────────────────────────────────────┐ │
│  ─────────────── │  │ ACTION BAR                                          │ │
│  Kho hàng        │  │ [+ Tạo category]  [🔍 Tìm kiếm...]  [Sắp xếp ▼]  │ │
│  Nhân sự         │  └─────────────────────────────────────────────────────┘ │
│  Tài chính       │                                                           │
│  ...             │  ┌─────────────────────┬───────────────────────────────┐ │
│                  │  │  TREE PANEL 360px    │  ARTICLE PREVIEW (flex-1)    │ │
│                  │  │  glass-card          │  glass-card                  │ │
│                  │  │  p-4                 │  p-4                         │ │
│                  │  │  ─────────────────── │  ─────────────────────────── │ │
│                  │  │  ▼ Hướng dẫn (12)   │  (empty state if no select)  │ │
│                  │  │    ├─ Bắt đầu (4)   │                              │ │
│                  │  │    ├─ Cài đặt (5)   │  OR article list when        │ │
│                  │  │    └─ FAQ (3)        │  category selected:          │ │
│                  │  │  ▶ Chính sách (5)   │  ─ Bài viết 1                │ │
│                  │  │  ▶ Kỹ năng bán (8)  │  ─ Bài viết 2                │ │
│                  │  │  - Uncategorized (2) │  [Xem tất cả →]              │ │
│                  │  │                     │                              │ │
│                  │  │  [drag handle ⠿]    │                              │ │
│                  │  │  visible on hover   │                              │ │
│                  │  └─────────────────────┴───────────────────────────────┘ │
└──────────────────┴──────────────────────────────────────────────────────────┘
```

### 2.2 Tablet (768px)

```
┌─────────────────────────────────────────────────────┐
│ HEADER: [logo] [Chi nhánh ▼]       [avatar ▼]       │
│ SIDEBAR: collapsed icon-only (64px) hoặc drawer     │
├─────────────────────────────────────────────────────┤
│  MAIN CONTENT (full width, px-4)                    │
│                                                     │
│  "Danh mục bài viết"  [#FFC107, 20px]               │
│                                                     │
│  [+ Tạo category]  [🔍 Search]  [Sort ▼]           │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  TREE PANEL  (full width, glass-card)        │   │
│  │  ─────────────────────────────────────────── │   │
│  │  ▼ Hướng dẫn sử dụng (12)                   │   │
│  │      ├─ Bắt đầu nhanh (4)                   │   │
│  │      └─ FAQ (3)                              │   │
│  │  ▶ Chính sách (5)                            │   │
│  │  ▶ Kỹ năng bán hàng (8)                      │   │
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │  ARTICLE PREVIEW  (full width, glass-card)   │   │
│  │  (selected: "Hướng dẫn sử dụng")            │   │
│  │  ─ Bài viết 1 ─ Bài viết 2 ─ Bài viết 3    │   │
│  │  [Xem tất cả →]                              │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

### 2.3 Mobile (375px)

```
┌─────────────────────────────────┐
│ [≡ menu]  Danh mục  [avatar]    │
├─────────────────────────────────┤
│  [🔍 Tìm kiếm...]  [Sort ▼]   │
│                                 │
│  ┌─────────────────────────┐   │
│  │ TREE — ACCORDION STYLE  │   │
│  │ ─────────────────────── │   │
│  │ ▼ Hướng dẫn sử dụng    │   │
│  │ (12)                    │   │
│  │   ─ Bắt đầu nhanh (4)  │   │
│  │   ─ FAQ (3)             │   │
│  │ ▶ Chính sách (5)        │   │
│  │ ▶ Kỹ năng bán hàng (8)  │   │
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │  Article preview panel  │   │
│  │  (collapsible)          │   │
│  └─────────────────────────┘   │
│                                 │
│              [+ FAB 56px green] │ ← bottom-right fixed
└─────────────────────────────────┘

Swipe left on node → [ Archive | Sửa ]
CRUD → bottom sheet (border-radius-t-16, glass bg)
```

---

## Section 3: Tree View Component Spec

**Component name**: `CategoryTree`

**TypeScript props**:
```typescript
interface CategoryTreeProps {
  categories: Category[]
  selectedId?: string
  onSelect: (id: string) => void
  onReorder: (orderedIds: string[]) => void
  onContextAction: (action: 'edit' | 'add-child' | 'archive' | 'merge', id: string) => void
}
```

**Nesting**: tối đa 3 cấp. Level 4+ không cho tạo sub-category (UI disable option).

**Node icon states**:
- `▶` — has children, collapsed
- `▼` — has children, expanded
- `─` — leaf node (no children)

**Article count badge**: `(12)` — màu `--text-muted` (`rgba(255,255,255,0.52)`), font-size 11px, font-weight 400, padding-left 6px

**Indentation**: Level 1 = 0px, Level 2 = 20px padding-left, Level 3 = 40px padding-left

**Drag-reorder**:
- Library: `@dnd-kit/core` + `@dnd-kit/sortable`
- Drag handle icon: `⠿` (GripVertical từ lucide-react), visible khi hover node
- Visual placeholder: dashed border line 2px `rgba(76,175,80,0.5)` giữa các node khi kéo
- Chỉ allow reorder trong cùng parent (không drag sang parent khác)
- Sau khi drop: gọi `PATCH /api/knowledge-categories/:id` với `order_index` mới

**Context menu** (hiện bằng `DropdownMenu` shadcn khi click `...` button hover, hoặc right-click):
- Sửa
- Tạo sub-category (disabled nếu đang ở level 3)
- Archive (disabled nếu đã archived)
- Merge vào... (disabled nếu chưa có category khác)
- ─── separator ───
- Cấu hình quyền `PHASE 2` badge

**Node visual states**:

| State | Background | Text | Border |
|-------|-----------|------|--------|
| Default | transparent | `rgba(255,255,255,0.70)` | none |
| Hover | `rgba(255,255,255,0.05)` | `rgba(255,255,255,0.92)` | none |
| Selected | `rgba(58,143,0,0.25)` | `rgba(255,255,255,0.95)` | left 3px solid `#4CAF50` |
| Dragging | `rgba(12,12,24,0.82)` | `rgba(255,255,255,0.70)` | dashed 1px rgba(255,255,255,0.22), opacity 0.5 |
| Archived | transparent | `rgba(255,255,255,0.52)` | none; text-decoration: line-through |

**Keyboard navigation**:
- `Tab` → focus vào tree container (focus trap)
- `Arrow Down/Up` → di chuyển đến node tiếp theo/trước (flat traversal)
- `Arrow Right` → expand node hiện tại (nếu có children)
- `Arrow Left` → collapse node hiện tại hoặc nhảy về parent
- `Enter` → select node
- `Space` → toggle expand/collapse
- Khi drag bằng bàn phím: nút `↑↓` hiện trong context menu khi node được focus

---

## Section 4: CRUD Actions Spec

### 4.1 Tạo Category

**Trigger**: Button `+ Tạo category` (action bar) hoặc context menu "Tạo sub-category"
**Component**: `Sheet` (shadcn) — slide từ phải, width 420px desktop / 100% mobile
**Sheet styling**: `bg: rgba(12,12,24,0.92)`, `backdrop-filter: blur(28px) saturate(180%)`, `border-left: 1px solid #D4A373`, `border-radius: 16px 0 0 16px`

**Form fields**:
| Field | Type | Validation | Notes |
|-------|------|-----------|-------|
| Tên category | Input required | max 80 ký tự, không được trùng cùng parent | autofocus |
| Parent category | Select optional | - | disabled nếu trigger từ "Tạo sub-category" (pre-filled) |
| Mô tả | Textarea optional | max 300 ký tự | 3 rows |
| Icon | Emoji picker optional | single emoji | button mở popover grid emoji |

**Submit flow**:
1. Validate client-side → show inline error nếu lỗi
2. `POST /api/knowledge-categories` → nhận `Category` mới
3. Optimistic: append vào tree ngay lập tức
4. Nếu API lỗi: revert + toast error màu `--danger`
5. Nếu thành công: close Sheet + toast success màu `--success` + focus vào node mới

### 4.2 Sửa Category

**Trigger**: Context menu "Sửa" hoặc double-click node
**Component**: Sheet tương tự Section 4.1, pre-fill tất cả fields từ data node
**Submit**: `PATCH /api/knowledge-categories/:id`

### 4.3 Archive Category

**Trigger**: Context menu "Archive"
**Component**: `AlertDialog` (shadcn)
**Nội dung dialog**:
- Title: `Ẩn danh mục này?` (--text-primary)
- Body: `Các bài viết trong danh mục vẫn tồn tại nhưng sẽ không hiển thị. Bạn có thể khôi phục sau.` (--text-secondary, 14px)
- Nếu có sub-category: `Lưu ý: X danh mục con cũng sẽ bị ẩn.` (--warning)
- Buttons: `[Hủy]` (ghost) `[Ẩn danh mục]` (destructive, bg --danger)

**Submit flow**:
1. Click confirm → optimistic: node chuyển thành archived state (muted + strikethrough) ngay lập tức
2. `DELETE /api/knowledge-categories/:id` (soft delete — set `archived_at`)
3. Nếu API lỗi: revert node về state cũ + toast error

### 4.4 Merge Category

**Trigger**: Context menu "Merge vào..."
**Component**: `Dialog` (shadcn), width 480px
**Nội dung dialog**:
- Title: `Gộp danh mục`
- Select/Combobox: chọn category đích (loại trừ chính nó và các con của nó)
- Preview text: `X bài viết sẽ được chuyển sang [Tên category đích]`
- Preview text: `Danh mục [Tên nguồn] sẽ bị xóa vĩnh viễn sau khi gộp.` (--warning, 13px)
- Buttons: `[Hủy]` `[Xác nhận gộp]` (--primary green)

**Submit**: `PATCH /api/knowledge-categories/:id/merge` body `{ target_id: string }`

---

## Section 5: Permission Editor Placeholder (Phase 2 — Disabled MVP)

**Location**: Mỗi node context menu có item "Cấu hình quyền truy cập" kèm badge `PHASE 2`
**Badge style**: `bg: rgba(167,139,250,0.15)`, `color: rgba(167,139,250,0.9)`, `border: 1px solid rgba(167,139,250,0.4)`, `border-radius: 4px`, `font-size: 10px`, `padding: 1px 5px`

**Khi click**:
- Mở `Dialog` (shadcn)
- Title: `Phân quyền danh mục`
- Body: `Tính năng phân quyền category sẽ ra mắt ở Phase 2. Hiện tại tất cả nhân viên đều có thể xem toàn bộ danh mục.`
- Icon: `Info` (lucide), màu `rgba(167,139,250,0.9)`, 24px
- Không có form input nào
- Button duy nhất: `[Đã hiểu]` (outline style)

---

## Section 6: Empty States

### 6.1 Empty Tree (chưa có category nào)

```
┌──────────────────────────────────────────────────────┐
│  (glass-card, centered, py-16, text-center)          │
│                                                      │
│       [FolderOpen icon, 48px, --text-muted]          │
│                                                      │
│       Chưa có danh mục nào                          │
│       [--text-secondary, 16px, font-medium]          │
│                                                      │
│       Tạo danh mục đầu tiên để phân loại            │
│       bài viết của bạn                              │
│       [--text-muted, 14px]                           │
│                                                      │
│       [+ Tạo category đầu tiên]                     │
│       [btn-glass-primary: bg #4CAF50, rounded-8px]   │
└──────────────────────────────────────────────────────┘
```

### 6.2 Empty Article List (category được chọn chưa có bài)

- Icon: `FileText` (lucide), 40px, `--text-muted`
- Heading: `Chưa có bài viết trong danh mục này` (`--text-secondary`, 15px)
- CTA: `[Tạo bài viết đầu tiên →]` → navigate `/admin/knowledge/new?category=<id>`

### 6.3 Error State

- Icon: `AlertCircle` (lucide), 40px, `--danger`
- Text: `Không tải được danh mục` (`--text-secondary`, 15px)
- Button: `[Thử lại]` (outline, border `--danger`, text `--danger`) → gọi lại SWR mutate

### 6.4 Loading State

- 4 dòng skeleton placeholder, animate-pulse
- Mỗi dòng: `height: 36px`, `border-radius: 8px`, `background: rgba(255,255,255,0.04)`
- Dòng 1: width 70%, dòng 2: width 55% + indent 20px, dòng 3: width 45% + indent 20px, dòng 4: width 65%

---

## Section 7: Mobile Behavior (375px)

**Tree**: Accordion một cấp (không dnd trên mobile). Level 1 là các accordion item. Level 2/3 hiển thị indented flat list bên trong.

**FAB (Floating Action Button)**:
- Position: `fixed bottom-6 right-6`, z-index 50
- Size: 56px × 56px, border-radius 28px
- Background: `#4CAF50`
- Icon: `Plus` (lucide, 24px, white)
- Shadow: `0 4px 16px rgba(76,175,80,0.45)`
- Click → mở bottom sheet Tạo category

**Bottom Sheet (CRUD)**:
- Position: `fixed bottom-0 left-0 right-0`, z-index 60
- Border-radius: `16px 16px 0 0`
- Background: `rgba(12,12,24,0.95)`, backdrop-filter
- Max-height: 85vh, overflow-y scroll
- Handle bar: 32px × 4px, `rgba(255,255,255,0.22)`, centered top 12px
- Swipe down để đóng (touch event)

**Swipe actions trên node**:
- Swipe left trên node row → reveal action buttons phía sau
- Button 1: `[Archive]` — bg `--danger`, width 72px
- Button 2: `[Sửa]` — bg `rgba(255,255,255,0.1)`, width 72px
- Bounce back nếu không release đủ xa (threshold 60px)

---

## Section 8: Accessibility (A11y) Spec

**ARIA tree structure**:
```html
<ul role="tree" aria-label="Danh mục bài viết">
  <li role="treeitem" aria-expanded="true" aria-selected="false" aria-level="1">
    <span>Hướng dẫn sử dụng</span>
    <ul role="group">
      <li role="treeitem" aria-expanded="false" aria-selected="true" aria-level="2">
        <span>Bắt đầu nhanh</span>
      </li>
    </ul>
  </li>
</ul>
```

**Keyboard map**:
| Key | Action |
|-----|--------|
| `Tab` | Focus vào tree, sau đó ra ngoài |
| `Arrow Down` | Focus node tiếp theo (DFS order) |
| `Arrow Up` | Focus node trước đó |
| `Arrow Right` | Expand node hiện tại; nếu đã expand → focus con đầu tiên |
| `Arrow Left` | Collapse node hiện tại; nếu đã collapse → focus parent |
| `Enter` | Select node (trigger onSelect) |
| `Space` | Toggle expand/collapse |
| `Home` | Focus node đầu tiên |
| `End` | Focus node cuối cùng |

**Drag alternative khi keyboard focus**: Nút `↑` và `↓` nhỏ (16px icon) hiện trong context menu khi node đang được focus, cho phép di chuyển thứ tự mà không cần drag.

**Contrast ratios**:
- `rgba(255,255,255,0.70)` trên `rgba(12,12,24,0.82)` ≈ 8.5:1 — WCAG AA (pass)
- `rgba(255,255,255,0.52)` trên `rgba(12,12,24,0.82)` ≈ 5.9:1 — WCAG AA (pass)
- `#FFC107` trên dark overlay ≈ 10.2:1 — WCAG AAA (pass)
- `#4CAF50` icon trên dark bg ≈ 4.8:1 — WCAG AA (pass)

**Focus ring**: `outline: 2px solid rgba(76,175,80,0.8)`, `outline-offset: 2px` cho tất cả interactive elements

---

## Section 9: shadcn/ui Component Mapping

| UI Element | shadcn Component | Notes |
|---|---|---|
| CRUD side panel | `Sheet` (side="right") | custom glass styling override |
| Archive confirm | `AlertDialog` | destructive action |
| Merge confirm | `Dialog` | với Select bên trong |
| Permission placeholder | `Dialog` | info-only, no form |
| Node context menu | `DropdownMenu` | trigger = `...` button |
| Category select (merge) | `Combobox` (Command + Popover) | searchable |
| Search input | `Input` + lucide `Search` icon | left icon padding |
| Sort dropdown | `Select` | options: A-Z, Z-A, Nhiều bài nhất, Mới nhất |
| Article count badge | `Badge` variant="outline" | custom muted style |
| Loading skeleton | `Skeleton` | 4 dòng với widths khác nhau |
| Mobile FAB | Custom `button` fixed position | không có shadcn equivalent |
| Mobile bottom sheet | `Sheet` (side="bottom") | custom height + handle |
| Swipe actions | Custom hook `useSwipeReveal` | không có shadcn |
| Emoji picker | `Popover` + custom emoji grid | hoặc thư viện `emoji-picker-react` |
| Toast notifications | `useToast` (shadcn Toaster) | đã có sẵn trong project |

---

## Section 10: Data Model

```typescript
interface Category {
  id: string           // UUID
  name: string         // max 80 chars
  slug: string         // auto-generated từ name
  description?: string // max 300 chars
  icon?: string        // single emoji character
  parent_id?: string   // null = root level
  order_index: number  // sort order trong cùng parent
  article_count: number // computed, số bài chưa archive
  archived_at?: string  // ISO timestamp, null = active
  created_at: string    // ISO timestamp
  updated_at: string    // ISO timestamp
  children?: Category[] // chỉ có khi fetch với ?tree=true
}

// Request bodies
interface CreateCategoryDTO {
  name: string
  parent_id?: string
  description?: string
  icon?: string
}

interface UpdateCategoryDTO extends Partial<CreateCategoryDTO> {
  order_index?: number
}

interface MergeCategoryDTO {
  target_id: string
}
```

**API Response format**:
```typescript
// GET /api/knowledge-categories?tree=true
{ data: Category[], total: number }

// POST / PATCH
{ data: Category }

// DELETE (archive)
{ data: { archived_at: string } }

// PATCH /:id/merge
{ data: { moved_count: number, target: Category } }
```

---

## Section 11: Acceptance Criteria (15 items)

1. **AC-01** Tree hiển thị đúng nested 3 cấp với indentation 20px mỗi cấp; badge số article `(N)` màu `--text-muted` kế sau tên.
2. **AC-02** Click node → panel phải hiển thị danh sách tối đa 5 bài viết preview của category đó, kèm link "Xem tất cả" navigate đến `/admin/knowledge?category=<id>`.
3. **AC-03** Drag-drop reorder hoạt động trong cùng parent level; thứ tự mới được save ngay sau khi drop qua PATCH API; undo không cần thiết nhưng toast error + revert nếu API fail.
4. **AC-04** Sheet "Tạo category" mở từ phải trong < 200ms, có backdrop, có thể đóng bằng Escape hoặc click ngoài.
5. **AC-05** Form validation: Tên category required, không tạo được nếu trùng tên với sibling trong cùng parent (check client-side bằng existing tree data).
6. **AC-06** Archive category → node chuyển muted + strikethrough tức thì (optimistic); nếu PATCH fail → revert + toast error.
7. **AC-07** Merge category: Combobox không liệt kê category đang merge và các descendant của nó; preview text đúng số bài viết sẽ chuyển.
8. **AC-08** Click "Cấu hình quyền truy cập" → Dialog mở với nội dung Phase 2 placeholder, không có form, chỉ button "Đã hiểu" đóng dialog.
9. **AC-09** Empty state tree (không có category) hiển thị đúng icon + text + CTA button; CTA mở Sheet tạo category.
10. **AC-10** Keyboard navigation trong tree hoạt động đúng với Arrow keys, Enter, Space, Home, End theo ARIA Tree pattern.
11. **AC-11** `aria-expanded`, `aria-selected`, `aria-level` được cập nhật đúng theo interaction; screen reader đọc được cấu trúc tree.
12. **AC-12** Trên mobile 375px: tree render dạng accordion (không drag), FAB `+` xuất hiện bottom-right, CRUD mở bottom sheet.
13. **AC-13** Swipe left trên node mobile reveal 2 action buttons (Archive, Sửa) không bị overflow ra ngoài viewport.
14. **AC-14** Tree state expanded/collapsed persist trong localStorage key `kb-tree-expanded` (JSON array of expanded IDs); restore đúng khi reload page.
15. **AC-15** Loading state hiển thị 4 skeleton rows animate-pulse trong khi SWR fetch; Error state hiển thị icon + message + nút "Thử lại" trigger `mutate()`.

---

## Section 12: Implementation Notes

**Dependencies cần install** (nếu chưa có):
```bash
pnpm add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
# emoji picker nếu cần:
pnpm add emoji-picker-react
```

**Data fetching**:
```typescript
// useSWR với tree=true
const { data, error, isLoading, mutate } = useSWR(
  '/api/knowledge-categories?tree=true',
  fetcher
)
```

**Tree state persistence**:
```typescript
// localStorage key: 'kb-tree-expanded'
// Value: JSON.stringify(string[]) — array of expanded category IDs
// Init: const [expanded, setExpanded] = useLocalStorage('kb-tree-expanded', [])
```

**Optimistic update pattern** (Archive):
```typescript
// 1. Update local state ngay
setCategories(prev => markArchived(prev, id))
try {
  await fetch(`/api/knowledge-categories/${id}`, { method: 'DELETE' })
  mutate() // revalidate
} catch (err) {
  setCategories(originalCategories) // revert
  toast.error('Không thể ẩn danh mục. Vui lòng thử lại.')
}
```

**File structure đề xuất**:
```
apps/web/src/app/admin/knowledge/categories/
  page.tsx                    ← main page component
  _components/
    CategoryTree.tsx           ← tree với dnd-kit
    CategoryNode.tsx           ← single node với context menu
    CategorySheet.tsx          ← create/edit Sheet
    MergeDialog.tsx            ← merge confirm Dialog
    ArticlePreviewPanel.tsx    ← right panel
    SkeletonTree.tsx           ← loading state
  _hooks/
    useCategories.ts           ← SWR + mutations
    useTreeExpanded.ts         ← localStorage persistence
    useSwipeReveal.ts          ← mobile swipe gesture
```

**Notes cho C1**:
- Không tạo thêm global CSS, dùng Tailwind + inline style cho glass tokens
- Sheet animation: dùng `data-[state=open]:translate-x-0 data-[state=closed]:translate-x-full` (shadcn Sheet đã có sẵn)
- DnD chỉ active trên desktop (detect bằng `window.matchMedia('(pointer: fine)')`); mobile dùng accordion thường
- Test: sau khi merge, mutate SWR để tree refetch và node nguồn biến mất
