# BRIEF: POS Table Map + QR Self-Order Implementation

> ADR: 0026
> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (claude-sonnet-4-6)
> Status: Awaiting Opus CEO + Letri ACK
> Target: Wecha Flagship + Franchise Chain (50-1000 quán)

---

## Tóm tắt business

POS hiện tại THIẾU 2 tính năng CRITICAL so benchmark KiotViet/Sapo/Toast:
1. **Sơ đồ bàn** (drag-drop floor plan, realtime table status)
2. **QR self-order** (KH quét QR → tự gọi món → thanh toán online)

Gap này blocking việc mở quán flagship Phache + scale nhượng quyền. Nếu dùng SaaS bên ngoài: 200k-500k/tháng/quán × 1000 quán = 200-500 triệu/tháng. Tự build = 0 recurring fee sau initial investment.

---

## Scope

### Phase 1 — Core Table Map (Tuần 1-3)

- CRUD floors + tables (drag-drop canvas)
- Table status lifecycle: empty → occupied → dirty → empty
- Open / close order theo bàn
- Dashboard sơ đồ realtime (WebSocket)
- QR generation per table

### Phase 2 — QR Self-Order (Tuần 4-6)

- QR scan → menu mobile-first Crystal Glass
- KH chọn món + modifier (đường/đá/topping)
- Submit order → WebSocket kitchen + POS
- Track order status realtime (SSE)
- Gọi nhân viên qua app

### Phase 3 — Advanced (Tuần 7-8)

- Transfer / merge / split bàn
- Online payment (VNPay + MoMo) tại bàn qua QR
- QR rotate security (cron 24h)
- Phone capture → Loyalty link (ADR-0011)
- Kitchen Display System (KDS) foundation

---

## Migration plan

| Migration | Bảng | Mô tả |
|-----------|------|-------|
| 0212 | `pos_floors` | Tầng/khu bàn + layout JSONB |
| 0213 | `pos_tables` | Bàn + vị trí + trạng thái |
| 0214 | `pos_table_orders` | Order gắn bàn, EXCLUDE constraint 1 open/bàn |
| 0215 | `pos_qr_codes` | Token QR rotate 24h |
| 0216 | `pos_self_order_sessions` | Session KH 4h, rate limit built-in |
| 0217 | `pos_modifier_groups` + `pos_product_modifiers` | Topping/đường/đá config |
| 0218 | `pos_table_transfers` | Audit trail chuyển/gộp/chia bàn |
| 0219 | `pos_audit_logs` | Partition tháng, mọi action |

**Tổng: 8 migration, reserved 0212-0219**

> CONFLICT CHECK: Opus CEO verify range 0212-0219 chưa bị claim bởi ADR khác trước khi C2 bắt đầu.

---

## Effort estimate

| Phase | Duration | Nhân lực |
|-------|----------|---------|
| Phase 1: Core Table Map | 3 tuần | C2 Commerce (backend) + C9 UX (canvas) |
| Phase 2: QR Self-Order | 2 tuần | C2 Commerce (API) + C9 UX (mobile web) |
| Phase 3: Advanced + Payment | 2 tuần | C2 + C9 + C11 N8N webhook |
| QA + Staging | 1 tuần | C14 QA |
| **Tổng** | **6-8 tuần** | 4 CEO con concurrent |

---

## Coordinate checklist

| Team | Việc cần làm | Deadline |
|------|-------------|---------|
| **Letri** | ACK menu mẫu quán flagship: danh sách món + modifier (đường/đá/topping options) | Tuần 1 |
| **Letri** | ACK sơ đồ tầng/khu quán Phache (có mấy tầng, sức chứa mỗi khu) | Tuần 1 |
| **Letri** | ACK payment merchant: VNPay hay MoMo ưu tiên trước? Có TK merchant chưa? | Tuần 2 |
| **C9 UX/UI** | Thiết kế drag-drop floor canvas (Crystal Glass theme) | Tuần 1-2 |
| **C9 UX/UI** | Thiết kế QR menu mobile-first (375px, load <2s) | Tuần 3-4 |
| **C9 UX/UI** | Thiết kế KDS bếp (dark mode, item status tracking) | Tuần 6-7 |
| **C2 Commerce** | Implement migration 0212-0219 | Tuần 1 |
| **C2 Commerce** | Backend 14 endpoint + Socket.IO gateway | Tuần 2-5 |
| **C11 N8N** | Webhook VNPay/MoMo IPN → ERP | Tuần 6-7 |
| **C14 QA** | 8 test case (xem bên dưới) | Tuần 7-8 |

---

## 8 Test case bắt buộc (C14 QA)

| TC | Scenario | Expected |
|----|----------|---------|
| TC-01 | NV mở order bàn A1 | Status: empty → occupied, WebSocket event table:status_changed broadcast lên floor |
| TC-02 | KH quét QR bàn A1 | Menu load đúng location, không có NVL, không có cost_price |
| TC-03 | KH chọn món + modifier | Server validate lại giá (modifier price_delta từ DB), không tin client total |
| TC-04 | KH gửi order có giá sai (client tamper) | Server reject 400, log alert |
| TC-05 | NV chuyển bàn A1 → A2 | A1: empty, A2: occupied, pos_table_transfers ghi audit |
| TC-06 | NV chia bàn (split) | 2 order riêng, item_ids phân chia đúng, tổng giá bằng order gốc |
| TC-07 | QR token rotate (manual) | Token cũ invalid ngay, scan token cũ → 401, token mới hoạt động |
| TC-08 | KH thanh toán VNPay online | Redirect → VNPay → webhook IPN → order paid → bàn dirty → NV confirm sạch → empty |

### Bonus test (nếu còn thời gian)

| TC | Scenario | Expected |
|----|----------|---------|
| TC-09 | Rate limit QR session | Gửi 51 req/phút → 429 Too Many Requests |
| TC-10 | Session expire 4h | Request sau 4h idle → 401 Session Expired |
| TC-11 | 2 NV cùng mở 1 bàn concurrent | EXCLUDE constraint PostgreSQL → 1 thành công, 1 conflict 409 |

---

## QR Security checklist (Letri review)

- [x] Token 256-bit entropy (không đoán được)
- [x] Rotate mỗi 24h tự động (cron)
- [x] Manual rotate khi cần (POS_MANAGER)
- [x] Session expire 4h không hoạt động
- [x] Rate limit 50 req/phút/session
- [x] Price validate server-side 100%
- [x] Modifier options validate từ DB (không tin client)
- [x] NVL không lộ (filter is_for_sale + product_type)
- [x] Audit log mọi scan + order + payment

---

## UI/UX requirements cho C9

### Floor Map (NV desktop)

- Canvas HTML5 (drag-drop bàn)
- Bàn có màu theo status: xanh lá (empty) / đỏ (occupied) / vàng (dirty) / xám (reserved)
- Click bàn → popup nhanh (guest count, thời gian mở, total amount, action buttons)
- Badge notification khi có call staff
- Crystal Glass theme: matcha #4CAF50 header, nâu #8B5E3C sidebar

### QR Menu (KH mobile)

- Mobile-first: max-width 430px, font Be Vietnam Pro + Lexend
- Logo + shop name dynamic từ location config (memory: `feedback_ui_logo_shop_dynamic`)
- Category tabs horizontal scroll
- Card sản phẩm: ảnh vuông, tên, giá, "+ thêm"
- Modifier sheet (bottom drawer): chọn đường/đá/topping
- Cart floating button (sticky bottom)
- Order status page: timeline từng item (pending → preparing → ready → served)
- Crystal Glass dark mode support (memory: `feedback_dark_mode_must_be_dark`)

### KDS (Bếp display — Phase 3)

- Dark mode bắt buộc (bếp thường tối)
- Grid 2 cột: "Đang làm" / "Xong"
- Card hiện: bàn số, thời gian, danh sách món
- Âm thanh ping khi order mới (tùy chỉnh on/off)

---

## Open questions cần Letri ACK

1. **Menu mẫu**: Quán Phache dự kiến bán những món gì? Modifier mặc định (đường/đá) theo % hay theo level (ít/vừa/nhiều)?
2. **Sơ đồ quán**: Phache có mấy tầng/khu? Số bàn mỗi khu? Hình dạng bàn (tròn/vuông)?
3. **Payment**: VNPay hay MoMo ưu tiên? Đã có merchant account chưa?
4. **QR URL domain**: Dùng `order.wecha.vn` hay subdomain khác? Hay cùng domain ERP?
5. **Phone capture**: Có muốn bắt buộc KH để SĐT khi order không, hay optional?

---

## Risk register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Migration number conflict 0212-0219 | Thấp | Cao | Opus CEO verify trước khi C2 commit |
| VNPay webhook delay / fail | Trung bình | Cao | Idempotency key + retry 3x + alert Slack |
| WebSocket memory leak (nhiều quán) | Thấp | Cao | Socket.IO room cleanup khi session expire |
| QR menu load chậm 3G | Trung bình | Trung bình | Static HTML fallback + service worker cache |
| KH share QR screenshot | Cao | Thấp | 24h rotate + session expire giảm thiểu |
| Canvas drag-drop phức tạp | Trung bình | Thấp | Dùng library react-dnd hoặc konva.js thay tự build |

---

## Files tạo ra

- `docs/adr/0026-pos-table-map-qr-self-order.md` — ADR đầy đủ
- `docs/adr/BRIEF-pos-table-map-qr-implementation-20260504.md` — File này

---

## Liên quan

- ADR-0001 Multi-tenant schema
- ADR-0006 Zero Trust security
- ADR-0011 Loyalty (phone from QR)
- ADR-0016 Franchise Manager (branch model)
- Memory: `feedback_security_nl_sx_no_leak_pos`
- Memory: `feedback_ui_wecha_crystal_glass`
- Memory: `feedback_dark_mode_must_be_dark`
- Memory: `feedback_ui_logo_shop_dynamic`
