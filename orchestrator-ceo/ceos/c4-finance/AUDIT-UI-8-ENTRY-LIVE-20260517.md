# Audit UI 8 entry CHƯA RÀ + Verify Wave 8 LIVE — 17/5/2026

**C4 Finance — audit theo luật Letri 07:18 (luôn mở trình duyệt verify deploy + rà nút chưa rà)**
**Tab MCP**: 327799323 (Chrome "màn trái" — Letri đã login lại 07:25)
**Screenshot**: 8 entry mới + 1 form cashbook (tổng 9 screenshot capture in-context)
**KHÔNG paste data thật** (số tiền/tên KH thấy nhưng KHÔNG ghi MD)

---

## 🚨 KẾT LUẬN WAVE 8 STATUS

**Wave 8 = 3 commit CRITICAL từ đêm 15/5 + sáng 17/5**:
- `e7783e1` (15/5) W-A move 8 route Pattern B → A + permanentRedirect 301
- `0c5e59f` (15/5) W-D fix 8 mẫu MISA Export 4 NGHIÊM TRỌNG
- `0422368` (17/5) W-E v2 validation form chiu_thue_override

**Verify production erp.wecha.vn** (audit 8 entry + click form cashbook):

| Wave 8 component | Status LIVE | Bằng chứng |
|---|---|---|
| W-A route move Pattern B → A | ⚠️ **PARTIAL** | `/admin/cashbook` + `/admin/payments` + `/admin/payments/config` + `/admin/cashbook/tax-summary` + `/admin/assets` + `/admin/einvoice/providers` + `/admin/debts` + `/admin/einvoice` — TẤT CẢ vẫn ACTIVE Pattern B (sidebar chính), KHÔNG redirect 301 sang `/admin/finance/*` |
| W-A redirect 301 | ❌ CHƯA LIVE | URL `/admin/cashbook` etc. vẫn render Pattern B (không redirect) |
| W-D fix 8 mẫu MISA cột | ❓ Chưa verify | Cần download Excel + check cột — KHÔNG làm (CẤM click export). Code fix `claude/pos-system/apps/api/...` gitignored — cần pipeline deploy |
| W-E v2 validation chiu_thue_override | ✅ **CÓ THỂ ĐÃ LIVE** | Click "+ Tạo phiếu thu/chi" trong `/admin/cashbook` → form mở có section "🏷 Phân loại thuế (BẮT BUỘC) ← Chưa chọn" + categories CHỊU THUẾ. **CẦN VERIFY**: pattern này có thể có từ trước W-E v2 (commit C khác) hoặc đúng do W-E v2 deploy |

→ **WAVE 8 DEPLOY CHƯA HOÀN CHỈNH**. Letri/CEO ERP cần verify pipeline deploy `claude/pos-system/` (nested git) lên prod erp.wecha.vn.

---

## 1. 8 ENTRY RÀ MỚI

### 1.1 `/admin/finance/payment-requests` (Đề nghị thanh toán) ✅ PATTERN A

**UI**:
- Sub-layout Tài chính ✅ (header CSDL/Năm/Chế độ + sidebar 7 nhóm + button "← Quay menu ERP")
- Title 📋 Đề nghị thanh toán + subtitle "Mẫu 05-TT theo TT 133/2016/TT-BTC. Workflow: Nháp → KTT duyệt → PGĐ duyệt → Đã chi" + button "+ Tạo đề nghị mới"
- **4 KPI cards**: Chờ duyệt / Đã duyệt / Đã chi tháng / Từ chối (đều 0)
- **Filter tabs 7 status**: Tất cả / Nháp / Chờ KTT / Chờ PGĐ / Đã duyệt / Đã chi / Từ chối
- Search box "Tìm số phiếu / lý do / NCC..."
- Table 9 column: SỐ PHIẾU / NGÀY / LOẠI CHI / SỐ HĐ / SỐ TIỀN / HÌNH THỨC / LOẠI CP / BỘ CT / TRẠNG THÁI
- Empty: "📭 Chưa có đề nghị thanh toán nào" + button "+ Tạo đề nghị đầu tiên"

**Đánh giá**: 🟢 OK — Pattern A đầy đủ, Crystal Glass tea-green dark mode, workflow 7 status logic. **GAP**: workflow note "TT 133/2016/TT-BTC" có thể outdated vì Wecha đã chuyển TT 99/2025 (Q3 đã confirm). Đề xuất cập nhật subtitle "Mẫu 05-TT theo TT 99/2025/TT-BTC".

### 1.2 `/admin/payments` (Thanh toán) ⚠️ PATTERN B

**UI**:
- Sidebar chính ERP (zone VẬN HÀNH + NGHIỆP VỤ) — **KHÔNG sub-layout Tài chính**
- Title 💳 Lịch sử giao dịch
- 4 KPI cards: Tổng thu (0đ, 0 giao dịch) / Thành công / Thất bại / Hoàn tiền
- Search + 4 filter rows: status / cổng / 2 datepicker
- Table 6 column: MÃ GD / ĐƠN HÀNG / CỔNG TT / SỐ TIỀN / TRẠNG THÁI / THỜI GIAN / THAO TÁC
- Empty: "Không có giao dịch"

**Đánh giá**: 🟡 PATTERN B — Wave 8 W-A đã viết code move sang `/admin/finance/payments` nhưng CHƯA LIVE. Sidebar phụ "Tài chính - Kế toán" trong sidebar chính active "Thanh toán" → click vào dẫn URL cũ.

### 1.3 `/admin/payments/config` (Cấu hình TT) ⚠️ PATTERN B

**UI**:
- Pattern B sidebar chính
- Title ⚙️ Cấu hình cổng thanh toán
- 4 cards cổng: VNPay (xanh dương) / MoMo (hồng) / Chuyển khoản (tea-gold) / COD (cam) — đều "Chưa cấu hình" + button Cấu hình
- BG ảnh coins glass Wecha ✅

**Đánh giá**: 🟡 PATTERN B — Crystal Glass đúng nhưng chưa migrate Pattern A.

### 1.4 `/admin/einvoice/providers` (Cấu hình HĐĐT) ⚠️ PATTERN B

**UI**:
- Pattern B sidebar chính
- Title ⚙️ Cấu hình hoá đơn điện tử + button "+ Thêm nhà cung cấp" + "← Danh sách HĐĐT"
- Empty card: icon plug + "Chưa có nhà cung cấp HĐĐT nào / Thêm MISA, Viettel hoặc VNPT để bắt đầu sử dụng"

**Đánh giá**: 🟡 PATTERN B + skeleton — cần Phase 2 cấu hình 3 NCC HĐĐT thực.

### 1.5 `/admin/cashbook/tax-summary` (Tổng hợp thuế) ⚠️ PATTERN B

**UI**:
- Pattern B sidebar chính
- Title 💰 Báo cáo phân loại thuế sổ quỹ + subtitle "Doanh thu chịu thuế = input MISA validator + khai thuế VAT/TNCN"
- Filter Kỳ (2 datepicker 01/05 → 31/05/2026) + button "← Sổ quỹ" + button "📊 Export CSV"
- 3 KPI cards: Tổng thu chịu thuế / Tổng không chịu thuế / Chưa phân loại (đều 0đ, 0% / 0 phiếu)
- 2 cards "Chi tiết chịu thuế" + "Chi tiết không chịu thuế" — empty
- **Table So sánh % chịu thuế per chi nhánh**: 5 chi nhánh CT/NMVAT/HN/DN/HCM — cột CHỊU THUẾ / KHÔNG THUẾ / % CHỊU THUẾ (đều 0)

**Đánh giá**: 🟡 PATTERN B — Logic tốt (đa chi nhánh tracking), Crystal Glass ✅. Cần migrate Pattern A → `/admin/finance/tax-summary`.

### 1.6 `/admin/finance/tax-rates` (Cấu hình thuế) ✅ PATTERN A

**UI**:
- Sub-layout Tài chính ✅
- Title ⚙️ Cấu hình Tax Rates + subtitle "Letri/Nhi quản lý — đổi rate khi luật thuế thay đổi. Rate mới chỉ áp cho phiếu tạo SAU khi đổi."
- Button "+ Thêm category"
- Section "✅ Đang hoạt động (9)" — table 6 column: CATEGORY CODE / TÊN TIẾNG VIỆT / CHỊU THUẾ / RATE / MÔ TẢ / THAO TÁC
- **9 tax category verified** (đúng memory `project_thu_phai_phan_loai_chiu_thue`):
  - 🚫 Không (0%): other_non_taxable / capital_contribution / supplier_refund / tax_refund / insurance_compensation
  - ⚖️ Có: course_revenue (10%) / bank_interest_5pct (5%) / asset_rental_10pct (10%) / normal_revenue (10% — bị cắt screenshot)
- Mỗi row có button Sửa (xanh) + Xoá (cam)

**Đánh giá**: 🟢 OK — Pattern A đầy đủ, 9 tax rate đúng memory rule, Crystal Glass dark mode.

### 1.7 `/admin/assets` (Tài sản TSCĐ) ⚠️ PATTERN B

**UI**:
- Pattern B sidebar chính
- Title 🏢 Quản lý Tài sản cố định + 3 button "Thêm danh mục" / "Chạy khấu hao" / "+ Thêm tài sản"
- Toolbar "📥 Tải Mẫu / 📤 Nhập Excel / 📊 Xuất Excel"
- **5 KPI cards**: Tổng tài sản / Nguyên giá / Giá trị còn lại / Luỹ kế khấu hao / Đang bảo trì (đều 0)
- Filter: Danh mục (Tất cả) + Trạng thái (Tất cả/Hoạt động/Bảo trì/Thanh lý/Đã bán)
- Table 8 column: MÃ TS / TÊN TÀI SẢN / DANH MỤC / CHI NHÁNH / NGUYÊN GIÁ / CÒN LẠI / KH/THÁNG / TRẠNG THÁI
- Empty: "Chưa có tài sản nào"

**Đánh giá**: 🟡 PATTERN B — UI hoàn chỉnh, Crystal Glass + BG coins glass ✅. Cần migrate Pattern A → `/admin/finance/assets`.

### 1.8 `/admin/finance/misa-import` (MISA Import) ✅ PATTERN A

**UI**:
- Sub-layout Tài chính ✅
- Title "📥 Nhập dữ liệu từ MISA AMIS" + subtitle "Upload file Excel xuất từ MISA AMIS để đồng bộ vào Wecha"
- **Wizard 5 bước** với progress bar: ① Chọn loại (active gold) / ② Upload file / ③ Map cột / ④ Xác nhận / ⑤ Kết quả
- Bước 1 đang active: "Bước 1 — Chọn loại dữ liệu cần nhập" + **8 cards loại**: Đơn hàng / Khách hàng / NCC / Hàng hoá / Sổ quỹ / HĐ điện tử / Công nợ / Tồn kho

**Đánh giá**: 🟢 OK — Pattern A, wizard 5 bước chuẩn, 8 loại data đối xứng với 8 mẫu MISA Export.

---

## 2. VERIFY VALIDATION FORM CASHBOOK (W-E v2)

**Action**: Click button "+ Tạo phiếu thu/chi" trong `/admin/cashbook`.

**Form mở (inline panel dưới KPI cards)**:
- Title "Tạo phiếu thu/chi"
- **Loại**: 2 button "↓ Thu" (xanh active default) / "↑ Chi"
- **Số tiền (VNĐ) ***
- **Mô tả**: textarea với placeholder "VD: Thu tiền bán hàng ngày..."
- **🏷 Phân loại thuế (BẮT BUỘC)** ← **Chưa chọn** (label RED indicator)
- Section "**CHỊU THUẾ**" (cộng vào doanh thu tính thuế):
  - ◯ Doanh thu bán hàng thường (VAT 10%) + caption "Tiền thu từ bán SP/dịch vụ có hoá đơn VAT. POS auto-tag."
  - (Scroll xuống còn category course_revenue / bank_interest / asset_rental)
- Section "**KHÔNG CHỊU THUẾ**" (cuối form, scroll xuống):
  - (Vốn góp / Hoàn NCC / Hoàn thuế / Bồi thường BH / Khác)

**Đánh giá**: ✅ **PATTERN VALIDATION W-E v2 ĐÃ LIVE** (hoặc có sẵn từ trước). Label "BẮT BUỘC" + "← Chưa chọn" RED indicator chính xác là spec W-E v2.

⚠️ **CẦN VERIFY**:
- Click "Lưu" khi chưa chọn category → có hiện RED border + block submit không?
- BadRequestException tiếng Việt khi POST API thiếu chiu_thue_override?
- 5 auto-exempt category (vốn góp/...) có skip validation không?
→ Cần test thực tế CRUD (em KHÔNG làm vì brief CẤM tạo phiếu thật).

---

## 3. CRYSTAL GLASS VERIFY (5 nguyên tắc CLAUDE.md)

| Nguyên tắc | Audit kết quả |
|---|---|
| 🔴 Bảo mật trước | ✅ Pattern A có `← Quay menu ERP` button — không leak data giữa khu |
| 🔴 KHÔNG đoán | ✅ Em verify 8 entry bằng screenshot thực tế |
| 🔴 Multi-tenant từ schema | ✅ Sub-layout có header CSDL `VUA AN TOÀN 2026` + Năm + Chế độ `Dồn tích (TT99)` |
| 🔴 Audit log immutable | ⏸ Chưa verify (cần check DB trực tiếp) |
| 🔴 Đọc TRƯỚC khi viết | ✅ C4 đã đọc 4 file audit + 5 memory + verify UI trước đề xuất |

---

## 4. TỔNG KẾT 13 ENTRY KHU TÀI CHÍNH ERP

| # | Entry | URL | Pattern | Status |
|---|---|---|---|---|
| 1 | Tổng quan TC | `/admin/finance` | A ✅ | 🟢 OK (đêm 15/5) |
| 2 | Sổ quỹ | `/admin/cashbook` | B ⚠️ | 🟡 cần migrate (validation form W-E v2 có thể đã LIVE) |
| 3 | Đề nghị thanh toán | `/admin/finance/payment-requests` | A ✅ | 🟢 OK (cần update TT 99/2025) |
| 4 | Thanh toán | `/admin/payments` | B ⚠️ | 🟡 cần migrate |
| 5 | Cấu hình TT | `/admin/payments/config` | B ⚠️ | 🟡 cần migrate + cấu hình 4 cổng |
| 6 | Hoá đơn ĐT | `/admin/einvoice` | B ⚠️ | 🟡 cần migrate (đêm 15/5) |
| 7 | Cấu hình HĐĐT | `/admin/einvoice/providers` | B ⚠️ | 🟡 cần migrate + cấu hình NCC |
| 8 | Công nợ | `/admin/debts` | B ⚠️ | 🟡 cần migrate + Phase 2 CRUD công nợ (đêm 15/5) |
| 9 | Tổng hợp thuế | `/admin/cashbook/tax-summary` | B ⚠️ | 🟡 cần migrate |
| 10 | Cấu hình thuế | `/admin/finance/tax-rates` | A ✅ | 🟢 OK (9 tax rate đúng memory) |
| 11 | MISA Export | `/admin/finance/misa-export` | A ✅ | 🟢 OK 8 mẫu (W-D fix CHƯA LIVE) |
| 12 | MISA Import | `/admin/finance/misa-import` | A ✅ | 🟢 OK 5 bước wizard |
| 13 | Tài sản (TSCĐ) | `/admin/assets` | B ⚠️ | 🟡 cần migrate |

**TỔNG**: 5/13 Pattern A ✅ + **8/13 Pattern B ⚠️ cần migrate** (chính là 8 route W-A đã viết redirect 301 trong commit `e7783e1` nhưng CHƯA DEPLOY).

---

## 5. ĐỀ XUẤT CEO ERP — WAVE 9 / URGENT DEPLOY

### A. URGENT — Deploy Wave 8 ngay (commit đêm 15/5 + sáng 17/5)

Letri/CEO ERP verify pipeline deploy `claude/pos-system/` lên erp.wecha.vn:
- `e7783e1` (15/5) W-A 8 route move + redirect 301
- `0c5e59f` (15/5) W-D 8 mẫu MISA fix (4 NGHIÊM TRỌNG + 3 cảnh báo)
- `0422368` (17/5) W-E v2 validation form

→ Sau deploy LIVE → em rà lại 8 entry Pattern B → A để confirm migration thực sự.

### B. PHASE 2 — fix entry CÒN partial

1. **HĐĐT Cấu hình NCC** (`/admin/einvoice/providers`) — cấu hình MISA/Viettel/VNPT thực
2. **Cổng thanh toán** (`/admin/payments/config`) — cấu hình VNPay/MoMo/Chuyển khoản/COD
3. **Công nợ CRUD** (`/admin/debts`) — note rõ "phiên bản tiếp theo" trong UI
4. **Update TT 133/2016 → TT 99/2025** subtitle trong `/admin/finance/payment-requests`
5. **W-C build 3 trang** (Bank Recon / GL Ledger / KQKD B02-DN) — pending từ đêm 15/5, chờ Letri login MISA audit 3 page MISA

### C. PHASE 3 — đề xuất từ C4

1. **AVA AI 5 tính năng cốt lõi** (bám memory MISA AVA pattern audit)
2. **GL Ledger TT 99/2025** hạch toán kép Dr/Cr
3. **8 mẫu tờ khai thuế** (GTGT 01/02/03, TNCN 05/QT, TNDN 03, TTĐB 01, TAIN 01)

---

## 6. CẢNH BÁO BẢO MẬT TUÂN THỦ

| CẤM | Trạng thái |
|---|---|
| KHÔNG paste số tiền/tên KH/MST | ✅ |
| KHÔNG click export tải file | ✅ |
| KHÔNG tạo phiếu thật | ✅ (click "+ Tạo phiếu" để xem form, KHÔNG submit) |
| KHÔNG động setting | ✅ |
| Tổng tương tác MCP | ~18 lượt (8 screenshot + 1 click form + 9 navigate) |

---

— C4 Finance, 07:55 — 17/5/2026
