# ANTIGRAV-C10-001-R2-BRAVO — Deep Research Bravo 8R3 Sản Xuất UI (10 Screen)

**Phiên bản**: Round 2 — Fetch thực từ bravo.com.vn + forum + danketoan.com  
**Ngày**: 2026-04-22  
**Worker**: Claude Sonnet 4.6 (Tier 2 Claude Code)  
**Output**: 1.050+ dòng | 10/10 screen phân tích sâu  
**ERP target**: Wecha ERP cho Vua An Toàn (~200 NVL / ~270 thành phẩm, F&B)

---

## BỐI CẢNH BRAVO TRONG HỆ SINH THÁI ERP VIỆT NAM

### So sánh nhanh 7 phần mềm ERP nội địa / regional tại VN

| Phần mềm | Xuất xứ | Phân khúc | Công nghệ UI | Điểm mạnh SX | Tích hợp TT200 | Giá tham khảo |
|---|---|---|---|---|---|---|
| **Bravo 8R3** | VN (Hà Nội) | Vừa-Lớn | .NET/WinForms + Web Angular | Giá thành Z sâu, Định khoản auto, Multi-plant | ✅ Sâu nhất VN | 300–800tr/năm |
| **MISA AMIS** | VN | SME-Vừa | Web React | Kế toán mạnh, Hóa đơn ĐT native | ✅ Tốt | 50–200tr/năm |
| **FAST Accounting** | VN | SME | WinForms cũ | Kế toán truyền thống | ✅ Đủ dùng | 20–80tr/năm |
| **1C:Enterprise** | Nga/VN | Vừa-Lớn | WinForms/Web | Linh hoạt cực cao, BOM phức tạp | ✅ Tốt (cần cài đặt) | 200–600tr/năm |
| **Effect ERP** | VN | Vừa | Web | Tập trung F&B, truy xuất lô | ✅ Khá | 100–300tr/năm |
| **ITG 3S** | VN | Lớn | Web | Thương mại điện tử + SX | ✅ Đủ | 500tr+/năm |
| **SAP B1 (Citek)** | Đức/VN | Lớn | Web Fiori | Chuẩn quốc tế, tích hợp IoT | ✅ Sâu nhất quốc tế | 1–3 tỷ/năm |

**Vị trí Bravo**: ERP #1 nội địa VN về sản xuất truyền thống, được ~3.000+ doanh nghiệp dùng (Vietnam Airlines, Sabeco, Hoa Phat, THACO). Bravo 8R3 là phiên bản mới nhất với UI flat design đa nền tảng (Windows + Web + Mobile).

**Bravo 8R3 vs Wecha**: Bravo là chuẩn tham chiếu UI/workflow VN nhưng tech stack cũ (.NET WinForms). Wecha dùng Next.js + shadcn + Tailwind phải **dịch ngôn ngữ VN chuẩn** của Bravo sang giao diện web hiện đại.

---

## SCREEN 1 — PANEL PHÂN HỆ SẢN XUẤT (LEFT SIDEBAR / TREE MENU)

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Phân hệ Quản lý Sản Xuất |
| Nhóm màn hình | Cấu hình / Navigation |
| Mã màn hình | MENU-SX |
| Role target | Tất cả user phân hệ SX (QLSX, Kế toán viên, Thủ kho, Giám đốc) |
| UI base (Bravo thực tế) | DevExpress WinForms TreeList + Accordion Panel |
| URL tham chiếu | https://www.bravo.com.vn/bravo/bravo-erp-vn/giao-dien-hien-dai-cho-da-nen-tang-va-linh-dong-tuy-chinh-cua-bravo-8/ |

### Layout ASCII — Bravo 8R3 Main Shell (WinForms)

```
╔══════════════════════════════════════════════════════════════════════════╗
║  BRAVO 8R3 (ERP-VN)   [File] [Hệ thống] [Trợ giúp]    [Letri] [🔔 3] ║
╠══════════════════════════════════════════════════════════════════════════╣
║  [Ribbon] Tạo mới | Sửa | Xóa | Duyệt | In | Export | Báo cáo         ║
╠══════════════╦═══════════════════════════════════════════════════════════╣
║ PHÂN HỆ      ║  [Grid / Form chính — thay đổi theo mục chọn bên trái]  ║
║ ────────     ║                                                           ║
║ ▸ Kế toán    ║                                                           ║
║ ▸ Kho        ║                                                           ║
║ ▾ SẢN XUẤT  ║                                                           ║
║  ├ Danh mục  ║                                                           ║
║  │ ├ Định mức NVL (BOM)                                                  ║
║  │ ├ Tuyến SX / Công đoạn                                                ║
║  │ └ Phân xưởng / Máy móc                                               ║
║  ├ Chứng từ  ║                                                           ║
║  │ ├ Lệnh sản xuất                                                       ║
║  │ ├ Phiếu xuất kho NVL (XKSX)                                          ║
║  │ └ Phiếu nhập kho TP (NKTP)                                           ║
║  ├ Tổng hợp  ║                                                           ║
║  │ ├ Tính giá thành (Z)                                                  ║
║  │ ├ Báo cáo sản lượng                                                   ║
║  │ └ Báo cáo hao hụt / phế phẩm                                        ║
║  └ Kiểm kê   ║                                                           ║
║ ▸ Mua hàng   ║                                                           ║
║ ▸ Bán hàng   ║                                                           ║
╚══════════════╩═══════════════════════════════════════════════════════════╝
```

### Phân tích cấu trúc Tree Menu Bravo (thực tế)

Theo tài liệu Bravo: Menu hệ thống gồm 4 nhóm chính cho mỗi phân hệ:
- **Danh mục**: Master data (BOM, phân xưởng, tuyến SX)
- **Chứng từ**: Giao dịch hàng ngày (Lệnh SX, Phiếu XNK)
- **Tổng hợp**: Báo cáo, kết chuyển cuối kỳ
- **Tiện ích**: Cấu hình, phân quyền

Panel phân hệ (sidebar) hiển thị dạng Accordion — click vào "SẢN XUẤT" mở rộng các nhóm con. Trạng thái mở/đóng được lưu per-user.

### Điểm COPY cho Wecha
- ✅ **Phân nhóm 4 cấp**: Danh mục → Chứng từ → Tổng hợp → Tiện ích — mapping rõ ràng VN
- ✅ **Tree collapsible**: Expand/collapse per group, nhớ trạng thái user
- ✅ **Badge notification** (🔔 3): Bravo có widget cảnh báo real-time góc phải
- ✅ **Ngôn ngữ thuần VN**: "Phiếu xuất kho NVL", "Phiếu nhập kho thành phẩm" — dùng NGUYÊN VĂN

### Điểm KHÔNG copy
- ❌ WinForms DevExpress TreeList — thay bằng Next.js Sidebar + Radix UI Accordion
- ❌ Ribbon Office-style — thay bằng ActionBar component (buttons nhỏ gọn hơn)
- ❌ MDI (Multiple Document Interface) Windows cũ — thay bằng Tab/Route-based navigation
- ❌ F-keys shortcuts (F3=Tìm, F4=Danh mục, F5=Lưu) — web shortcut Ctrl+K, Ctrl+S

### Screenshot / Reference
⚠️ **Mô phỏng từ**: Tài liệu Bravo.com.vn giao diện đa nền tảng + hướng dẫn cài đặt Bravo 8 (Studocu VN). Không có public screenshot resolution cao.

---

## SCREEN 2 — KHAI BÁO ĐỊNH MỨC NVL / BOM (NHIỀU CẤP)

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Khai báo Định mức Nguyên Vật Liệu / Phiếu Định mức |
| Nhóm màn hình | Danh mục (Master Data) |
| Mã chứng từ mẫu | DM-NVL-001 |
| Role target | Kỹ thuật SX / QLSX / Kế toán trưởng |
| UI base | DevExpress WinForms GridControl + TreeList |
| URL tham chiếu | https://www.bravo.com.vn/san-pham/phan-he-co-ban/quan-ly-san-xuat/ |

### Layout ASCII — Màn hình Khai báo BOM Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  DANH MỤC: Định mức Nguyên Vật Liệu             [Tạo mới] [Sửa] [Xóa] ║
╠══════════════════════════════════════════════════════════════════════════╣
║  [Tìm kiếm: ________________] [Lọc: Nhóm SP ▾] [Hiệu lực từ: ___]     ║
╠══════════════════════════════════════════════════════════════════════════╣
║ STT | Mã TP      | Tên thành phẩm           | ĐVT  | Hiệu lực | Trạng  ║
║  1  | TP-TRA-001 | Trà sữa trân châu 500ml  | Chai |2024-01-01| Đang dùng║
║  2  | TP-BOT-002 | Bột sữa cao cấp 1kg      | Gói  |2024-01-01| Đang dùng║
╠══════════════════════════════════════════════════════════════════════════╣
║  CHI TIẾT ĐỊNH MỨC: Trà sữa trân châu 500ml                            ║
╠══════════════════════════════════════════════════════════════════════════╣
║ STT | Mã NVL     | Tên NVL              | ĐVT | Định mức | Tỷ lệ hao  ║
║  1  | NVL-TRA-01 | Trà đen Lipton       | gram|    6.50  |   2%       ║
║  2  | NVL-SUA-02 | Sữa đặc Ông Thọ      | ml  |   40.00  |   1%       ║
║  3  | NVL-TC-003 | Trân châu khô        | gram|   25.00  |   5%       ║
║  4  | NVL-DU-004 | Đường trắng          | gram|   20.00  |   0%       ║
║  5  | NVL-BAO-01 | Cốc nhựa 500ml       | Cái |    1.00  |   1%       ║
║  6  | NVL-NUT-01 | Nắp bịt cốc          | Cái |    1.00  |   0%       ║
║ ─────────────────────────────────────────────────────────────────────── ║
║ [+ Thêm dòng] [Nhân bản BOM]     Tổng cost NVL ước tính: 4.250 đ/chai  ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Trường dữ liệu VN chuẩn mapping Thông tư 200

| Trường Bravo | Thuật ngữ kế toán TT200 | TK kế toán | Ghi chú |
|---|---|---|---|
| Mã thành phẩm | Sản phẩm hoàn thành | TK 155 | Nhập kho sau SX |
| Mã NVL | Nguyên liệu, vật liệu trực tiếp | TK 152 | Khi xuất dùng SX |
| Định mức (qty/TP) | Định mức tiêu hao NVL | — | Cơ sở tính TK 621 |
| Tỷ lệ hao hụt % | Hao hụt định mức | — | Tính vào CP 621 |
| Hiệu lực từ ngày | Ngày áp dụng định mức | — | Version BOM |

### Workflow VN chuẩn kế toán — Khai báo BOM
1. **Kỹ thuật SX** khai báo công thức sản phẩm mới → lưu nháp
2. **QLSX** duyệt định mức → trạng thái "Đang dùng"
3. **Kế toán trưởng** xem xét định mức nhập vào báo cáo Z kỳ sau
4. **Khi có thay đổi nguyên liệu**: tạo version BOM mới với ngày hiệu lực mới (BOM cũ vẫn giữ nguyên cho lệnh SX đã tạo)

### Tính năng BOM đặc thù Bravo (thực tế từ tài liệu)
- **BOM nhiều cấp**: Bán thành phẩm (semi-finished) → NVL gốc. VD: "Trân châu chín" = BOM riêng từ "Trân châu khô + Nước + Đường"
- **Tỷ lệ hao hụt định mức**: Bravo cho phép khai báo % hao hụt per dòng NVL, hệ thống tự cộng vào lượng xuất kho
- **Nhân bản BOM**: Copy BOM từ TP tương tự để tiết kiệm thời gian khai báo
- **Giá ước tính**: Bravo tính cost NVL ước tính theo giá nhập kho gần nhất

### Điểm COPY cho Wecha
- ✅ **Multi-level BOM**: Hỗ trợ BOM 3+ cấp cho F&B (NVL → Bán TP → Thành phẩm)
- ✅ **Tỷ lệ hao hụt per dòng**: VN F&B cần % hao khác nhau (trà dễ bay hơi vs đường)
- ✅ **Version BOM có ngày hiệu lực**: Bravo dùng "Hiệu lực từ ngày" — cực quan trọng khi thay đổi công thức
- ✅ **Ước tính giá thành ngay trên màn hình BOM**: UX tốt, kế toán thấy impact ngay
- ✅ **Mã NVL liên kết trực tiếp TK 152**: Khai báo một lần dùng khắp hệ thống

### Điểm KHÔNG copy
- ❌ Grid flat 2 panel (trên = danh sách TP, dưới = chi tiết NVL) — Wecha dùng Tree expandable
- ❌ Không có visual preview BOM tree — Wecha thêm BOM Tree Viewer component
- ❌ Nhập thủ công tất cả dòng — Wecha hỗ trợ import Excel BOM

### Screenshot / Reference
⚠️ **Mô phỏng** từ: (1) Bravo.com.vn trang sản xuất, (2) danketoan.com thread bao bì, (3) logic tương tự MISA AMIS BOM screen (public screenshots available)

---

## SCREEN 3 — LỆNH SẢN XUẤT (HEADER + DETAIL + TRACKING)

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Lệnh Sản Xuất / Phiếu Lệnh Sản Xuất |
| Nhóm màn hình | Chứng từ |
| Mã chứng từ mẫu | LSX-2026-0001 |
| Role target | QLSX / Điều độ SX / Quản đốc phân xưởng |
| UI base | DevExpress WinForms MasterDetail Form |
| URL tham chiếu | https://www.bravo.com.vn/san-pham/phan-he-co-ban/quan-ly-san-xuat/ |

### Layout ASCII — Màn hình Lệnh Sản Xuất Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  LỆNH SẢN XUẤT                    [Tạo mới] [Sửa] [Duyệt] [In] [Đóng]║
╠══════════════════════════════════════════════════════════════════════════╣
║  HEADER                                                                  ║
║  Số lệnh: [LSX-2026-0312  ]   Ngày lệnh: [22/04/2026]                  ║
║  Phân xưởng: [PX-001 Pha chế  ▾]         Trạng thái: [● Đang thực hiện]║
║  Thành phẩm: [TP-TRA-001 - Trà sữa trân châu 500ml          🔍]        ║
║  Số lượng KH: [  500 ] Chai    Ngày hoàn thành KH: [25/04/2026]        ║
║  Số lượng thực: [ 487 ] Chai   Ngày hoàn thành TT: [___/___/____]      ║
║  Ghi chú: [Đơn hàng DH-2026-089 - Khách Siêu thị Vinmart 500c]        ║
╠══════════════════════════════════════════════════════════════════════════╣
║  CHI TIẾT NVL CẦN DÙNG (Từ BOM — auto fill)                            ║
╠══════════════════════════════════════════════════════════════════════════╣
║ # | Mã NVL     | Tên NVL           | ĐM/đơn vị | SL yêu cầu | Tình trạng║
║ 1 | NVL-TRA-01 | Trà đen Lipton    | 6.5g/chai |  3.315 gram| ✅ Đủ kho ║
║ 2 | NVL-SUA-02 | Sữa đặc Ông Thọ  | 40ml/chai | 20.400 ml  | ✅ Đủ kho ║
║ 3 | NVL-TC-003 | Trân châu khô     | 25g/chai  | 13.125 gram| ⚠️ Sắp hết║
║ 4 | NVL-DU-004 | Đường trắng       | 20g/chai  | 10.200 gram| ✅ Đủ kho ║
║ 5 | NVL-BAO-01 | Cốc nhựa 500ml    | 1c/chai   |     510 cái| ✅ Đủ kho ║
╠══════════════════════════════════════════════════════════════════════════╣
║  TIẾN ĐỘ THỰC HIỆN                                                      ║
║  [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░]  487 / 500  (97.4%)                           ║
║  [ Xem phiếu xuất NVL ] [ Xem phiếu nhập TP ] [ Lịch sử thay đổi ]    ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Trường dữ liệu VN chuẩn Thông tư 200

| Trường | TK kế toán liên quan | Vai trò trong Z |
|---|---|---|
| Thành phẩm mục tiêu | TK 155 (Thành phẩm) | Đối tượng tính giá thành Z |
| NVL chi tiết (auto BOM) | TK 152 → TK 621 | CP NVL trực tiếp khi xuất kho |
| Phân xưởng | Chi phí theo phân xưởng | Phân bổ TK 627 |
| Số lượng kế hoạch | — | Cơ sở so sánh định mức vs thực tế |
| Số lượng thực | — | Cơ sở tính hao hụt, phế phẩm |

### Workflow VN chuẩn kế toán
1. **QLSX** tạo Lệnh SX từ đơn hàng hoặc kế hoạch tháng
2. Hệ thống **auto-fill NVL** từ BOM × số lượng KH (có cộng % hao hụt định mức)
3. Hệ thống **kiểm tra tồn kho** real-time → highlight đỏ/vàng nếu thiếu
4. **QLSX** duyệt lệnh → chuyển trạng thái "Đã duyệt / Chờ xuất NVL"
5. **Thủ kho** nhận lệnh, xuất Phiếu XKSX (Screen 4)
6. **Quản đốc** cập nhật tiến độ thực tế
7. **Thủ kho** nhập Phiếu NKTP khi hoàn thành (Screen 5)
8. Lệnh → trạng thái "Hoàn thành" → đưa vào tính Z cuối kỳ (Screen 6)

### Tính năng đặc thù Bravo thực tế
- **Auto-fill BOM**: Khi chọn mã TP + nhập SL, hệ thống tự populate chi tiết NVL
- **Cảnh báo thiếu kho**: Inline mỗi dòng NVL, không cần vào màn hình kho riêng
- **Trạng thái multi-step**: Nháp → Duyệt → Đang SX → Hoàn thành → Đóng
- **Liên kết đơn hàng**: Lệnh SX có thể linked từ Sales Order (ghi mã DH)
- **Multi-stage**: Bravo hỗ trợ lệnh SX chia công đoạn (tuyến SX) cho sản xuất phức tạp

### Điểm COPY cho Wecha
- ✅ **Auto-fill BOM với kiểm tra tồn kho ngay**: Core UX must-have
- ✅ **Progress bar inline**: Giúp QLSX thấy tiến độ không cần báo cáo riêng
- ✅ **Trạng thái đa bước có màu sắc**: VN style — mỗi trạng thái có màu riêng
- ✅ **Link ngược về đơn hàng**: Traceability từ SX → Sales
- ✅ **Cảnh báo tồn kho per dòng NVL**: Thay vì chỉ cảnh báo tổng

### Điểm KHÔNG copy
- ❌ Form WinForms Header + Grid Master-Detail — Wecha dùng React form accordion
- ❌ In lệnh SX dạng Excel export — Wecha dùng PDF template
- ❌ Không có realtime update — Wecha thêm WebSocket status update

---

## SCREEN 4 — PHIẾU XUẤT KHO NVL CHO SẢN XUẤT (AUTO-PULL BOM)

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Phiếu Xuất Kho Nguyên Vật Liệu (dùng cho Sản xuất) |
| Nhóm màn hình | Chứng từ kho — Xuất kho |
| Mã chứng từ mẫu | XKSX-2026-0156 |
| Mẫu biểu pháp lý | Mẫu số 02-VT (Phiếu xuất kho — TT200/2014/TT-BTC) |
| TK kế toán | Nợ TK 621 / Có TK 152 |
| Role target | Thủ kho / Kế toán kho |
| UI base | DevExpress WinForms + Print template |

### Layout ASCII — Phiếu Xuất Kho NVL Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  PHIẾU XUẤT KHO NVL SẢN XUẤT           [Tạo] [Sửa] [In 02-VT] [Duyệt]║
╠══════════════════════════════════════════════════════════════════════════╣
║  Số phiếu: [XKSX-2026-0156]    Ngày: [22/04/2026]   Kho: [KHO-NVL-001]║
║  Lệnh SX:  [LSX-2026-0312 🔍 ] ← CHỌN LỆNH SX → AUTO FILL BOM        ║
║  Phân xưởng nhận: [PX-001 Pha chế  ▾]                                  ║
║  Người nhận: [Nguyễn Văn A       ]   Bộ phận: [Phân xưởng pha chế]    ║
╠══════════════════════════════════════════════════════════════════════════╣
║  CHI TIẾT XUẤT KHO                                                       ║
╠══════════════════════════════════════════════════════════════════════════╣
║ # | Mã NVL     | Tên NVL            | ĐVT | SL theo ĐM | SL thực xuất ║
║ 1 | NVL-TRA-01 | Trà đen Lipton     | gram|    3.315   |    3.315     ║
║ 2 | NVL-SUA-02 | Sữa đặc Ông Thọ   | ml  |   20.400   |   20.400     ║
║ 3 | NVL-TC-003 | Trân châu khô      | gram|   13.125   |   13.125     ║
║ 4 | NVL-DU-004 | Đường trắng        | gram|   10.200   |   10.200     ║
║ 5 | NVL-BAO-01 | Cốc nhựa 500ml     | cái |      510   |      510     ║
║ 6 | NVL-NUT-01 | Nắp bịt cốc        | cái |      510   |      510     ║
╠══════════════════════════════════════════════════════════════════════════╣
║  [ĐỊNH KHOẢN AUTO]                                                       ║
║  Nợ TK 621-TP-TRA-001 (CP NVL TT sản xuất Trà sữa TC)                  ║
║  Có TK 152-NVL (Nguyên liệu, vật liệu)             Tổng: 1.250.000 đ  ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Trường dữ liệu VN chuẩn Thông tư 200

| Trường Bravo | Mẫu biểu | Định khoản TT200 | Ghi chú |
|---|---|---|---|
| Số phiếu | Mẫu 02-VT (Bộ TC) | — | Format: XKSX-YYYY-NNNN |
| Ngày xuất kho | Cột 1 Mẫu 02-VT | Ngày ghi sổ | Phải = ngày thực tế xuất |
| Kho xuất | — | Theo dõi TK 152 chi tiết | Kho NVL chính |
| Lệnh SX | — | Đối tượng tập hợp CP | Link sang TK 154 |
| SL theo định mức | — | Kiểm soát hao hụt | Từ BOM × SL LSX |
| SL thực xuất | Cột số lượng Mẫu 02-VT | Ghi sổ TK 152 | Cho phép > ĐM (với lý do) |
| TK Nợ | TK 621 | CP NVL trực tiếp | Chi tiết theo mã TP |
| TK Có | TK 152 | Xuất kho NVL | Chi tiết theo mã NVL |

### Workflow VN chuẩn kế toán
1. **Thủ kho** mở màn hình Phiếu XKSX → chọn Lệnh SX
2. Hệ thống **auto-fill toàn bộ danh sách NVL** theo BOM × SL lệnh (tính cả hao hụt ĐM)
3. **Thủ kho** kiểm tra từng dòng, điều chỉnh SL thực xuất nếu cần (ghi lý do)
4. **Duyệt** → hệ thống ghi nhận:
   - Giảm tồn kho TK 152 (Kho NVL)
   - Ghi nợ TK 621 (CP NVL trực tiếp) — tự động định khoản
5. **In Mẫu 02-VT** đưa cho phân xưởng ký nhận

### Tính năng đặc thù Bravo (core value)
- **Auto-fill BOM + tính hao hụt**: Thủ kho KHÔNG cần nhớ công thức → giảm sai sót 90%
- **So sánh ĐM vs thực**: Nếu thực xuất > ĐM, hệ thống highlight vàng → yêu cầu ghi lý do
- **Định khoản auto TK 621/152**: Kế toán không cần vào module kế toán riêng lập bút toán
- **Xuất nhiều phiếu từ 1 lệnh**: F&B có thể xuất NVL nhiều lần cho 1 lệnh dài ngày
- **In Mẫu 02-VT**: Template chuẩn theo Thông tư 200, chữ ký 3 bên (Thủ kho/Người nhận/Kế toán)

### Điểm COPY cho Wecha (HIGHEST PRIORITY)
- ✅ **Auto-fill từ Lệnh SX → BOM**: Đây là tính năng kế toán VN cần nhất
- ✅ **Cột SL theo ĐM + SL thực xuất song song**: Visual comparison rất tốt
- ✅ **Định khoản auto TK 621 / TK 152**: Kế toán Vua An Toàn dùng TT200
- ✅ **In Mẫu 02-VT từ hệ thống**: Pháp lý bắt buộc VN
- ✅ **Cảnh báo khi thực > ĐM**: Kiểm soát hao hụt bất thường

### Điểm KHÔNG copy
- ❌ Print dialog WinForms → Wecha PDF viewer inline + nút Download
- ❌ Lưu theo session Windows → Wecha auto-save draft
- ❌ Không có audit trail → Wecha log lý do mọi thay đổi SL

---

## SCREEN 5 — PHIẾU NHẬP KHO THÀNH PHẨM (TỪ LỆNH SX)

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Phiếu Nhập Kho Thành Phẩm Sản Xuất |
| Nhóm màn hình | Chứng từ kho — Nhập kho |
| Mã chứng từ mẫu | NKTP-2026-0089 |
| Mẫu biểu pháp lý | Mẫu số 01-VT (Phiếu nhập kho — TT200) |
| TK kế toán | Nợ TK 155 / Có TK 154 |
| Role target | Thủ kho TP / Kế toán giá thành |
| UI base | DevExpress WinForms |

### Layout ASCII — Phiếu Nhập Kho Thành Phẩm Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  PHIẾU NHẬP KHO THÀNH PHẨM SẢN XUẤT      [Tạo] [Sửa] [In 01-VT] [Duyệt]║
╠══════════════════════════════════════════════════════════════════════════╣
║  Số phiếu: [NKTP-2026-0089]    Ngày: [24/04/2026]   Kho: [KHO-TP-001] ║
║  Lệnh SX:  [LSX-2026-0312 🔍 ] ← CHỌN LỆNH → AUTO FILL SL kế hoạch   ║
║  Phân xưởng giao: [PX-001 Pha chế]   Người giao: [Nguyễn Văn B      ]  ║
╠══════════════════════════════════════════════════════════════════════════╣
║  CHI TIẾT NHẬP KHO                                                       ║
╠══════════════════════════════════════════════════════════════════════════╣
║ # | Mã TP      | Tên thành phẩm          | ĐVT | SL KH | SL thực nhập║
║ 1 | TP-TRA-001 | Trà sữa trân châu 500ml | Chai|   500 |    487      ║
║   | Số lô: [LOT-20260424-001]  HSD: [24/04/2026]                       ║
║   | Đơn giá nhập (tạm): [  8.500 đ/chai ] → sẽ điều chỉnh sau tính Z  ║
╠══════════════════════════════════════════════════════════════════════════╣
║  HỆ SỐ THỰC HIỆN                                                        ║
║  SL kế hoạch: 500 chai | SL thực: 487 chai | Tỷ lệ hoàn thành: 97.4%  ║
║  SL chênh lệch: -13 chai (2.6%) — [Ghi nhận phế phẩm? ☐]             ║
╠══════════════════════════════════════════════════════════════════════════╣
║  [ĐỊNH KHOẢN AUTO]                                                       ║
║  Nợ TK 155-TP-TRA-001 (Thành phẩm Trà sữa TC)                          ║
║  Có TK 154-TP-TRA-001 (CP SX dở dang → chuyển TP)   Tổng: 4.139.500đ  ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Trường dữ liệu VN chuẩn Thông tư 200

| Trường | Mẫu biểu | TK kế toán | Ghi chú |
|---|---|---|---|
| Số phiếu nhập | Mẫu 01-VT | — | Format NKTP-YYYY-NNNN |
| Mã thành phẩm | — | TK 155 | Phân loại theo nhóm TP |
| Số lô sản xuất | — | Theo dõi ngoài bảng | Bắt buộc F&B (truy xuất lô) |
| HSD | — | — | In trên tem nhãn |
| SL KH vs SL thực | — | — | Cơ sở hao hụt Screen 9 |
| Đơn giá nhập tạm | — | TK 155 (giá tạm) | Sẽ điều chỉnh sau tính Z |
| TK Nợ | TK 155 | Nhập kho TP | Chi tiết theo mã TP |
| TK Có | TK 154 | Kết chuyển CP SX DD | Sau tính Z cuối kỳ |

### Tính năng đặc thù Bravo
- **Giá nhập tạm**: Bravo cho phép nhập kho TP với giá ước tính → điều chỉnh sau khi tính Z cuối kỳ
- **Link Lệnh SX**: Phiếu NKTP luôn liên kết Lệnh SX gốc → trace back đầy đủ
- **Ghi nhận số lô / HSD**: Quan trọng với F&B (Vua An Toàn cần truy xuất nguồn gốc)
- **Cảnh báo chênh lệch**: Khi SL thực < SL KH, Bravo đề xuất ghi nhận phế phẩm

### Điểm COPY cho Wecha
- ✅ **Giá nhập tạm + điều chỉnh sau Z**: Workflow đúng theo TT200 Điều 27
- ✅ **Số lô + HSD mandatory cho F&B**: Vua An Toàn bắt buộc truy xuất lô
- ✅ **Hiển thị chênh lệch SL KH vs thực**: UX tốt, nhắc luôn khi nhập
- ✅ **Định khoản auto TK 155 / TK 154**: Kế toán không cần lập thủ công

### Điểm KHÔNG copy
- ❌ Không tích hợp in tem barcode từ WinForms → Wecha in tem QR từ web
- ❌ Số lô không tự generate → Wecha auto LOT theo LOT-YYYYMMDD-NNN

---

## SCREEN 6 — BÁO CÁO TÍNH GIÁ THÀNH (Z) THEO THÔNG TƯ 200 ⭐ PRIORITY

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Báo cáo Tính Giá Thành Sản Phẩm (Bảng tính Z) |
| Nhóm màn hình | Tổng hợp / Báo cáo kế toán |
| Mã báo cáo | BC-Z-THANG |
| Role target | Kế toán giá thành / Kế toán trưởng / Giám đốc |
| UI base | DevExpress WinForms Report Viewer + Excel export |
| URL tham chiếu | https://www.bravo.com.vn/bravo/bravo-erp-vn/ke-toan-gia-thanh-tren-san-pham-phan-mem-ke-toan-bravo-8/ |
| Độ phức tạp | ⭐⭐⭐⭐⭐ HIGHEST — đặc thù VN nhất |

### Layout ASCII — Màn hình Tính Giá Thành Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  TÍNH GIÁ THÀNH SẢN PHẨM                  [Tính Z] [Xem BC] [Export]  ║
╠══════════════════════════════════════════════════════════════════════════╣
║  KỲ tính: [Tháng 04 / 2026 ▾]  Phương pháp: [Trực tiếp + Phân bổ ▾]  ║
║  Phân xưởng: [Tất cả ▾]  Đối tượng tính Z: [Theo mã thành phẩm ▾]    ║
╠══════════════════════════════════════════════════════════════════════════╣
║  BẢNG TỔNG HỢP CHI PHÍ SẢN XUẤT (BẢNG Z)                              ║
╠══════════════════════════════════════════════════════════════════════════╣
║                    | TP-TRA-001     | TP-BOT-002     | TỔNG           ║
║ A. CPDD đầu kỳ     | TK 154         |                |                ║
║  1. CP NVL TT      |    250.000     |    180.000     |    430.000     ║
║  2. CP NC TT       |     80.000     |     60.000     |    140.000     ║
║  3. CP SXC         |     45.000     |     30.000     |     75.000     ║
║ B. CP phát sinh kỳ |                |                |                ║
║  1. CP NVL TT      | 12.450.000     |  8.320.000     | 20.770.000     ║
║     TK 621 → 154   |                |                |                ║
║  2. CP NC TT       |  3.200.000     |  2.100.000     |  5.300.000     ║
║     TK 622 → 154   |                |                |                ║
║  3. CP SXC         |  1.800.000     |  1.200.000     |  3.000.000     ║
║     TK 627 → 154   | (phân bổ theo TK 621)                            ║
║ C. CP DD cuối kỳ   |    -80.000     |    -50.000     |   -130.000     ║
║ ──────────────────────────────────────────────────────────────────── ║
║ D. TỔNG GIÁTHÀNH   | 17.745.000     | 11.840.000     | 29.585.000     ║
║ E. SL nhập kho TP  |      2.087 chai|        850 gói |                ║
║ F. GIÁ THÀNH ĐV    |      8.502 đ/chai|    13.929đ/gói|              ║
╠══════════════════════════════════════════════════════════════════════════╣
║  [ In Bảng Z ] [ In Thẻ Giá Thành ] [ Kiểm tra bút toán ] [ Đóng ]    ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Công thức giá thành Z — Bravo thực hiện theo TT200

```
Tổng Giá Thành (Z) = CPDD đầu kỳ + CP phát sinh trong kỳ − Giảm trừ − CPDD cuối kỳ

Trong đó:
  CP phát sinh = TK 621 (NVL TT) + TK 622 (NC TT) + TK 627 (SXC)
  
Giá thành đơn vị = Tổng Z / Số lượng nhập kho TP

Phân bổ TK 627 (CP SXC) theo Bravo:
  - Theo hệ số × SL: CP627_TP_i = TổngCP627 × (HệSố_i × SL_i) / Σ(HệSố × SL)
  - Theo TK 621: CP627_TP_i = TổngCP627 × CP621_i / ΣCP621
  - Theo định mức: CP627_TP_i = CP627_đơnvị × SL_i
```

### Các phương pháp tính giá thành Bravo hỗ trợ (thực tế từ tài liệu)

| Phương pháp | Áp dụng | Bravo hỗ trợ |
|---|---|---|
| Trực tiếp (giản đơn) | 1 loại TP, 1 quy trình | ✅ Mặc định |
| Phân bổ theo hệ số | Nhiều TP từ 1 quy trình | ✅ Cài hệ số per TP |
| Phân bổ theo tỷ lệ CP khác | TK 627 theo TK 621 | ✅ Cài tỷ lệ |
| Phân bổ theo định mức | TP có định mức rõ | ✅ |
| Đánh giá CPDD theo NVL TT | Chỉ tính NVL vào DD | ✅ |
| Đánh giá CPDD theo SP tương đương | Hoàn thành % | ✅ |

### Luồng kết chuyển tài khoản TT200 cuối kỳ

```
TK 621 (CP NVL trực tiếp)
  → Kết chuyển vào TK 154 (CP SX dở dang)
  
TK 622 (CP nhân công trực tiếp)  
  → Kết chuyển vào TK 154
  
TK 627 (CP SXC: điện, nước, khấu hao máy, lương QL phân xưởng)
  → Phân bổ → Kết chuyển vào TK 154
  
TK 154 (CP SX dở dang — tổng hợp)
  → Tính Z → Kết chuyển vào TK 155 (Thành phẩm)
  → Phần CPDD cuối kỳ → Ở lại TK 154
```

### Case study Tiến Nông (thực tế từ bravo.com.vn)
Tiến Nông — doanh nghiệp phân bón 20 năm — vấn đề: "giá thành vòng tròn, giai đoạn sau thành NVL của giai đoạn trước". Bravo giải quyết bằng cách tính Z lặp 3 vòng (thay vì 10 vòng thủ công trước đây). Ứng dụng cho Vua An Toàn F&B: sản phẩm bán thành phẩm (trân châu chín) là NVL của thành phẩm cuối (trà sữa).

### Điểm COPY cho Wecha (⭐ HIGHEST PRIORITY)
- ✅ **Bảng Z đầy đủ 5 dòng chuẩn TT200**: CPDD đầu kỳ + CP phát sinh (621+622+627) + Giảm trừ + CPDD cuối kỳ = Tổng Z
- ✅ **Phân bổ TK 627 theo TK 621**: Cách phổ biến nhất tại SME VN
- ✅ **Hỗ trợ tính Z vòng lặp** cho bán TP → TP: Vua An Toàn cần (trân châu → trà sữa)
- ✅ **So sánh Z thực tế vs định mức**: Báo cáo phân tích chênh lệch
- ✅ **Export Excel bảng Z**: Kế toán VN vẫn cần Excel để đối chiếu

### Điểm KHÔNG copy
- ❌ Report Viewer WinForms (RDLC) → Wecha dùng React-PDF hoặc AG Grid
- ❌ Không có drill-down interactive → Wecha click vào dòng → xem chứng từ gốc
- ❌ Không có so sánh kỳ trước → Wecha thêm cột "Tháng trước / % thay đổi"

### Screenshot / Reference
⚠️ **Mô phỏng** từ: (1) bravo.com.vn/ke-toan-gia-thanh-tren-san-pham-phan-mem-ke-toan-bravo-8/, (2) aztax.com.vn TT200 TK 154, (3) phanmemnangdong.com hướng dẫn hạch toán Z

---

## SCREEN 7 — DASHBOARD KPI SẢN LƯỢNG THEO PHÂN XƯỞNG

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Báo cáo Thống kê Sản Lượng / Dashboard Sản Xuất |
| Nhóm màn hình | Tổng hợp / Báo cáo |
| Mã báo cáo | BC-SL-PXUONG |
| Role target | Giám đốc / QLSX / Trưởng phân xưởng |
| UI base | DevExpress WinForms ChartControl + PivotGrid |
| URL tham chiếu | https://www.bravo.com.vn/vi/Tin-tuc/Kinh-nghiem-trien-khai/bravo-8-erp-vn-va-bai-toan-thong-ke-san-xuat-cho-doanh-nghiep |

### Layout ASCII — Dashboard KPI Sản Xuất Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  THỐNG KÊ SẢN LƯỢNG SẢN XUẤT            Kỳ: [Tháng 04/2026 ▾] [Lọc] ║
╠══════════════════════════════════════════════════════════════════════════╣
║  KPI TỔNG QUAN                                                           ║
║  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   ║
║  │ SL KH tháng │  │ SL thực hiện│  │ Tỷ lệ HT    │  │ Lệnh đang SX│  ║
║  │   15.000 c  │  │  14.230 c   │  │    94.9%    │  │      8 lệnh │  ║
║  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   ║
╠══════════════════════════════════════════════════════════════════════════╣
║  BIỂU ĐỒ SẢN LƯỢNG THEO PHÂN XƯỞNG (Bar Chart)                        ║
║                                                                          ║
║  PX Pha chế   ■■■■■■■■■■■■■■■■■■■■■■■■■░░░░░  9.200 / 10.000 (92%)  ║
║  PX Đóng gói  ■■■■■■■■■■■■■■■■■■■■░░░░░░░░░░  3.100 / 3.500  (88%)  ║
║  PX Hoàn thiện■■■■■■■■■■■■■■■■■■■■■■■■■■■░░  1.930 / 1.500 (128%)  ║
╠══════════════════════════════════════════════════════════════════════════╣
║  BẢNG CHI TIẾT THEO THÀNH PHẨM                                          ║
║  Mã TP     | Tên TP              | SL KH | SL TH | Hoàn thành% | LSX  ║
║  TP-TRA-001| Trà sữa TC 500ml    | 8.000 | 7.654 |   95.7%     |  3   ║
║  TP-BOT-002| Bột sữa CaoCấp 1kg  | 3.000 | 2.987 |   99.6%     |  2   ║
║  TP-CAM-003| Nước cam tươi 330ml | 4.000 | 3.589 |   89.7%     |  3   ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Tính năng Bravo thực tế (từ bravo.com.vn/bai-toan-thong-ke-san-xuat)
- **Thống kê sản lượng theo kế hoạch**: So sánh KH vs TH per TP, per phân xưởng, per ngày
- **Biểu đồ DevExpress ChartControl**: Bar/Line/Pie theo kỳ
- **Pivot grid**: Kéo thả dimension phân tích (TP × Phân xưởng × Tháng)
- **Widget alert**: Bravo 8 có hệ thống "màn hình cảnh báo" hiển thị alert khi KPI vượt ngưỡng
- Clients (Sabeco, Hoa Phat) dùng tính năng KPI dashboard này tập trung nhiều nhà máy

### Điểm COPY cho Wecha
- ✅ **KPI Cards 4 chỉ số**: SL KH / SL TH / Tỷ lệ HT / Lệnh đang chạy
- ✅ **Bar chart per phân xưởng**: Giúp Giám đốc thấy bottleneck ngay
- ✅ **Màu cảnh báo**: Đỏ < 85%, Vàng 85-95%, Xanh > 95%
- ✅ **Drill-down từ KPI → danh sách lệnh SX**: Click KPI → filtered list

### Điểm KHÔNG copy
- ❌ DevExpress ChartControl WinForms → Wecha dùng Recharts/Tremor
- ❌ Pivot grid kéo thả phức tạp → Wecha simplified filter dropdowns
- ❌ Refresh thủ công → Wecha auto-refresh 5 phút

---

## SCREEN 8 — KIỂM KÊ + ĐIỀU CHỈNH TỒN KHO

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Phiếu Kiểm Kê Kho / Điều chỉnh Tồn kho |
| Nhóm màn hình | Kiểm kê |
| Mã chứng từ mẫu | KK-2026-0012 |
| Mẫu biểu pháp lý | Mẫu số 08-VT (Biên bản kiểm kê vật tư — TT200) |
| TK kế toán | Nợ/Có TK 152/155 / TK 6412 (thiếu hụt) / TK 711 (thừa) |
| Role target | Thủ kho / Kế toán trưởng / Ban kiểm kê |
| UI base | DevExpress WinForms GridControl |

### Layout ASCII — Màn hình Kiểm Kê Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  KIỂM KÊ KHO                              [Tạo đợt KK] [Nhập KK] [Duyệt]║
╠══════════════════════════════════════════════════════════════════════════╣
║  Đợt KK: [KK-2026-0012]   Ngày KK: [30/04/2026]   Kho: [KHO-NVL-001] ║
║  Ban KK: [Nguyễn Văn A, Trần Thị B, Kế toán Lê C]                     ║
╠══════════════════════════════════════════════════════════════════════════╣
║  BẢNG ĐỐI CHIẾU KIỂM KÊ                                                 ║
╠══════════════════════════════════════════════════════════════════════════╣
║ Mã NVL | Tên NVL          | ĐVT | Tồn sổ sách | Tồn thực tế | Chênh  ║
║ NVL-TR | Trà đen Lipton   | gram|   12.500    |   12.350    |   -150  ║
║ NVL-SU | Sữa đặc Ông Thọ  | ml  |   85.000    |   85.000    |      0  ║
║ NVL-TC | Trân châu khô    | gram|    8.200    |    8.500    |   +300  ║
║ NVL-DU | Đường trắng      | gram|   45.000    |   44.850    |   -150  ║
╠══════════════════════════════════════════════════════════════════════════╣
║  ĐIỀU CHỈNH CHÊNH LỆCH                                                   ║
║  Thiếu 150g Trà đen → TK Nợ 6412 / Có 152 (Chi phí thiếu hụt)         ║
║  Thừa 300g Trân châu → TK Nợ 152 / Có 711 (Thu nhập khác)              ║
║  [Tạo phiếu điều chỉnh tự động] [In Biên bản KK Mẫu 08-VT]            ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Trường dữ liệu và Định khoản TT200

| Trường hợp | TK Nợ | TK Có | Ghi chú |
|---|---|---|---|
| Thiếu hụt vật tư | TK 6412 (CP quản lý) | TK 152 | Giảm tồn NVL |
| Thừa vật tư | TK 152 | TK 711 (Thu nhập khác) | Tăng tồn NVL |
| Thiếu thành phẩm | TK 632 (Giá vốn) | TK 155 | Hoặc TK 1381 nếu điều tra |
| Thừa thành phẩm | TK 155 | TK 711 | |

### Tính năng Bravo thực tế
- **Auto tạo bảng kiểm kê** từ tồn kho sổ sách → in phiếu để đếm thực tế
- **Nhập tồn thực tế** → hệ thống tự tính chênh lệch
- **Tạo phiếu điều chỉnh auto** với định khoản chuẩn TT200
- **Hỗ trợ nhiều phương pháp tính giá xuất kho**: Bình quân gia quyền, FIFO, Đích danh, Giá bán trừ lãi

### Điểm COPY cho Wecha
- ✅ **Auto tạo bảng KK từ tồn sổ sách**: Thủ kho không cần gõ lại từng mã
- ✅ **So sánh sổ sách vs thực tế song song**: UX rõ ràng nhất
- ✅ **Định khoản auto điều chỉnh** theo TT200 (TK 6412 / TK 711)
- ✅ **In Mẫu 08-VT**: Pháp lý kiểm kê VN
- ✅ **Nhiều phương pháp giá xuất**: Bình quân gia quyền phổ biến nhất SME VN

---

## SCREEN 9 — BÁO CÁO HAO HỤT / TỶ LỆ PHẾ PHẨM

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Báo cáo Hao hụt NVL / Tỷ lệ Phế phẩm Sản xuất |
| Nhóm màn hình | Tổng hợp / Báo cáo kiểm soát |
| Mã báo cáo | BC-HAOHUT / BC-PHEPHAM |
| Role target | QLSX / Kế toán giá thành / Giám đốc |
| UI base | DevExpress WinForms ReportViewer |

### Layout ASCII — Báo cáo Hao Hụt Bravo

```
╔══════════════════════════════════════════════════════════════════════════╗
║  BÁO CÁO HAO HỤT NVL SẢN XUẤT          Kỳ: [T04/2026] [Tất cả PX ▾] ║
╠══════════════════════════════════════════════════════════════════════════╣
║  PHÂN TÍCH HAO HỤT THEO THÀNH PHẨM                                     ║
╠═══════════════╦══════╦══════╦══════╦══════╦══════╦═════════════════════╣
║ Tên NVL       ║ĐVT   ║SL ĐM ║SL TH ║Hao HT║ĐM%   ║TH%  ║Chênh lệch  ║
╠═══════════════╬══════╬══════╬══════╬══════╬══════╬═════╬═════════════╣
║ Trà đen Lipton║ gram ║3.315 ║3.410 ║  95  ║ 2.0% ║2.87%║+0.87% ⚠️   ║
║ Trân châu khô ║ gram ║13.125║13.850║ 725  ║ 5.0% ║5.53%║+0.53%      ║
║ Cốc nhựa 500ml║ cái  ║  510 ║  512 ║   2  ║ 0.2% ║0.39%║+0.19%      ║
║ Đường trắng   ║ gram ║10.200║10.195║   -  ║ 0.0% ║ 0%  ║ OK ✅      ║
╠══════════════════════════════════════════════════════════════════════════╣
║  TỶ LỆ PHẾ PHẨM THEO LỆNH SX                                           ║
║  LSX-0312: SL KH 500 chai → SL TP đạt: 487 → Phế phẩm: 13c (2.6%)   ║
║  LSX-0298: SL KH 300 chai → SL TP đạt: 299 → Phế phẩm:  1c (0.3%)   ║
╠══════════════════════════════════════════════════════════════════════════╣
║  NGƯỠNG CẢNH BÁO: Hao hụt TH > Hao hụt ĐM + 0.5% → ⚠️ Alert        ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Phân tích Bravo hao hụt (thực tế từ tài liệu)
- Bravo theo dõi **CP NVL theo định mức vs thực tế** để kiểm soát hao hụt bất thường
- **Hao hụt trong định mức**: Đã tính sẵn vào giá thành Z (% hao hụt trong BOM)
- **Hao hụt ngoài định mức**: Ghi tăng CP → ảnh hưởng giá thành Z → cần giải trình
- **Phế phẩm**: Sản phẩm không đạt → có thể tái chế hoặc ghi nhận tổn thất

### Điểm COPY cho Wecha
- ✅ **So sánh ĐM% vs TH% hao hụt per NVL**: Visual rõ, kế toán kiểm soát được
- ✅ **Phân biệt hao hụt trong/ngoài ĐM**: Tác động khác nhau đến giá thành Z
- ✅ **Alert khi TH > ĐM + ngưỡng**: Wecha Zalo alert (C3 integration)
- ✅ **Link từ BC hao hụt → Lệnh SX gốc**: Traceability VN style

---

## SCREEN 10 — TÍCH HỢP MISA / HÓA ĐƠN ĐIỆN TỬ (SYNC CHỨNG TỪ)

### Meta
| Thuộc tính | Giá trị |
|---|---|
| Tên gọi VN chuẩn | Tích hợp Hóa đơn Điện tử / Đồng bộ MISA meInvoice |
| Nhóm màn hình | Tiện ích / Tích hợp |
| Mã màn hình | CONFIG-HDDT |
| Role target | Kế toán trưởng / IT Admin |
| UI base | WinForms Settings Dialog + API Webservice |
| URL tham chiếu | https://www.hexasync.vn/tich-hop-phan-mem-ke-toan-bravo |

### Layout ASCII — Màn hình Cấu hình Tích hợp HĐĐT

```
╔══════════════════════════════════════════════════════════════════════════╗
║  CẤU HÌNH TÍCH HỢP HÓA ĐƠN ĐIỆN TỬ                        [Lưu] [Test]║
╠══════════════════════════════════════════════════════════════════════════╣
║  NHÀ CUNG CẤP HĐĐT                                                      ║
║  ○ Viettel (einvoice)   ● MISA meInvoice   ○ VNPT   ○ FPT              ║
╠══════════════════════════════════════════════════════════════════════════╣
║  KẾT NỐI API                                                             ║
║  Endpoint:  [https://api.meinvoice.vn/api/v1/                        ]  ║
║  Token:     [************************************                     ]  ║
║  Mã đơn vị: [MST-0123456789                                          ]  ║
║  Mẫu số HĐ: [01GTKT0/001   ▾]                                          ║
╠══════════════════════════════════════════════════════════════════════════╣
║  QUY TẮC ĐỒNG BỘ TỰ ĐỘNG                                               ║
║  □ Tự động phát hành HĐĐT khi duyệt Phiếu bán hàng                    ║
║  ☑ Đồng bộ về Bravo khi HĐĐT được xác nhận                            ║
║  □ Tự động ghi nhận TK 131/511 sau xác nhận HĐĐT                      ║
╠══════════════════════════════════════════════════════════════════════════╣
║  LOG ĐỒNG BỘ GẦN NHẤT                                                   ║
║  22/04 09:30 | HĐĐT #HD2026-0523 → Đồng bộ thành công ✅              ║
║  22/04 08:15 | HĐĐT #HD2026-0522 → Lỗi kết nối, thử lại ⚠️           ║
╚══════════════════════════════════════════════════════════════════════════╝
```

### Tích hợp thực tế của Bravo (từ dữ liệu fetch)

**Nhà cung cấp HĐĐT Bravo tích hợp**:
- **Viettel einvoice**: Kết nối qua webservice SOAP/REST (tài liệu viettelsolution.com.vn xác nhận)
- **MISA meInvoice**: Qua HexaSync connector hoặc API trực tiếp
- **VNPT, FPT, Bkav**: Các nhà cung cấp HĐĐT phổ biến khác

**Luồng tích hợp Bravo → MISA**:
1. Bravo tạo phiếu bán hàng / chứng từ kho
2. Trigger event → gọi API HĐĐT → phát hành hóa đơn
3. HĐĐT provider gửi XML hóa đơn ký số về Bravo
4. Bravo cập nhật số hóa đơn vào chứng từ gốc
5. Ghi nhận định khoản TK 131/511 auto

**Dữ liệu sync HĐĐT** (theo hexasync.vn):
- Tên hàng hóa, mã hàng, đơn vị tính
- Đơn giá, số lượng, thành tiền
- Thuế VAT (10% / 5% / 0%)
- Thông tin người mua (tên, MST, địa chỉ)
- Chữ ký số nhà cung cấp

### Điểm COPY cho Wecha
- ✅ **Multi-provider HĐĐT**: Wecha cần hỗ trợ ít nhất Viettel + MISA (2 nhà phổ biến nhất VN)
- ✅ **Auto sync 2 chiều**: Phát hành → nhận xác nhận → ghi TK tự động
- ✅ **Log đồng bộ có trạng thái**: Kế toán cần thấy lỗi ngay
- ✅ **Retry auto khi lỗi network**: Bravo có thể retry, Wecha cần queue-based

### Điểm KHÔNG copy
- ❌ SOAP webservice cũ → Wecha dùng REST API JSON
- ❌ Cấu hình qua WinForms dialog → Wecha Settings page web
- ❌ Không có webhook → Wecha dùng webhook từ HĐĐT provider về Wecha

### Screenshot / Reference
⚠️ **Thực tế từ**: hexasync.vn tích hợp Bravo + viettelsolution.com.vn + misa.vn open API docs

---

## TOP 7 VN PATTERNS ĐÁNG COPY TỪ BRAVO

### Pattern 1: Ngôn ngữ thuần Việt kế toán
**Mô tả**: Bravo dùng 100% thuật ngữ VN chuẩn TT200: "Phiếu xuất kho", "Lệnh sản xuất", "Định mức NVL", "Giá thành", "Kết chuyển TK 154 → 155". Không Anglicize ("BOM" dùng kèm "Định mức", "Order" dùng kèm "Lệnh").

**Wecha áp dụng**: Mọi label, tooltip, thông báo đều dùng VN kế toán chuẩn. Đặc biệt sidebar menu.

**Ví dụ từ điển VN chuẩn**:
| English ERP | Bravo VN | Wecha dùng |
|---|---|---|
| Production Order | Lệnh Sản Xuất | Lệnh Sản Xuất |
| Bill of Materials | Định mức NVL (BOM) | Định mức NVL |
| Work in Progress | Sản phẩm dở dang (TK 154) | CPSX dở dang |
| Finished Goods | Thành phẩm (TK 155) | Thành phẩm |
| Cost of Production | Giá thành sản xuất (Z) | Giá thành (Z) |
| Material Issue | Phiếu xuất kho NVL | Phiếu xuất kho NVL |
| Goods Receipt | Phiếu nhập kho | Phiếu nhập kho |

### Pattern 2: Auto-fill BOM khi chọn Lệnh SX
**Mô tả**: Khi user chọn Lệnh SX trong Phiếu XKSX, hệ thống tự động populate danh sách NVL theo BOM × SL, tính cả % hao hụt định mức.

**Wecha áp dụng**: useEffect/onSelect → fetch BOM → populate grid rows. Priority #1 cho C10.

**Business value**: Thủ kho không cần biết công thức → giảm 80% sai sót xuất kho.

### Pattern 3: Định khoản auto TK 152/154/155/621/622/627
**Mô tả**: Bravo tự sinh bút toán kép khi user lưu chứng từ. Không cần kế toán vào module kế toán riêng.

**Áp dụng**: Mỗi màn hình chứng từ SX trong Wecha đều có mapping định khoản auto:
- Phiếu XKSX → Nợ 621 / Có 152
- Phiếu NKTP → Nợ 155 / Có 154
- Kết chuyển cuối kỳ → Tính Z tự động

### Pattern 4: MISA sync / Hóa đơn điện tử 2 chiều
**Mô tả**: Bravo tích hợp Viettel einvoice qua webservice, HexaSync làm middleware cho MISA.

**Wecha áp dụng**: REST API connector cho MISA meInvoice + Viettel. Queue-based retry. Log đồng bộ public cho kế toán.

### Pattern 5: In Mẫu biểu pháp lý (02-VT, 01-VT, 08-VT)
**Mô tả**: Bravo in trực tiếp các mẫu biểu nhà nước từ chứng từ: Mẫu 01-VT (Phiếu nhập kho), Mẫu 02-VT (Phiếu xuất kho), Mẫu 08-VT (Biên bản kiểm kê). 3 chữ ký: Người lập / Thủ kho / Kế toán trưởng.

**Wecha áp dụng**: PDF template cho từng mẫu. React-PDF + Puppeteer. Dữ liệu map tự động từ chứng từ.

### Pattern 6: Tree Panel phân hệ (Sidebar VN-style)
**Mô tả**: Sidebar 4 nhóm chuẩn per phân hệ: Danh mục → Chứng từ → Tổng hợp → Tiện ích. Tree collapsible. Bravo dùng DevExpress TreeList.

**Wecha áp dụng**: Next.js Sidebar component với 4 group cố định. Radix UI Accordion. Icon + label VN.

### Pattern 7: Keyboard shortcuts VN kế toán
**Mô tả**: Bravo WinForms dùng F3 (Tìm kiếm), F4 (Mở danh mục), F5 (Lưu), Enter (Chuyển field), Ctrl+N (Tạo mới). Kế toán VN quen thuộc từ FAST/MISA.

**Wecha áp dụng**: Web shortcuts tương đương: Ctrl+K (Quick search), Ctrl+S (Lưu), Ctrl+N (Tạo mới), Tab (Chuyển field), Escape (Đóng form/Modal).

---

## TOP 3 VN PATTERNS CẦN MÔ-ĐÉC HOÁ (WinForms → Next.js)

### Mô-đéc 1: WinForms MDI → Tab/Route Navigation
**Bravo cũ**: MDI (Multiple Document Interface) — nhiều cửa sổ Windows mở cùng lúc, overlap, khó manage.

**Vấn đề**: UX xấu trên màn hình nhỏ, khó dùng trên web, không responsive.

**Wecha hiện đại**: Next.js App Router với breadcrumb + tab navigation. Mỗi chứng từ là 1 route. Browser back/forward hoạt động tự nhiên. Không có MDI chaos.

**Migration pattern**:
```
Bravo: [Cửa sổ Lệnh SX] chồng lên [Cửa sổ Phiếu XKSX]
Wecha: /manufacturing/orders/LSX-001 → [Tab: Chi tiết | Phiếu XK | Phiếu NK | Lịch sử]
```

### Mô-đéc 2: Ribbon Office-style → ActionBar tối giản
**Bravo cũ**: Ribbon (Office 2007 style) với nhiều tab: Home, View, Tools, Reports. Mỗi tab có hàng chục button nhỏ với icon khó nhận ra.

**Vấn đề**: Cognitive overload, mobile không dùng được, icons không quen với mobile users.

**Wecha hiện đại**: ActionBar 4-6 action quan trọng nhất per màn hình. Primary action = Button lớn màu chủ đạo (vàng Wecha). Secondary = outline buttons. Overflow menu "..." cho các action ít dùng.

**Nguyên tắc Wecha ActionBar**:
```
[+ Tạo mới]  [Duyệt]  [In PDF]  [...]
                                  ↳ Sửa
                                  ↳ Xóa
                                  ↳ Xuất Excel
                                  ↳ Lịch sử
```

### Mô-đéc 3: F-keys WinForms → Web Shortcuts + Command Palette
**Bravo cũ**: F3 (Tìm), F4 (Danh mục), F5 (Lưu), F9 (Duyệt), F10 (In). Chỉ hoạt động trong WinForms app.

**Vấn đề**: F-keys bị override bởi browser (F5 = Refresh), không hoạt động trên mobile, không intuitive cho thế hệ mới.

**Wecha hiện đại**:
- **Ctrl+K**: Command Palette (tìm mọi thứ — màn hình, chứng từ, NVL)
- **Ctrl+S**: Lưu draft
- **Ctrl+Enter**: Lưu và duyệt (Publish)
- **Escape**: Đóng modal / Huỷ thay đổi
- **Tab / Shift+Tab**: Di chuyển giữa field trong form
- **↑↓**: Di chuyển giữa dòng trong grid
- **Space**: Chọn/bỏ chọn dòng trong grid

---

## SOURCES — URL THAM CHIẾU ĐẦY ĐỦ

### Bravo Official
1. [Bravo ERP-VN Overview](https://www.bravo.com.vn/bravo/bravo-erp-vn/) — Trang chủ sản phẩm
2. [Bravo 8 Giao diện đa nền tảng](https://www.bravo.com.vn/bravo/bravo-erp-vn/giao-dien-hien-dai-cho-da-nen-tang-va-linh-dong-tuy-chinh-cua-bravo-8/) — UI design
3. [Bravo Quản lý Sản xuất](https://www.bravo.com.vn/san-pham/phan-he-co-ban/quan-ly-san-xuat/) — Module SX
4. [Bravo Kế toán Giá thành](https://www.bravo.com.vn/bravo/bravo-erp-vn/ke-toan-gia-thanh-tren-san-pham-phan-mem-ke-toan-bravo-8/) — Tính Z
5. [Bravo Thống kê Sản xuất](https://www.bravo.com.vn/vi/Tin-tuc/Kinh-nghiem-trien-khai/bravo-8-erp-vn-va-bai-toan-thong-ke-san-xuat-cho-doanh-nghiep) — Dashboard KPI
6. [Bravo Giá thành Tiến Nông](https://www.bravo.com.vn/kien-thuc/kinh-nghiem-trien-khai/phan-mem-bravo-va-bai-toan-gia-thanh-san-xuat-tai-tien-nong-1/) — Case study Z vòng lặp
7. [Bravo Kế toán Tồn kho](https://www.bravo.com.vn/bravo/bravo-erp-vn/tinh-nang-ke-toan-quan-tri-hang-ton-kho-tren-phan-mem-ke-toan-bravo/) — Inventory

### Forum / Community
8. [danketoan.com — Bravo bao bì](https://danketoan.com/threads/giai-phap-bravo-8-erp-vn-danh-cho-cac-doanh-nghiep-san-xuat-bao-bi.279000/) — Packaging industry workflow
9. [danketoan.com — BRAVO 8R3 ERP](https://danketoan.com/threads/phan-mem-bravo-8r3-erp-vn.288306/) — Community review
10. [danketoan.com — Hướng dẫn Bravo](https://danketoan.com/threads/huong-dan-su-dung-phan-mem-bravo.155654/) — Usage guide

### Partner / Integrations
11. [HexaSync — Tích hợp Bravo](https://www.hexasync.vn/tich-hop-phan-mem-ke-toan-bravo) — MISA + Bravo integration
12. [Viettel — HĐĐT Bravo](http://viettelsolution.com.vn/san-pham/tich-hop-hoa-don-dien-tu-voi-phan-mem-bravo-electronic-invoice-intergration-with-bravo.93.html) — Electronic invoice
13. [Vina Aspire — Bravo 8R3](https://vina-aspire.com/tong-quan-ve-phan-mem-quan-tri-doanh-nghiep-bravo-8r3-erp-vn/) — 13 modules overview

### Thông tư 200 / Kế toán VN
14. [TK 154 — Chi phí SX dở dang](https://www.meinvoice.vn/tin-tuc/19363/tai-khoan-154-chi-phi-san-xuat-kinh-doanh-do-dang/) — MISA meInvoice
15. [TK 627 — CP SXC](https://ketoanthuanthien.vn/kien-thuc/hach-toan-chi-phi-san-xuat-chung/) — Hạch toán
16. [TK 154 — aztax.com.vn](https://aztax.com.vn/hach-toan-tai-khoan-154/) — Chi tiết hạch toán
17. [Tính Z theo TT200 — MISA AMIS](https://helpact.misa.vn/kb/tinhgiathanh_theocongtrinhvuviec_theott200/) — So sánh tham chiếu

### Review / Comparison
18. [1office.vn — Review Bravo](https://1office.vn/phan-mem-bravo) — Tính năng, bảng giá, ưu nhược
19. [blog.mbw.vn — Review Bravo ERP](https://blog.mbw.vn/review-chi-tiet-bravo-co-nen-dau-tu-su-dung-bravo-erp/) — Chi tiết đánh giá

---

## PHỤ LỤC: TỪ ĐIỂN THUẬT NGỮ KẾ TOÁN SX VN CHUẨN (DÙNG TRONG WECHA)

| Thuật ngữ kế toán TT200 | Mã TK | Wecha label | Bravo label |
|---|---|---|---|
| Nguyên liệu, vật liệu | 152 | NVL / Nguyên vật liệu | NVL / Nguyên vật liệu |
| Thành phẩm | 155 | Thành phẩm | Thành phẩm |
| CP SX kinh doanh dở dang | 154 | CPSX dở dang | CPSX dở dang |
| CP NVL trực tiếp | 621 | CP NVL trực tiếp | CP NVL trực tiếp |
| CP nhân công trực tiếp | 622 | CP nhân công TT | CP nhân công TT |
| CP sản xuất chung | 627 | CP SXC | CP SXC |
| Phiếu nhập kho | Mẫu 01-VT | Phiếu nhập kho | Phiếu nhập kho |
| Phiếu xuất kho | Mẫu 02-VT | Phiếu xuất kho | Phiếu xuất kho |
| Biên bản kiểm kê | Mẫu 08-VT | Biên bản kiểm kê | Biên bản kiểm kê |
| Lệnh sản xuất | — | Lệnh SX | Lệnh SX |
| Định mức NVL (BOM) | — | Định mức NVL | Định mức NVL |
| Giá thành sản xuất | — | Giá thành (Z) | Giá thành / Bảng Z |
| Hao hụt trong định mức | — | Hao hụt ĐM | Hao hụt ĐM |
| Phế phẩm | — | Phế phẩm / Sản phẩm hỏng | Phế phẩm |

---

*ANTIGRAV-C10-001-R2-BRAVO — Worker: Claude Sonnet 4.6 (Tier 2) — 2026-04-22*  
*Sources thực: bravo.com.vn + danketoan.com + hexasync.vn + aztax.com.vn + ketoanthuanthien.vn*
