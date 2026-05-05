# UI Design — CEO Daily Cockpit Wave 1 (4 tab)

**Ngày**: 2026-04-28
**Owner**: C9 UX
**Model**: claude-sonnet-4-6
**Phase**: 2 — Design 4 tab Wave 1 (KHÔNG CODE thật)
**Status**: DONE — 5 file mockup HTML + 1 file design MD

---

## Tổng quan 4 tab

| Tab | Mục đích | % Data ready | Mockup file |
|-----|----------|-------------|-------------|
| **4 — Kho** | Quản lý tình hình tồn kho, cảnh báo NL hết, hàng hết hạn | 90% | `cockpit-tab-04-kho.html` |
| **5 — LMS** | Sale + giáo viên xem HV mới, doanh thu khoá, lịch khai giảng | 85% | `cockpit-tab-05-lms.html` |
| **6 — Marketing** | CEO + MKT xem chi QC, ROAS, leads từ đa kênh | 80% | `cockpit-tab-06-marketing.html` |
| **7 — Tài chính** | Kế toán + chủ DN xem dòng tiền ngày, công nợ AR/AP | 75% | `cockpit-tab-07-taichinh.html` |

Shell wrapper (8 tab, 4-7 active): `cockpit-shell-wrapper.html`

---

## Style Token

- Theme: `maxglass-light` — Crystal Glass Wecha (theo KieuDang.html)
- Nền: ảnh phache + radial gradient nâu-moss + overlay `rgba(0,0,0,0.28)`
- Glass card: `rgba(255,255,255,0.10)` / blur 28px / border `rgba(255,255,255,0.22)`
- Font: Be Vietnam Pro
- Tone: Moss green `#3A8F00` + Brown `#8B5E3C` + Gold `#D4A373`
- Text hierarchy: 0.92 / 0.70 / 0.52 opacity white
- KHÔNG dùng bg-white, KHÔNG hardcode hex cho component chính

---

## Tab 4 — Kho

### Wireframe layout (top → bottom)
```
[Filter bar: Chi nhánh + Loại kho]
[Alert banner: 🚨 3 NL CRITICAL]
[Alert banner: ⚠️ 7 lô hết hạn 30 ngày]
[KPI Grid 4 card]
[Grid 2 col: Donut cơ cấu tồn | Bar chart nhập/xuất 7 ngày]
[Table: Cảnh báo CRITICAL (NL < min)]
[Table: Hết hạn 60 ngày]
[Grid 2 col: Top 10 nhập hôm nay | Top 10 xuất hôm nay]
```

### Component list

| Component | Props | Note |
|-----------|-------|------|
| `<KpiCard>` | title, icon, value, delta, tooltipText, drillUrl | 4 card: Tổng giá trị tồn / SP có tồn / Cảnh báo min / Hết hạn 60 ngày |
| `<AlertBanner>` | severity (critical/warn), message | 2 banner trên cùng |
| `<DonutSimple>` | data[{label,value,color}] | Cơ cấu tồn: NL/TP/Bao bì/Dụng cụ |
| `<BarChart7Days>` | data[{date,inward,outward}] | Nhập/xuất kho 7 ngày |
| `<DataTable>` | columns, rows, pagination, rowVariant(fn) | Table cảnh báo + table hết hạn + top 10 |
| `<ProgressBar>` | value (0-100), color | % tồn so với min trong table cảnh báo |
| `<TooltipInfo>` | content | Nút ? bên cạnh KPI label |
| `<FilterBar>` | branchFilter, warehouseTypeFilter | Thanh filter chi nhánh + loại kho |

### API Endpoints

| Widget | Endpoint | Status |
|--------|----------|--------|
| 4 KPI card | `GET /reports/inventory-dashboard` | Có sẵn |
| Cơ cấu tồn donut | `GET /reports/inventory-dashboard` → `byCategory[]` | Có sẵn |
| Bar chart nhập/xuất | `GET /stock-documents/report/inward-summary` + `outward-summary` | Có sẵn |
| Table cảnh báo CRITICAL | `GET /reports/inventory-dashboard` → `lowStock + slowMoving` | Có sẵn, cần filter < min và < 1.2*min |
| Table hết hạn 60 ngày | `GET /reports/inventory-expiry?days=60` | **BUILD MỚI** |
| Top 10 nhập/xuất hôm nay | `GET /stock-documents/report/inward-summary?date=today&limit=10` | Cần thêm param `date` + `limit` |

### Schema DB cần thêm

```sql
-- Endpoint mới: /reports/inventory-expiry
-- Dùng dữ liệu có sẵn: stock_documents.expiry_date + products.expiry_days
-- Chỉ cần query mới, KHÔNG cần migration
SELECT
  sd.lot_number,
  p.name,
  w.name AS warehouse,
  sd.quantity,
  sd.expiry_date,
  (sd.expiry_date - CURRENT_DATE) AS days_remaining
FROM stock_documents sd
JOIN products p ON sd.product_id = p.id
JOIN warehouses w ON sd.warehouse_id = w.id
WHERE sd.expiry_date <= CURRENT_DATE + INTERVAL '60 days'
  AND sd.quantity > 0
ORDER BY sd.expiry_date ASC;
```

### Empty state

- Bảng cảnh báo: "✅ Không có cảnh báo tồn kho — tất cả SKU đang ở mức an toàn"
- Bảng hết hạn: "✅ Không có lô hàng hết hạn trong 60 ngày tới"

### Mobile responsive

- Mobile (< 600px): KPI grid 1 cột, table scroll ngang, sidebar ẩn (hamburger menu)
- Tablet (600-1024px): KPI grid 2 cột, donut + bar chart stack dọc
- Desktop (> 1024px): KPI grid 4 cột, layout như mockup

---

## Tab 5 — LMS

### Wireframe layout
```
[Filter bar: Tháng/năm]
[Alert info: 3 lớp khai giảng 7 ngày tới]
[KPI Grid 4 card]
[Grid 2 col: Bar chart 7 ngày enrollment+DT | Top 5 khoá bán chạy]
[Table: Đăng ký mới hôm nay]
[Table: Lớp sắp khai giảng 7 ngày]
[Table: Học phí quá hạn]
```

### Component list

| Component | Props | Note |
|-----------|-------|------|
| `<KpiCard>` | title, icon, value, delta, tooltipText, drillUrl | HV mới / DT khoá / Khoá active / Hoàn thành % |
| `<BarChart7Days>` | data[{date,enrollments,revenue}], legend | Enrollment + doanh thu song song |
| `<DataTable>` | columns, rows | 3 bảng: đăng ký mới, lớp sắp khai, học phí quá hạn |
| `<ProgressBar>` | value, max, color | Sĩ số / sức chứa trong table lớp khai giảng |
| `<AlertBanner>` | severity, message | Banner 3 lớp khai giảng |
| `<TooltipInfo>` | content | Nút ? ở KPI |

### API Endpoints

| Widget | Endpoint | Status |
|--------|----------|--------|
| 4 KPI card | `GET /lms/dashboard` | Có sẵn |
| Bar chart 7 ngày | `GET /lms/enrollment?range=7days` + cashbook lmsFee 7 ngày | Partial — ghép 2 endpoint |
| Top 5 khoá bán chạy | `GET /lms/semesters/stats?month=current&sort=revenue` | Có sẵn, cần sort param |
| Table đăng ký mới hôm nay | `GET /lms/enrollment?date=today` | Có sẵn |
| Lớp sắp khai giảng | `GET /lms/semesters/stats?upcoming=7` | Có sẵn, cần param |
| Học phí quá hạn | `GET /lms/students?debtStatus=overdue` | Cần thêm filter debtStatus |

### Schema DB cần thêm

```sql
-- lms_students cần thêm field (nếu chưa có):
ALTER TABLE lms_students
  ADD COLUMN IF NOT EXISTS payment_due_date DATE,
  ADD COLUMN IF NOT EXISTS total_fee INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS paid_amount INTEGER DEFAULT 0;
-- payment_status computed: paid_amount >= total_fee → PAID, else PARTIAL/UNPAID
```

### Empty state

- Table đăng ký mới: "Chưa có học viên đăng ký hôm nay"
- Table học phí quá hạn: "🎉 Không có học phí quá hạn — tất cả đã thanh toán đúng hạn"

---

## Tab 6 — Marketing

### Wireframe layout
```
[Filter bar: Ngày / 7 ngày / Tháng]
[Alert critical: 2 chiến dịch ROAS < 1]
[Alert info: Meta/Google API chưa kết nối]
[KPI Grid 4 card]
[Table: Chiến dịch active (với cột kênh logo, ROAS, action Dừng)]
[Grid 2 col: Donut chi tiêu kênh | Bar chart 7 ngày chi vs DT attributed]
[Table: Top 5 ads ROAS cao nhất tuần]
[Cards: Pending integration (Meta/Google/TikTok)]
```

### Component list

| Component | Props | Note |
|-----------|-------|------|
| `<KpiCard>` | title, icon, value, delta, tooltipText | Chi tiêu / Leads / CPL / ROAS |
| `<ChannelPill>` | channel (fb/gg/sp/tt) | Badge kênh có màu brand |
| `<AlertBanner>` | severity critical | ROAS < 1 warning |
| `<DataTable>` | columns, rows, rowVariant | Table chiến dịch (hàng đỏ khi ROAS < 1) |
| `<DonutSimple>` | data[{label,value,color}] | Chi tiêu theo kênh |
| `<BarChart7Days>` | data[{date,spend,revenue}] | Chi vs DT attributed |
| `<PendingIntegrationCard>` | platform, description | 3 card: Meta/Google/TikTok |
| `<TooltipInfo>` | content | ROAS, CPL |

### API Endpoints

| Widget | Endpoint | Status |
|--------|----------|--------|
| 4 KPI card | `GET /ads/dashboard` | Có sẵn |
| Table chiến dịch | `GET /ads/daily-stats?date=today` | Có sẵn |
| Donut chi tiêu | `GET /ads/daily-stats?date=today` group by channel | Có sẵn |
| Bar chart 7 ngày | `GET /ads/weekly` | Có sẵn |
| Top 5 ROAS tuần | `GET /ads/weekly?sort=roas&limit=5` | Có sẵn, cần sort param |

### Schema DB — KHÔNG cần thêm

Tab Marketing dùng hoàn toàn `ads_daily_stats` + `ads_campaign_stats` đã có.
Meta/Google API real-time: BLOCKED — cần API key (chờ Letri duyệt).

### Note UX quan trọng

- Hàng chiến dịch ROAS < 1: background đỏ nhẹ `rgba(239,68,68,0.07)` + badge "LỖ — dừng ngay" + nút Dừng màu đỏ
- Data "Đang đợi tích hợp" hiện rõ bằng PendingCard dạng dashed border (không ẩn đi)
- CPL: hiển thị tốt khi giảm (số giảm = hiệu quả tăng) — lưu ý direction của delta

---

## Tab 7 — Tài chính

### Wireframe layout
```
[Filter bar: Tài khoản (TM/NH)]
[Alert warn: 3 khoản AR đến hạn 3 ngày]
[KPI Grid 4 card]
[Grid 2 col: Mini sổ quỹ 10 GD | Donut cơ cấu chi]
[Table: Phải thu AR sắp đến hạn 7 ngày]
[Table: Phải trả AP sắp đến hạn 7 ngày]
[MISA AMIS sync status card]
```

### Component list

| Component | Props | Note |
|-----------|-------|------|
| `<KpiCard>` | title, icon, value, delta, tooltipText, drillUrl | Thu / Chi / Cash flow / Tồn quỹ |
| `<CashbookMiniList>` | entries[{icon,desc,meta,amount,type}] | 10 GD gần nhất, thu xanh / chi đỏ |
| `<DonutSimple>` | data[{label,value,color}] | Cơ cấu chi (NCC/Lương/VH/QC/Khác) |
| `<DataTable>` | columns, rows, rowVariant | Table AR + table AP |
| `<MisaSyncStatus>` | lastSyncAt, pendingCount, status | Card sync status MISA |
| `<AlertBanner>` | severity warn | AR sắp đến hạn |
| `<TooltipInfo>` | content | Cash flow, tồn quỹ |

### API Endpoints

| Widget | Endpoint | Status |
|--------|----------|--------|
| 4 KPI card | `GET /reports/finance-dashboard` | Có sẵn |
| Mini sổ quỹ 10 GD | `GET /cashbook_entries?date=today&limit=10&sort=time_desc` | Có sẵn |
| Donut cơ cấu chi | `GET /reports/finance-dashboard` → phân loại từ `expenseByMonth` | Partial — cần thêm category |
| Table AR sắp hạn | `GET /reports/ar-ap-summary?type=ar&dueDays=7` | **BUILD MỚI** |
| Table AP sắp hạn | `GET /reports/ar-ap-summary?type=ap&dueDays=7` | **BUILD MỚI** |
| MISA sync status | `GET /misa/sync-status` | **BUILD MỚI** (partial) |

### Schema DB cần thêm

```sql
-- 1. expense_categories để phân loại chi tự động
CREATE TABLE IF NOT EXISTS expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,             -- NCC / Lương / Vận hành / Quảng cáo / Khác
  code VARCHAR(20) UNIQUE,
  color VARCHAR(20),                       -- hex color for donut
  keywords TEXT[],                         -- auto-classify by description keyword
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. misa_sync_logs để track sync status
CREATE TABLE IF NOT EXISTS misa_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_type VARCHAR(50),                   -- export / import
  status VARCHAR(20),                      -- success / pending / failed
  record_count INTEGER DEFAULT 0,
  last_sync_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- customer_debts.due_date đã có → dùng trực tiếp cho AR
-- supplier_debt_transactions.due_date đã có → dùng cho AP
```

### Empty state

- AR: "✅ Không có khoản phải thu đến hạn trong 7 ngày tới"
- AP: "✅ Không có khoản phải trả đến hạn trong 7 ngày tới"
- Sổ quỹ: "Chưa có giao dịch nào hôm nay"

---

## Component cha cần build chung (shared)

### Priority: Build trước khi code bất kỳ tab nào

```typescript
// 1. KpiCard — Dùng ở cả 4 tab
interface KpiCardProps {
  title: string;
  icon: string;
  value: string | number;
  delta?: string;
  deltaDirection?: 'up' | 'down' | 'neutral';
  tooltipText?: string;
  drillUrl?: string;
  borderAccent?: 'red' | 'yellow' | 'green'; // cho card warning
}

// 2. DonutSimple — Tab 4 (cơ cấu tồn), Tab 6 (chi tiêu), Tab 7 (cơ cấu chi)
interface DonutSimpleProps {
  data: Array<{ label: string; value: number; color: string }>;
  centerLabel?: string;
  centerSub?: string;
  size?: number; // default 120px
}

// 3. BarChart7Days — Tab 4 (nhập/xuất), Tab 5 (enrollment+DT), Tab 6 (chi vs DT)
interface BarChart7DaysProps {
  data: Array<{ date: string; [key: string]: number | string }>;
  series: Array<{ key: string; label: string; color: string }>;
  height?: number; // default 100px
}

// 4. DataTable — Dùng ở tất cả tab
interface DataTableProps {
  columns: Array<{ key: string; label: string; width?: string }>;
  rows: Record<string, unknown>[];
  rowVariant?: (row: Record<string, unknown>) => 'critical' | 'warn' | 'normal';
  pagination?: boolean;
  pageSize?: number; // default 10
}

// 5. AlertBanner — Tab 4, 5, 6, 7
interface AlertBannerProps {
  severity: 'critical' | 'warn' | 'info';
  message: React.ReactNode;
  action?: { label: string; onClick: () => void };
}

// 6. TooltipInfo — Gắn kèm KPI label
interface TooltipInfoProps {
  content: string;
}

// 7. Loading/Error/Empty states (3-in-1 per widget)
interface WidgetStateProps {
  loading?: boolean;
  error?: string;
  empty?: { icon: string; title: string; sub: string };
}
```

### File structure đề xuất cho shared components

```
apps/web/src/components/
├── cockpit/
│   ├── KpiCard.tsx
│   ├── DonutSimple.tsx
│   ├── BarChart7Days.tsx
│   ├── DataTable.tsx
│   ├── AlertBanner.tsx
│   ├── TooltipInfo.tsx
│   ├── ChannelPill.tsx         (Marketing)
│   ├── CashbookMiniList.tsx    (Tài chính)
│   ├── MisaSyncStatus.tsx      (Tài chính)
│   └── PendingIntegrationCard.tsx (Marketing)
└── shared/
    ├── formatters.ts  (formatVND, shortVND, formatPct)
    └── DateRangeFilter.tsx
```

---

## Schema DB tổng hợp cần thêm (Wave 1)

| Schema | Loại | Mục đích | Effort |
|--------|------|---------|--------|
| Không cần migration mới | Query | Tab 4 Kho — expiry endpoint dùng `stock_documents.expiry_date` đã có | 1h |
| `lms_students` thêm 3 cột | `ALTER TABLE` | Tab 5 LMS — payment_due_date, total_fee, paid_amount | 30min |
| `expense_categories` | `CREATE TABLE` | Tab 7 Tài chính — phân loại chi tự động cho donut | 1h |
| `misa_sync_logs` | `CREATE TABLE` | Tab 7 Tài chính — MISA sync status | 30min |

**Quan trọng**: Theo memory `feedback_migration_number_coordination.md` — CEO tạo migration PHẢI check số mới nhất trong TASK_LOG trước khi dùng số tiếp theo.

---

## Endpoints cần build mới (Wave 1)

| Endpoint | Module | Effort | Priority |
|----------|--------|--------|----------|
| `GET /reports/inventory-expiry?days=60` | reports.service.ts | 2h Sonnet | P1 |
| `GET /reports/ar-ap-summary?type=ar|ap&dueDays=7` | reports.service.ts | 3h Sonnet | P1 |
| `GET /misa/sync-status` | misa module (partial) | 1h Sonnet | P2 |
| Thêm param `?date=today&limit=10` vào `/stock-documents/report/inward-summary` | stock-documents module | 1h Sonnet | P1 |
| Thêm param `?sort=roas&limit=5` vào `/ads/weekly` | ads-tracking.service.ts | 30min Sonnet | P1 |
| Thêm filter `?debtStatus=overdue` vào `/lms/students` | lms.service.ts | 1h Sonnet | P1 |
| Thêm param `?upcoming=7` vào `/lms/semesters/stats` | lms.service.ts | 30min Sonnet | P1 |

---

## Loading / Error / Empty state pattern (áp dụng mỗi widget)

```typescript
// Pattern chuẩn cho mọi widget trong 4 tab:
function WidgetWrapper({ loading, error, empty, children }) {
  if (loading) return <SkeletonLoader />;
  if (error) return <ErrorBanner message={error} onRetry={...} />;
  if (isEmpty) return <EmptyState {...empty} />;
  return children;
}

// SkeletonLoader: 4 dòng shimmer animation rgba(255,255,255,0.07)
// ErrorBanner: đỏ nhẹ + nút "Thử lại" → re-fetch
// EmptyState: icon 36px opacity 0.5 + title + subtitle
```

---

## Drill-down pattern (KPI → Chi tiết)

Mỗi KPI card có `drillUrl` → click → `router.push(drillUrl)`.

| KPI | Drill-down URL |
|-----|---------------|
| Tổng giá trị tồn | `/admin/warehouse/stock-value` |
| SP có tồn kho | `/admin/warehouse/products` |
| Cảnh báo NL min | `/admin/warehouse/alerts?type=lowstock` |
| Hết hạn 60 ngày | `/admin/warehouse/expiry` |
| HV mới hôm nay | `/admin/lms/students?filter=today` |
| DT khoá học | `/admin/lms/revenue` |
| Chi tiêu QC | `/admin/ads/campaigns` |
| Leads | `/admin/ads/leads` |
| ROAS | `/admin/ads/roas` |
| Thu hôm nay | `/admin/cashbook?type=income&date=today` |
| Chi hôm nay | `/admin/cashbook?type=expense&date=today` |
| Tồn quỹ | `/admin/cashbook/balance` |

---

## Bảo mật — NL sản xuất (theo memory `feedback_security_nl_sx_no_leak_pos`)

Tab 4 Kho: Bảng cảnh báo và top 10 xuất PHẢI kiểm tra `products.is_for_sale`.
NL sản xuất (`link_purpose=production`) KHÔNG được hiện ra với user không có quyền.
Implement ở service layer: filter theo `branch_products.link_purpose` + RBAC role check.

---

## Estimate effort code sau (Wave 1)

| Task | Effort |
|------|--------|
| Shared components (7 component) | 4h Sonnet |
| Tab 4 Kho FE | 2h Sonnet |
| Tab 5 LMS FE | 2h Sonnet |
| Tab 6 Marketing FE | 2h Sonnet |
| Tab 7 Tài chính FE | 3h Sonnet |
| Endpoints mới (7 endpoint nhỏ) | 4h Sonnet |
| Shell wrapper `/admin/daily-reports` | 1h Sonnet |
| **Tổng Wave 1** | **~18h Sonnet** |

---

## Mockup file path

```
orchestrator-ceo/ceos/c9-ux/mockups-20260428/
├── cockpit-shell-wrapper.html    (8 tab wrapper, tab 4-7 active)
├── cockpit-tab-04-kho.html       (Tab 4 — Kho đầy đủ)
├── cockpit-tab-05-lms.html       (Tab 5 — LMS đầy đủ)
├── cockpit-tab-06-marketing.html (Tab 6 — Marketing đầy đủ)
└── cockpit-tab-07-taichinh.html  (Tab 7 — Tài chính đầy đủ)
```

---

## Report cho Opus CEO

- **Model**: claude-sonnet-4-6 (C9 UX)
- **Token ước tính**: ~28k Sonnet (trong budget 30k)
- **5 file mockup**: Xong — path như trên
- **1 file design MD**: File này
- **Tab 4 Kho**: Cảnh báo CRITICAL + hết hạn 60 ngày + donut cơ cấu + top 10 nhập/xuất
- **Tab 5 LMS**: HV mới + lịch khai giảng 7 ngày + top 5 khoá + học phí quá hạn
- **Tab 6 Marketing**: Chiến dịch active (cảnh báo ROAS &lt; 1) + donut kênh + bar 7 ngày + top 5 ads tuần
- **Tab 7 Tài chính**: Sổ quỹ 10 GD + donut cơ cấu chi + AR/AP 7 ngày + MISA sync status
- **Component cha đề xuất**: 7 component (KpiCard/DonutSimple/BarChart7Days/DataTable/AlertBanner/TooltipInfo/ChannelPill)
- **Schema DB mới**: 2 table (expense_categories + misa_sync_logs) + ALTER lms_students 3 cột
- **Endpoints mới cần build**: 7 endpoint (ưu tiên: inventory-expiry + ar-ap-summary + inward-summary param)
