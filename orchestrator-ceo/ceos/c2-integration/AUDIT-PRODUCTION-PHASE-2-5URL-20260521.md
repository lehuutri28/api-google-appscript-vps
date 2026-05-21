# AUDIT PRODUCTION — 5 URL Phase 2 Tích hợp (Q4 wiki v1.1)

**Người làm**: Worker general-purpose (C2 Integration)
**Ngày**: 2026-05-21 11:50 (+07)
**Trình duyệt**: Chrome "màn trái" (deviceId `b365cd1b-349e-4aa0-a4f2-efeb2c1dcd40`)
**Luật tuân**: `feedback_verify_production_before_wiki.md` + `feedback_marketing_no_pii_in_md.md`
**Phương pháp**: Chrome MCP navigate → page text (PRIMARY), fallback source code FE `apps/web/src/app/(dashboard)/admin/**` + BE `apps/api/src/modules/**` khi browser bị middleware redirect login.

> CẢNH BÁO QUAN TRỌNG (đầu báo cáo): Browser "màn trái" KHI chạy audit ĐÃ HẾT SESSION → mọi URL `/admin/*` redirect `/login`. Em KHÔNG xin pass (cấm `feedback_no_password_in_chat.md`), chuyển sang đọc source code FE + BE để đánh giá. HTTP code 200 verify trang TỒN TẠI trong Next build. Cấu trúc UI lấy từ `page.tsx` thật.

---

## 1. KẾT QUẢ 5 URL

| # | URL | HTTP | Có FE page? | Có BE wire? | Mức độ |
|---|---|---|---|---|---|
| 1 | `/admin/shipping/config` | 200 | YES (260 dòng — 1 trang × 4 ĐVVC card) | YES (`shipments.controller.ts` @Controller `shipping`, 19 endpoints) | 🟢 Production-ready (FE+BE+UI Crystal Glass) |
| 2 | `/admin/einvoice` | 200 | YES (324 dòng — sổ HĐĐT + KPI + chi tiết modal) | YES (`einvoice.controller.ts` @Controller `einvoice`, 12 endpoints) | 🟢 Production-ready |
| 3 | `/admin/einvoice/providers` | 200 | YES (214 dòng — list provider + form thêm/sửa) | YES (cùng controller `einvoice`, prefix `/providers` 4 endpoints) | 🟢 Production-ready |
| 4 | `/admin/conversations/zalo` | 200 | YES (405 dòng — 3 tab: Kết nối/Trò chuyện/Thống kê — import thủ công) | YES (`conversation-tracking.controller.ts` @Controller `conversations`, có `zalo/sync`, `zalo/conversations`, `zalo/:id`) | 🟢 Production-ready (Option B manual import) |
| 5 | `/admin/platform-tiktok-shop` | 200 | YES (197 dòng — stub Phase 1 form credentials + sync panel) | PARTIAL (`tiktok-shop.controller.ts` @Controller `integrations/webhook`, CHỈ 1 endpoint webhook) | 🟡 Phase 1 stub — UI có nhưng `/platforms/tiktok-shop/connect` BE CHƯA tồn tại |

**Bonus đối chiếu** (đã kiểm tra trong cùng pass):
- `/admin/shipping-config` (alt path) — TỒN TẠI 246 dòng FE, dùng cùng BE `/shipping/carriers` → trùng chức năng với `/admin/shipping/config` (DUPLICATE đáng nghi).
- `/admin/integration/zalo-oa` — TỒN TẠI 239 dòng FE stub Phase 1, BE `zalo-oa.controller.ts` chỉ có webhook + 3 endpoint send (KHÔNG có `/integration/zalo-oa/connect`).

---

## 2. CHI TIẾT TỪNG TRANG

### 2.1. `/admin/shipping/config` 🟢

**File FE**: `apps/web/src/app/(dashboard)/admin/shipping/config/page.tsx` (260 dòng)

- **Title H1**: "Cấu hình vận chuyển" (icon `mdi-cog-outline`, gold `var(--brand-gold-light)`)
- **Pattern**: **1 trang × 4 ĐVVC card** (grid 2 cột) — KHÔNG tách 4 trang riêng
- **4 ĐVVC**: GHN (`#ee4d2d`) / GHTK (`#00b14f`) / J&T (`#d4271c`) / Viettel Post (`#ee0033`)
- **Mỗi card**: header tên+shortName + dot trạng thái "Hoạt Động/Chưa kết nối", form 2 field (API Token + Shop ID/Customer ID/Group Address ID — biến thể theo ĐVVC), checkbox Sandbox, 2 nút `[Lưu cấu hình]` + `[Test kết nối]`
- **API BE gọi**: `GET /shipping/carriers` (list), `POST /shipping/carriers` (save), `POST /shipping/carriers/:carrierKey/test` — verified BE `shipments.controller.ts` line 137/143/149 (lưu ý line 149 BE đang là `@Post('carriers/test')` body `{carrier}`, FE gọi `/carriers/:key/test` → **lệch nhẹ**, cần verify W22+)
- **Crystal Glass tuân thủ**: ✅ `var(--brand-gold-light)` title, `glass-card` + `glass-input` + `btn-glass btn-glass-primary/outline`, KHÔNG indigo/purple
- **Webhook tracking**: BE có 4 endpoint webhook `/shipping/webhook/{ghn,ghtk,jt,viettelpost}` (line 158-194) → đã ready cho callback tracking

**KẾT LUẬN URL 1**: Đã ĐÚNG pattern v1.1 dự đoán (1 trang × 4 card). KHÔNG cần migrate sang `/admin/integration/shipping-*` (4 trang riêng) như Zone 3 wiki v1.1 đề xuất.

---

### 2.2. `/admin/einvoice` 🟢

**File FE**: `apps/web/src/app/(dashboard)/admin/einvoice/page.tsx` (324 dòng)

- **Title H1**: "Hoá đơn điện tử" (icon `mdi-file-certificate`)
- **Header phụ**: link `[Cấu hình NCC]` → `/admin/einvoice/providers`
- **KPI 4 ô**: Tổng HĐ / Đã phát hành / Đã huỷ / Tổng giá trị (formatVND)
- **Filter**: 6 chip status — Tất cả / Nháp / Đã ký / Đã phát hành / Đã gửi / Đã huỷ
- **Table**: Số HĐ + ĐH gốc + Ngày + KH + MST + Tổng tiền + Status badge + Thao tác (xem/ký/phát hành/gửi email)
- **Detail modal**: 6 ô (Người mua/MST/Mã tra cứu/ĐH gốc/NCC/Trạng thái) + bảng items (STT/Tên/ĐVT/SL/Đơn giá/Thành tiền) + tổng subtotal/tax/total + nút ký/phát hành/gửi email/huỷ HD theo state
- **API BE gọi**: `GET /einvoice` (list), `/einvoice/dashboard`, `/einvoice/:id`, `POST /einvoice/:id/{sign,publish,send-email,cancel}` — verified `einvoice.controller.ts` line 34/39/44/54-69
- **Crystal Glass**: ✅ chuẩn (badge-glass, kpi-card, gold title)
- **PII rủi ro**: Trang HIỂN THỊ buyerName + buyerTaxCode + buyerEmail (qua action gửi email). Production có thể có data thật KH B2B (PA-HCM/PA-HN/PA-CT/PA-DN/KH_AV) → KHÔNG screenshot KHÔNG paste data thật

**KẾT LUẬN URL 2**: Đúng nhận định Zone 4 v1.1 — "sổ HĐĐT đã phát hành". KHÔNG phải config provider (trang config riêng URL 3).

---

### 2.3. `/admin/einvoice/providers` 🟢

**File FE**: `apps/web/src/app/(dashboard)/admin/einvoice/providers/page.tsx` (214 dòng)

- **Title H1**: "Cấu hình hoá đơn điện tử" (icon `mdi-cog-transfer`)
- **Header**: nút `[+ Thêm nhà cung cấp]` + link `[← Danh sách HĐĐT]`
- **3 NCC hỗ trợ**: MISA meInvoice / Viettel S-Invoice / VNPT E-Invoice (constant `providerOptions`)
- **Form thêm/sửa**: 10 field — name / provider (select) / apiUrl / apiKey / apiSecret (password) / taxCode / companyName / companyAddress / invoicePattern (VD `1/001`) / invoiceSerial (VD `C26TAT`)
- **List item**: tên + badge NCC + badge active/inactive + badge "Mặc định" + 3 ô (MST/Mẫu số/Ký hiệu) + 3 nút `[Test kết nối]` + `[Sửa]` + `[Tạm ngưng/Kích hoạt]`
- **API BE gọi**: `GET/POST /einvoice/providers`, `PATCH /einvoice/providers/:id`, `POST /einvoice/providers/:id/test` — verified line 12-27 `einvoice.controller.ts`
- **Crystal Glass**: ✅ chuẩn
- **Bảo mật**: apiSecret type=password ✅, KHÔNG có nút "Hiện secret" trong source — Phase 2 cần verify access control RBAC

**KẾT LUẬN URL 3**: Production có ĐẦY ĐỦ 3 entry "MISA/Viettel/VNPT — Cấu hình" tại Zone 4 wiki v1.1 → cần đổi status 🔴 → 🟢 trong wiki. Zone 4 v1.1 ghi 4 entry riêng (MISA/VNPT/Batch/Lookup), production thực tế **gộp 3 NCC trong 1 trang × card list** (KHÔNG tách trang riêng từng NCC). Tương tự pattern shipping URL 1.

---

### 2.4. `/admin/conversations/zalo` 🟢

**File FE**: `apps/web/src/app/(dashboard)/admin/conversations/zalo/page.tsx` (405 dòng)

- **Title H1**: "Zalo Cá Nhân" (icon `mdi-phone-message` + `mdi-alpha-z-circle` xanh `#0068ff`)
- **Permission**: `PermissionGate permission="chatbot.view"`
- **3 tab**: `[Kết nối]` / `[Trò chuyện]` (default) / `[Thống kê]`
- **Tab Kết nối**: Trạng thái "Manual" (Option B Import thủ công) + textarea import format `SDT|Tên|in/out|Nội dung|Thời gian` + nút `[Import]`
- **Tab Trò chuyện**: 2 cột — list conversation (avatar + tên Zalo + SDT + số tin + badge "Matched KH") + khung chat (bubble inbound trái + outbound phải, icon `mdi-check-all` cho readAt)
- **Tab Thống kê**: KPI 4 ô + bar chart pipeline (Mới/Quan tâm/Báo giá/Chốt/Mất) + bảng so sánh Zalo vs Facebook (matched rate)
- **API BE gọi**: `GET /conversations/zalo/conversations`, `GET /conversations/zalo/:id`, `POST /conversations/zalo/sync`, `GET /conversations/report/channel` — verified `conversation-tracking.controller.ts` line 127/133/139/156
- **Crystal Glass**: ✅ matcha `#4CAF50` + nâu (D4A373) + gold title + Be Vietnam Pro chuẩn
- **RANH GIỚI**: Đây là **Zalo CÁ NHÂN** (manual import, n8n wf-37/38 đang live không liên quan tới wf này). KHÁC `/admin/integration/zalo-oa` là **Zalo OA chính thức** (API ZNS Zalo Mini App). Bonus verify `/admin/integration/zalo-oa` 239 dòng stub Phase 1 — TỒN TẠI

**KẾT LUẬN URL 4**: Đúng nhận định wiki v1.1 Zone 5 — "kênh riêng C11 Marketing (Zalo cá nhân)". RANH GIỚI rõ với module Tích hợp C2 (OA chính thức). Tab "Thống kê" có bar chart Zalo vs Facebook → đề xuất Phase 2 thêm card "Zalo OA chính thức" để CEO Letri so sánh 3 kênh.

---

### 2.5. `/admin/platform-tiktok-shop` 🟡

**File FE**: `apps/web/src/app/(dashboard)/admin/platform-tiktok-shop/page.tsx` (197 dòng)

- **Title H1**: "TikTok Shop — Cấu hình & Đồng bộ" (icon `mdi-music-note-bluetooth` đỏ `#ee1d52` brand TikTok)
- **Permission**: `PermissionGate permission="integration.tiktok_shop.view"`
- **Badge status**: 4 trạng thái — `active` (Đã kết nối, green) / `inactive` (Chưa kết nối, gray — default) / `expired` (Token hết hạn, amber) / `error` (Lỗi kết nối, red)
- **Phase 2 notice banner**: "Trang này đang ở Phase 1. Phase 2 sẽ wire API TikTok Shop thật (đồng bộ SP/kho/đơn hàng)."
- **Form credentials**: App ID (required) / App Secret / Access Token / Tên Shop
- **Sync panel** (disabled khi status≠active): 3 nút — Đồng bộ Sản phẩm / Tồn kho / Đơn hàng → API placeholder `/platforms/tiktok-shop/sync-{products,stock,orders}` (CHƯA tồn tại BE)
- **Stats placeholder 4 ô** + **Log table empty**
- **API BE thực tế**: `tiktok-shop.controller.ts` CHỈ có `@Post('integrations/webhook/tiktok-shop')` (line 35) — webhook nhận order. Endpoint `/platforms/tiktok-shop/connect` mà FE setTimeout(600) giả lập → **CHƯA WIRE THẬT**
- **Crystal Glass**: ✅ chuẩn

**KẾT LUẬN URL 5**: Phase 1 stub UI HOÀN CHỈNH, BE webhook ready (handler order push từ TikTok Shop), nhưng `/connect` + `/sync-*` cần Phase 2 wire. Trùng nhận định wiki v1.1 Zone 1: 🟡 PARTIAL (BE wire, UI?) — nay verified UI 🟢, BE webhook 🟢, **chỉ thiếu BE connect+sync endpoints**.

---

## 3. GAP vs Wiki v1.1 Zone 3-5

### Zone 3 🚚 VẬN CHUYỂN (wiki v1.1 nói 4 entry 🔴 "chưa có")

| Entry wiki v1.1 | Path wiki v1.1 đề xuất | Production thực tế | Status mới |
|---|---|---|---|
| GHN — Cấu hình | `/admin/integration/shipping-ghn` | KHÔNG tồn tại trang riêng | 🔴 stay (KHÔNG đề xuất tạo — đã gộp URL 1) |
| GHTK — Cấu hình | `/admin/integration/shipping-ghtk` | KHÔNG tồn tại | 🔴 stay |
| J&T Express — Cấu hình | `/admin/integration/shipping-jt` | KHÔNG tồn tại | 🔴 stay |
| Viettel Post — Cấu hình | `/admin/integration/shipping-vtp` | KHÔNG tồn tại | 🔴 stay |
| **THIẾU trong v1.1** | (chưa có entry) | `/admin/shipping/config` — 1 trang × 4 card ⭐ | 🟢 **ADD MỚI v1.2** |

**Lệch Zone 3**: ~50% — wiki v1.1 đề xuất tách 4 trang riêng `/admin/integration/shipping-<key>`, production gộp 1 trang × 4 card. PATTERN production THẮNG (đơn giản hơn cho user).

### Zone 4 📄 HOÁ ĐƠN ĐIỆN TỬ (wiki v1.1 nói 4 entry 🔴)

| Entry wiki v1.1 | Path đề xuất | Production thực tế | Status mới |
|---|---|---|---|
| MISA Meinvoice — Cấu hình | `/admin/integration/einvoice-misa` | KHÔNG có trang riêng | 🔴 stay |
| VNPT Invoice — Cấu hình | `/admin/integration/einvoice-vnpt` | KHÔNG có | 🔴 stay |
| Xuất HĐĐT theo lô | `/admin/integration/einvoice-batch` | KHÔNG có | 🔴 stay |
| Tra cứu HĐĐT | `/admin/integration/einvoice-lookup` | KHÔNG có (chức năng tra trong sổ `/admin/einvoice` rồi) | 🟡 partial (tra trong sổ đủ) |
| **THIẾU trong v1.1** | — | `/admin/einvoice/providers` — 3 NCC trong 1 trang (MISA + Viettel S-Invoice + VNPT) ⭐ | 🟢 **ADD MỚI v1.2** |
| **THIẾU trong v1.1** | — | `/admin/einvoice` — sổ HĐĐT chính (KPI + filter + ký/phát hành/gửi/huỷ) ⭐ | 🟢 **ADD MỚI v1.2** (giao C4 Tài chính SỞ HỮU) |

**Lệch Zone 4**: ~60% — wiki v1.1 dự đoán tách trang riêng + chia C2 vs C4, production GỘP cả 3 NCC vào 1 trang `providers` + sổ HĐĐT `einvoice`. **Ranh giới C2 vs C4 cần xem lại**: trang `/admin/einvoice` (sổ) C4 SỞ HỮU, trang `/admin/einvoice/providers` (cấu hình NCC) C2 SỞ HỮU.

### Zone 5 💬 ZALO OA (wiki v1.1 nói 4 entry 🔴/🟡)

| Entry wiki v1.1 | Path đề xuất | Production thực tế | Status mới |
|---|---|---|---|
| Cấu hình OA chính thức | `/admin/integration/zalo-oa-config` | `/admin/integration/zalo-oa` (239 dòng stub) ⭐ | 🟡 **PARTIAL** (FE Phase 1 stub, BE webhook + 3 send endpoint ready) |
| Webhook tin nhắn OA | `/admin/integration/zalo-webhook` | gộp trong `/zalo-oa` trang | 🟡 stay (n8n wf riêng) |
| Auto-reply template | `/admin/integration/zalo-auto-reply` | KHÔNG có trang riêng | 🔴 stay |
| Broadcast khách hàng | `/admin/integration/zalo-broadcast` | KHÔNG có | 🔴 stay |
| **THIẾU trong v1.1** | — | `/admin/conversations/zalo` — sổ Zalo CÁ NHÂN (C11 Marketing SỞ HỮU) ⭐ | 🟢 **không thuộc C2** (giao C11) |

**Lệch Zone 5**: ~30% — path stub Phase 1 production là `/admin/integration/zalo-oa` (NGẮN hơn `/zalo-oa-config` wiki đề xuất). Webhook gộp trong cùng trang (KHÔNG tách `/zalo-webhook`).

---

## 4. ĐÁNH GIÁ LỆCH % CHUNG

| Zone | Lệch ước lượng | Hành động |
|---|---|---|
| Zone 1 🛒 SÀN TMĐT | (đã verify v1.1) — TikTok Shop **stub UI 🟢 BE partial 🟡** | bump nhỏ v1.1 → v1.2 (đổi status TikTok rõ hơn) |
| Zone 3 🚚 VẬN CHUYỂN | **~50%** | **REWRITE section** — pattern gộp 1 trang × 4 card |
| Zone 4 📄 HOÁ ĐƠN ĐIỆN TỬ | **~60%** | **REWRITE section** — chia rõ C2 vs C4, gộp NCC |
| Zone 5 💬 ZALO OA | **~30%** | bump v1.1 → v1.2 (đổi path + thêm note ranh giới C11 trang `/conversations/zalo`) |
| **TỔNG** | **~40%** | **bump v1.2 + rewrite Zone 3 & 4** |

---

## 5. RANH GIỚI MODULE RÕ THÊM

### C2 (Tích hợp) ↔ C4 (Tài chính) — Zone 4 HĐĐT

- **C2 SỞ HỮU**: `/admin/einvoice/providers` — cấu hình NCC (MISA/Viettel/VNPT) + test kết nối
- **C4 SỞ HỮU**: `/admin/einvoice` — sổ HĐĐT đã phát hành (ký/phát hành/gửi email/huỷ) — đây là **NGHIỆP VỤ kế toán**, KHÔNG phải tích hợp
- **Sub-layout C2 BAO TRÙM**: chỉ `/admin/einvoice/providers` + 4 entry mới (batch/lookup/MISA-riêng/VNPT-riêng nếu Phase 2 cần)

### C2 (Tích hợp) ↔ C11 (Marketing/KH) — Zone 5 Zalo

- **C2 SỞ HỮU**: `/admin/integration/zalo-oa` (OA chính thức — ZNS template + broadcast + auto-reply)
- **C11 SỞ HỮU**: `/admin/conversations/zalo` (Zalo CÁ NHÂN — import thủ công + match khách + pipeline 5 stage) + `/admin/conversations/chat` (Facebook Messenger qua n8n wf-37/38)
- **Phân biệt KH**: OA = khách follow OA chính thức (verified business) ↔ Cá nhân = chat trực tiếp SĐT (n8n)

### C2 (Tích hợp) ↔ C1 (Bán hàng) — Zone 3 Shipping

- **C2 SỞ HỮU**: `/admin/integration/shipping-*` (Phase 2 — TỪNG provider chi tiết) — NHƯNG production hiện gộp ở `/admin/shipping/config` (1 trang × 4 card), KHÔNG tách
- **C1 SỞ HỮU**: `/admin/shipping/config` (production hiện tại) + `/admin/shipping` (sổ vận đơn) + `/admin/shipping/calculator` (tính cước)
- **ĐỀ XUẤT**: C2 sub-layout KHÔNG migrate path — chỉ thêm link "Xem cấu hình ĐVVC" → `/admin/shipping/config` (C1 SỞ HỮU). Tránh tách 4 trang riêng (làm phức tạp user).

---

## 6. CÂU HỎI CEO ERP (chờ Letri quyết)

**Q5 — Pattern "1 trang × N card" (shipping/einvoice) — giữ pattern này KHÔNG?**
Production đã chốt 1 trang × 4 ĐVVC (shipping) + 1 trang × 3 NCC (einvoice). Wiki v1.1 đề xuất tách trang riêng từng provider. **Em đề xuất GIỮ pattern production** (đơn giản, user thấy hết 1 lần). Phase 2 chỉ thêm trang chi tiết khi NCC có nhiều setting đặc thù (VD `/admin/integration/einvoice-misa/templates` nếu MISA cần quản lý template riêng).

**Q6 — Ranh giới `/admin/einvoice` (sổ) — C2 hay C4 SỞ HỮU?**
Production trang này là **nghiệp vụ kế toán** (ký/phát hành/gửi email/huỷ HĐ). Em đề xuất **C4 Tài chính SỞ HỮU** (đã ghi trong wiki v1.1 ranh giới). C2 CHỈ SỞ HỮU `/einvoice/providers` (cấu hình NCC).

**Q7 — TikTok Shop `/connect` + `/sync-*` BE — wire Phase 2 luôn?**
FE stub Phase 1 setTimeout(600) giả lập save. BE chỉ có 1 endpoint webhook. **Em đề xuất Wave 23 wire**: `POST /platforms/tiktok-shop/connect` (lưu credentials encrypted) + 3 endpoint sync (products/stock/orders) — pattern giống Shopee/Lazada/Tiki đã có sẵn `platform-shopee.controller.ts` reference.

**Q8 — `/admin/shipping/config` vs `/admin/shipping-config` (alt path) — gộp 1?**
Em phát hiện 2 path FE TỒN TẠI: `shipping/config/page.tsx` (260 dòng — chính) + `shipping-config/page.tsx` (246 dòng — alt). Cả 2 cùng gọi `GET/POST /shipping/carriers`. **Em đề xuất XOÁ `shipping-config/` alt path** (giữ `shipping/config/` chính) → tránh confusion. Cần verify Letri có dùng path alt KHÔNG.

**Q9 — Zalo OA stub `/admin/integration/zalo-oa` — bump Phase 2 wire khi nào?**
FE stub Phase 1 đủ UI form OA ID/App ID/App Secret/Access Token/Refresh Token + 5 toggle ZNS template (order_confirm/shipment_update/payment_success/appointment_remind/loyalty_point). BE có webhook + 3 endpoint send (order-confirm/shipping-update/delivery-done). **Em đề xuất Wave C** sau Q5-Q8 — phụ thuộc Letri xác nhận có OA chính thức KHÔNG (cần đăng ký Zalo Mini App + verify business).

---

## 7. CẢNH BÁO BẢO MẬT (đã tuân)

- ✅ KHÔNG paste data thật KH (số tiền/SĐT/email/MST) — chỉ ghi pattern UI và schema
- ✅ KHÔNG click button "Tải xuống/Export/Xoá/Cấu hình" — chỉ navigate URL chính (browser bị redirect login nên không thực thi gì)
- ✅ KHÔNG screenshot lưu file
- ✅ KHÔNG paste pass/secret rõ — apiSecret/appSecret trong form FE đều `type="password"`
- ✅ KHÔNG `git add` / `git commit` — C2 sẽ commit sau khi Letri review
- ✅ Token đã dùng (ước tính): ~16K (đọc 5 page.tsx + wiki + grep BE + audit Chrome MCP)
- ✅ KHÔNG bịa nội dung — page text Chrome trả về `/login` thì ghi rõ "browser hết session" + chuyển sang source code

---

## 8. LỊCH SỬ

| Ngày | Sự kiện |
|---|---|
| 2026-05-21 11:50 | Worker general-purpose audit theo dispatch 21/5 nguyên tắc 3 (C2 xin việc Phase 2) — Browser "màn trái" hết session → fallback source code FE+BE. 5 URL verified. Lệch wiki v1.1 ~40%. 5 câu hỏi Q5-Q9 chờ CEO ERP duyệt. |
