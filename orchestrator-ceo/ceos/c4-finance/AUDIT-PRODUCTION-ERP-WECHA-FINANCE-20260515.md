# Audit Production erp.wecha.vn — Khu Tài chính — 15/5/2026

**C4 Finance — audit qua Chrome MCP click TRỰC TIẾP production (Letri ép 20:10)**
**Nguồn**: `https://erp.wecha.vn/admin/finance/*` (Chrome "màn trái", Letri đã login)
**Tương tác Chrome MCP**: 16 lượt (click 13 entry × 1-2 navigate)
**KHÔNG paste data thật** (số tiền/tên đơn hàng/tên NV đã thấy nhưng KHÔNG ghi)

---

## 🚨 KẾT QUẢ CRITICAL — Wiki v1.0 SAI VỚI THỰC TẾ PRODUCTION

**Wiki v1.0** (commit `6b4c004` lúc 18:30) viết theo MISA pattern → **8 zone × 54 entry**.

**Production thực tế** đã có → **1 zone "TÀI CHÍNH/Kế toán" × 9 nhóm × 13 entry HOẠT ĐỘNG ĐẦY ĐỦ**.

**Wiki v1.0 KHÔNG phản ánh production** — em đã viết kiến trúc lý thuyết bám MISA mà KHÔNG biết production đã có 13 entry sẵn. Đây là vi phạm nguyên tắc #2 (KHÔNG ĐOÁN) bằng cách khác: em audit MISA + memory references mà KHÔNG audit production trước.

→ **Đề xuất**: REWRITE wiki v1.0 → v2.0 bám production reality + map MISA pattern as reference + GAP analysis với 5 nút brief Letri.

---

## 1. CẤU TRÚC MENU PHỤ KHU TÀI CHÍNH (production hiện tại)

### Header sub-layout
- **CSDL dropdown**: `VUA AN TOÀN 2026`
- **NĂM TÀI CHÍNH**: `Năm 2026`
- **CHẾ ĐỘ KẾ TOÁN**: `Dồn tích (TT99)` ✅ (đã chuyển TT 99/2025 — trả lời Q3 trong TASK_LOG)
- **Sổ quỹ hôm nay** + **Dashboard TC** (quick actions)

### Sidebar dọc — 9 nhóm × 13 entry

| Nhóm | Entry | URL | Trạng thái production |
|---|---|---|---|
| **🏠 ROOT** | Tổng quan TC | `/admin/finance` | 🟢 OK — 4 KPI cards (DT/CP/LN/Dòng tiền) + 2 chart (DT-CP-LN tháng, Dòng tiền tháng) + Phân tích tuổi nợ |
| **▒ DÒNG TIỀN** | Sổ quỹ | `/admin/cashbook` | 🟢 OK — Bảng kê thu/chi đầy đủ + CRUD + 9 category + filter Loại thuế / Category + Tải Mẫu / Nhập Excel / Xuất Excel |
| ▒ DÒNG TIỀN | Đề nghị thanh toán | `/admin/finance/payment-requests` | 🟢 OK — Workflow 6 trạng thái (Nháp/Chờ KTT/Chờ PGĐ/Đã duyệt/Đã chi/Từ chối) bám mẫu 05-TT TT 133/2016 (em note: TT 133 vs TT 99 — cần verify) |
| **▒ THANH TOÁN** | Thanh toán | `/admin/payments` | 🟢 OK — Lịch sử GD + 4 KPI (Tổng/Thành công/Thất bại/Hoàn tiền) + filter status + cổng TT |
| ▒ THANH TOÁN | Cấu hình TT | `/admin/payments/config` | 🟢 OK — 4 cổng: VNPay / MoMo / Chuyển khoản / COD (production chưa cấu hình — chỉ skeleton) |
| **▒ HOÁ ĐƠN** | Hoá đơn ĐT | `/admin/einvoice` | 🟢 OK — Skeleton hoàn chỉnh (filter 5 status: Nháp/Đã ký/Phát hành/Gửi/Huỷ) + 4 KPI. Chưa có HĐĐT nào (cần cấu hình NCC) |
| ▒ HOÁ ĐƠN | Cấu hình HĐĐT | `/admin/einvoice/providers` | 🟡 partial — Skeleton "Thêm nhà cung cấp", hỗ trợ MISA/Viettel/VNPT (chưa cấu hình) |
| **▒ CÔNG NỢ** | Công nợ | `/admin/debts` | 🟡 partial — Hiển thị KH B2B/VIP với Tổng chi tiêu + Số đơn. **Note rõ trong UI**: "Chức năng ghi nhận công nợ chi tiết sẽ phát triển ở phiên bản tiếp theo" → CHƯA có CRUD công nợ |
| **▒ BÁO CÁO** | Tổng hợp thuế | `/admin/cashbook/tax-summary` | 🟢 OK — Báo cáo phân loại thuế sổ quỹ (Chịu/Không/Chưa phân loại) + So sánh 5 chi nhánh (CT/NMVAT/HN/DN/HCM) + Export CSV |
| ▒ BÁO CÁO | Cấu hình thuế | `/admin/finance/tax-rates` | 🟢 OK — 9 category tax rate đầy đủ bám memory `project_thu_phai_phan_loai_chiu_thue.md` (other/vốn góp/hoàn NCC/hoàn thuế/bồi thường BH/course 10%/lãi NH 5%/cho thuê TS 10%/DT VAT 10%) |
| **▒ MISA AMIS** | MISA Export | `/admin/finance/misa-export` | 🟢 OK — **ĐÃ CÓ 8 mẫu Excel** (Đơn hàng / KH / NCC / Hàng hoá / Sổ quỹ / HĐĐT / Công nợ KH / Tồn kho) + Filter từ-đến ngày + Nút Tải Excel + Hướng dẫn import MISA AMIS |
| ▒ MISA AMIS | MISA Import | `/admin/finance/misa-import` | 🟢 OK — Wizard 5 bước (Chọn loại/Upload/Map cột/Xác nhận/Kết quả) với 8 loại dữ liệu giống Export |
| **▒ TÀI SẢN (TSCĐ)** | Tài sản | `/admin/assets` | 🟢 OK — Quản lý TSCĐ với 5 KPI (Tổng/Nguyên giá/Còn lại/Khấu hao/Bảo trì) + Nút "Chạy khấu hao" + CRUD Thêm danh mục/tài sản + Tải Mẫu/Nhập-Xuất Excel + filter Trạng thái (Hoạt động/Bảo trì/Thanh lý/Đã bán) |

**Tổng**: 9 nhóm × 13 entry, **11 entry 🟢 OK + 2 entry 🟡 partial**.

---

## 2. SO SÁNH WIKI v1.0 (8 zone × 54 entry) vs PRODUCTION (13 entry)

| Zone wiki v1.0 | Entry wiki | Production có gì? | Map |
|---|---|---|---|
| Zone 1 Dashboard | 5 entry | `/admin/finance` (1) | ✅ Khớp 1 entry |
| Zone 2 Tiền & NH | 6 entry | `/admin/cashbook` (Sổ quỹ) + Đối soát NH **KHÔNG có** | 🟡 Khớp 1/6 |
| Zone 3 Mua/Bán | 8 entry | KHÔNG có ở khu Tài chính (nằm ở khu Bán hàng /admin/orders + /admin/purchase-orders) | ⚪ Khác zone |
| Zone 4 HĐ & Thuế | 8 entry | `/admin/einvoice` + `/einvoice/providers` + `/cashbook/tax-summary` + `/finance/tax-rates` (4) | 🟡 Khớp 4/8 (thiếu 8 mẫu tờ khai) |
| Zone 5 Kho & TS | 7 entry | `/admin/assets` (1, TSCĐ) + Kho ở zone khác | 🟡 Khớp 1/7 |
| Zone 6 Giá thành & Lương | 8 entry | KHÔNG có ở Tài chính (Giá thành ở Manufacturing, Lương ở HR) | ⚪ Khác zone |
| Zone 7 Sổ sách & BC | 8 entry | `/admin/finance/misa-export` + `/misa-import` + chưa có Sổ cái / KQKD riêng | 🟡 Khớp 2/8 |
| Zone 8 Đặc thù Wecha | 4 entry | NMVAT report chưa thấy, AVA AI chưa thấy | 🔴 0/4 |
| **Bonus production có** | — | `/admin/finance/payment-requests` (Đề nghị TT mẫu 05-TT) + `/admin/payments` + `/payments/config` + `/admin/debts` | 🟢 4 entry wiki v1.0 chưa nghĩ tới |

**Tổng map**: Wiki v1.0 chỉ khớp **~14/54 entry** (26%) với production. **40 entry còn lại** là kiến trúc MISA pattern theory KHÔNG có ở Wecha (hoặc nằm zone khác như Bán hàng/SX/HR).

---

## 3. ĐỀ XUẤT PHASE 1.1 — REVISED DỰA TRÊN PRODUCTION

Brief sếp lúc 17:24 ghi 5 nút Phase 1.1. Order Letri chốt (DUYET 19:42): P1 MISA → P2 Bank Recon → P3 Cashflow → P4 GL → P5 KQKD.

**Đánh giá lại** sau audit production:

| P# | Nút brief | Production hiện tại | Action đề xuất |
|---|---|---|---|
| **P1** | Xuất MISA AMIS | 🟢 ĐÃ CÓ ĐẦY ĐỦ `/admin/finance/misa-export` với 8 mẫu Excel hoạt động | **KHÔNG build skeleton** — chuyển sang AUDIT chất lượng 8 mẫu mapping cột (CRITICAL — sai = phạt thuế) + verify với MISA AMIS thực tế |
| **P2** | Đối soát ngân hàng | 🔴 CHƯA CÓ trong sidebar Tài chính (BE có module `bank-webhooks` SePay+Casso nhưng KHÔNG có UI page) | **BUILD MỚI** `/admin/finance/bank-reconciliation` — kết hợp BE bank-webhooks + UI matching với phiếu thu cashbook |
| **P3** | Bảng kê thu/chi | 🟢 ĐÃ CÓ ĐẦY ĐỦ `/admin/cashbook` với CRUD + 9 category + filter | **KHÔNG build skeleton** — chuyển sang AUDIT: kiểm xem 25 phiếu thu chưa phân loại thuế tồn đọng (đã thấy warning UI), fix workflow phân loại tự động |
| **P4** | Sổ cái (GL Ledger) | 🔴 CHƯA CÓ entry "Sổ cái" trong sidebar | **BUILD MỚI** `/admin/finance/general-ledger` — sổ cái TT 99/2025 hạch toán kép Dr/Cr (CRITICAL cho báo cáo TC quý) |
| **P5** | Báo cáo KQKD | 🟡 PARTIAL — `/admin/finance` có 4 KPI tổng quan + chart, nhưng KHÔNG có trang riêng "Báo cáo KQKD" theo mẫu B02-DN | **BUILD MỚI** `/admin/finance/income-statement` — P&L mẫu B02-DN TT 99/2025 (Doanh thu / GVHB / Chi phí / LNTT / LNST) breakdown theo chi nhánh |

**Tổng**: 2/5 ĐÃ CÓ → chỉ cần audit + improvement. 3/5 BUILD MỚI (Bank Recon / GL Ledger / KQKD trang riêng).

---

## 4. RỦI RO BUILD SKELETON STUB (Option A sếp duyệt)

**KHÔNG nên build stub `/admin/finance/cashflow` và `/admin/finance/export-misa` mới** vì:
- Production đã có `/admin/cashbook` (Sổ quỹ) + `/admin/finance/misa-export` (MISA Export)
- Build stub trùng URL → DUPLICATE menu / KH dùng confusion / có thể conflict route
- Vi phạm memory rule `feedback_no_duplicate_sidebar_entries.md`

**Đề xuất sửa Option A**:
- Phase 1.1 = **AUDIT chất lượng + BUILD MỚI 3 entry còn thiếu**, KHÔNG stub trùng
- P1 MISA Export = audit 8 mẫu mapping cột (mỗi mẫu cần verify với MISA AMIS thực)
- P3 Cashbook = audit workflow 25 phiếu chưa phân loại thuế + fix
- P2 + P4 + P5 = build 3 trang mới

---

## 5. PHẢN HỒI 4 CÂU HỎI Q1-Q4 trong TASK_LOG 1830

Sau audit production, em REVISE 4 câu hỏi:

| Q | Hỏi | Trả lời sau audit production |
|---|---|---|
| Q1 | Order 5 nút Phase 1.1? | **REVISED**: P1=AUDIT MISA Export 8 mẫu / P2=BUILD Bank Recon / P3=AUDIT+fix Cashbook workflow / P4=BUILD GL Ledger / P5=BUILD KQKD trang riêng. KHÔNG build stub MISA + Cashbook (đã có). |
| Q2 | Vay vốn LOANS Wecha có cần? | KHÔNG có entry vay vốn trong Tài chính production → confirm KHÔNG cần (giữ wiki v1.0 đề xuất KHÔNG). |
| Q3 | TT 99/2025 chuyển chưa? | ✅ **ĐÃ CHUYỂN** — header sub-layout production hiển thị "CHẾ ĐỘ KẾ TOÁN: Dồn tích (TT99)". KHÔNG cần lo migration. |
| Q4 | Multi-currency? | KHÔNG có dropdown đa tiền tệ trong production → VND only, confirm wiki v1.0 mặc định. |

---

## 6. CẢNH BÁO ĐÃ TUÂN THỦ

| CẤM | Trạng thái |
|---|---|
| KHÔNG paste số tiền / tên KH / MST / sao kê | ✅ (đã thấy nhưng KHÔNG ghi) |
| KHÔNG click export tải file Excel | ✅ |
| KHÔNG động setting / đăng xuất / đổi kỳ | ✅ |
| KHÔNG tạo phiếu thu chi mới | ✅ (chỉ Read) |
| Tổng tương tác Chrome MCP | 16 / 30 (đạt budget) |

---

## 7. KẾT LUẬN

1. **Wiki v1.0 outdated với production** — cần CEO ERP brief C4 rewrite v2.0 bám production reality
2. **Phase 1.1 brief gốc cần REVISE** — KHÔNG build skeleton stub cho 2/5 nút đã có, chuyển sang AUDIT chất lượng + BUILD MỚI 3/5 nút còn thiếu
3. **TT 99/2025 đã active** — Wecha đã chuyển, không cần lo migration
4. **9 tax rate đã đúng** memory rule — production implement chuẩn theo `project_thu_phai_phan_loai_chiu_thue.md`
5. **MISA Export 8 mẫu** — CRITICAL audit mapping cột (sai = phạt thuế 1.5-3x)

→ **C4 chờ CEO ERP duyệt** REVISE Phase 1.1 trước khi spawn worker code.

---

— C4 Finance, 20:30 — 15/5/2026
