# Module: POS

## Mục đích
Point of Sale F&B: menu, đơn hàng, thanh toán, khuyến mãi, kho nguyên liệu.

## Sprint 1
17 entity skeleton. Sprint 3 sẽ build full service + controller.

## Entities (17)
### Menu
- `apipos_pos_categories` — Danh mục món
- `apipos_pos_menu_items` — Món trong menu (giá bán, giá vốn)
- `apipos_pos_menu_options` — Nhóm tuỳ chỉnh (đường/đá/topping/size)
- `apipos_pos_menu_option_choices` — Lựa chọn trong nhóm (0%, 70%, trân châu)

### Đơn hàng
- `apipos_pos_orders` — Đơn POS (multi-channel: pos/shopee/grab)
- `apipos_pos_order_items` — Món trong đơn (snapshot giá)
- `apipos_pos_order_item_options` — Tuỳ chỉnh món trong đơn (snapshot extra_price)
- `apipos_pos_payments` — Thanh toán (wallet_id từ finance module)

### Khuyến mãi (6 loại)
- `apipos_pos_promotions` — KM master (percent/amount/combo/buy_x_get_y/gift_by_qty/gift_by_amount)
- `apipos_pos_promotion_combo_items` — Chi tiết combo
- `apipos_pos_promotion_gifts` — Kho quà tặng vật lý

### Khách hàng POS
- `apipos_pos_customers` — Khách cuối F&B (điểm VIP, lịch sử)

### Kho
- `apipos_inv_nguyen_lieu` — Nguyên liệu (BẢO MẬT — không leak POS)
- `apipos_inv_btp` — Bán thành phẩm (topping đã nấu — staff POS xem được)
- `apipos_inv_nhap_kho` — Phiếu nhập kho NL
- `apipos_inv_xuat_kho` — Phiếu xuất kho (auto khi đơn hoàn thành)
- `apipos_inv_log_kho` — Audit log tồn kho (immutable)

## Business rules
- Khi đơn HOAN_THANH: auto tạo phiếu THU vào finance_thuchi + xuất kho NL
- Snapshot tên+giá món khi bán — lịch sử không đổi khi sửa menu
- is_gift=true: tặng món — price=0 nhưng vẫn tính cost
- NL BẢO MẬT: API endpoint NL phải có RBAC chặt chẽ Sprint 3
