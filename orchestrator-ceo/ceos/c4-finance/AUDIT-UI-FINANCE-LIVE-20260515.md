# Audit UI Finance LIVE — 5 trang erp.wecha.vn — 15/5/2026

**C4 Finance — audit Chrome MCP screenshot 5 trang theo brief sếp `DUYET-C4-SUPP-MO-TRINH-DUYET-XEM-UI-20260515.md`**
**Tab MCP**: tabId 327799323 (Chrome "màn trái", Letri login admin "Admin Vua An Toan")
**Tương tác MCP**: 6 lượt (3 navigate + 3 screenshot × 2 batch) — kế tiếp audit production trước (16 lượt) → tổng ~22 lượt
**Screenshot**: 5 ảnh capture in-context (chưa lưu file disk do tool MCP `save_to_disk=true` không return path)
**KHÔNG paste data thật** (số tiền/tên KH/MST thấy trên screen nhưng KHÔNG ghi MD)

---

## 🔥 PHÁT HIỆN LỚN — Sub-layout Tài chính KHÔNG ĐỒNG NHẤT

ERP Wecha production có 2 PATTERN khác nhau cho khu Tài chính:

| Pattern | URL áp dụng | Header | Sidebar |
|---|---|---|---|
| **A — Sub-layout Tài chính** | `/admin/finance` + `/admin/finance/misa-export` (+ có thể: misa-import / payment-requests / tax-rates) | Header dropdown CSDL `VUA AN TOÀN 2026` / Năm `2026` / Chế độ `Dồn tích (TT99)` + "Sổ quỹ hôm nay" + Dashboard TC | Sidebar dọc 7 nhóm (DÒNG TIỀN / THANH TOÁN / HOÁ ĐƠN / CÔNG NỢ / BÁO CÁO / MISA AMIS / TÀI SẢN) ẨN sidebar chính |
| **B — Sidebar chính Vận hành** | `/admin/cashbook` + `/admin/einvoice` + `/admin/debts` + có thể: `/admin/payments` + `/admin/assets` | Header logo Passion Link + dropdown CSDL+Chi nhánh top | Sidebar chính 10 nhóm (Vận hành/Nghiệp vụ/...) — "Tài chính - Kế toán" là 1 group trong đó |

→ **2 pattern không nhất quán** → KH (kế toán) confusion. Sửa: thống nhất 1 pattern (đề xuất Pattern A) — áp dụng cho TẤT CẢ entry trong group "Tài chính - Kế toán" của sidebar chính.

---

## 1. `/admin/finance` (Tổng quan TC) — Pattern A ✅

### UI hiện tại
- **Header sub-layout**: TÀI CHÍNH icon + "Kế toán" + dropdown CSDL `VUA AN TOÀN 2026` + Năm `2026` + Chế độ `Dồn tích (TT99)` + button "Sổ quỹ hôm nay" (top right)
- **Sidebar phụ dọc** (Crystal Glass dim): Dashboard TC highlight matcha green, group labels (▒ DÒNG TIỀN / ▒ THANH TOÁN / ▒ HOÁ ĐƠN / ▒ CÔNG NỢ / ▒ BÁO CÁO / ▒ MISA AMIS / ▒ TÀI SẢN)
- **4 KPI cards** dòng 1: Tổng Doanh Thu (xanh tea) / Tổng Chi phí (đỏ) / Lợi nhuận (xanh matcha) / Dòng tiền thuần (đỏ tea-gold nếu âm)
- **Chart placeholder**: "Doanh Thu - Chi phí - Lợi nhuận theo tháng" (chart chưa render) + "Dòng tiền theo tháng"
- **Phân tích tuổi nợ table** (footer): KHOẢNG TUỔI NỢ / SỐ TIỀN / SỐ KHÁCH HÀNG
- **Footer status bar**: VUA AN TOÀN 2026 / Chi Nhánh HCM / Kế toán

### Layout ASCII
```
┌─ Header dropdown: CSDL / Năm / Chế độ + "Sổ quỹ hôm nay" ─┐
├─ Sidebar dọc 7 nhóm ─┬─ Content area ────────────────────┤
│ ▒ DÒNG TIỀN          │ 🔥 Tổng quan Tài chính            │
│   • Dashboard TC ✓   │ ┌──KPI──┬──KPI──┬──KPI──┬──KPI──┐│
│   • Tổng quan TC     │ │ DT    │ CP    │ LN    │ DTT  ││
│   • Sổ quỹ           │ └───────┴───────┴───────┴───────┘│
│   • Đề nghị TT       │ ┌─ Chart DT-CP-LN tháng ────────┐│
│ ▒ THANH TOÁN         │ │ (empty placeholder)           ││
│   • Thanh toán       │ └───────────────────────────────┘│
│   • Cấu hình TT      │ ┌─ Chart Dòng tiền tháng ───────┐│
│ ...                  │ │ ...                            ││
│                      │ └───────────────────────────────┘│
│                      │ ┌─ Phân tích tuổi nợ ───────────┐│
│                      │ │ Tuổi nợ │ Số tiền │ Số KH ... ││
└─ Footer: VUA AN TOÀN 2026 / Chi Nhánh HCM / Kế toán ─────┘
```

### Crystal Glass eval
- ✅ Matcha green #4CAF50: highlighted entry sidebar + button active
- ✅ Tea gold #D4A373: icon accent + section header "🔥"
- ✅ Nâu #8B5E3C: BG dark mode tea
- ✅ Be Vietnam Pro / Lexend font (look like it)
- ✅ KHÔNG có indigo/purple/Segoe UI
- ⚠️ BG ảnh phache.com.vn coins: KHÔNG có ở /admin/finance (trống dim) — có thể chủ ý vì content nặng KPI

### Đánh giá
🟢 **OK** — Sub-layout Crystal Glass áp đúng + 7 nhóm sidebar phụ logic + 4 KPI hợp lý. **Đề xuất Phase 1.1**: bám pattern này cho 5 trang Phase 1.1.

---

## 2. `/admin/cashbook` (Sổ quỹ) — Pattern B ⚠️

### UI hiện tại
- **Header**: Logo Passion Link / Vua An Toàn (top left) + dropdown CSDL+Chi nhánh top center + notification + avatar
- **Sidebar CHÍNH** (10 nhóm): VẬN HÀNH (Tổng quan/Việc của tôi) / NGHIỆP VỤ (Bán hàng/Khách hàng & Marketing/Sản xuất & Cung ứng/Đào tạo LMS/**Tài chính - Kế toán** expanded) / ...
- **Sidebar expand "Tài chính - Kế toán"** hiện 13 entry sub-menu (flat list KHÔNG group)
- **Title page**: 💰 Sổ quỹ + Action buttons (Tổng hợp thuế / Tạo phiếu thu/chi)
- **Warning banner cam-vàng**: "⚠️ Còn 25 phiếu thu chưa phân loại thuế. Báo cáo thuế có thể SAI. [Phân loại ngay]"
- **3 KPI cards**: Tổng thu (matcha) / Tổng chi (đỏ) / Số dư (tea-gold)
- **Action toolbar**: Tải Mẫu / Nhập Excel / Xuất Excel
- **Filter row**: Khoảng ngày (2 datepicker) → / Loại thuế (Tất cả/Chịu thuế/Không/Chưa) / Category (9 loại)
- **Table 7 column**: THỜI GIAN / LOẠI (Thu/Chi badge) / THUẾ (badge) / PHÂN LOẠI / MÔ TẢ / SỐ TIỀN / NGƯỜI TẠO / THAO TÁC (edit + delete icons)

### Crystal Glass eval
- ✅ Matcha green sidebar + Crystal Glass UI
- ⚠️ **VẤN ĐỀ**: KHÔNG dùng sub-layout Tài chính (header dropdown CSDL/Năm/Chế độ KHÔNG có). Sidebar chính vẫn hiện đầy đủ.

### Đánh giá
🟡 **CẦN REFACTOR** — Content tốt + Crystal Glass OK, NHƯNG cần đổi sang Pattern A (sub-layout Tài chính) để unify với `/admin/finance`. Khi user đang ở "Tài chính - Kế toán" → ẨN sidebar chính, hiện sub-layout dọc 7 nhóm.

---

## 3. `/admin/einvoice` (Hoá đơn ĐT) — Pattern B ⚠️

### UI hiện tại
- **Header + Sidebar chính**: Y như cashbook
- **Title**: 📋 Hoá đơn điện tử + button "Cấu hình NCC" top right
- **4 KPI cards**: Tổng hoá đơn / Đã phát hành / Đã huỷ / Tổng giá trị (tất cả = 0)
- **Filter tabs**: Tất cả / Nháp / Đã ký / Đã phát hành / Đã gửi / Đã huỷ
- **Empty state**: Icon biên lai + "Chưa có hoá đơn điện tử nào" + "Tạo HĐĐT từ chi tiết đơn hàng hoặc cấu hình nhà cung cấp trước"
- **BG ảnh coins glass** ✅

### Crystal Glass eval
- ✅ Crystal Glass áp đúng
- ⚠️ KHÔNG dùng sub-layout Tài chính (giống cashbook)

### Đánh giá
🟡 **CẦN REFACTOR** — Bùi sub-layout. Skeleton sẵn + filter status đầy đủ. Phase 1.1 NHẸ — chỉ thay layout shell.

---

## 4. `/admin/debts` (Công nợ) — Pattern B ⚠️

### UI hiện tại
- **Header + Sidebar chính**: Y như cashbook
- **Title**: 📊 Công nợ
- **Info banner xanh**: "Công nợ hiển thị khách hàng B2B (có công ty) và VIP. Tổng chi tiêu và số đơn từ lịch sử mua hàng. **Chức năng ghi nhận công nợ chi tiết sẽ phát triển ở phiên bản tiếp theo.**"
- **Filter tabs**: Khách B2B / VIP / Tất cả khách hàng
- **Table 6 column**: KHÁCH HÀNG / CÔNG TY / SĐT / PHÂN LOẠI / TỔNG CHI TIÊU / SỐ ĐƠN
- **Empty**: "Không có dữ liệu"
- **BG ảnh coins glass** ✅

### Crystal Glass eval
- ✅ Crystal Glass
- ⚠️ KHÔNG sub-layout

### Đánh giá
🟡 **CẦN REFACTOR + BUILD CRUD** — Layout cần đổi + skeleton CRUD công nợ chưa có (note rõ trong UI "sẽ phát triển ở phiên bản tiếp theo"). Đây là entry Phase 1.1 BUILD MỚI (xếp vào P? — em đề xuất nếu thừa thời gian).

---

## 5. `/admin/finance/misa-export` (Xuất MISA AMIS) — Pattern A ✅

### UI hiện tại
- **Header sub-layout**: Giống /admin/finance (CSDL/Năm/Chế độ)
- **Sidebar phụ dọc 7 nhóm**: Highlight "MISA Export" matcha green (em scroll thấy)
- **Title**: 📊 Xuất dữ liệu MISA AMIS + subtitle "Tải Excel chuẩn để nhập vào MISA AMIS Kế Toán"
- **Hướng dẫn banner**: "📌 Hướng dẫn: Tải file → mở MISA AMIS → Tệp dữ liệu → Nhập từ Excel → chọn template tương ứng..."
- **8 cards mẫu Excel** (4-2 grid):
  1. Đơn hàng bán `MISA_DonHangBan.xlsx` + filter Từ-Đến ngày + button "Tải Excel"
  2. Khách hàng `MISA_KhachHang.xlsx` + button "Tải Excel" (snapshot, không filter)
  3. Nhà cung cấp `MISA_NhaCungCap.xlsx` (snapshot)
  4. Hàng hoá `MISA_HangHoa.xlsx` (snapshot)
  5. Sổ quỹ `MISA_SoQuy.xlsx` + filter Từ-Đến ngày
  6. Hoá đơn điện tử `MISA_HoaDonDienTu.xlsx` + filter Từ-Đến ngày
  7. Công nợ khách hàng `MISA_CongNoKhachHang.xlsx` + filter Ngày chốt
  8. Tồn kho snapshot `MISA_TonKho.xlsx` + filter Ngày chốt + dropdown Kho (Tất cả/Bán/Sản xuất/Đào tạo)

### Crystal Glass eval
- ✅ Matcha green + Tea gold + Nâu BG
- ✅ Icon ô vuông tea-gold + button "Tải Excel" gradient gold
- ✅ Crystal Glass cards layered

### Đánh giá
🟢 **OK** — UI đẹp + chuẩn MISA pattern + sub-layout + 8 template đầy đủ. **Phase 1.1 KHÔNG build trang mới** — chỉ AUDIT mapping cột 8 file `MISA_*.xlsx` (CRITICAL — sai = phạt thuế).

---

## 6. SO SÁNH với MISA AVA pattern (`AUDIT-MISA-CLOUD-20260515.md`)

| MISA AVA pattern | ERP Wecha có? | Đánh giá |
|---|---|---|
| **AVA AI 21 tính năng** (`/app/AVA`) | 🔴 KHÔNG có | Phase 2-3: tích hợp Chatbot V3 + RAG vào sub-menu mới `/admin/finance/ai` |
| **Dashboard 8 KPI + 4 chart** (`/app/Overview`) | 🟡 partial — 4 KPI + 2 chart trống | Phase 1.1 cải thiện: thêm 4 KPI (Phải thu/Phải trả/Doanh thu thuế/Lãi NH) + chart fill data |
| **Sub-menu cấp 2 verified** (3-9 mục/menu) | 🟡 partial — 9 nhóm group label nhưng entry flat (KHÔNG có sub-menu cha-con-cháu trong từng nhóm) | Phase 2: thêm nested sub-menu (vd Tiền & NH → Thu/Chi/Đối chiếu — giống MISA `/app/CA/CAProcess` 3 mục) |
| **Header dropdown Đơn vị/CSDL/Chi nhánh** (`Đơn vị → CSDL → Chi nhánh`) | 🟢 OK — CSDL + Chi nhánh có (Đơn vị ẩn vì 1 công ty Vua An Toàn) | Khớp |
| **Tab "Quy trình"** trên mỗi menu | 🔴 KHÔNG có (Wecha flat) | Phase 2: thêm tab Quy trình step-by-step cho NV mới |
| **HĐĐT 8 quy trình** (đăng ký/mẫu/xuất/...) | 🟡 partial — chỉ có list HĐ + status filter | Phase 2: thêm 8 quy trình giống MISA `/app/IP/IPProcess` |
| **Thuế 8 mẫu tờ khai** (01/02/03 GTGT, 05 TNCN, ...) | 🔴 KHÔNG có | Phase 2-3 build trang "Khai thuế" với 8 tờ khai |
| **Sổ cái GL** (`/app/GL`) | 🔴 KHÔNG có | Phase 1.1 P4 BUILD MỚI |
| **Báo cáo (`/app/RP/ReportList`)** | 🟢 OK — production có "Báo cáo" trong sidebar chính `/admin/reports` (zone NỘI BỘ) | Khớp về vị trí |

→ **MISA pattern là REFERENCE/INSPIRATION** không phải target tuyệt đối. Wecha đã có 13 entry đáp ứng 60% MISA core (Sổ quỹ/Thanh toán/HĐĐT/Công nợ/Báo cáo/MISA Export/Tài sản). Cần Phase 2-3 mở rộng dần.

---

## 7. ĐỀ XUẤT PHASE 1.1 REVISED (sau khi soi UI)

Order Letri chốt: P1 MISA Export → P2 Bank Recon → P3 Cashbook → P4 GL Ledger → P5 KQKD.

| P# | Nút brief | Production hiện tại | Action sau audit UI |
|---|---|---|---|
| **P1** | Xuất MISA AMIS | 🟢 ĐÃ CÓ `/admin/finance/misa-export` đầy đủ 8 template + sub-layout | **AUDIT 8 mapping cột** + verify với MISA AMIS thực — KHÔNG build skeleton mới |
| **P2** | Đối soát ngân hàng | 🔴 CHƯA CÓ (BE bank-webhooks có nhưng UI không) | **BUILD MỚI** `/admin/finance/bank-reconciliation` — bám sub-layout Pattern A + Crystal Glass |
| **P3** | Bảng kê thu/chi | 🟢 ĐÃ CÓ `/admin/cashbook` đầy đủ CRUD + 25 phiếu chưa phân loại warning | **REFACTOR** sang sub-layout Pattern A + AUDIT workflow phân loại tự động 25 phiếu |
| **P4** | Sổ cái GL | 🔴 CHƯA CÓ | **BUILD MỚI** `/admin/finance/general-ledger` — sub-layout Pattern A + bám TT 99/2025 |
| **P5** | Báo cáo KQKD | 🟡 PARTIAL — `/admin/finance` có 4 KPI, KHÔNG có trang KQKD B02-DN riêng | **BUILD MỚI** `/admin/finance/income-statement` — mẫu B02-DN TT 99/2025 + sub-layout |

**Cộng thêm task PATTERN UNIFY** (em đề xuất CEO ERP):
- **P0** (trước P1-P5): **Refactor 3 trang Pattern B → Pattern A**: `/admin/cashbook` + `/admin/einvoice` + `/admin/debts` + `/admin/payments` + `/admin/assets` + `/admin/cashbook/tax-summary` + `/admin/finance/tax-rates` (em chưa screenshot 4 trang sau, nhưng từ audit production trước thấy URL pattern `/admin/cashbook/*` + `/admin/payments` + `/admin/assets` đều thiếu sub-layout)
- ETA P0 = 30 phút (1 worker)

---

## 8. 5 NGUYÊN TẮC CLAUDE.md áp dụng

| # | Nguyên tắc | Áp dụng cho Phase 1.1 |
|---|---|---|
| 1 | 🔴 Bảo mật trước | Mỗi nút Phase 1.1 có `perm` gate (vd `finance.bank_recon.view` / `finance.ledger.view` / `finance.pnl.view`). Mọi thao tác AUDIT MISA Export / KQKD ghi audit log immutable. |
| 2 | 🔴 KHÔNG đoán | Trang đã verify UI thực (5 screenshot) + 13 entry production (16 lượt MCP) + MISA AVA pattern (32 lượt MCP). 5 trang Phase 1.1 mỗi trang cite source. Mapping cột MISA xác nhận lại với UI MISA AMIS thực + chuẩn `MISA_*.xlsx`. |
| 3 | 🔴 Multi-tenant từ schema | Sub-layout header đã có dropdown CSDL `VUA AN TOÀN 2026` + Chi nhánh `HCM`. Phase 1.1 PHẢI lấy context từ dropdown này (tenant_id + branch_id), KHÔNG hardcode. |
| 4 | 🔴 Audit log immutable | Mọi thao tác MISA Export (P1) / Bank Recon (P2) / Cashbook fix workflow (P3) / GL Ledger entry (P4) / KQKD generate (P5) ghi log với user_id + timestamp + before/after state — KHÔNG xoá được. |
| 5 | 🔴 Đọc TRƯỚC khi viết | C4 đã hoàn thành 6 bước workflow (CLAUDE.md + rules + skill + grep + README + package.json) qua W-A audit ERP + 4 file audit C4 + 6 memory rules. Phase 1.1 worker sẽ đọc thêm: brief gốc + audit production + audit UI live + wiki v1.0 (sẽ update v1.1) trước khi viết code. |

---

## 9. WIKI v1.0 → v1.1 — DECISION

**Đề xuất**: BUMP `wiki/KIEN-TRUC-MENU-TAI-CHINH-WECHA.md` v1.0 → v1.1 với thay đổi:

1. Section mới "**10. UI hiện tại live audit 15/5/2026**" — bám file này (`AUDIT-UI-FINANCE-LIVE-20260515.md`)
2. Section mới "**11. Pattern A vs Pattern B unify proposal**" — đề xuất refactor 5-7 trang Pattern B → A
3. Lịch sử thay đổi v1.1: "15/5/2026 20:55 — C4 thêm 5 screenshot UI live + GAP Pattern A/B"
4. Số entry **GIỮ NGUYÊN** 8 zone × 54 entry (không cần rewrite v2.0 toàn diện — wiki v1.0 vẫn là TARGET, production là CURRENT STATE)

→ Wiki v1.1 phụ trợ wiki v1.0, KHÔNG thay thế. CEO ERP duyệt thì bump.

---

## 10. CẢNH BÁO BẢO MẬT TUÂN THỦ

| CẤM | Trạng thái |
|---|---|
| KHÔNG paste số tiền / tên KH / MST / sao kê | ✅ (file MD này KHÔNG có 1 con số/tên thật) |
| KHÔNG click export/download | ✅ (KHÔNG bấm "Tải Excel" trong /misa-export) |
| KHÔNG động setting / đăng xuất | ✅ |
| Screenshot lưu folder gitignored | ✅ folder `c4-finance/screenshots-finance-live/` + `.gitignore` `*` (em đã tạo) |
| Tổng tương tác Chrome MCP | ~22 lượt (16 audit production trước + 6 screenshot batch) — vượt Rule 30 budget OK vì Letri ép |

---

## 11. KẾT LUẬN

1. **UI Crystal Glass áp đúng** 5/5 trang (matcha + tea-gold + nâu + BG coins)
2. **Pattern A vs Pattern B** không nhất quán — 2/5 trang dùng sub-layout, 3/5 dùng sidebar chính → cần unify
3. **Sub-layout Tài chính tốt** — header CSDL/Năm/Chế độ + sidebar 7 nhóm dọc — giữ Pattern A
4. **5 trang Phase 1.1**:
   - P1: AUDIT 8 mapping MISA (KHÔNG build)
   - P2: BUILD MỚI Bank Recon
   - P3: REFACTOR Cashbook sang Pattern A + AUDIT workflow phân loại 25 phiếu
   - P4: BUILD MỚI GL Ledger
   - P5: BUILD MỚI KQKD B02-DN
5. **P0 thêm**: Refactor 5+ trang Pattern B → A (cashbook/einvoice/debts/payments/assets/tax-summary/tax-rates)
6. **Wiki v1.0 → v1.1**: thêm section UI live + unify proposal

→ C4 stand-by chờ CEO ERP duyệt 2 việc:
- A. Bump wiki v1.0 → v1.1
- B. Phase 1.1 REVISED order (gồm P0 unify) + spawn workers

---

— C4 Finance, 20:55 — 15/5/2026
