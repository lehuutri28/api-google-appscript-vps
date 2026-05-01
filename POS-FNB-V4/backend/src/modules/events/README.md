# Module: Events

## Mục đích
Outbox pattern cho webhook system — Sprint 5.
Ghi event vào DB, worker poll và gửi đến Zalo/Email/webhook khách.

## Sprint 1
Entity skeleton. Sprint 5 implement worker + delivery.

## Event types kế hoạch
- `order.completed` — Đơn hoàn thành → trigger finance ghi thu
- `tax.alert` — Cảnh báo thuế (DT sắp vượt ngưỡng)
- `stock.low` — Tồn kho dưới mức tối thiểu
- `invoice.required` — Nhắc bật HĐĐT khi DT > 1 tỷ
