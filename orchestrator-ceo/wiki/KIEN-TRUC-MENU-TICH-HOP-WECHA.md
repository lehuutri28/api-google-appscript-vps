# 🔌 KIẾN TRÚC MENU TÍCH HỢP — Wecha ERP

**Phiên bản**: v1.2
**Ngày**: 2026-05-21 (v1.0 15/5 18:52 → v1.1 15/5 21:30 → v1.2 21/5 12:00 sau Phase 1+2+3 + 5 URL audit)
**Owner**: C2 Integration
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) v2.4 — sẽ thêm mục 11 "Tích hợp" khi Letri duyệt
**Khu**: NGHIỆP VỤ (cùng cấp Bán hàng / Tài chính / Sản xuất / LMS / KH+Marketing)
**Trạng thái**: DRAFT — chờ Letri duyệt v1.2 (9 câu hỏi Q1-Q9) + ESCALATION 2 CRITICAL bug Phase 3
**Production Audit v1.1**: [`AUDIT-PRODUCTION-INTEGRATION-20260515.md`](../ceos/c2-integration/AUDIT-PRODUCTION-INTEGRATION-20260515.md) — lệch v1.0 ~40-50%
**Production Audit v1.2**: [`AUDIT-PRODUCTION-PHASE-2-5URL-20260521.md`](../ceos/c2-integration/AUDIT-PRODUCTION-PHASE-2-5URL-20260521.md) — lệch v1.1 ~40% (Zone 3 ~50% / Zone 4 ~60% / Zone 5 ~30%)
**Code Review Phase 3**: [`CODE-REVIEW-PHASE-3-W42-20260521.md`](../ceos/c2-integration/CODE-REVIEW-PHASE-3-W42-20260521.md) — 2 CRITICAL + 3 HIGH + 2 MEDIUM + 1 LOW
**ESCALATION**: [`ESCALATION-C2-CRITICAL-BUG-PHASE-3-W42-20260521.md`](../ceos/c2-integration/ESCALATION-C2-CRITICAL-BUG-PHASE-3-W42-20260521.md) — Bug #1 UPDATE all rows block deploy
**Bài học**: Theo luật `feedback_verify_production_before_wiki.md` (Letri ép 21:18 15/5 sau case C4 wiki sai 74%)

---

## 📐 1. NGUYÊN TẮC TỔNG THỂ

1. **Sidebar phụ DỌC** bên trong `/admin/integration/*` (sticky bên trái) — giống LMS Phase 1
2. **6 zone divider** (label uppercase mờ): SÀN TMĐT / THANH TOÁN / VẬN CHUYỂN / HOÁ ĐƠN ĐT / ZALO OA / SMS+EMAIL
3. **MAX 6 zone**, **MAX 8 trang/zone** (hiện 5/5/4/4/4/3)
4. **Mỗi trang có `perm` RBAC + icon mdi + label tiếng Việt**
5. **Header context**: dropdown "Môi trường" (Sandbox / Production) — tránh nhầm test ↔ thật
6. **Brand Crystal Glass**: matcha #4CAF50 + nâu #8B5E3C + vàng #FFC107 + Be Vietnam Pro
7. **KHÔNG duplicate sidebar** — sidebar chính CHỈ 1 entry root "🔌 Mở hệ Tích hợp" → `/admin/integration`. 25 entry chi tiết NẰM TRONG sub-sidebar.

---

## 🗺 2. CẤU TRÚC 4 CẤP — CHA → CON → CHÁU → CHẮT

```
Tích hợp Wecha (root /admin/integration)                   ← CẤP 1: Root (6 KPI card)
│   KPI card: Sàn TMĐT đang kết nối / Cổng TT active /
│             Đơn VC hôm nay / HĐĐT tháng này /
│             Tin Zalo OA hôm nay / Lỗi kết nối 24h
│
├─ 🛒 SÀN TMĐT                                              ← CẤP 2: Zone divider
│   ├─ Shopee — Cấu hình kết nối (mdi-shopping)             ← CẤP 3: Page
│   │   ├─ Tab "Sandbox" / "Production"                     ← CẤP 4: Tab/Section
│   │   ├─ Form: Partner ID + API key + Secret key
│   │   ├─ Webhook URL (copy 1-click)
│   │   ├─ Status badge (OK / lỗi / chưa cấu hình)
│   │   ├─ [💾 Lưu cấu hình] [🧪 Test kết nối]
│   │   ├─ [🔌 Bật/Tắt] [📋 Log call gần đây]
│   │   └─ Tab sync: "Đang sync / Lỗi / Tạm dừng"
│   ├─ Lazada — Cấu hình kết nối (mdi-store)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: App key + App secret + Access token
│   │   ├─ Webhook URL (copy 1-click)
│   │   ├─ Status badge + Tab sync: "Đang sync / Lỗi / Tạm dừng"
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   ├─ Tiki — Cấu hình kết nối (mdi-tag)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: Client ID + Client secret
│   │   ├─ Status badge + Tab sync: "Đang sync / Lỗi / Tạm dừng"
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   ├─ TikTok Shop — Cấu hình (mdi-video)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: App key + App secret + Shop ID
│   │   ├─ Toggle: Sync đơn / Sync tồn kho / Sync giá / Livestream
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   └─ Mapping SKU × sàn (mdi-swap-horizontal)
│       ├─ Bảng: SKU nội bộ (893xxx) ↔ SKU Shopee ↔ SKU Lazada ↔ SKU Tiki ↔ SKU TTS
│       ├─ [🔍 Tìm] [➕ Thêm mapping] [📤 Xuất Excel] [📥 Import Excel]
│       └─ Cảnh báo SKU không có mapping (badge đỏ)
│
├─ 💳 THANH TOÁN                                            ← CẤP 2: Zone divider
│   ├─ VNPay — Cấu hình cổng (mdi-credit-card)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: Merchant code + Hash secret + Return URL + IPN URL
│   │   ├─ Webhook URL VNPay → ERP (copy 1-click)
│   │   ├─ Status badge
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log] [🔑 Đổi secret]
│   ├─ MoMo — Cấu hình cổng (mdi-wallet)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: partnerCode + accessKey + secretKey + redirectURL + ipnURL
│   │   ├─ Status badge
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log] [🔑 Đổi key]
│   ├─ ZaloPay — Cấu hình cổng (mdi-cash-multiple)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: app_id + key1 + key2 + callback_url
│   │   ├─ Status badge
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log] [🔑 Đổi key]
│   ├─ Chuyển khoản TPBank — Webhook bank-in (mdi-bank-transfer-in)
│   │   ├─ Form: Số tài khoản + HMAC secret verify
│   │   ├─ IP whitelist TPBank (danh sách IP tin cậy)
│   │   ├─ Bảng giao dịch nhận gần đây (100 dòng)
│   │   └─ [💾 Lưu] [🔁 Test webhook] [📋 Log 7 ngày]
│   └─ Đối soát thanh toán đa kênh (mdi-compare)
│       ├─ Filter: kênh TT + khoảng ngày
│       ├─ Bảng: Mã giao dịch / Kênh / Số tiền / Đơn ERP / Trạng thái (Khớp/Lệch/Chờ)
│       ├─ Badge tổng lệch (số tiền chênh lệch chưa khớp)
│       └─ [🔍 Tìm] [📤 Xuất Excel] [🔁 Refresh] [✅ Đánh dấu khớp]
│
├─ 🚚 VẬN CHUYỂN                                            ← CẤP 2: Zone divider
│   ├─ GHN — Cấu hình + Tracking (mdi-truck-delivery)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: Shop ID + Token + Shop address
│   │   ├─ Toggle: Auto-push đơn khi duyệt / Tự in label
│   │   ├─ Bảng tracking gần đây (50 đơn)
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   ├─ GHTK — Cấu hình + Tracking (mdi-truck-fast)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: API token + Địa chỉ lấy hàng
│   │   ├─ Toggle: Auto-push / In label PDF
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   ├─ J&T Express — Cấu hình (mdi-truck-outline)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: Customer ID + Secret + Địa chỉ lấy hàng
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   └─ Viettel Post — Cấu hình (mdi-truck-check)
│       ├─ Tab "Sandbox" / "Production"
│       ├─ Form: Username + Password + groupAddressId
│       └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│
├─ 📄 HOÁ ĐƠN ĐIỆN TỬ                                      ← CẤP 2: Zone divider
│   ├─ MISA Meinvoice — Cấu hình (mdi-file-invoice)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: Username + Secret + Pattern serial (VD: "AA/24E")
│   │   ├─ Status badge (kết nối OK / lỗi MST)
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   ├─ VNPT Invoice — Cấu hình (mdi-file-document)
│   │   ├─ Tab "Sandbox" / "Production"
│   │   ├─ Form: account + password + endpoint URL
│   │   ├─ Status badge
│   │   └─ [💾 Lưu] [🧪 Test] [🔌 Bật/Tắt] [📋 Log]
│   ├─ Xuất HĐĐT theo lô (mdi-layers-triple)
│   │   ├─ Filter: kỳ kế toán + KH (MST) + trạng thái đơn
│   │   ├─ Preview: số HĐ sẽ phát hành + tổng tiền
│   │   ├─ Lịch chạy tự động (cron: cuối tháng / tuỳ chỉnh)
│   │   ├─ Bảng lịch sử job (job_id / ngày / số HĐ / trạng thái)
│   │   └─ [▶️ Chạy ngay] [📅 Lịch tự động] [📜 Lịch sử job] [📤 Xuất Excel]
│   └─ Tra cứu HĐĐT đã phát hành (mdi-magnify)
│       ├─ Filter: MST KH / Số HĐ / Khoảng ngày / Trạng thái
│       ├─ Bảng: Số HĐ / KH / Ngày / Tiền / Provider / Link PDF
│       └─ [🔍 Tìm] [📤 Xuất Excel] [🔁 Refresh]
│
├─ 💬 ZALO OA                                               ← CẤP 2: Zone divider
│   ├─ Cấu hình OA chính thức (mdi-chat-processing)
│   │   ├─ Form: OA ID + access token (masked)
│   │   ├─ Cảnh báo: token hết hạn sau N ngày (màu đỏ < 2 ngày)
│   │   ├─ Toggle: Auto-refresh token (cron 6 ngày/lần)
│   │   ├─ Status badge (kết nối OK / token hết hạn)
│   │   └─ [💾 Lưu] [🧪 Test OA] [🔑 Refresh token thủ công] [📋 Log]
│   ├─ Webhook tin nhắn OA (mdi-webhook)
│   │   ├─ URL webhook ERP nhận event Zalo (copy 1-click)
│   │   ├─ Hướng dẫn: "Dán URL vào trang Zalo for Business → Webhook"
│   │   ├─ Bảng event nhận gần đây (type / from / timestamp / status)
│   │   ├─ WARN: n8n wf-37/38 (Zalo cá nhân) KHÔNG bị ảnh hưởng
│   │   └─ [🔁 Test ping webhook] [📋 Log 24h]
│   ├─ Auto-reply template (mdi-reply-all)
│   │   ├─ Bảng mẫu: keyword trigger → nội dung reply
│   │   ├─ Toggle: Bật/Tắt từng mẫu
│   │   ├─ [➕ Thêm mẫu] [✏️ Sửa] [🗑 Xoá]
│   │   └─ Preview: hiển thị đúng format Zalo
│   └─ Broadcast khách hàng (mdi-bullhorn)
│       ├─ Bộ lọc KH: opt-in=TRUE + khoá học / nhóm KH
│       ├─ Soạn tin: text + hình (upload) + nút CTA
│       ├─ Preview trước khi gửi
│       ├─ Lịch gửi: Ngay lập tức / Lên lịch ngày-giờ
│       ├─ WARN: chỉ gửi KH có cờ opt_in=TRUE (NĐ 13/2023)
│       └─ [📤 Gửi ngay] [⏰ Lên lịch] [📊 Báo cáo gửi]
│
└─ 📱 SMS / EMAIL                                            ← CẤP 2: Zone divider
    ├─ Twilio — SMS quốc tế / WhatsApp (mdi-message-text)
    │   ├─ Tab "Sandbox" / "Production"
    │   ├─ Form: accountSid + authToken + fromNumber
    │   ├─ Toggle: SMS / WhatsApp
    │   └─ [💾 Lưu] [🧪 Test SMS] [🔌 Bật/Tắt] [📋 Log]
    ├─ SendGrid / AWS SES — Email (mdi-email-fast)
    │   ├─ Tab "Sandbox" / "Production"
    │   ├─ Form: API key + Verified sender domain + Reply-to
    │   ├─ Status badge (domain verified / chưa verify)
    │   └─ [💾 Lưu] [🧪 Test email] [🔌 Bật/Tắt] [📋 Log]
    └─ Template SMS + Email (mdi-format-list-text)
        ├─ Bảng mẫu theo loại: OTP / Xác nhận đơn / Nhắc lịch học / Khuyến mãi
        ├─ Biến động: {{ho_ten}} {{ma_don}} {{ngay_hoc}} {{link}}
        ├─ [➕ Thêm mẫu] [✏️ Sửa] [🗑 Xoá]
        └─ Preview: tabs "SMS" / "Email HTML"
```

---

## 🎨 3. 3 LOẠI TRANG + PATTERN NÚT CHUẨN

### Loại 1 — CẤU HÌNH KẾT NỐI (Connection Config)

Áp dụng: 20 trang config provider (Shopee / Lazada / Tiki / TTS / VNPay / MoMo / ZaloPay / TPBank / GHN / GHTK / J&T / VTP / MISA Meinvoice / VNPT Invoice / Zalo OA / Twilio / SendGrid)

**Header buttons**:
| Nút | Hành động |
|---|---|
| 💾 Lưu cấu hình | Validate form + encrypt API key + save DB |
| 🧪 Test kết nối | Gửi 1 request mẫu đến endpoint provider (ping) |
| 🔌 Bật/Tắt | Toggle `is_active` trong bảng `integration_configs` |
| 📋 Log call gần đây | Modal xem 100 request/response gần nhất (timestamp + status code) |
| 🔑 Đổi API key | Modal nhập key mới (masked, KHÔNG hiện key cũ) |

**Body layout**:
- Form 5-10 field (input type=password cho secret — KHÔNG plain text)
- Webhook URL đến ERP (readonly + nút copy 1-click)
- Tab "Sandbox / Production" — ĐỔI tab = load config riêng
- Status badge (kết nối OK / lỗi / chưa cấu hình)
- Dropdown "Môi trường" ở header (inherit từ context)

### Loại 2 — BATCH JOB (chạy lô)

Áp dụng: 1 trang `einvoice-batch`

**Header buttons**:
| Nút | Hành động |
|---|---|
| ▶️ Chạy ngay | Trigger job batch phát hành HĐĐT cho đơn trong filter |
| 📅 Lịch tự động | Modal cron config (cuối tháng / tuỳ chỉnh) |
| 📜 Lịch sử job | Bảng job_id + ngày + số HĐ + trạng thái + log |
| 📤 Xuất Excel | Báo cáo lô HĐ đã phát hành |

**Body layout**:
- Filter: kỳ kế toán + KH (MST) + trạng thái đơn
- Preview số HĐ sẽ phát hành + tổng tiền (trước khi chạy)
- Bảng kết quả run (sau khi chạy): HĐ số / KH / tiền / status / link PDF

### Loại 3 — TRA CỨU / GIÁM SÁT

Áp dụng: 4 trang — `marketplace-mapping`, `payment-reconciliation`, `einvoice-lookup`, `zalo-broadcast`

**Header buttons**:
| Nút | Hành động |
|---|---|
| 🔍 Tìm | Mở filter advanced |
| 📤 Xuất Excel | Backup / báo cáo |
| 🔁 Refresh | Reload data realtime |
| ➕ Thêm (nếu có) | Thêm mapping / mẫu mới |

---

## 📊 4. CHI TIẾT 6 ZONE × 25 ENTRY

### Zone 1: 🛒 SÀN TMĐT (6 entry — v1.1 thêm Facebook + sửa path)

| Entry | Mô tả 1 dòng | Path THỰC tế production | Perm | Status v1.1 |
|---|---|---|---|---|
| Shopee — Cấu hình & Đồng bộ | API key (Partner ID/Key + Shop ID + Access Token) + Đồng bộ sản phẩm/tồn kho + Lịch sử + 10 đơn gần nhất | `/admin/platform-shopee` | `integration.shopee.view` | 🟢 **OK** (audit 21:30 thấy UI đầy đủ) |
| Lazada — Cấu hình & Đồng bộ | OAuth2 (App Key/Secret) + Đồng bộ + Lịch sử | `/admin/platform-lazada` | `integration.lazada.view` | 🟢 **OK** |
| Tiki — Cấu hình & Đồng bộ | Client ID/Secret + Test + Đồng bộ + Lịch sử | `/admin/platform-tiki` | `integration.tiki.view` | 🟢 **OK** |
| TikTok Shop VAT — Cấu hình | Online-orders đã wire kênh "TikTok Shop VAT" (BE ready) — UI cấu hình chưa verify | `/admin/platform-tiktok` (PROPOSED — verify Phase 2 audit) | `integration.tts.view` | 🟡 **PARTIAL** (BE wire, UI ?) |
| **Facebook Wecha — Cấu hình** ⭐ MỚI v1.1 | Online-orders đã wire kênh "Facebook Wecha" (Marketplace/Shop/Messenger commerce?) — verify Phase 2 | `/admin/platform-facebook` (PROPOSED) | `integration.facebook.view` | 🟡 **PARTIAL** (BE wire, UI ?) |
| Mapping SKU × sàn | Map SKU nội bộ (893xxx barcode) ↔ SKU từng sàn | `/admin/integration/marketplace-mapping` (PROPOSED) | `integration.mapping.view` | 🔴 chưa có |

**Ranh giới với C1 (Bán hàng)** — v1.1 UPDATE: ERP master `3.5.2 Marketplace` ghi `/admin/platform-shopee/lazada/tiki` — **THỰC TẾ production các trang này CHÍNH LÀ trang Cấu hình & Đồng bộ** (KHÔNG phải "trang nghiệp vụ xem đơn" như em ghi v1.0). Đơn hàng từng sàn xem ở `/admin/online-orders` chung (đã có 6 kênh: POS / Shopee / Lazada / TikTok / Facebook / Zalo OA). Module Tích hợp = SUB-LAYOUT bao trùm `/admin/platform-*` (KHÔNG migrate path).

---

### Zone 2: 💳 THANH TOÁN (6 entry — v1.1 thêm COD + sửa status)

**Pattern production**: 1 trang `/admin/payments/config` × 4 card cổng (VNPay/MoMo/Chuyển khoản/COD), click "Cấu hình" mở modal/sub-page riêng. WIKI v1.0 đề xuất tách 5 trang riêng — chọn pattern nào (Q3 cho Letri).

| Entry | Mô tả 1 dòng | Path THỰC tế production | Perm | Status v1.1 |
|---|---|---|---|---|
| VNPay — Cấu hình cổng | Merchant code + Hash secret + Return URL + IPN URL | `/admin/payments/config` → click `[Cấu hình]` card VNPay | `integration.payment.vnpay.view` | 🟡 **PARTIAL** (card có, form chi tiết chưa verify) |
| MoMo — Cấu hình cổng | partnerCode + accessKey + secretKey + ipnURL | `/admin/payments/config` → card MoMo | `integration.payment.momo.view` | 🟡 **PARTIAL** |
| Chuyển khoản (bao gồm TPBank) — Webhook bank-in | Nhận event giao dịch IN từ bank + HMAC verify | `/admin/payments/config` → card "Chuyển khoản" | `integration.payment.bank.view` | 🟡 **PARTIAL** (UI có, C4 audit phát hiện code `bank-webhooks` trong POS-FNB-V4 backend) |
| **COD — Tiền mặt khi nhận hàng** ⭐ MỚI v1.1 | Cấu hình chính sách COD (phí thu hộ, ngưỡng cho phép) — production đã có card | `/admin/payments/config` → card COD | `integration.payment.cod.view` | 🟡 **PARTIAL** |
| ZaloPay — Cấu hình cổng | app_id + key1 + key2 + callback_url | KHÔNG có trong production — Letri quyết (Q3 phía dưới) | `integration.payment.zalopay.view` | 🔴 chưa có (đề xuất bỏ nếu Letri không cần) |
| Đối soát thanh toán đa kênh | So khớp giao dịch bank ↔ đơn ERP (tìm lệch) | `/admin/integration/payment-reconciliation` (PROPOSED) | `integration.payment.reconcile.view` | 🔴 chưa có |

**Ranh giới với C4 (Tài chính)** — v1.1 UPDATE: ERP master `7.3` đã có `/admin/payments` (sổ lịch sử) + `/admin/payments/config` (cấu hình 4 cổng — production VERIFIED 21:30). Module Tích hợp KHÔNG migrate path → SUB-LAYOUT bao trùm `/admin/payments/config` + thêm trang "Đối soát" mới. Module Tài chính C4 giữ `/admin/payments` (sổ).

---

### Zone 3: 🚚 VẬN CHUYỂN (4 entry)

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| GHN — Cấu hình + Tracking | Shop ID + Token + auto-push đơn + ping tracking | `/admin/integration/shipping-ghn` | `integration.shipping.ghn.view` | 🔴 chưa có |
| GHTK — Cấu hình + Tracking | API token + label print PDF + tracking webhook | `/admin/integration/shipping-ghtk` | `integration.shipping.ghtk.view` | 🔴 chưa có |
| J&T Express — Cấu hình | Customer ID + secret + địa chỉ lấy hàng | `/admin/integration/shipping-jt` | `integration.shipping.jt.view` | 🔴 chưa có |
| Viettel Post — Cấu hình | Username + password + groupAddressId | `/admin/integration/shipping-vtp` | `integration.shipping.vtp.view` | 🔴 chưa có |

**Ranh giới với C1 (Bán hàng)**: ERP master `10.7.4` đã có `/admin/shipping/config` — config CHUNG vận chuyển (chọn provider mặc định). Module Tích hợp = config chi tiết TỪNG provider riêng (API key cụ thể + webhook tracking).

---

### Zone 4: 📄 HOÁ ĐƠN ĐIỆN TỬ (4 entry)

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| MISA Meinvoice — Cấu hình | Username + secret + serial pattern (VD: AA/24E) | `/admin/integration/einvoice-misa` | `integration.einvoice.misa.view` | 🔴 chưa có |
| VNPT Invoice — Cấu hình | account + password + endpoint URL | `/admin/integration/einvoice-vnpt` | `integration.einvoice.vnpt.view` | 🔴 chưa có |
| Xuất HĐĐT theo lô | Chọn N đơn → batch issue cuối tháng (job) | `/admin/integration/einvoice-batch` | `integration.einvoice.batch.run` | 🔴 chưa có |
| Tra cứu HĐĐT đã phát hành | Filter theo MST KH / Số HĐ / Khoảng ngày | `/admin/integration/einvoice-lookup` | `integration.einvoice.lookup.view` | 🔴 chưa có |

**Ranh giới với C4 (Tài chính)**: ERP master `7.4` đã có `/admin/einvoice` + `/admin/einvoice/providers` — sổ HĐĐT đã phát hành (xem kết quả). Module Tích hợp = CẤU HÌNH provider + chạy job batch + tra cứu chi tiết.

---

### Zone 5: 💬 ZALO OA (4 entry)

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| Cấu hình OA chính thức | OA ID + access token (refresh mỗi 7 ngày) | `/admin/integration/zalo-oa-config` | `integration.zalo.oa.config` | 🔴 chưa có |
| Webhook tin nhắn OA | Nhận event Zalo OA (qua n8n THÊM FLOW MỚI) | `/admin/integration/zalo-webhook` | `integration.zalo.webhook.view` | 🟡 skeleton (n8n wf-37/38 mẫu — KHÔNG động flow cũ) |
| Auto-reply template | Mẫu trả lời tự động theo keyword trigger | `/admin/integration/zalo-auto-reply` | `integration.zalo.autoreply.view` | 🔴 chưa có |
| Broadcast khách hàng | Gửi tin hàng loạt khoá học / khuyến mãi (opt-in KH) | `/admin/integration/zalo-broadcast` | `integration.zalo.broadcast.send` | 🔴 chưa có |

**Ranh giới với C11 (KH & Marketing)**: ERP master `4.3.5` đã có `/admin/conversations/zalo` — sổ tin nhắn Zalo CÁ NHÂN (n8n wf-37/38 đang live, KHÔNG động). Module Tích hợp = CẤU HÌNH OA chính thức + broadcast + auto-reply (kênh riêng).

---

### Zone 6: 📱 SMS / EMAIL (3 entry)

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| Twilio — SMS quốc tế / WhatsApp | accountSid + authToken + fromNumber (SMS + WA) | `/admin/integration/sms-twilio` | `integration.sms.twilio.view` | 🔴 chưa có |
| SendGrid / AWS SES — Email | API key + verified sender domain + reply-to | `/admin/integration/email-sendgrid` | `integration.email.sendgrid.view` | 🔴 chưa có |
| Template SMS + Email | OTP / xác nhận đơn / nhắc lịch học / khuyến mãi | `/admin/integration/messaging-templates` | `integration.messaging.template.view` | 🔴 chưa có |

**Ranh giới với C11 (KH & Marketing)**: C11 sở hữu schema `marketing.campaign`. Module Tích hợp cung cấp `IntegrationService.send(channel, payload)` — C11 gọi để gửi SMS/Email/Zalo theo trigger campaign, KHÔNG tự wire provider.

---

**Tổng kiểm đếm**: 5 + 5 + 4 + 4 + 4 + 3 = **25 entry** ✅

---

## 🔍 5. GAP ANALYSIS — 25 ENTRY

### Cấp 1 — BUILD MỚI hoàn toàn (23 entry)

Tất cả 23 entry có status 🔴 chưa có code gì. Cần build từ đầu theo Phase 1-4.

### Cấp 2 — SKELETON đã có (2 entry)

| Entry | Status hiện tại | Cần làm tiếp |
|---|---|---|
| Chuyển khoản TPBank — Webhook bank-in | C4 audit phát hiện code `bank-webhooks` trong POS-FNB-V4 backend (Apps Script) | Migrate sang Next.js ERP + xây UI cấu hình đầy đủ |
| Zalo Webhook OA | n8n wf-37 (page-token) + wf-38 (fb-comment-auto-reply) làm tham khảo — CHỈ thêm flow mới cho OA, TUYỆT ĐỐI KHÔNG động flow cũ | Tạo wf-zalo-oa-event-* mới trong n8n riêng |

### Cấp 3 — Hoàn thiện (0 entry)

Chưa có entry nào hoàn thiện.

### Cấp 4 — REFACTOR (0 entry)

Chưa có.

**Tổng**: 23 🔴 build mới + 2 🟡 skeleton = **25 entry** ✅

---

## 🚀 6. IMPLEMENTATION ROADMAP — 4 PHASE

### PHASE 1 (W2 — 3 ngày) — Layout + Sidebar dọc + 25 Skeleton

Deliverable:
- `apps/web/src/app/(dashboard)/admin/integration/layout.tsx` — sub-layout chung (giống LMS)
- `apps/web/src/components/integration/IntegrationSidebar.tsx` — sidebar dọc 6 zone × 25 entry
- `apps/web/src/components/integration/IntegrationHeader.tsx` — header + dropdown Sandbox/Production
- `apps/web/src/contexts/integration-context.tsx` — `useIntegrationContext().environment`
- 25 `page.tsx` skeleton rỗng (chỉ title + breadcrumb + TODO placeholder)
- Cập nhật sidebar chính ERP: thêm 1 entry root "🔌 Mở hệ Tích hợp" → `/admin/integration`

Test PHASE 1: mở `/admin/integration` → sidebar 6 zone hiện đầy đủ, click 25 entry không lỗi 404, dropdown Sandbox/Production toggle được.

### PHASE 2 (W3 — 5 ngày) — Wire 3 MVP (Shopee + Lazada + VNPay)

Deliverable:
- **Shopee**: OAuth flow lấy access token + sync đơn mới mỗi 5 phút (cron) + sync tồn kho realtime (webhook push)
- **Lazada**: OAuth2 + sync đơn mới + mapping trạng thái đơn Lazada → ERP
- **VNPay**: cổng thanh toán web đăng ký Passion Link (cọc 500k khoá) + IPN callback → ghi nhận thanh toán

Test PHASE 2: đặt 1 đơn test Shopee sandbox → ERP nhận đơn trong < 6 phút. Thanh toán VNPay sandbox → ERP ghi nhận.

### PHASE 3 (W4 — 7 ngày) — Wire 12 entry (song song max 3 worker)

| Nhóm | Entry | Worker |
|---|---|---|
| Nhóm A | Tiki + TikTok Shop + Mapping SKU sàn | W-A |
| Nhóm B | MoMo + ZaloPay + TPBank bank-in + Đối soát | W-B |
| Nhóm C | GHN + GHTK + J&T + VTP + MISA Meinvoice + VNPT Invoice | W-C |

### PHASE 4 (W5 — 5 ngày) — Zalo OA + SMS + Email + Template

Deliverable:
- Zalo OA config UI + auto-refresh token cron + webhook nhận event
- Auto-reply keyword + broadcast (opt-in check bắt buộc)
- Twilio + SendGrid cấu hình đầy đủ + template engine biến động

**Tổng ETA**: 20 ngày làm việc (~4 tuần) kể từ ngày Letri duyệt v1.0.

---

## 🔐 7. PERMISSIONS — 25 PERM CODE MỚI

Cần thêm vào `apps/web/src/lib/permissions/integration-perms.ts` (seed RBAC trước khi deploy):

```typescript
export const INTEGRATION_PERMS = {
  // Zone 1: Sàn TMĐT (5)
  'integration.shopee.view':  'Xem cấu hình Shopee',
  'integration.lazada.view':  'Xem cấu hình Lazada',
  'integration.tiki.view':    'Xem cấu hình Tiki',
  'integration.tts.view':     'Xem cấu hình TikTok Shop',
  'integration.mapping.view': 'Xem mapping SKU × sàn',
  // Zone 2: Thanh toán (5)
  'integration.payment.vnpay.view':     'Xem cấu hình VNPay',
  'integration.payment.momo.view':      'Xem cấu hình MoMo',
  'integration.payment.zalopay.view':   'Xem cấu hình ZaloPay',
  'integration.payment.bank.view':      'Xem webhook TPBank',
  'integration.payment.reconcile.view': 'Xem đối soát thanh toán',
  // Zone 3: Vận chuyển (4)
  'integration.shipping.ghn.view':  'Xem cấu hình GHN',
  'integration.shipping.ghtk.view': 'Xem cấu hình GHTK',
  'integration.shipping.jt.view':   'Xem cấu hình J&T',
  'integration.shipping.vtp.view':  'Xem cấu hình Viettel Post',
  // Zone 4: Hoá đơn điện tử (4)
  'integration.einvoice.misa.view':   'Xem cấu hình MISA Meinvoice',
  'integration.einvoice.vnpt.view':   'Xem cấu hình VNPT Invoice',
  'integration.einvoice.batch.run':   'Chạy job xuất HĐĐT theo lô',
  'integration.einvoice.lookup.view': 'Tra cứu HĐĐT đã phát hành',
  // Zone 5: Zalo OA (4)
  'integration.zalo.oa.config':       'Cấu hình Zalo OA chính thức',
  'integration.zalo.webhook.view':    'Xem webhook Zalo OA',
  'integration.zalo.autoreply.view':  'Quản lý auto-reply Zalo',
  'integration.zalo.broadcast.send':  'Gửi broadcast Zalo hàng loạt',
  // Zone 6: SMS / Email (3)
  'integration.sms.twilio.view':          'Xem cấu hình Twilio',
  'integration.email.sendgrid.view':      'Xem cấu hình SendGrid/SES',
  'integration.messaging.template.view':  'Quản lý template SMS/Email',
} as const;
```

**6 vai trò mẫu đề xuất**:

| Vai trò | Số perm | Phạm vi |
|---|---|---|
| Admin Tích hợp | 25 (all) | Cấu hình và vận hành mọi kênh |
| Quản lý Sàn TMĐT | 5 (zone 1) | Shopee/Lazada/Tiki/TTS/Mapping |
| Kế toán HĐĐT | 4 (zone 4) | MISA/VNPT/batch/lookup |
| Marketing Zalo | 4 (zone 5) | OA config + broadcast |
| Vận hành SMS/Email | 3 (zone 6) | Twilio + SendGrid + template |
| Audit Tích hợp (xem-chỉ) | 22 (tất cả `.view`, loại `.run` `.send` `.config`) | Kiểm toán nội bộ |

**WARN**: Seed 25 perm code vào DB TRƯỚC khi deploy Phase 1. User click trang mà chưa có perm trong DB → 403 ngay từ lần đầu → confusing.

---

## 🚫 8. CẤM (đặc thù khu Tích hợp)

1. **TUYỆT ĐỐI KHÔNG động n8n Docker** `root-n8n-1` (port 5678) — chỉ thêm flow mới, KHÔNG sửa/xoá wf-37/38 (Zalo cá nhân + FB đang live, có webhook state in-flight)
2. **KHÔNG đụng container** `root-n8n-postgres16-1` (Postgres riêng n8n) — khác hoàn toàn với pos-system DB
3. **KHÔNG paste API key / secret / token RÕ trong chat** — lưu vào `docs/secrets/secrets-integration-*.env` (gitignored)
4. **KHÔNG hardcode 5 chi nhánh** trong config — đa tenant theo schema (`tenant_id + branch_id`), context ở header dropdown
5. **KHÔNG để webhook bank-in / payment-callback public KHÔNG xác thực** — bắt buộc HMAC signature verify + IP whitelist (TPBank cung cấp danh sách IP)
6. **KHÔNG sync giá bán xuống sàn TMĐT KHÔNG qua rule** — giá sàn thường +5-15% phí sàn, PHẢI có rule "tăng X%" config được
7. **KHÔNG broadcast Zalo / SMS / Email KHÔNG có opt-in flag** KH (bắt buộc theo NĐ 13/2023 PDPA Việt Nam — vi phạm phạt đến 80tr)
8. **KHÔNG xoá menu cũ** — chỉ rename hoặc `git mv` vào `_archive/`
9. **KHÔNG deploy Tích hợp trước migration seed 25 perm RBAC** — user click vào 403 ngay
10. **KHÔNG sync 2 chiều full mỗi 1 phút** (rate limit sàn TMĐT: Shopee 1000 req/ngày free tier) — webhook-first, cron dự phòng 5-15 phút/lần

---

## 🔄 9. RANH GIỚI VỚI CEO KHÁC (chống build trùng)

| CEO | Module gốc của CEO đó | Path module gốc | Module Tích hợp (C2) đảm nhận |
|---|---|---|---|
| C1 — Bán hàng | Xem sổ đơn từng sàn | `/admin/platform-shopee/lazada/tiki` | CẤU HÌNH API key + rule sync 2 chiều |
| C1 — Bán hàng | Config chung vận chuyển | `/admin/shipping/config` | Config chi tiết từng provider VC |
| C4 — Tài chính | Sổ thanh toán ERP | `/admin/payments` + `/admin/payments/config` | Cấu hình cổng TT + webhook nhận event |
| C4 — Tài chính | Sổ HĐĐT đã phát hành | `/admin/einvoice` + `/admin/einvoice/providers` | Cấu hình provider + chạy batch job |
| C11 — KH+Marketing | Sổ Zalo cá nhân (n8n wf-37/38 đang live) | `/admin/conversations/zalo` | Zalo OA chính thức + broadcast hàng loạt |
| C11 — KH+Marketing | Schema `marketing.campaign` | — | Giao `IntegrationService.send(channel, payload)` cho C11 gọi |
| C3 — AI | Chatbot V3 + RAG | — | Module Tích hợp KHÔNG đảm nhận chatbot — chỉ cung cấp kênh delivery |

**Pattern gọi nhau chuẩn**:

```
Module nghiệp vụ (C1/C4/C11)
    → IntegrationService.send(channel: 'zalo'|'sms'|'email', payload)
    → Module Tích hợp (C2) wire provider thật
    → Trả về DeliveryResult { success, messageId, error? }
```

Module nghiệp vụ KHÔNG biết provider nào đang active — chỉ gọi `send()`. C2 chịu trách nhiệm routing.

---

## 🐛 10. RỦI RO + GIẢM THIỂU ĐÃ LƯỜNG TRƯỚC

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Mất tin nhắn Zalo OA khi restart container n8n | 🔴 cao | THÊM flow OA mới vào container riêng hoặc Cloudflare Worker serverless, TUYỆT ĐỐI KHÔNG động `root-n8n-1` |
| Webhook bank-in giả mạo → ghi nhận tiền giả vào ERP | 🔴 cao | HMAC signature verify (TPBank cung cấp key) + IP whitelist + double-check số dư bank thực trước khi ghi |
| Rate limit sàn TMĐT khi sync mỗi phút | 🟡 vừa | Webhook-first (tức thì) + cron dự phòng 5-15 phút, không full-sync |
| API key / secret leak vào git history | 🔴 cao | `docs/secrets/` trong `.gitignore` + rotate ngay khi nghi ngờ + pre-commit hook grep secrets |
| Zalo OA access token hết hạn sau 7 ngày | 🟡 vừa | Auto-refresh worker cron mỗi 6 ngày + cảnh báo badge đỏ trên UI khi < 2 ngày |
| Schema DB phình to với 25 bảng config riêng | 🟡 vừa | Đề xuất 1 bảng `integration_configs(provider_type, environment, config_json, is_active)` thay vì 25 bảng riêng |
| Broadcast Zalo/SMS sai KH không opt-in | 🔴 cao | Hard block ở tầng service: `WHERE opt_in_zalo = TRUE` — KHÔNG bypass được dù admin |
| Giá sync xuống sàn sai (quên cộng phí sàn) | 🟡 vừa | Rule "tăng X%" bắt buộc điền trước khi enable sync giá |

---

## 📋 11. BRIEF SESSION OPUS TIẾP THEO (Phase 1)

```
EM LÀ CEO ERP. Triển khai Phase 1 Tích hợp theo
orchestrator-ceo/wiki/KIEN-TRUC-MENU-TICH-HOP-WECHA.md v1.0.

MỤC TIÊU PHASE 1 (3 ngày): Sub-layout + Sidebar 6 zone + 25 skeleton page.

3 worker Sonnet SONG SONG (không conflict file):
- W1: layout.tsx + IntegrationSidebar.tsx (6 zone × 25 entry, zone divider label uppercase) + IntegrationHeader.tsx (dropdown Sandbox/Production)
- W2: 15 page.tsx skeleton zone 1+2+3 (Sàn TMĐT / Thanh toán / Vận chuyển) — chỉ title + breadcrumb + TODO
- W3: 10 page.tsx skeleton zone 4+5+6 (HĐĐT / Zalo OA / SMS+Email) + integration-context.tsx + seed 25 perm code vào RBAC

Sau khi W1/W2/W3 xong:
- Cập nhật sidebar chính: thêm 1 entry root "🔌 Mở hệ Tích hợp" → /admin/integration (KHÔNG thêm 25 entry vào sidebar chính)
- Test browser MCP: /admin/integration → sidebar 6 zone × 25 entry đủ, click không lỗi 404, dropdown Sandbox/Production hoạt động

Deploy THEO QUY TRÌNH 8 BƯỚC (đọc orchestrator-ceo/wiki/QUY-TRINH-DEPLOY-BAT-BUOC.md) — seed perm TRƯỚC deploy code.
```

---

## 📍 12. PRODUCTION AUDIT — 2026-05-15 21:30 (v1.1)

**File chi tiết**: [`AUDIT-PRODUCTION-INTEGRATION-20260515.md`](../ceos/c2-integration/AUDIT-PRODUCTION-INTEGRATION-20260515.md)

### 6 URL đã audit Chrome MCP (browser "màn trái" admin)

| URL | Production thực | Lệch wiki v1.0 |
|---|---|---|
| `/admin/integration` | 404 "Không tìm thấy" | ✅ Đúng — module CHƯA tồn tại |
| `/admin/platform-shopee` | 🟢 UI ĐẦY ĐỦ (Cấu hình API + Đồng bộ + Lịch sử + 10 đơn) | ❌ v1.0 ghi 🔴 + path sai `/integration/shopee` |
| `/admin/platform-lazada` | 🟢 UI ĐẦY ĐỦ (OAuth2 + App Key/Secret) | ❌ v1.0 ghi 🔴 + path sai |
| `/admin/platform-tiki` | 🟢 UI ĐẦY ĐỦ (Client ID/Secret) | ❌ v1.0 ghi 🔴 + path sai |
| `/admin/payments/config` | 🟡 1 trang × 4 cổng (VNPay/MoMo/Chuyển khoản/COD) | ❌ v1.0 đề xuất 5 trang riêng — pattern khác |
| `/admin/online-orders` | 🟢 6 KÊNH wire (POS / Shopee / Lazada / **TikTok** / **Facebook** / **Zalo OA**) | ❌ v1.0 ghi TikTok 🔴 + KHÔNG có Facebook |

### Đánh giá lệch ~40-50% — bump v1.0 → v1.1 (KHÔNG cần rewrite v2.0)

| Loại lệch | Số entry | Hành động v1.1 |
|---|---|---|
| 🟢 SAI status (em ghi 🔴, thực 🟢) | 3 entry (Shopee/Lazada/Tiki) | ✅ Đã đổi 🟢 trong Zone 1 v1.1 |
| 🟡 SAI status (em ghi 🔴, thực 🟡 partial) | ~4 entry (TikTok / VNPay / MoMo / Chuyển khoản) | ✅ Đã đổi 🟡 trong Zone 1 + Zone 2 v1.1 |
| 🔴 SAI path naming | 5 entry Zone 1 | ✅ Đã đổi path `/integration/<sàn>` → `/admin/platform-<sàn>` (production thực) |
| ❌ THIẾU entry | 2 entry (Facebook + COD) | ✅ Đã thêm vào Zone 1 + Zone 2 v1.1 |
| ♻️ Có thể bỏ | 1 entry (ZaloPay) | ⚠️ Đánh dấu "đề xuất bỏ nếu Letri không cần" — chờ Q3 |
| 🤔 Cần audit thêm Phase 2 | 4 URL | `/admin/shipping/config` + `/admin/einvoice` + `/admin/conversations/zalo` + verify `/admin/platform-tiktok|facebook` |

### 4 câu hỏi Letri/CEO ERP duyệt qua FILE

**Q1 — Path naming**: Giữ `/admin/platform-*` production thực hay migrate sang `/admin/integration/*`?
- **Em đề xuất A**: Giữ production. Module Tích hợp = SUB-LAYOUT bao trùm `/admin/platform-*` + `/admin/payments/config` + `/admin/shipping/config` + `/admin/einvoice` (giống pattern LMS bao trùm route con).

**Q2 — Facebook Wecha**: Production wire kênh Facebook. Là Marketplace / Shop / Messenger commerce?
- **Em đề xuất audit thêm `/admin/platform-facebook`** trước khi commit Phase 1.

**Q3 — Cấu trúc `/admin/payments/config`**: Production 1 trang × 4 card. Em đề xuất giữ pattern này (KHÔNG tách 5 trang riêng).
- ZaloPay: bỏ? Hay thêm card thứ 5 vào trang config?

**Q4 — Audit thêm 4 URL Phase 2 trước Phase 1 code stub?**
- **Em đề xuất CÓ** — tránh lặp lại case wiki sai (như C4 sai 74%).

---

## 📍 12.B PRODUCTION AUDIT v1.2 — 2026-05-21 12:00

**File chi tiết**: 2 file kèm theo
1. [`AUDIT-PRODUCTION-PHASE-2-5URL-20260521.md`](../ceos/c2-integration/AUDIT-PRODUCTION-PHASE-2-5URL-20260521.md) — 5 URL Zone 3+4+5
2. [`CODE-REVIEW-PHASE-3-W42-20260521.md`](../ceos/c2-integration/CODE-REVIEW-PHASE-3-W42-20260521.md) — code review commit `7948eec`

### 5 URL đã audit (worker general-purpose — primary evidence: source code + grep BE vì browser hết session)

| URL | Production thực | Lệch wiki v1.1 |
|---|---|---|
| `/admin/shipping/config` | 🟢 1 trang × 4 ĐVVC (FE+BE wire chuẩn) | Zone 3 wiki đề xuất 4 trang riêng — pattern khác |
| `/admin/einvoice` | 🟢 Sổ HĐĐT (KPI + filter + ký/phát hành/gửi/huỷ) | C2 ranh giới C4 — Q6 |
| `/admin/einvoice/providers` | 🟢 3 NCC trong 1 trang (MISA/Viettel/VNPT) | Zone 4 wiki đề xuất 2 trang riêng + xuất lô + tra cứu |
| `/admin/conversations/zalo` | 🟢 Zalo CÁ NHÂN 3 tab (BE conversation-tracking ready) | Zone 5 OA khác Zalo cá nhân |
| `/admin/platform-tiktok-shop` | 🟡 Stub UI Phase 2 W22 hoàn chỉnh, BE chỉ webhook | TikTok cần wire `/connect` + `/sync-*` Wave 23 |

### Bonus phát hiện

- ⚠️ `/admin/shipping-config` (alt path **DUPLICATE** 246 dòng) — Q8 đề xuất xoá hoặc 301 redirect
- ✅ `/admin/integration/zalo-oa` (stub Phase 2 đã code 239 dòng, BE webhook + 3 ZNS send ready) — em ơn nhớ Phase 1+2+3 đã chạy đầy đủ từ 16/5

### Đánh giá lệch wiki v1.1 → v1.2: ~40% (Zone 3 ~50% / Zone 4 ~60% / Zone 5 ~30%)

→ **Bump v1.1 → v1.2** + đề xuất REWRITE Zone 3+4 sau khi CEO ERP quyết Q5-Q9.

### 5 câu hỏi mới Q5-Q9 (cộng vào Q1-Q4 v1.1)

**Q5 — Pattern "1 trang × N card" production**: Zone 3 + Zone 4 production dùng pattern này (`/admin/shipping/config` × 4 + `/admin/einvoice/providers` × 3). Wiki v1.1 đề xuất tách trang riêng (sai). Có nên áp dụng "1 trang × N card" cho TẤT CẢ zone (kể cả Zone 2 Thanh toán đã sẵn pattern này)?

**Q6 — Ranh giới `/admin/einvoice/*` C2 vs C4**: Production có sổ + provider config trong 1 module. C4 owner Tài chính (sổ) hay C2 owner Tích hợp (provider config)?

**Q7 — TikTok BE wire**: `/admin/platform-tiktok-shop` stub Phase 2 chỉ có webhook receive. Wave nào wire `/connect` (OAuth) + `/sync-products` + `/sync-orders`?

**Q8 — `/admin/shipping-config` alt path DUPLICATE**: Xoá hay 301 redirect về `/admin/shipping/config`?

**Q9 — Timeline Zalo OA Phase 2**: BE webhook + 3 ZNS send đã ready (`7948eec`). FE config + auto-reply + broadcast khi nào?

---

## 📍 12.C CODE REVIEW Phase 3 W42 — 2026-05-21 11:50

**Worker Sonnet** review commit `7948eec` (Migration 0176 + IntegrationsSharedModule + TikTokShop + ZaloOa + 4 ĐVVC).

### Phát hiện 8 bug

| # | Mức | Vấn đề | Block deploy? |
|---|---|---|---|
| 1 | 🔴 CRITICAL | `updateStatus()` WHERE clause = `undefined` → UPDATE ALL ROWS | ✅ YES |
| 2 | 🔴 CRITICAL | Schema comment SAI về AES format (2 phần vs 3 phần thực tế) | ⚠️ Maintainability |
| 3 | 🟠 HIGH | `rawBody` fallback mất HMAC chính xác | — |
| 4 | 🟠 HIGH | Zalo OA token KHÔNG có refresh 7 ngày | — |
| 5 | 🟠 HIGH | Concurrent webhook same order_id → KHÔNG row lock | — |
| 6 | 🟡 MEDIUM | Webhook payload size unlimit → DoS risk | — |
| 7 | 🟡 MEDIUM | Fail-silent khi `INTEGRATION_CRED_KEY` mất prod | — |
| 8 | 🟢 LOW | Rate limit naming sai (gọi "sliding-window" thực "fixed window") | — |

### Đánh giá tổng

- Bảo mật: **7.5/10**
- Code quality: **8.0/10**
- Migration safety: **8.5/10**
- Test coverage: **3.0/10** ⚠️ THẤP NGHIÊM TRỌNG
- Production readiness: **7.0/10**

### ESCALATION

File `c2-integration/ESCALATION-C2-CRITICAL-BUG-PHASE-3-W42-20260521.md` — đề xuất 3 phương án (A fix CRITICAL 30p / B fix toàn bộ 3h / C revert). Em recommend **A**.

**HOÃN Batch 2.4 nếu định gộp `7948eec`** cho đến khi:
- Bug #1 fix
- Migration 0176 apply prod
- 11 ENV biến set prod (đặc biệt `INTEGRATION_CRED_KEY`)

---

## 🔄 13. LỊCH SỬ THAY ĐỔI

| Ngày | Version | Người | Ghi chú |
|---|---|---|---|
| 2026-05-15 18:52 | v1.0 | C2 Integration (Worker Sonnet) | Tạo lần đầu — 6 zone × 25 entry + 4-phase roadmap + 10 CẤM + ranh giới 7 CEO + rủi ro + brief Phase 1 |
| 2026-05-15 21:30 | v1.1 | C2 Integration (Opus tự audit Chrome MCP 6 URL) | Production Audit theo luật mới Letri ép 21:18: lệch v1.0 ~40-50%. Zone 1: đổi 3 entry → 🟢 + đổi 5 path `/integration/<sàn>` → `/admin/platform-<sàn>` + thêm Facebook Wecha (kênh thứ 6 wire BE). Zone 2: đổi 3-4 entry → 🟡 partial + thêm COD + đánh dấu ZaloPay "đề xuất bỏ". Thêm section 12 Production Audit + 4 câu hỏi Letri. Tổng entry: 25 → 27. |
| 2026-05-21 12:00 | v1.2 | C2 Integration (Opus điều phối 2 worker parallel) | Theo dispatch 21/5 nguyên tắc 3 (C2 xin việc chủ động — KHÔNG có trong dispatch 10:10). 2 worker song song: (A) Worker Sonnet code review commit `7948eec` 6+ file BE → phát hiện 8 bug (2 CRITICAL block deploy + 3 HIGH + 2 MEDIUM + 1 LOW), đánh giá 7.5/10 bảo mật + 3/10 test coverage; (B) Worker general-purpose audit 5 URL Phase 2 — browser hết session → đọc source code 1885 dòng FE + grep BE làm primary evidence, lệch v1.1 ~40%. Thêm section 12.B + 12.C + 5 câu hỏi Q5-Q9 + ESCALATION 2 CRITICAL bug. Token Opus điều phối ~12K + Worker A ~18K + Worker B ~16K. |

---

## 📚 Memory rules liên quan

- `feedback_n8n_docker_dont_touch.md` — TUYỆT ĐỐI KHÔNG động n8n Docker (wf-37/38 đang live)
- `feedback_no_duplicate_sidebar_entries.md` — sidebar chính CHỈ 1 entry root /admin/integration
- `feedback_no_password_in_chat.md` — secret chỉ vào docs/secrets/, KHÔNG paste rõ trong chat
- `project_2_websites_sync_to_erp.md` — phache.com.vn + nguyenlieuantoan.com sync về ERP qua module này
- `feedback_security_stability_ask_first.md` — bảo mật + ổn định PHẢI hỏi Letri trước khi triển khai
- `feedback_ui_wecha_crystal_glass.md` — Brand UI Crystal Glass bắt buộc (matcha #4CAF50 + nâu + vàng)
- `feedback_deploy_8_buoc_bat_buoc.md` — seed perm TRƯỚC khi deploy code
- `project_c12_phache_enrollment_api.md` — C12 đã có enrollment API + HMAC — tham khảo pattern bảo mật
- `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐ — VERIFY production Chrome MCP TRƯỚC khi commit wiki (Letri ép 21:18 sau case C4)
- `feedback_ceo_communicate_via_file_not_chat.md` — CEO con báo CEO ERP qua FILE (4 kênh)

---

*Worker Sonnet (C2 Integration), 2026-05-15*
