# Đề xuất hệ thống + UI Catalog Lifecycle Control

**Ngày**: 2026-04-25
**Mục đích**: Letri review & duyệt TRƯỚC khi C10 code

---

## 1. SUY NGHĨ HỆ THỐNG (kiến trúc)

### Vai trò module
Catalog là **bảng chỉ huy** mọi nơi:

```
                ┌──────────────────────┐
                │  CATALOG (1 module)  │  ← C10 quản lý ở đây
                │  - SP / NVL / Khoá   │
                │  - Còn bán? Còn SX?  │
                │  - Từ ngày? Đến ngày?│
                │  - NCC nào? Kho nào? │
                └─────────┬────────────┘
                          │
        ┌───────────┬─────┼─────┬───────────┬───────────┐
        ▼           ▼     ▼     ▼           ▼           ▼
   POS Bán hàng  Nhập kho  Lệnh SX  Đặt NCC  Đăng ký  ...
   (sale)      (purchase) (production)      khoá học
                                           (teaching)
```

→ Mỗi nơi giao dịch: **bắt buộc kiểm tra catalog**. Nếu Letri tắt cờ "còn bán" → POS không thấy hàng đó nữa, không lên đơn được. Nếu tắt cờ "còn nhập" → kho từ chối.

### 8 nhóm hàng hoá
1. Nguyên liệu sản xuất
2. Hàng hoá VAT — SX/PP độc quyền
3. Hàng hoá VAT — Thương mại
4. Máy móc VAT — SX/PP độc quyền
5. Máy móc VAT — Thương mại
6. Dụng cụ VAT — SX/PP độc quyền
7. Dụng cụ VAT — Thương mại
8. Bao bì
+ 9. Khoá học (đã có)

### 4 cờ vòng đời mỗi item
- ✅ **Còn bán** (POS / đơn online thấy)
- ✅ **Còn sản xuất** (lệnh SX dùng được)
- ✅ **Còn dạy** (chỉ khoá học)
- ✅ **Còn mua** (đặt NCC + nhập kho)

### 2 ngày kiểm soát
- **Ngày bắt đầu hiệu lực** (ví dụ tới 1/5/2026 mới bán)
- **Ngày dừng** (sau ngày này lập tức cấm)

---

## 2. UI ĐỀ XUẤT — 3 MÀN CHÍNH

### Màn 1: Danh sách Catalog `/admin/catalog`

```
┌─────────────────────────────────────────────────────────────────┐
│ 📦 Catalog hàng hoá                          [+ Thêm hàng hoá]  │
│ Quản lý vòng đời sản phẩm — bán / SX / dạy / mua                │
├─────────────────────────────────────────────────────────────────┤
│ FILTER:                                                         │
│ [Tất cả ▼] [Đang bán ✓] [Sắp ngừng] [Đã ngừng] [Chưa hiệu lực] │
│                                                                 │
│ NHÓM:                                                           │
│ [Tất cả] [NVL SX] [Hàng VAT SX] [Hàng VAT TM] [Máy SX]         │
│ [Máy TM] [Dụng cụ SX] [Dụng cụ TM] [Bao bì] [Khoá học]         │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐  │
│ │ 🛢 Trà Olong│ │ 🛢 Cà phê   │ │ 📦 Syrup    │ │ ⚙ Máy ép  │  │
│ │   Premium   │ │  Arabica    │ │   Đào Piura │ │   trà     │  │
│ │             │ │             │ │             │ │           │  │
│ │ NVL SX      │ │ Hàng VAT SX │ │ Hàng VAT TM │ │ Máy SX    │  │
│ │ 🟢 Đang bán │ │ 🟡 Sắp ngừng│ │ 🟢 Đang bán │ │ 🔴 Đã ngừng│ │
│ │ 18.000đ/kg  │ │ 250.000đ/kg │ │ 85.000đ/L   │ │ 45.000.000│  │
│ │ NCC: 3      │ │ NCC: 1      │ │ Kho: 4      │ │ Kho: 1    │  │
│ │ Tồn: 280kg  │ │ Tồn: 45kg   │ │ Tồn: 320L   │ │ Tồn: 0    │  │
│ │ → Chi tiết  │ │ → Chi tiết  │ │ → Chi tiết  │ │ → Chi tiết│  │
│ └─────────────┘ └─────────────┘ └─────────────┘ └───────────┘  │
│                                                                 │
│ (grid 4 cột × N hàng, scroll)                                  │
└─────────────────────────────────────────────────────────────────┘
```

**Đặc điểm**:
- Card nền kính đen (Cổ Kính Hiện Đại)
- Badge trạng thái màu rõ:
  - 🟢 xanh — Đang bán
  - 🟡 vàng — Sắp ngừng (≤30 ngày tới ngày dừng)
  - 🔴 đỏ — Đã ngừng
  - ⚪ xám — Chưa hiệu lực
- Click card → mở màn 2 (chi tiết)

---

### Màn 2: Chi tiết + Edit `/admin/catalog/[id]`

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Catalog / Trà Olong Premium              [Lưu] [Ngừng kinh doanh] │
├─────────────────────────────────────────────────────────────────┤
│ ┌─── THÔNG TIN CƠ BẢN ────────────────────────────────────────┐│
│ │ Mã SKU:     OLONG-500     │ Tên:  Trà Olong Premium       ││
│ │ Nhóm:       [NVL SX ▼]    │ Đơn vị: kg                    ││
│ │ Đơn giá:    18.000đ        │ Hạn dùng: 24 tháng           ││
│ │ Mô tả:      ...                                             ││
│ └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│ ┌─── VÒNG ĐỜI ─────────────────────────────────────────────────┐│
│ │  ☑ Còn bán          ☑ Còn mua                                ││
│ │  ☐ Còn sản xuất     ☐ Còn dạy (KHÔNG áp dụng)               ││
│ │                                                               ││
│ │  Hiệu lực từ:  [📅 25/04/2026]  Dừng từ:  [📅 ___________]  ││
│ │  Lý do (nếu ngừng): [textarea]                               ││
│ │                                                               ││
│ │  💡 Khi anh tích "Dừng" + chọn ngày → từ ngày đó:            ││
│ │     • POS không hiện hàng này                                ││
│ │     • Kho từ chối nhập mã này                                ││
│ │     • Đặt NCC không thấy hàng này                            ││
│ │     • Lệnh SX không cho dùng                                 ││
│ └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│ ┌─── TAB: NCC ĐƯỢC PHÉP MUA ─────────────────────────────────┐ │
│ │ [+ Thêm NCC]                                                ││
│ │ ┌──────────────────────────────────────────────────────────┐│
│ │ │ Trà Phú Sỹ      | 18.000đ/kg | 5 ngày | ⭐ Ưu tiên | [×]│││
│ │ │ Hướng Đi        | 17.500đ/kg | 3 ngày |          | [×] │││
│ │ │ MQ Trading      | 19.200đ/kg | 7 ngày |          | [×] │││
│ │ └──────────────────────────────────────────────────────────┘││
│ │ Chỉ những NCC này mới được tạo PO mua hàng này              ││
│ └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│ ┌─── TAB: KHO ĐƯỢC PHÉP NHẬP ────────────────────────────────┐ │
│ │ [+ Thêm Kho]                                                ││
│ │ ┌──────────────────────────────────────────────────────────┐│
│ │ │ Kho NVL Bà Điểm | min: 100 | max: 500 | ⭐ Mặc định | [×]│││
│ │ │ Kho NVL HCM     | min: 50  | max: 200 |             | [×]│││
│ │ └──────────────────────────────────────────────────────────┘││
│ │ Hàng này chỉ nhập vào những kho liệt kê                     ││
│ └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│ ┌─── LỊCH SỬ THAY ĐỔI ───────────────────────────────────────┐ │
│ │ • 25/04/2026 14:32 — Letri tạo, set "Còn bán" + "Còn mua"  ││
│ │ • 24/04/2026 10:15 — System seed từ Excel SafeKing 2025    ││
│ └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

**Đặc điểm**:
- Form dạng card kính có 4 section
- Toggle 4 cờ rõ ràng + checkbox style
- Date picker đẹp + hint text giải thích hậu quả
- 2 tab "NCC" và "Kho" để gán
- Lịch sử thay đổi cuối trang (audit trail)

---

### Màn 3: Form thêm mới `/admin/catalog/new`

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Quay lại  ·  Thêm hàng hoá vào Catalog                       │
├─────────────────────────────────────────────────────────────────┤
│ Bước 1: CHỌN NHÓM                                               │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│ │ 🛢 NVL SX│ │ 📦 VAT SX│ │ 📦 VAT TM│ │ ⚙ Máy SX│            │
│ │  ✓ chọn  │ │          │ │          │ │          │            │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘            │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │
│ │ ⚙ Máy TM │ │ 🛠 DC SX │ │ 🛠 DC TM │ │ 🎁 Bao bì│            │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘            │
│                                                                 │
│ Bước 2: THÔNG TIN                                               │
│   Mã SKU:    [_____________]                                   │
│   Tên:       [_____________]                                   │
│   Đơn vị:    [kg ▼]                                            │
│   Đơn giá:   [_____________]                                   │
│                                                                 │
│ Bước 3: VÒNG ĐỜI                                                │
│   ☑ Còn bán  ☐ Còn SX  ☐ Còn dạy  ☑ Còn mua                  │
│   Hiệu lực: [📅 25/04/2026]                                    │
│   (Có thể bỏ qua "Dừng" — set sau khi cần)                    │
│                                                                 │
│ Bước 4 (TUỲ CHỌN): NCC + KHO                                    │
│   (Có thể bỏ qua, edit sau)                                    │
│                                                                 │
│              [Huỷ]  [Lưu nháp]  [Lưu + Kích hoạt]              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. INTEGRATION — Sau khi có Catalog

### Khi POS mở màn bán hàng:
- Gọi `GET /catalog?category=GOODS_VAT_TRADING&active=true&date=now`
- Chỉ list hàng có `is_for_sale=true` + `discontinued_at` chưa qua
- Nếu Letri vừa tắt 1 hàng → POS REFRESH thấy mất ngay

### Khi nhập kho:
- User chọn hàng → POST stock-document
- BE call `CatalogService.checkActive(productId, 'purchase', now)`
- Fail → reject 400: "Hàng X không cho nhập do đã ngừng từ Y" / "Chưa hiệu lực, từ Z"

### Khi tạo PO đặt NCC:
- Hàng + NCC → check NCC có trong `product_allowed_suppliers`
- Nếu không có → cảnh báo "NCC X không phải NCC được phép cho hàng Y" + buộc xác nhận

### Khi đăng ký khoá học:
- Khoá → check `is_for_teaching` + `discontinued_at`
- Fail → "Khoá X đã ngừng dạy"

---

## 4. RỦI RO + MITIGATE

| Rủi ro | Mitigate |
|--------|----------|
| Letri tắt nhầm 1 cờ → POS mất hàng → kế toán hoang mang | UI confirm 2 lần + lý do bắt buộc + báo trước 7 ngày qua chuông |
| Validation guard chậm khi POS list 100+ items | Cache `checkActive` 60s + index DB |
| Cũ chưa migrate → 1000+ products thiếu category | Default "OTHER" + script seed phân loại theo SKU prefix |
| Đặt PO cho NCC ngoài whitelist trường hợp khẩn | Cảnh báo nhưng KHÔNG hard-block (Phase 1) — có ô "Override với lý do" |
| Tắt "Còn bán" lỡ tay → mất doanh thu | Audit trail + role chỉ Owner/Operations Manager edit được |

---

## 5. PHASE TRIỂN KHAI

### Phase 1 (3-4 ngày — Wave B.5-A): MVP Catalog cơ bản
- 8 nhóm + 4 cờ + 2 ngày
- 11 endpoint BE + 3 route FE + sidebar
- Validation guard ở **stock-documents + orders + manufacturing**
- Seed 156 NVL từ Wave B.4 vào nhóm `MATERIAL_PRODUCTION`

### Phase 2 (2-3 ngày — Wave B.5-B): NCC + Kho whitelist
- 2 bảng M2N + tab quản lý
- Validation đặt PO check NCC whitelist
- Suggested supplier khi nhập kho

### Phase 3 (2 ngày — Wave B.5-C): Audit trail + Notification
- Bảng `catalog_change_log`
- Báo Zalo / email khi có item sắp ngừng
- Dashboard "Hàng sắp ngừng" widget

---

## 6. CÂU HỎI XIN LETRI QUYẾT

1. **Phân quyền chỉnh cờ**: chỉ Owner + Operations Manager edit được, hay cả Warehouse Manager? Em đề xuất chỉ Owner + Operations Manager — tránh nhân viên kho lỡ tắt.

2. **NCC ngoài whitelist** khi tạo PO: hard-block hay cảnh báo cho phép override? Em đề xuất Phase 1 = cảnh báo + override với lý do.

3. **Tự động kết thúc vòng đời theo HSD**: nếu hàng có hạn dùng 24 tháng thì auto set `discontinued_at = sản xuất + 24 tháng`? Phase 2.

4. **Khoá học** có cần cờ "Còn dạy" riêng hay merge vào "Còn bán"? Em đề xuất tách riêng vì có khoá Letri muốn dừng dạy nhưng vẫn bán giáo trình PDF.

5. **Migration timing**: làm song song C10 import NVL/NCC (đang chạy 0054+0055) hay chờ import xong rồi mới migrate 0056-0058?

---

## 7. ETA NẾU ANH DUYỆT

Phase 1 MVP: **3-4 ngày** với 1-2 worker Sonnet song song
- Day 1: Schema + migration + seed (10k token)
- Day 2: BE module catalog + 11 endpoint (25k token)
- Day 3: FE 3 route + sidebar + form (25k token)
- Day 4: Validation guard 3 module + test + deploy (15k token)

---

## ⚠️ Anh gõ

| Gõ | Em làm |
|-----|-------|
| **"DUYỆT UI"** | Em forward proposal này cho C10 + cho code Phase 1 ngay |
| **"SỬA UI X"** | Anh chỉnh chỗ nào, em sửa proposal trước khi gửi C10 |
| **"WIREFRAME HI-FI"** | Em dispatch worker dựng HTML mockup đẹp Cổ Kính Hiện Đại để anh xem trước khi code thật |
| **"CHỜ"** | Em không gửi C10, chờ anh suy nghĩ thêm |
