# WORK HISTORY (pre-9CEO architecture, từ TASK-LOG cũ)

## Tổng quan
- **Số session đã ghi nhận:** 66+ sessions (S1-S11, W1-W46, T1-T10)
- **Phạm vi thời gian:** 2026-04-08 → 2026-04-18 (10 ngày)
- **Worker chủ lực:** Claude Sonnet 4.6 (S series), Claude Opus 4.6 (W series), Orchestrator (T series)
- **Loại công việc:** Phát triển feature ERP toàn stack (Frontend + Backend + API + Scripts + Automation)
- **Trạng thái:** Foundation + Phase 2 deploy + Testing toàn bộ hệ thống

---

## Theo module ERP

### POS (Bán hàng tại quầy)
- S11 [2026-04-16]: Fix UI Modal Thanh Toán POS (nút hủy, xác nhận, phương thức TT)
- S10 [2026-04-16]: Tạo chức năng In Hoá Đơn POS (component PrintReceipt, CSS @media print)
- W43 [2026-04-16]: Chỉnh Trang CSDL (database) — thêm DELETE endpoint + UI card
- W41 [2026-04-16]: Fix Trang Kho/Stock Transfers crash + 0 data + Tiếng Việt
- S5 [2026-04-16]: Fix Stock Transfers crash (Promise.allSettled thay Promise.all)
- W36 [2026-04-12]: Import/Export Excel cho 18 trang nhập liệu
- W29 [2026-04-12]: Hệ thống Kho Enterprise kiểu MISA (schema + flow)
- W30 [2026-04-12]: Fix 6 lỗi UI khẩn cấp (layout, dropdown, responsive)
- W31 [2026-04-12]: Tạo data Kho + CSDL + Fix Header + Tiếng Việt có dấu
- W32 [2026-04-12]: Fix Monitor Chatbot — doc data từ N8N DB
- W27 [2026-04-11]: Sửa toàn bộ sản phẩm (Danh mục, Tên, Brand, Cột mới, Nút xoá)
- W26 [2026-04-11]: Kiểm tra + Sửa danh mục sản phẩm sai
- W16 [2026-04-11]: Tạo Frontend Pages Thiếu (3 trang)
- W12 [2026-04-11]: Seed Data Demo Thực Tế
- W6 [2026-04-12]: Vận Chuyển GHN + GHTK + J&T + Viettel Post (Adapter Pattern)
- W17 [2026-04-12]: Import 1116 Sản Phẩm từ Excel + Deploy VPS
- T1 [2026-04-12]: Test POS + Đơn Hàng (10 Workers)
- T2 [2026-04-12]: Test Sản Phẩm + Danh Mục (10 Workers)
- T3 [2026-04-12]: Test Kho + Tồn Kho (10 Workers)
- W5 [2026-04-11]: Queue Đồng Bộ Tồn Kho Đa Kênh
- W4 [2026-04-11]: Cổng Thanh Toán VNPay + MoMo (payment gateway)
- W25 [2026-04-12]: Tối ưu Mobile Responsive toàn bộ hệ thống
- Toàn bộ hệ thống cơ bản [2026-04-08]: Foundation

### Inventory (Quản lý Kho)
- S5 [2026-04-16]: Fix Stock Transfers (DELETE endpoint + Promise.allSettled)
- W41 [2026-04-16]: Trang Kho crash → fix Array.isArray guards + branchId optional
- W29 [2026-04-12]: Kho Enterprise (Kiểm kho, Chuyển kho, NCC, Cảnh báo)
- T3 [2026-04-12]: Test Kho + Tồn Kho (10 Workers)
- W5 [2026-04-11]: Queue Đồng Bộ Tồn Kho Đa Kênh (sync inventory realtime)
- Toàn bộ hệ thống [2026-04-08]: Hệ thống Kho cơ bản

### Orders (Quản lý Đơn hàng)
- W10 [2026-04-11]: UI Online Orders nâng cấp + Omnichannel Hub + All Orders
- W9 [2026-04-11]: Báo cáo doanh thu đa kênh + Dashboard
- W1 [2026-04-11]: Schema Platform Integrations + Module Shopee API
- W2 [2026-04-11]: Lazada API (Worker W2)
- T1 [2026-04-12]: Test POS + Đơn Hàng (10 Workers)
- Toàn bộ hệ thống [2026-04-08]: Quản lý đơn hàng cơ bản (MISA style)

### Products (Sản phẩm + Danh mục)
- W27 [2026-04-11]: Sửa toàn bộ sản phẩm (1116 SP: danh mục, tên, brand, field mới)
- W26 [2026-04-11]: Kiểm tra + Fix danh mục sai
- W36 [2026-04-12]: Import/Export Excel (18 trang)
- W17 [2026-04-12]: Import 1116 Sản Phẩm từ Excel
- T2 [2026-04-12]: Test Sản Phẩm + Danh Mục (10 Workers)
- W40 [2026-04-16]: Chatbot RAG — Embed 1100+ products → Qdrant vector DB
- Toàn bộ hệ thống [2026-04-08]: Danh mục sản phẩm cơ bản

### Prices + Warranty (Bảng giá, Đổi/Trả, Bảo hành)
- W8 [2026-04-09]: Bảng giá + Đổi/Trả + Bảo hành (module pricing)
- Toàn bộ hệ thống [2026-04-08]: Cơ bản

### Auth / Users (Phân quyền + Quản lý tài khoản)
- W44 [2026-04-16]: Fix UI Đăng Xuất / Dropdown User Menu (z-index 9999, glass morphism)
- W42 [2026-04-16]: Fix Giao Diện Đăng Nhập (logo, form glass, button gradient)
- W46 [2026-04-16]: Fix Dropdown Z-Index bị ẩn dưới Cards (stacking context)
- W8 [2026-04-11]: RBAC Nâng cấp + Permissions Phase 2 + Sidebar
- T10 [2026-04-13]: Test Hệ Thống + Phân Quyền + UI (10 Workers)
- Toàn bộ hệ thống [2026-04-08]: Auth cơ bản

### Finance / Accounting (Tài chính)
- W23 [2026-04-11]: Monitor Dashboard (n8n + Chatbot + Media)
- W20 [2026-04-11]: Fix Chatbot DB + Revenue Route + Tạo Swap
- Toàn bộ hệ thống [2026-04-08]: Sổ quỹ + Công nợ + Export Excel + Barcode
- T5 [2026-04-13]: Test Tài Chính + Thanh Toán (10 Workers)

### Payments (Thanh toán)
- S11 [2026-04-16]: Fix Modal Thanh Toán UI (phương thức: tiền mặt/chuyển khoản/thẻ)
- S10 [2026-04-16]: In Hoá Đơn — QR bank theo chi nhánh
- W4 [2026-04-11]: Cổng Thanh Toán VNPay + MoMo
- T5 [2026-04-13]: Test Tài Chính + Thanh Toán (10 Workers)
- Toàn bộ hệ thống [2026-04-08]: Payment cơ bản

### HR (Nhân sự)
- W19A [2026-04-12]: LMS Schema + API + Frontend Core
- W14 [2026-04-11]: Hệ thống Lương 3P + Auto KPI + Danh mục CV
- W13 [2026-04-11]: Fix UI + Nâng cấp 10 trang partial → full CRUD
- T6 [2026-04-13]: Test HR + KPI (10 Workers)
- T7 [2026-04-13]: Test HRM 3P + Giao Việc (10 Workers)
- HRM Enterprise [2026-04-09]: 5 Modules (Base.vn + SAP style)
- Toàn bộ hệ thống [2026-04-08]: HR cơ bản

### LMS / Training (Đào tạo)
- W28 [2026-04-11]: LMS UI Full — 27 trang + Schema + API + Import Excel
- W19A [2026-04-12]: LMS Schema + API + Frontend Core
- T8 [2026-04-13]: Test LMS Đào Tạo (10 Workers)
- Toàn bộ hệ thống [2026-04-08]: LMS cơ bản

### CRM (Quản lý khách hàng)
- W24 [2026-04-11]: Zalo Ca Nhan Tracker + Đối chiếu KH Chatbot ↔ ERP
- T4 [2026-04-12]: Test Khách Hàng + CRM Round 1 (10 Workers)
- T4 [2026-04-13]: Test Khách Hàng + CRM Round 2 (10 Workers)
- W21 [2026-04-11]: Import 14,703 Khách Hàng từ Excel
- Toàn bộ hệ thống [2026-04-08]: CRM cơ bản (Groups, Tags, Loyalty, Debts, Campaigns, Segments)

### Chatbot / AI (Tư vấn + RAG)
- W40 [2026-04-16]: Chatbot RAG — Qdrant + Gemini
  - Embed 1100+ products → text-embedding-004 (768 dims)
  - Embed 28 FAQs (giao hàng, thanh toán, khóa học, OEM, setup)
  - API search-ai: vector search top 5 + Gemini 2.5 Flash tư vấn
  - N8N flow 14: chatbot-rag-product.json (RAG sub-workflow)
  - System prompt: xưng em/anh chị, hỏi nhu cầu, đề xuất SP + giá, gợi combo/upsell
- W32 [2026-04-12]: Fix Monitor Chatbot — doc data từ N8N DB
- W7 [2026-04-11]: Chatbot AI + Tích hợp Zalo/FB (tách biệt 2 nguồn dữ liệu)
- T9 [2026-04-13]: Test Automation + Monitor (10 Workers)
- Toàn bộ hệ thống [2026-04-08]: Chatbot cơ bản

### Reports / Dashboards (Báo cáo)
- S7 [2026-04-16]: Fix Dashboard KPI Grid (8 KPI cards, responsive 4/3/2 col)
- W38 [2026-04-15]: Fix Dashboard KPI Grid Layout + Responsive
- W33 [2026-04-12]: Wiki Dashboard (knowledge base UI)
- W39 [2026-04-15]: Đổi tất cả chữ xanh lá → Trắng (color consistency)
- W9 [2026-04-11]: Báo cáo doanh thu đa kênh + Dashboard
- Toàn bộ hệ thống [2026-04-08]: Dashboard cơ bản (KPI, chart, activity)

### UI / UX / Design
- W46 [2026-04-16]: Fix Dropdown Z-Index bị ẩn (stacking context + z-index 99999)
- W44 [2026-04-16]: Fix UI Đăng Xuất / User Menu (glass morphism, dropdown)
- W42 [2026-04-16]: Fix Giao Diện Đăng Nhập (logo, form, button gradient)
- W41 [2026-04-16]: Fix Tiếng Việt có dấu (16 ExcelButtons labels, 8 error messages)
- W39 [2026-04-15]: Đổi xanh lá rgba(74,222,128) → Trắng (color scheme)
- W38 [2026-04-15]: Fix Dashboard KPI Grid + Responsive
- W37 [2026-04-12]: Fix Light Theme Background
- W35 [2026-04-12]: Theme Switcher Dark Glass ↔ Max Glass Light
- W34 [2026-04-13]: Fix Mobile + iPad responsive (toàn hệ thống)
- W30 [2026-04-12]: Fix 6 lỗi UI khẩn cấp
- W25 [2026-04-12]: Tối ưu Mobile Responsive
- W18 [2026-04-11]: Tối ưu Sidebar Mobile/iPad
- W15 [2026-04-11]: Fix Event System (5 links)
- W13 [2026-04-11]: Fix UI + Nâng cấp 10 trang
- Toàn bộ hệ thống [2026-04-08]: UI Polish + Performance + Favicon + Background

### N8N Automation / Workflows
- W22 [2026-04-12]: N8N CEO Automation + Ads Tracking
- W23 [2026-04-11]: Monitor Dashboard (n8n + Chatbot + Media)
- W20 [2026-04-11]: Fix Chatbot DB + Revenue Route + Tạo Swap
- W7 [2026-04-11]: Chatbot AI + Tích hợp Zalo/FB (2 workflows cho 2 sources)
- W40 [2026-04-16]: Chatbot RAG (n8n flow 14: chatbot-rag-product.json)
- T9 [2026-04-13]: Test Automation + Monitor (10 Workers)

### Production Management / Manufacturing
- 2026-04-18 08:00: TRƯƠNG NGỌC SÁU — Production Manager (Orchestrator)
- 2026-04-18 08:30: PHÂN HỆ SẢN XUẤT UI — 10 Trang (Worker Sonnet)
- 2026-04-18 09:00: LMS TRAINING + BOM 2 Cấp (Migration 0027)

### Knowledge Base / Wiki
- W33 [2026-04-12]: Wiki Dashboard (knowledge base UI)
- W19A [2026-04-12]: LMS Schema + API + Frontend Core

### Deploy / Infrastructure
- W11 [2026-04-11]: Sửa Lỗi + Deploy Toàn Bộ Phase 2 lên VPS
- W17 [2026-04-12]: Deploy VPS (cùng task Import 1116 SP)
- Deploy HRM [2026-04-09]: Deploy HRM Enterprise 5 Modules lên VPS
- W1 [2026-04-11]: Schema + Shopee API (platform integrations)

### Data Import / Seed
- W17 [2026-04-12]: Import 1116 Sản Phẩm từ Excel
- W21 [2026-04-11]: Import 14,703 Khách Hàng từ Excel
- W12 [2026-04-11]: Seed Data Demo Thực Tế
- W1403 [2026-04-10]: Import 27 NV + Lương T3 từ Excel
- W1413 [2026-04-10]: Seed data demo cho 12 bảng trống
- W1523 [2026-04-09]: Import 1090 SP + 26 khoá học từ Excel
- 2026-04-18 09:30: IMPORT 4 EXCEL LMS (Orchestrator tự Python)

### Misc / Infrastructure
- W1448 [2026-04-09]: Fix logo Passion Link bị worker HRM ghi đè (logo conflict)
- W1453 [2026-04-09]: Đổi logo Passion Link + brand thương hiệu
- W31 [2026-04-12]: Fix Header (tiếng Việt có dấu)
- Toàn bộ hệ thống [2026-04-08]: Favicon + Background cơ bản

---

## Top 30 Files Đã Từng Sửa

| File | Sessions | Mục đích chính |
|------|----------|----------------|
| `apps/web/src/app/(dashboard)/pos/materials/page.tsx` | S11, S10, W41, 3+ | POS materials page — UI print receipt, payment modal |
| `apps/web/src/components/header.tsx` | W46, W44, 2+ | Header z-index, user menu, dropdown fix |
| `apps/web/src/app/(dashboard)/layout.tsx` | W46, W34, 2+ | Layout z-index, responsive sidebar |
| `apps/api/src/modules/stock-transfers/*` | S5, W41, W29 | Stock transfers controller + service, remove() method |
| `apps/web/src/app/globals.css` | S10, W39, W38, W37, W35, W25, 4+ | Global styles, theme, colors, print CSS |
| `apps/web/src/app/(dashboard)/admin/page.tsx` | S7, W38, W33, 3+ | Dashboard + KPI grid |
| `apps/web/src/app/(dashboard)/admin/inventory/page.tsx` | W41, W29 | Inventory page, array guards |
| `apps/web/src/app/(dashboard)/admin/stock-transfers/page.tsx` | S5, W41, W29 | Stock transfers page, Promise.allSettled |
| `apps/web/src/app/login/page.tsx` | W42 | Login page UI (glass morphism) |
| `apps/web/src/components/excel-buttons.tsx` | W41, W36, 4+ | Excel export/import UI, tiếng Việt fix |
| `apps/web/src/components/print-receipt.tsx` | S10 | Print receipt component (new file) |
| `apps/api/src/modules/databases/*` | W43 | Database module — delete endpoint + counts |
| `apps/api/src/modules/inventory/inventory.service.ts` | W41, W29 | Inventory service, branchId optional |
| `apps/web/src/app/(dashboard)/admin/[module]/page.tsx` | W36, W34, W25, 5+ | 18 pages admin CRUD (partial → full) |
| `apps/web/src/app/(dashboard)/orders/page.tsx` | W10, W34, 2+ | Orders omnichannel hub |
| `apps/api/src/modules/auth/*` | W8, T10 | RBAC, permissions, sidebar |
| `apps/web/src/app/(dashboard)/products/page.tsx` | W27, W26, W34, 3+ | Products CRUD, danh mục fix |
| `apps/api/src/scripts/embed-products-qdrant.ts` | W40 | Product embedding script (new file) |
| `apps/api/src/scripts/embed-faq-qdrant.ts` | W40 | FAQ embedding script (new file) |
| `apps/api/src/modules/products/search-ai.controller.ts` | W40 | RAG API search-ai endpoint |
| `apps/web/src/app/(dashboard)/customers/page.tsx` | W24, W21, T4, 3+ | CRM customers page, Zalo tracker |
| `apps/web/src/app/(dashboard)/hr/*` | W19A, W14, W13, T6, T7, 5+ | HR module (5 pages), LMS, salary |
| `apps/web/src/app/(dashboard)/lms/*` | W28, W19A, T8, 3+ | LMS module (27 pages) |
| `n8n/chatbot-rag-product.json` | W40 | N8N RAG workflow (new) |
| `apps/web/src/app/sidebar.tsx` | W8, W18, W13, 3+ | Sidebar RBAC, responsive |
| `apps/api/src/modules/payments/*` | W4, S11, T5 | Payment gateway VNPay/MoMo |
| `apps/api/src/modules/shipments/*` | W6 | Shipping adapters (GHN, GHTK, J&T, Viettel) |
| `apps/web/src/app/(dashboard)/admin/databases/page.tsx` | W43 | Database CSDL page (delete UI) |
| `apps/api/src/modules/inventory/queue.service.ts` | W5 | Queue sync inventory realtime |
| Database seed scripts | W12, W17, W21, 3+ | Seed data Python/SQL |

---

## Pattern Code Đã Thiết Lập (Best Practice Phát Hiện)

### Promise Handling
- **Promise.allSettled thay vì Promise.all:** Khi 1 API fail không nên crash toàn trang (S5 lesson)
- **Safe Array Check:** `Array.isArray(response?.data)` trước khi dùng array methods (W41 lesson)

### Z-Index / Stacking Context
- **Header:** `zIndex: 1000` → main content `zIndex: 1` → dropdown `zIndex: 99999`
- **Glass Morphism Modals:** Dùng backdrop blur + rgba semi-transparent + z-index cao (W44, W42)

### Responsive Grid Layout
- **KPI Cards:** Desktop 4 col / Tablet (≤1024px) 3 col / Mobile (≤768px) 2 col
- **Sidebar:** Collapse thành menu icon trên mobile (w-0 → w-16 transition)

### Theme System
- **Dark Glass:** `rgba(10,10,20,0.8)` bg + white text
- **Max Glass Light:** `rgba(240,240,245,0.9)` bg + dark text
- **Color Scheme:** Swap green `rgba(74,222,128)` → white (W39 lesson)

### Tiếng Việt + Internationalization
- **ExcelButtons labels:** Luôn thêm dấu (Xuất, Nhập, Tải, v.v)
- **Error messages:** Kiểm tra dấu huyền, hỏi, sắc, nặng, ngã đầy đủ

### API Response Guard
- **branchId optional:** Không bắt buộc khi query inventory data (W41 lesson)
- **Fallback per-API:** Mỗi API có error handler riêng không đẩy error global

### Vector Search + RAG
- **Qdrant embedding:** text-embedding-004 = 768 dims, batch 50/lần, rate limit delay
- **Gemini system prompt:** Xưng em/anh chị, hỏi nhu cầu, gợi combo/upsell, ≤150 từ

### Shipping Adapter Pattern
- **Strategy pattern:** 1 interface, 4 implementers (GHN, GHTK, J&T, Viettel)
- **Caller:** Switch provider based on shop config

---

## Bug Đã Fix (Recurring → Tránh Tái Phạm)

| Bug | Root Cause | Fix | Session |
|-----|-----------|-----|---------|
| Stock Transfers crash | `Promise.all` → 1 API fail = toàn trang mất | `Promise.allSettled` | S5 |
| Stock Transfers 404 | Controller thiếu DELETE route | Thêm `@Delete(':id')` | S5 |
| Inventory 0 data | branchId guard bắt buộc | Làm branchId optional | W41 |
| Array.isArray not check nested | `r?.data` không validate | Add strict `Array.isArray(r?.data)` | W41 |
| Dropdown hidden behind card | z-index 9999 < main 1000 | Stacking context + z-index 99999 | W46 |
| Tiếng Việt mất dấu | ExcelButtons hard-code sai | Sửa tay 16 labels | W41 |
| KPI grid collapse 1 col | 2 div grid riêng | Gộp 1 div + minHeight 90px | S7 |
| Mobile sidebar not collapse | Breakpoint CSS sai | Fix responsive grid class | W34 |
| Color scheme inconsistent | Mix green xanh lá + white | Swap hết → white (W39) | W39 |
| Light theme BG sáng quá | BG trắng 0.9 → không đủ tương phản | Dim xuống rgba(240,240,245,0.9) | W37 |

---

## TODO / PENDING Từ Session Cũ Chưa Hoàn Thành (Nếu Có)

- [ ] W2 Lazada API — Status: [2026-04-11] chưa hoàn thành (incomplete mark in log)
- [ ] 2026-04-18 chiều: Task chưa rõ (dòng cuối file không có nội dung)
- [ ] Production manufacturing phân hệ chưa full test (just UI 10 pages)
- [ ] BOM 2 cấp — Migration 0027 vừa tạo, cần verify data

---

## Gợi Ý Phân Bổ Cho 9 CEO Mới

### CEO Tier 1 (POS + Inventory + Orders)
**Nên đọc trước:** POS, Inventory, Orders, Payments
- S10, S11, S5, S7 (Sonnet best practices)
- W29, W30, W41, W43 (bug fixes + enterprise features)
- Focus: Payment modal UI, print receipt, stock transfers reliability, responsive KPI

### CEO Tier 2 (Products + CRM + Customers)
**Nên đọc trước:** Products, CRM, Finance, Chatbot
- W27, W26, W17, W21 (data quality + import)
- W24, W40 (chatbot RAG, customer tracking)
- W4, W20 (payments, revenue tracking)
- Focus: Product data integrity, RAG embeddings, customer sync

### CEO Tier 3 (HR + LMS + Manufacturing)
**Nên đọc trước:** HR, LMS, Production
- W28, W19A, W14 (LMS full stack, salary system)
- HRM Enterprise [2026-04-09] (5 modules)
- 2026-04-18 08:30 PHÂN HỆ SẢN XUẤT (10 pages)
- Focus: LMS schema, HR permissions, production BOM

### CEO Tier 4 (Auth + Permissions + Reports)
**Nên đọc trước:** Auth, Reports, Dashboard, Wiki
- W8, T10 (RBAC phase 2, permissions)
- S7, W38, W33 (dashboard KPI, wiki)
- T5, T6, T7, T8 (cross-module testing)
- Focus: Permission matrix, dashboard KPI, knowledge base

### CEO Tier 5 (UI/UX + Mobile + Theme)
**Nên đọc trước:** UI, Theme, Mobile, Responsive
- W46, W44, W42 (dropdown z-index, login, user menu)
- W35, W37, W39 (theme system, colors)
- W34, W25, W18 (mobile responsive)
- Focus: Glass morphism, theme switcher, responsive breakpoints

### CEO Tier 6 (Automation + N8N + Workflows)
**Nên đọc trước:** Chatbot, N8N, Automation, Ads
- W40 (Chatbot RAG full flow)
- W22, W23, W32 (N8N CEO automation, monitor)
- W7, W20 (Zalo/FB chatbot, revenue route)
- Focus: Qdrant vector search, Gemini prompt engineering, n8n workflow patterns

### CEO Tier 7 (Shipping + Payments + Finance)
**Nên đọc trước:** Payments, Shipping, Finance
- W6 (shipping adapter pattern — GHN, GHTK, J&T, Viettel)
- W4 (VNPay + MoMo gateways)
- W23, W20 (monitor dashboard, revenue)
- T5 (finance + payment testing)
- Focus: Strategy pattern for shipping, payment gateway routing

### CEO Tier 8 (Data Import + Excel + Seed)
**Nên đọc trước:** Data management, Excel, Seed
- W12, W17, W21 (seed data, import 1116 SP, 14k customers)
- W36 (import/export 18 pages)
- 2026-04-18 09:30 IMPORT 4 EXCEL LMS
- Focus: Batch import performance, data validation, Excel parsing

### CEO Tier 9 (DevOps + Infrastructure + Monitoring)
**Nên đọc trước:** Deploy, Monitoring, Infrastructure
- W11 (deploy phase 2)
- W23, W32 (monitor dashboard, n8n DB)
- W1 (platform integrations, Shopee API)
- T1-T10 (system testing all modules)
- Focus: VPS deployment, health monitoring, API integration patterns

---

## Recommend cho Opus Orchestrator

### Trước khi dispatch CEO tasks, đảm bảo:

1. **POS + Inventory CEO (Tier 1):**
   - Đã hiểu Promise.allSettled pattern (S5)
   - Biết z-index stacking context (W46)
   - Làm quen với responsive grid 4/3/2 col (S7)

2. **Products CEO (Tier 2):**
   - Biết batch import Excel performance tối ưu (W17, W21)
   - Understand product schema changes (brand, barcode)
   - Know RAG embeddings (W40 nên đọc trước)

3. **Chatbot/AI CEO (Tier 6):**
   - Must read: W40 (Qdrant + Gemini RAG flow)
   - Understand: system prompt engineering, vector search top-K
   - Know: n8n sub-workflow pattern (chatbot-rag-product.json)

4. **HR/LMS CEO (Tier 3):**
   - Must review: W28 (27 LMS pages schema), W14 (salary 3P)
   - Understand: migration 0027 BOM 2 cấp
   - Know: RBAC for courses + certifications

5. **UI CEO (Tier 5):**
   - Must master: W39 color swap pattern (global consistency)
   - Understand: glass morphism + backdrop blur (W42, W44)
   - Know: theme switcher dark ↔ light flow (W35)

6. **Shipping CEO (Tier 7):**
   - Review W6 adapter pattern (4 providers)
   - Understand: provider routing logic
   - Know: tracking API response formats per provider

7. **Cross-module Testing:**
   - After Phase 2 deploy (W11), run T1-T10 battery
   - T4 has 2 rounds (round 1 issues → round 2 verify)
   - Pay attention to T10 (system + permissions + UI comprehensive)

8. **Known Recurring Issues to Avoid:**
   - **Never use Promise.all** without allSettled fallback
   - **Always validate nested Array.isArray(r?.data)** not just top level
   - **Z-index stacking context:** header > main > dropdown (1000 > 1 > 99999)
   - **Check Tiếng Việt diacritics** in all ExcelButtons + error messages

---

## Summary

Đây là công việc foundation + phase 2 hoàn thành 9 ngày (2026-04-08 → 2026-04-18).
- **66+ sessions** cover: 15+ modules ERP (POS, Inventory, Orders, Products, CRM, HR, LMS, Finance, Chatbot RAG, etc.)
- **Foundation deployment** (W11) + 10 test suites (T1-T10) validate toàn bộ hệ thống
- **Key architectural lessons:** Promise.allSettled, z-index stacking, responsive grid, vector RAG, shipping adapter
- **Ready for 9 CEO handoff:** Mỗi CEO có scope rõ ràng, dependency map, và recommended reading sequence

**Production ready?** Gần như. Còn W2 Lazada API incomplete + 2026-04-18 chiều task không rõ → escalate tới orchestrator để rõ scope trước dispatching CEO tier mới.

