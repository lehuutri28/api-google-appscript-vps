# KIẾN TRÚC MENU TÀI CHÍNH WECHA — v2.0

**Phiên bản**: v2.0 (rewrite từ v1.0 bám production reality)
**Ngày**: 2026-05-15 21:30
**Tác giả**: C4 Finance (Worker Sonnet 4.6)
**Lý do bump**: v1.0 (commit 6b4c004, 18:30) viết theo MISA theory chỉ khớp 14/54 entry (26%) với production. v2.0 bám 13 entry production verified Chrome MCP 16 lượt + 5 screenshot UI live + MISA AVA 32 lượt.
**Áp dụng cho**: Khu Tài chính ERP Wecha — Next.js + NestJS backend (erp.wecha.vn)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — zone NGHIỆP VỤ → nhóm Tài chính - Kế toán
**Chuẩn kế toán**: TT 99/2025/TT-BTC — đã active production ("Dồn tích TT99")

---

## Section 1 — PRODUCTION HIỆN TẠI (verified Chrome MCP 16 lượt)

### Sub-layout Tài chính (Pattern A)

ERP Wecha production dùng sub-layout riêng cho khu Tài chính:

- **Header sub-layout**: dropdown CSDL (`VUA AN TOÀN 2026`) + NĂM TÀI CHÍNH (`2026`) + CHẾ ĐỘ KẾ TOÁN (`Dồn tích TT99`) + button "Sổ quỹ hôm nay" + "Dashboard TC"
- **Sidebar phụ dọc**: 7 nhóm (ẩn sidebar chính 10 nhóm khi ở khu Tài chính)
- **Footer**: VUA AN TOÀN 2026 / Chi Nhánh HCM / Kế toán
- **Crystal Glass**: matcha green #4CAF50 highlight entry active + tea gold #D4A373 icon accent + nâu #8B5E3C BG

### 13 entry production (9 nhóm × 13 entry)

| Nhóm | Entry | URL | Trạng thái |
|---|---|---|---|
| **ROOT** | Tổng quan TC | `/admin/finance` | 🟢 OK — 4 KPI (DT/CP/LN/Dòng tiền) + 2 chart (DT-CP-LN tháng + Dòng tiền tháng) + Phân tích tuổi nợ |
| **DÒNG TIỀN** | Sổ quỹ | `/admin/cashbook` | 🟡 partial — CRUD + 9 category + filter Loại thuế/Category + Import/Export Excel. CẦN REFACTOR sang Pattern A + AUDIT 25 phiếu chưa phân loại |
| DÒNG TIỀN | Đề nghị thanh toán | `/admin/finance/payment-requests` | 🟢 OK — Workflow 6 trạng thái (Nháp/Chờ KTT/Chờ PGĐ/Đã duyệt/Đã chi/Từ chối) |
| **THANH TOÁN** | Thanh toán | `/admin/payments` | 🟢 OK — Lịch sử GD + 4 KPI + filter status + cổng TT |
| THANH TOÁN | Cấu hình TT | `/admin/payments/config` | 🟢 OK — 4 cổng: VNPay/MoMo/Chuyển khoản/COD (chưa cấu hình — skeleton) |
| **HOÁ ĐƠN** | Hoá đơn ĐT | `/admin/einvoice` | 🟡 partial — Skeleton filter 5 status. CẦN REFACTOR sang Pattern A + cấu hình NCC |
| HOÁ ĐƠN | Cấu hình HĐĐT | `/admin/einvoice/providers` | 🟡 partial — Skeleton NCC (MISA/Viettel/VNPT chưa cấu hình). CẦN REFACTOR Pattern A |
| **CÔNG NỢ** | Công nợ | `/admin/debts` | 🟡 partial — Hiển thị KH B2B/VIP (Tổng chi tiêu + Số đơn). UI note rõ "Ghi nhận công nợ chi tiết sẽ phát triển ở phiên bản tiếp theo". CẦN REFACTOR Pattern A |
| **BÁO CÁO** | Tổng hợp thuế | `/admin/cashbook/tax-summary` | 🟢 OK — Phân loại thuế sổ quỹ (Chịu/Không/Chưa) + So sánh 5 chi nhánh + Export CSV |
| BÁO CÁO | Cấu hình thuế | `/admin/finance/tax-rates` | 🟢 OK — 9 tax rate đầy đủ (xem bên dưới) |
| **MISA AMIS** | MISA Export | `/admin/finance/misa-export` | 🟢 OK — 8 mẫu Excel + filter ngày + button Tải Excel + hướng dẫn import MISA AMIS |
| MISA AMIS | MISA Import | `/admin/finance/misa-import` | 🟢 OK — Wizard 5 bước (Chọn loại/Upload/Map cột/Xác nhận/Kết quả) 8 loại dữ liệu |
| **TÀI SẢN (TSCĐ)** | Tài sản | `/admin/assets` | 🟢 OK — 5 KPI + "Chạy khấu hao" + CRUD + Import/Export Excel + filter Trạng thái (Hoạt động/Bảo trì/Thanh lý/Đã bán) |

**Tổng**: 9 entry 🟢 OK + 4 entry 🟡 partial (cần refactor Pattern A hoặc build CRUD)

### 9 tax rate production (bám memory `project_thu_phai_phan_loai_chiu_thue`)

| # | Category | Thuế suất | Ghi chú |
|---|---|---|---|
| 1 | other | 0% | Chưa phân loại |
| 2 | vốn góp | 0% | KHÔNG chịu thuế |
| 3 | hoàn NCC | 0% | KHÔNG chịu thuế |
| 4 | hoàn thuế | 0% | KHÔNG chịu thuế |
| 5 | bồi thường BH | 0% | KHÔNG chịu thuế |
| 6 | course (khoá học) | 10% | VAT |
| 7 | lãi NH | 5% | TNCN riêng |
| 8 | cho thuê TS | 10% | Nhóm V riêng |
| 9 | DT VAT | 10% | Doanh thu bán hàng |

### 5 chi nhánh quản trị (hiện trên tax-summary)

CT / NMVAT / HN / DN / HCM

### 8 template MISA Export (verified UI `/admin/finance/misa-export`)

| # | Template | File | Filter |
|---|---|---|---|
| 1 | Đơn hàng bán | `MISA_DonHangBan.xlsx` | Từ-Đến ngày |
| 2 | Khách hàng | `MISA_KhachHang.xlsx` | Snapshot |
| 3 | Nhà cung cấp | `MISA_NhaCungCap.xlsx` | Snapshot |
| 4 | Hàng hoá | `MISA_HangHoa.xlsx` | Snapshot |
| 5 | Sổ quỹ | `MISA_SoQuy.xlsx` | Từ-Đến ngày |
| 6 | Hoá đơn điện tử | `MISA_HoaDonDienTu.xlsx` | Từ-Đến ngày |
| 7 | Công nợ khách hàng | `MISA_CongNoKhachHang.xlsx` | Ngày chốt |
| 8 | Tồn kho | `MISA_TonKho.xlsx` | Ngày chốt + dropdown Kho (Tất cả/Bán/Sản xuất/Đào tạo) |

---

## Section 2 — MISA AVA pattern REFERENCE (CHỈ làm reference inspiration, KHÔNG copy nguyên xi)

### Tổng quan MISA AVA (actapp.misa.vn — verified 32 lượt Chrome MCP)

**17 menu cấp 1** (15 phân hệ kế toán + 2 menu phụ) + **109+ mục cấp 2 verified**.

### 15 phân hệ kế toán MISA

| # | Tên menu | URL | Số mục cấp 2 |
|---|---|---|---|
| 1 | AVA Kế Toán | `/app/AVA` | 21 tính năng AI |
| 2 | Tổng quan | `/app/Overview` | 8 KPI + 4 chart |
| 3 | Tiền mặt | `/app/CA` | 3 (Thu/Chi/Kiểm kê quỹ) |
| 4 | Tiền gửi | `/app/BA` | 3 (Thu/Chi/Đối chiếu NH) |
| 5 | Mua hàng | `/app/PU` | 8 mục |
| 6 | Bán hàng | `/app/SA` | 8 mục |
| 7 | Quản lý hóa đơn | `/app/IP` | 8 mục HĐĐT |
| 8 | Kho | `/app/IN` | 7 mục |
| 9 | Công cụ dụng cụ | `/app/SU` | 6 mục |
| 10 | Tài sản cố định | `/app/FA` | 7 mục |
| 11 | Tiền lương | `/app/PA` | 6 mục |
| 12 | Thuế | `/app/TA` | 6 tab + 8 mẫu tờ khai |
| 13 | Giá thành | `/app/JC` | 9 bước workflow SX |
| 14 | Kết nối vay vốn | `/app/LOANS` | Marketplace (đặc thù MISA) |
| 15 | Tổng hợp | `/app/GL` | 5 mục (GL ledger) |

### 2 menu phụ MISA

| # | Tên menu | URL | Nội dung |
|---|---|---|---|
| 16 | Báo cáo | `/app/RP/ReportList` | 13 nhóm + 20+ báo cáo cụ thể |
| 17 | Phân tích tài chính | `/app/FAN/Revenue` | 4 tab (DT/Chỉ số/BC phân tích/AVA Phân tích) |

### 21 tính năng AVA Kế Toán (verified `/app/AVA/AVASupport`)

5 tính năng ưu tiên cho Wecha:
1. Hỏi đáp với Chuyên gia kế toán AI (RAG)
2. Gợi ý tài khoản hạch toán
3. Tự động đối chiếu sao kê ngân hàng
4. Tra cứu hàng hóa giảm thuế
5. Kiểm tra chi phí (tự động phát hiện sai sót)

16 tính năng còn lại: Cung cấp số liệu BC / Hướng dẫn hạch toán / Lập tờ khai thuế tự động / Lập chứng từ tự động / Phân bổ CCDC / Tính khấu hao / Kết chuyển lãi lỗ / Thêm KH-NCC / Phân tích BC định kỳ / Tự động hạch toán định kỳ / Gợi ý mặt hàng / Chuẩn hóa địa chỉ / Đối chiếu CN NCC / Hạch toán HĐĐT đầu vào/ra / Tìm kiếm nhanh BC.

### 8 mẫu tờ khai thuế MISA (verified `/app/TA/TAList`)

GTGT: 01/GTGT (khấu trừ tháng) / 02/GTGT (dự án đầu tư) / 03/GTGT (trực tiếp).
TNCN: 05/KK-TNCN (tháng) / 05/QTT-TNCN (quyết toán năm).
TNDN: 03/TNDN (quyết toán năm).
TTĐB: 01/TTĐB (tháng).
Tài nguyên: 01/TAIN (tháng).

### Dashboard MISA (verified `/app/Overview/dashboard`)

8 KPI: Tổng tiền / Tiền mặt / Tiền gửi / Phải thu / Phải trả / Doanh thu / Chi phí / Lợi nhuận.
4 chart: Nợ phải thu theo hạn / Nợ phải trả theo hạn / DT-CP-LN 12 tháng / Hàng tồn kho + Bán chạy.

---

## Section 3 — GAP analysis (production vs Wecha target)

### 5 nhu cầu thực tế — trạng thái production

| # | Nhu cầu | Trạng thái production | Hành động |
|---|---|---|---|
| 1 | **Đối soát ngân hàng** | 🔴 Thiếu UI — BE có module `bank-webhooks` (SePay+Casso nhận IPN) nhưng KHÔNG có trang đối soát | BUILD MỚI `/admin/finance/bank-reconciliation` (Phase 1.1 P2) |
| 2 | **Sổ cái TT 99/2025 (GL Ledger)** | 🔴 Thiếu hoàn toàn — KHÔNG có entry "Sổ cái" trong sidebar | BUILD MỚI `/admin/finance/general-ledger` (Phase 1.1 P4) |
| 3 | **Báo cáo KQKD B02-DN** | 🟡 Partial — `/admin/finance` có 4 KPI tổng quan + 2 chart nhưng KHÔNG có trang KQKD riêng theo mẫu B02-DN breakdown chi nhánh | BUILD MỚI `/admin/finance/income-statement` (Phase 1.1 P5) |
| 4 | **AVA AI 5 tính năng cốt lõi** | 🔴 Chưa có — production KHÔNG có AI assistant tài chính | Phase 3 build `/admin/finance/ai` |
| 5 | **Pattern A/B unify** | 🟡 Inconsistent — 2 pattern tồn tại song song: Pattern A (sub-layout) áp cho `/admin/finance` + `/admin/finance/misa-export`, Pattern B (sidebar chính) áp cho `/admin/cashbook` + `/admin/einvoice` + `/admin/debts` + `/admin/payments` + `/admin/assets` | REFACTOR 5+ trang Pattern B → A (Phase 1.1 P0) |

### GAP mapping production vs MISA reference

| MISA AVA | ERP Wecha production | Đánh giá |
|---|---|---|
| 21 tính năng AVA AI | 🔴 Chưa có | Phase 3 |
| 8 KPI + 4 chart Dashboard | 🟡 4 KPI + 2 chart (chart trống) | Phase 1.1 cải thiện |
| Đối chiếu NH (`/app/BA`) | 🔴 UI chưa có (BE IPN có) | Phase 1.1 P2 |
| GL Ledger (`/app/GL`) | 🔴 Chưa có | Phase 1.1 P4 |
| 8 mẫu tờ khai thuế | 🔴 Chưa có | Phase 2 |
| HĐĐT 8 quy trình | 🟡 Skeleton có, NCC chưa cấu hình | Phase 2 |
| Sổ cái + Nhật ký | 🔴 Chưa có | Phase 1.1 P4 |
| Báo cáo KQKD B02-DN | 🟡 Partial (4 KPI, không trang riêng) | Phase 1.1 P5 |

---

## Section 4 — Phase 1-4 roadmap (bám DUYET-C4-PHASE1.1-REVISED-FINAL 21:15)

### Phase 1.1 — 6 task (P0 unify + P1 AUDIT + P2/P4/P5 BUILD MỚI + P3 REFACTOR+AUDIT)

**Đã duyệt**: DUYET-C4-PHASE1.1-REVISED-FINAL (21:15 CEO ERP)

| Task | Nội dung | Action | URL |
|---|---|---|---|
| **P0** | Unify Pattern B → A | REFACTOR 5+ trang sang sub-layout Pattern A | `/admin/cashbook` + `/admin/einvoice` + `/admin/debts` + `/admin/payments` + `/admin/assets` + `/admin/cashbook/tax-summary` + `/admin/finance/tax-rates` |
| **P1** | AUDIT 8 mẫu MISA Export | AUDIT mapping cột 8 file `MISA_*.xlsx` — CRITICAL, sai = phạt thuế 1.5-3x | `/admin/finance/misa-export` |
| **P2** | BUILD Bank Reconciliation | BUILD MỚI trang đối soát NH — kết hợp BE `bank-webhooks` + UI matching phiếu thu cashbook | `/admin/finance/bank-reconciliation` |
| **P3** | AUDIT+FIX Cashbook workflow | AUDIT workflow phân loại tự động 25 phiếu thu chưa phân loại thuế (warning banner cam-vàng UI) | `/admin/cashbook` |
| **P4** | BUILD GL Ledger | BUILD MỚI sổ cái TT 99/2025 — hạch toán kép Dr/Cr | `/admin/finance/general-ledger` |
| **P5** | BUILD KQKD B02-DN | BUILD MỚI trang KQKD trang riêng — P&L mẫu B02-DN TT 99/2025 breakdown chi nhánh | `/admin/finance/income-statement` |

**Constraint chung Phase 1.1**:
- Mọi trang mới dùng Pattern A (sub-layout header CSDL/Năm/Chế độ + sidebar 7 nhóm dọc)
- Crystal Glass: matcha green #4CAF50 + tea gold #D4A373 + nâu #8B5E3C + Be Vietnam Pro/Lexend
- Mọi thao tác ghi audit log immutable (user_id + timestamp + before/after)
- Perm gate: `finance.bank_recon.view` / `finance.ledger.view` / `finance.pnl.view`
- Multi-tenant: lấy context từ dropdown CSDL + Chi nhánh, KHÔNG hardcode

### Phase 2 — Cải thiện partial + HĐĐT + Thuế

**Mục tiêu**: Phủ tính năng compliance pháp lý + hoàn thiện entry partial.

| Nhóm | Nội dung |
|---|---|
| HĐĐT | Cấu hình NCC (MISA/Viettel/VNPT) + 8 quy trình HĐĐT bám MISA `/app/IP/IPProcess` |
| Công nợ | BUILD CRUD ghi nhận công nợ chi tiết (UI production đã note "phiên bản tiếp theo") |
| Thuế | 8 mẫu tờ khai (01/02/03-GTGT + 05-TNCN + 03-TNDN + 01-TTĐB + 01-TAIN) |
| Dashboard | Thêm 4 KPI (Phải thu/Phải trả/DT thuế/Lãi NH) + fill data 2 chart trống |

### Phase 3 — AVA Kế Toán (5 tính năng cốt lõi)

**Mục tiêu**: Tích hợp Chatbot V3 + RAG vào sub-menu `/admin/finance/ai`.

| # | Tính năng AVA |
|---|---|
| 1 | Hỏi đáp kế toán AI (RAG từ Knowledge Base Wecha) |
| 2 | Gợi ý tài khoản hạch toán |
| 3 | Tự động đối chiếu sao kê ngân hàng |
| 4 | Tra cứu hàng hóa giảm thuế |
| 5 | Cảnh báo phát hiện sai sót chi phí |

### Phase 4 — Compliance TT 99/2025 + Audit log immutable

**Mục tiêu**: Hoàn thiện sổ sách + compliance pháp lý đầy đủ.

| Nhóm | Nội dung |
|---|---|
| Sổ sách | Sổ nhật ký chung + Bảng cân đối kế toán + Lưu chuyển tiền tệ |
| Khoá sổ | Kết chuyển lãi lỗ + Khoá sổ kỳ kế toán + Báo cáo TC TT 99/2025 |
| Audit log | Immutable log mọi thao tác: MISA Export / Khoá sổ / Override `chiu_thue` / Kết chuyển L/L |
| Multi-tenant | Verify tenant_id + RLS đúng schema toàn bộ khu Tài chính (5 chi nhánh) |
| NMVAT | Báo cáo NMVAT 5 KH B2B riêng (PLHCM/PLHN/PLCT/PLDN/KH_AV) |

---

## Section 5 — Lịch sử thay đổi

| Phiên bản | Ngày | Thay đổi |
|---|---|---|
| v1.0 | 2026-05-15 18:30 | C4 viết bám MISA theory 8 zone × 54 entry. Nguồn: audit MISA AVA 32 lượt Chrome MCP. CEO ERP duyệt 18:30 (commit 6b4c004). Chưa audit production. |
| v2.0 | 2026-05-15 21:30 | C4 rewrite bám production reality sau Chrome MCP audit 16 lượt + 5 screenshot UI live. Phát hiện v1.0 lệch production 74% (chỉ khớp 14/54 entry — 26%). Production thực có 13 entry hoạt động. MISA pattern hạ cấp xuống reference. CEO ERP duyệt 21:00 (DUYET-C4-REWRITE-WIKI-V2). |

---

## Section 6 — 7 CẤM đặc thù Tài chính (giữ từ v1.0)

- **CẤM dùng gross revenue làm input tính thuế** — chỉ dùng thu có cờ `chiu_thue=TRUE` (memory `project_thu_phai_phan_loai_chiu_thue`)
- **CẤM cộng vốn góp / hoàn NCC / hoàn thuế / bồi thường BH vào doanh thu chịu thuế**
- **CẤM hardcode mapping cột MISA** — sai = phạt thuế nhà nước 1.5-3x (memory `project_misa_amis_excel_export_critical`)
- **CẤM gán KH không phải 5 B2B vào NMVAT** (memory `project_nmvat_only_5_b2b_customers`)
- **CẤM paste MST / TKNH / số tiền thật vào file MD hoặc chat**
- **CẤM `drizzle-kit push` prod** — mọi schema change qua migration SQL số tăng dần
- **CẤM sửa `sidebar.tsx` chính trực tiếp** — CEO ERP gộp tập trung
- Audit log immutable BẮT BUỘC mọi thao tác: thuế / sổ cái / MISA export / khoá sổ / kết chuyển lãi lỗ

---

## Section 7 — Reference

### Memory rules áp dụng

- `feedback_letri_no_code_jargon_strict` — giao tiếp với Letri
- `project_misa_amis_excel_export_critical` — CRITICAL audit mapping cột MISA
- `project_thu_phai_phan_loai_chiu_thue` — phân loại thu chịu thuế / không
- `project_nmvat_only_5_b2b_customers` — NMVAT chỉ 5 KH B2B
- `project_company_layer_architecture` — 5 tầng Tenant/Company/CSDL/Branch/Warehouse
- `feedback_no_duplicate_sidebar_entries` — CẤM duplicate sidebar entry
- `reference_misa_pattern_company_data` — MISA pattern chuẩn

### File audit C4 (nguồn v2.0)

- `ceos/c4-finance/AUDIT-PRODUCTION-ERP-WECHA-FINANCE-20260515.md` — 13 entry production × 9 nhóm (16 lượt Chrome MCP)
- `ceos/c4-finance/AUDIT-UI-FINANCE-LIVE-20260515.md` — 5 screenshot + Pattern A/B + 5 nguyên tắc
- `ceos/c4-finance/AUDIT-MISA-CLOUD-20260515.md` — 17 menu MISA AVA × 109+ mục cấp 2 (32 lượt Chrome MCP)

### File phê duyệt CEO ERP

- `DUYET-C4-WIKI-V1-ORDER-PHASE1.1` — duyệt v1.0 + order Phase 1.1 ban đầu
- `DUYET-C4-SUPP-MO-TRINH-DUYET-XEM-UI` — duyệt bổ sung audit UI 5 trang
- `DUYET-C4-REWRITE-WIKI-V2` — duyệt rewrite v2.0 bám production reality
- `DUYET-C4-PHASE1.1-REVISED-FINAL` — duyệt Phase 1.1 revised (P0 unify + P1 AUDIT + P2/P4/P5 BUILD + P3 REFACTOR)

---

*Tài liệu kỹ thuật nội bộ — KHÔNG share ra ngoài tổ chức.*
*Mọi câu hỏi về nghiệp vụ: báo C4 Finance. Mọi câu hỏi về kiến trúc: báo Opus CEO.*
