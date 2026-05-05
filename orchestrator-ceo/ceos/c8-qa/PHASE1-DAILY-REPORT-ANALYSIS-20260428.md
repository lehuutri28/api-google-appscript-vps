# PHASE 1 — Phân tích "Báo cáo ngày" → CEO Daily Cockpit (8 tab)

**Ngày**: 2026-04-28
**Model**: claude-sonnet-4-6 (C8 QA)
**Scope**: Static analysis only — KHÔNG code, KHÔNG deploy, KHÔNG sửa file

---

## 1. CODE STRUCTURE FE

### Các file report hiện tại

| File path | Dòng | Mô tả |
|-----------|------|-------|
| `claude/pos-system/apps/web/src/app/(dashboard)/admin/reports/page.tsx` | 136 | Tab Bán hàng POS — KPI 3 card, BarChart doanh thu, bảng Top SP |
| `claude/pos-system/apps/web/src/app/(dashboard)/admin/reports/online/page.tsx` | 390 | Tab Doanh thu đa kênh — 6 KPI, LineChart, PieChart, so sánh tuần |
| `claude/pos-system/apps/web/src/app/(dashboard)/admin/warehouse/reports/page.tsx` | 143 | Tab Kho — 4 loại báo cáo: stock-card, inward, outward, stock-value |
| `claude/pos-system/apps/web/src/app/(dashboard)/admin/manufacturing/reports/page.tsx` | 335 | Tab Sản xuất — 4 tab con: Yield, Chi phí/Lô, Hiệu suất, KH vs TT |

**Tổng FE hiện có**: 4 page riêng lẻ — KHÔNG có tab wrapper chung.  
Đây là 4 URL khác nhau: `/admin/reports`, `/admin/reports/online`, `/admin/warehouse/reports`, `/admin/manufacturing/reports`.  
**Letri yêu cầu 8 tab** gom lại 1 URL duy nhất `/admin/daily-reports` (hiện CHƯA tồn tại).

### Library FE đang dùng

- **recharts** — BarChart, LineChart, PieChart, Line, Bar, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer (đã có, import dynamic/SSR-safe)
- **apiFetch** — wrapper gọi API (`@/lib/api`)
- **useAuth** — `currentBranchId` context
- **next/dynamic** — lazy load chart (tránh SSR)
- **Không dùng** SWR hay react-query — dùng `useEffect + Promise.all` thuần

### Component tái sử dụng được cho 8 tab mới

| Component pattern | Đã có? | Tái dùng thế nào |
|-------------------|--------|-----------------|
| KPI card grid (`kpi-card` class) | Có | Copy pattern — cần extract thành `<KpiCard />` |
| BarChart wrapper | Có | Đã dynamic import — tái dùng |
| LineChart + PieChart | Có | Đã có trong online/page.tsx |
| Filter bar (date range + branch) | Có | Mỗi page tự có — nên extract `<DateRangeFilter />` |
| Glass table | Có (css class `glass-table`) | Tái dùng CSS class |
| formatVND / shortVND helper | Có | Copy vào shared util |
| Tab selector UI | Có (trong manufacturing/reports — 4 tab con) | Extract thành `<TabSelector />` |
| CHANNEL_COLORS map | Có (online/page.tsx) | Chuyển vào shared constant |

**Khuyến nghị**: Trước khi build 8 tab, extract 4 component chung:
1. `<KpiCard title icon value trend? />` 
2. `<DateRangeFilter range setRange branchFilter? />`
3. `<TabSelector tabs activeTab onTabChange />`
4. `shared/formatters.ts` (formatVND, shortVND)

---

## 2. API ENDPOINTS HIỆN CÓ

### Bảng endpoint đang phục vụ 4 tab hiện tại

| Tab | Method | Path | Service file | Data shape trả về |
|-----|--------|------|--------------|-------------------|
| Bán hàng POS | GET | `/reports/daily-sales` | reports.service.ts | `[{date, orders, revenue}]` |
| Bán hàng POS | GET | `/reports/top-products` | reports.service.ts | `[{productId, name, sku, quantity, revenue}]` |
| Bán hàng POS | GET | `/reports/dashboard` | reports.service.ts | `{today:{orders,revenue}, month:{orders,revenue}, newCustomersToday}` |
| Online/Đa kênh | GET | `/reports/kpi-overview` | reports.service.ts | `{revenue, growth, avgOrderValue, totalOrders, returnRate, newCustomers, customerRetention}` |
| Online/Đa kênh | GET | `/reports/revenue-by-channel` | reports.service.ts | `[{channel, orderCount, revenue, avgOrder, returnRate}]` |
| Online/Đa kênh | GET | `/reports/revenue-daily-by-channel` | reports.service.ts | `[{date, POS, Shopee, ...}]` — merged object |
| Online/Đa kênh | GET | `/reports/profit-by-product` | reports.service.ts | `[{productId, name, sold, revenue, cost, profit, margin}]` |
| Online/Đa kênh | GET | `/reports/revenue-comparison` | reports.service.ts | `{period1, period2, growth:{amount, percentage}}` |
| Online/Đa kênh | GET | `/reports/revenue-by-platform` | reports.service.ts | `[{date, orders, revenue, fees, netRevenue}]` |
| Online/Đa kênh | GET | `/reports/profit-summary` | reports.service.ts | `{totalRevenue, totalCost, grossProfit, margin, shippingCost, platformFees, netProfit}` |
| Online/Đa kênh | GET | `/reports/daily-summary` | reports.service.ts | `{date, channels[], totalOrders, totalRevenue, newCustomers, topProducts[]}` |
| Kho | GET | `/stock-documents/report/stock-value` | stock-documents module | `[{productName, sku, branchName, quantity, minStock}]` |
| Kho | GET | `/stock-documents/report/inward-summary` | stock-documents module | `[{month, warehouseName, totalDocuments, totalAmount}]` |
| Kho | GET | `/stock-documents/report/outward-summary` | stock-documents module | `[{month, warehouseName, totalDocuments, totalAmount}]` |
| Kho | GET | `/reports/inventory-dashboard` | reports.service.ts | `{totalValue, totalProducts, lowStockCount, slowMovingCount, byCategory[], slowMoving[], importTrend[]}` |
| Tài chính | GET | `/reports/finance-dashboard` | reports.service.ts | `{revenueByMonth[], expenseByMonth[], profitByMonth[], cashFlow[], debtAging[], summary}` |
| Sản xuất | GET | `/manufacturing/dashboard` | manufacturing.service.ts | Cần xem thêm |
| Sản xuất | GET | `/manufacturing/orders/stats` | manufacturing.service.ts | Cần xem thêm |
| Marketing/Ads | GET | `/ads/dashboard` | ads-tracking.service.ts | Ads KPI tổng hợp |
| Marketing/Ads | GET | `/ads/daily-stats` | ads-tracking.service.ts | `[{reportDate, channel, spend, clicks, leads, roas,...}]` |
| Marketing/Ads | GET | `/ads/weekly` | ads-tracking.service.ts | Tổng theo tuần |
| Marketing/Ads | GET | `/ads/monthly` | ads-tracking.service.ts | Tổng theo tháng |
| LMS | GET | `/lms/dashboard` | lms.service.ts | Dashboard học viên |
| LMS | GET | `/lms/semesters/stats` | lms.service.ts | Thống kê đợt học |
| LMS | GET | `/lms/enrollment` | lms.service.ts | Danh sách enroll |
| Daily Reports CRUD | GET/POST/PATCH/DELETE | `/reports/daily` | reports.service.ts | `{data[], total, page, limit}` — n8n gửi lên |
| Daily Reports | GET | `/reports/daily/:id` | reports.service.ts | `{id, tenantId, branchId, reportDate, summary, content}` |

---

## 3. DATA SOURCE INVENTORY — 8 TAB MỚI

### Bảng Data Readiness

| Tab | Schema DB | Endpoint | Trạng thái | Effort estimate |
|-----|-----------|----------|------------|-----------------|
| **1. Tổng quan CEO** | `orders` + `customers` + `inventory_stock` + `daily_reports` | `/reports/dashboard`, `/reports/daily-summary`, `/reports/alerts` | PARTIAL — endpoint có nhưng chưa aggregate đủ 1 call | 3h Sonnet |
| **2. Bán hàng — POS** | `orders`, `order_items`, `products` | `/reports/daily-sales`, `/reports/top-products`, `/reports/revenue-comparison` | TÁI DÙNG 90% | 1h Sonnet |
| **2. Bán hàng — Shopee/Lazada/TikTok** | `online_orders`, `sales_channels` | `/reports/revenue-by-channel`, `/reports/revenue-by-platform` | TÁI DÙNG — data có nhưng FE cần filter per-platform | 2h Sonnet |
| **2. Bán hàng — Web B2B** | CHƯA CÓ schema riêng cho B2B online | CHƯA CÓ | BLOCKED — cần tích hợp nếu có site B2B riêng | - |
| **2. Bán hàng — LMS (bán khoá học)** | `lms_students`, `cashbook_entries` (lmsFee) | `/lms/enrollment`, `/cashbook` | PARTIAL — chưa có endpoint revenue-from-lms riêng | 3h Sonnet |
| **2. Bán hàng — Shopee Live** | `ads_daily_stats` (channel='shopee') | `/ads/daily-stats?channel=shopee` | TÁI DÙNG — nhưng phân biệt Live vs Organic chưa có field | 2h Sonnet |
| **2. Bán hàng — OEM** | CHƯA CÓ schema OEM riêng | CHƯA CÓ | BUILD MỚI hoặc tag trong `sales_channels` | 4h Sonnet |
| **3. Sản xuất** | `manufacturing_orders`, `boms`, `production_batches`, `manufacturing_qc`, `haccp_measurements`, `manufacturing_scrap` | `/manufacturing/dashboard`, `/manufacturing/orders/stats`, `/haccp/summary` | TÁI DÙNG phần lớn — manufacturing/reports hiện dùng MOCK data | 4h Sonnet |
| **3. Sản xuất — OEE** | CHƯA CÓ column OEE trong schema | CHƯA CÓ | BUILD MỚI — cần thêm cột availability/performance/quality vào manufacturing_shifts | 6h Sonnet |
| **3. Sản xuất — hao hụt** | `manufacturing_scrap`, `production_waste_logs` | `/manufacturing/orders/:id/scrap` | TÁI DÙNG — cần endpoint tổng hợp scrap | 2h Sonnet |
| **4. Kho** | `inventory_stock`, `products`, `inventory_transactions`, `stock_documents` | `/reports/inventory-dashboard`, `/stock-documents/report/*` | TÁI DÙNG — endpoint đã có | 2h Sonnet |
| **4. Kho — hết hạn 60 ngày** | `stock_documents.expiry_date` (có), `products.expiry_days` (có) | CHƯA CÓ endpoint filter expiry 60 ngày | BUILD MỚI — thêm `/reports/inventory-expiry?days=60` | 3h Sonnet |
| **5. LMS** | `lms_subjects`, `lms_semesters`, `lms_students`, `lms_classes`, `lms_schedules` | `/lms/dashboard`, `/lms/semesters/stats`, `/lms/attendance/report`, `/lms/grades/report` | TÁI DÙNG — endpoint đầy đủ, FE chưa build tab này | 3h Sonnet |
| **6. Marketing** | `ads_daily_stats`, `ads_campaign_stats`, `ads_leads` | `/ads/dashboard`, `/ads/daily-stats`, `/ads/funnel`, `/ads/weekly`, `/ads/monthly`, `/ads/alerts` | TÁI DÙNG — schema + endpoint đầy đủ, FE chưa có page riêng trong daily-reports | 3h Sonnet |
| **6. Marketing — Meta API real-time** | NGOÀI HỆ THỐNG | Cần Meta Ads API key | BLOCKED — cần config API key; hiện dùng manual import vào ads_daily_stats | - |
| **6. Marketing — Google Ads** | NGOÀI HỆ THỐNG | Cần Google Ads API key | BLOCKED — chưa tích hợp | - |
| **7. Tài chính** | `cashbook_entries`, `customer_debts`, `orders` | `/reports/finance-dashboard` | TÁI DÙNG — finance/page.tsx đã có, chỉ cần embed vào tab | 2h Sonnet |
| **7. Tài chính — MISA sync** | `excel_export_misa` (export only) | CHƯA CÓ endpoint MISA sync status | PARTIAL — module misa export có nhưng không có sync status endpoint | 3h Sonnet |
| **7. Tài chính — payables/receivables** | `customer_debts`, `supplier_debt_transactions` | `/reports/alerts` (lowStock, expiring), chưa có AR/AP riêng | BUILD MỚI — `/reports/ar-ap-summary` | 4h Sonnet |
| **8. So sánh đa chiều** | Tất cả bảng trên | `/reports/revenue-comparison` (tuần), CHƯA CÓ multi-dimension | BUILD MỚI — `/reports/comparison-matrix` | 6h Sonnet |

---

## 4. EFFORT TOTAL

### Tổng giờ estimate (Sonnet 4.6)

| Hạng mục | Giờ |
|----------|-----|
| Tab wrapper chung + shared components | 3h |
| Tab 1: Tổng quan CEO (aggregate endpoint mới) | 3h |
| Tab 2: Bán hàng (POS + online + LMS, bỏ B2B/OEM) | 6h |
| Tab 3: Sản xuất (real data, thay MOCK) | 5h |
| Tab 4: Kho (+ expiry endpoint mới) | 4h |
| Tab 5: LMS | 3h |
| Tab 6: Marketing (ads đã có, bỏ real-time API) | 3h |
| Tab 7: Tài chính (embed + AR/AP endpoint mới) | 5h |
| Tab 8: So sánh đa chiều | 6h |
| **TỔNG** | **38h Sonnet** |

### Critical path (phụ thuộc lẫn nhau)

```
[Shared components] → tất cả 8 tab song song
[Tab 1 Tổng quan] → phụ thuộc endpoint aggregate mới (/reports/ceo-overview)
[Tab 8 So sánh] → phụ thuộc Tab 1,2,4 xong trước (cần data từ nhiều tab)
[Tab 7 Tài chính] → phụ thuộc endpoint AR/AP mới
```

Các tab độc lập (có thể build song song): Tab 3, 4, 5, 6

### Risks cần Letri quyết

| Risk | Mức độ | Chi tiết |
|------|--------|----------|
| Meta Ads API key | BLOCKED | Chưa có key — Tab 6 Marketing chỉ dùng data manual import |
| Google Ads API | BLOCKED | Chưa tích hợp — bỏ scope Phase 2 |
| B2B Web channel | BLOCKED | Không rõ có site B2B riêng không — cần Letri xác nhận |
| OEM channel | KHÔNG RÕ | Có OEM bán không? Cần tag trong sales_channels hay schema riêng? |
| Manufacturing reports dùng MOCK | KỸ THUẬT | File page.tsx có 3 mảng MOCK_YIELD, MOCK_COST, MOCK_PLAN — cần nối API thật |
| OEE chưa có schema | KỸ THUẬT | Cần migration thêm cột vào manufacturing_shifts trước khi build |
| MISA sync status | PHỤ THUỘC | MISA hiện chỉ export Excel, không có 2-way sync — Tab 7 chỉ show export status |

---

## 5. RECOMMENDATIONS

### Tab nên LÀM TRƯỚC (ROI nhanh, data sẵn)

1. **Tab 4: Kho** — endpoint đầy đủ, FE có thể wrap trong 2h
2. **Tab 6: Marketing** — ads module hoàn chỉnh, chỉ cần embed vào daily-reports
3. **Tab 5: LMS** — lms module đầy đủ cả endpoint lẫn schema
4. **Tab 7: Tài chính** — finance/page.tsx đã có, chỉ cần embed + thêm AR/AP

### Tab nên DEFER

- **Tab 8: So sánh đa chiều** — phức tạp nhất, cần các tab khác xong trước
- **Tab 2: Bán hàng — Web B2B, OEM, Shopee Live** — chờ Letri xác nhận scope
- **Marketing real-time** — chờ API key Meta/Google

### Component chung nên build trước

```typescript
// Ưu tiên extract 4 component này trước khi làm bất kỳ tab nào:
<KpiCard title icon value trend delta? />
<DateRangeFilter range setRange />
<TabSelector tabs active onChange />
// shared/formatters.ts: formatVND, shortVND, formatPct
```

### Library — không cần thêm mới

- **recharts** đã có đầy đủ — BarChart, LineChart, PieChart
- Không cần thêm SWR/react-query cho MVP — `useEffect + Promise.all` đủ dùng
- Nếu muốn auto-refresh (CEO xem real-time), mới xem xét SWR về sau

---

## Tóm tắt 5 dòng cho Opus

1. **FE hiện tại**: 4 page riêng lẻ tại `/admin/reports` + `/admin/reports/online` + `/admin/warehouse/reports` + `/admin/manufacturing/reports` — tổng 1.004 dòng. Chưa có URL `/admin/daily-reports`.
2. **Endpoint hiện có**: 22 endpoint trong reports.service.ts, đủ cho Tab 1/2/4/7. Tab 3 (Sản xuất) dùng MOCK data. Tab 5/6 có endpoint riêng (lms, ads).
3. **% data ready**: Tab 4 Kho (90%), Tab 5 LMS (85%), Tab 6 Marketing (80%), Tab 7 Tài chính (75%), Tab 2 Bán hàng (65%), Tab 1 Tổng quan (60%), Tab 3 Sản xuất (50% — MOCK), Tab 8 So sánh (30%).
4. **Estimate tổng**: ~38h Sonnet cho 8 tab. Phase đơn giản nhất: Tab 4+5+6+7 = 12h có thể ship trước.
5. **Top 3 risk**: (A) Meta/Google API key CHƯA CÓ → Marketing chỉ dùng manual; (B) Manufacturing/reports dùng MOCK → cần nối API thật trước deploy; (C) OEE/AR-AP endpoint CHƯA CÓ → cần migration + service mới trước Tab 3/7 đầy đủ.
