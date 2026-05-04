# BRIEF — Batch 2 — 11 flow ERP automation MEDIUM (sonnet tier)

**Date**: 2026-05-04
**Author**: C11 N8N AUTOMATION
**Worker target**: worker-sonnet 4.6 (cost ~$3.50 tổng, ETA 30-40h)
**Reference**: `docs/plans/n8n_2026-05-04-22-flow-worker-dispatch-plan.md`

→ Header bắt buộc đọc + nguyên tắc bất biến + path lưu + credential reuse: **xem Batch 1 brief**, áp dụng nguyên si.

---

# BRIEF #1 — wf-55 PO Auto từ Low Stock

**Mục đích**: Khi inventory chạm `min_stock` → tự tạo PO draft với supplier mặc định + giá lookup → quản lý duyệt.

**Trigger**: Webhook event `inventory.low_stock` (từ ERP) HOẶC cron 7h sáng

**Steps**:
1. Trigger
2. Postgres SELECT products tồn < min_stock + auto_reorder=true:
   ```sql
   SELECT p.id, p.name, p.sku, p.min_stock, i.quantity AS on_hand,
     (p.min_stock * 2 - i.quantity) AS qty_to_order,
     p.default_supplier_id, s.name AS supplier_name
   FROM products p
   JOIN inventory i ON i.product_id = p.id
   LEFT JOIN suppliers s ON s.id = p.default_supplier_id
   WHERE i.quantity < p.min_stock AND p.auto_reorder = true;
   ```
3. Group by supplier (1 PO/supplier với nhiều SP)
4. Loop supplier → POST `/api/v1/admin/purchase-orders/draft`:
   ```json
   {
     "supplier_id": "...",
     "items": [{"product_id":"...","qty":10,"unit_price":...}],
     "notes": "Auto-generated from low-stock cron"
   }
   ```
5. Telegram alert procurement: "PO draft #123 supplier ABC, 5 SP, tổng 2.5tr"

**Test plan**: 5 SP cùng 1 supplier → 1 PO draft, 3 SP 3 supplier → 3 PO

**Output**: `n8n_wf-55-po-auto-from-low-stock.json`

---

# BRIEF #2 — wf-56 MRP Daily Plan

**Mục đích**: 5h sáng tổng hợp nhu cầu sản xuất hôm nay → BOM → list NL cần → so kho → flag thiếu.

**Trigger**: Cron `0 5 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT production schedule today:
   ```sql
   SELECT product_id, planned_qty FROM production_schedule
   WHERE plan_date = CURRENT_DATE AND status = 'pending';
   ```
3. Postgres SELECT BOM cho từng SP:
   ```sql
   SELECT b.parent_product_id, b.material_id, b.qty_per_unit, m.name
   FROM rnd_formulas b JOIN products m ON m.id = b.material_id
   WHERE b.parent_product_id = ANY($1::uuid[]);
   ```
4. Code aggregate: `total_needed[material_id] = SUM(planned_qty * qty_per_unit)`
5. Postgres SELECT on_hand từ `manufacturing-warehouse` inventory
6. Code tính gap = needed - on_hand
7. IF gap > 0 → POST PO draft (giống wf-55 logic)
8. Telegram báo cáo MRP daily với breakdown

**Output**: `n8n_wf-56-mrp-daily-plan.json`

---

# BRIEF #3 — wf-58 E-Invoice Auto Issue

**Mục đích**: Mỗi đơn `status=completed` → call eInvoice API → save invoice_id + URL.

**Trigger**: Webhook `order.completed` (từ ERP event-driven)

**Steps**:
1. Webhook receiver
2. Validate payload (order_id, customer info có VAT info đầy đủ)
3. POST ERP `/api/v1/admin/einvoice/issue`:
   ```json
   {"order_id":"...", "form":"01GTKT0/001", "serial":"AA/24E"}
   ```
4. ERP gọi adapter eInvoice (VNPT/Misa/EFY) → trả invoice_no + pdf_url
5. Postgres UPDATE `orders.einvoice_id, einvoice_url`
6. IF customer email → gửi email kèm PDF
7. Telegram log

**Failure modes**:
- eInvoice API timeout 30s → retry 3 lần wait 60s
- Khách thiếu MST → flag `pending_einvoice`, KHÔNG gửi

**Output**: `n8n_wf-58-einvoice-auto-issue.json`

---

# BRIEF #4 — wf-59 Cashbook End-of-Day Sync

**Mục đích**: 23h SUM POS sales today vs cashier_close → đối soát + flag chênh lệch.

**Trigger**: Cron `0 23 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT POS today by branch:
   ```sql
   SELECT branch_id, SUM(total_amount) AS pos_revenue, COUNT(*) AS order_count,
     SUM(CASE WHEN payment_method='cash' THEN total_amount ELSE 0 END) AS cash_amount,
     SUM(CASE WHEN payment_method='transfer' THEN total_amount ELSE 0 END) AS transfer_amount
   FROM orders WHERE status='completed' AND DATE(created_at) = CURRENT_DATE
   GROUP BY branch_id;
   ```
3. Postgres SELECT cashier_close_log today
4. Code so sánh: `diff = pos_revenue - cashier_declared`
5. POST `/api/v1/admin/cashbook/end-of-day`:
   ```json
   {"branch_id":"...", "date":"...", "pos":..., "cash":..., "transfer":..., "diff":..., "notes":""}
   ```
6. IF |diff| > 50k → Telegram alert "🚨 Branch {x} chênh {diff}đ"

**Output**: `n8n_wf-59-cashbook-end-of-day.json`

---

# BRIEF #5 — wf-60 Online Order Webhook (Landing → ERP)

**Mục đích**: Nhận đơn từ landing page Wecha → validate → tạo order ERP.

**Trigger**: Webhook POST `/webhook/online-order`

**Steps**:
1. Webhook receiver
2. Validate payload schema (zod-like trong Code node):
   - email valid, phone VN, name ≥3 ký tự, items array ≥1
3. Verify HMAC signature (header `X-Wecha-Signature`)
4. Lookup customer:
   - SELECT từ `customers` WHERE phone OR email match
   - IF không có → POST `/customers` tạo mới
5. POST `/api/v1/orders`:
   ```json
   {"customer_id":"...", "items":[...], "channel":"online", "source":"landing-wecha"}
   ```
6. Trả webhook 200 với order_id + tracking URL
7. Telegram alert sale: "Đơn online mới #1234, 250k, KH: Tên"
8. Trigger wf-58 einvoice nếu khách có MST

**Failure modes**:
- HMAC sai → 401 + log spam
- SP hết hàng → trả 200 + email khách "đang liên hệ"

**Output**: `n8n_wf-60-online-order-webhook.json`

---

# BRIEF #6 — wf-61 Shipping Adapter (GHN/GHTK/Viettel)

**Mục đích**: Khi `order.status='ready_to_ship'` → tự gọi API hãng vận chuyển → lưu mã vận đơn.

**Trigger**: Webhook event `order.ready_to_ship`

**Steps**:
1. Webhook receiver với order_id
2. Postgres SELECT order + customer address + shipping_method
3. Switch by shipping_method:
   - **GHN**: POST `/v2/shipping-order/create` với token GHN
   - **GHTK**: POST `/services/shipment/order/?ver=1.5`
   - **Viettel**: POST `/api/order/createOrder`
4. Mỗi adapter trả tracking_code + estimated_delivery
5. POST `/api/v1/admin/shipments`:
   ```json
   {"order_id":"...","carrier":"GHN","tracking_code":"...","estimated_delivery":"..."}
   ```
6. Update `orders.status='shipped'`
7. Send Zalo OA khách: "Đơn #{order_id} đã giao vận GHN, mã {tracking_code}"

**Idempotency**: key = `shipping-{order_id}` để tránh tạo 2 vận đơn

**Output**: `n8n_wf-61-shipping-adapter-multi-carrier.json`

---

# BRIEF #7 — wf-62 HR Attendance Sync (Sheet ↔ ERP)

**Mục đích**: 0h và 12h sync chấm công Google Sheet ↔ ERP `hr-attendance`.

**Trigger**: Cron `0 0,12 * * *`

**Steps**:
1. Schedule
2. Google Sheets read tab "ChamCong" của Sheet HR (Letri provide ID)
3. Code parse:
   - Mỗi row: employee_code, date, check_in, check_out
4. Postgres UPSERT `hr_attendance`:
   ```sql
   INSERT INTO hr_attendance (employee_id, work_date, check_in, check_out, source)
   VALUES (...) ON CONFLICT (employee_id, work_date)
   DO UPDATE SET check_in=$3, check_out=$4, last_synced=NOW();
   ```
5. Postgres flag bất thường:
   - `check_in > 8:30` → late
   - `check_out IS NULL` → missing
6. Telegram báo cáo HR

**Output**: `n8n_wf-62-hr-attendance-sync.json`

---

# BRIEF #8 — wf-63 Payment Request Overdue Alert

**Mục đích**: 8h và 14h flag PR > 24h chưa duyệt → Telegram lead phòng tài chính.

**Trigger**: Cron `0 8,14 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT:
   ```sql
   SELECT pr.id, pr.amount, pr.requested_by, e.name, pr.requested_at
   FROM payment_requests pr
   JOIN hr_employees e ON e.id = pr.requested_by
   WHERE pr.status = 'pending'
     AND pr.requested_at < NOW() - INTERVAL '24 hours';
   ```
3. Telegram format
4. Optional: gửi email cho approver

**Output**: `n8n_wf-63-payment-request-overdue.json`

---

# BRIEF #9 — wf-68 Returns Auto-Approve

**Mục đích**: Khi `return.created` → check rule auto-approve hoặc escalate manager.

**Trigger**: Webhook event `return.created`

**Steps**:
1. Webhook receiver với return_id
2. Postgres SELECT return + order info
3. Code check rule:
   - `total_amount < 500k` AND `days_since_purchase < 7` AND `reason in ['hu_hong','sai_san_pham']` → AUTO
   - Còn lại → ESCALATE
4. IF AUTO: POST `/admin/returns/{id}/approve` + refund
5. IF ESCALATE: Telegram tag manager + assign task

**Output**: `n8n_wf-68-returns-auto-approve.json`

---

# BRIEF #10 — wf-69 CMMS Schedule + Alert

**Mục đích**: 7h sáng schedule task bảo trì máy + alert task overdue.

**Trigger**: Cron `0 7 * * *`

**Steps**:
1. Schedule
2. Postgres SELECT cmms_schedules due today
3. Postgres INSERT cmms_tasks (status='pending') cho từng schedule
4. SELECT tasks status='pending' overdue > 3 days
5. Telegram alert kỹ thuật + assign task overdue

**Output**: `n8n_wf-69-cmms-schedule-alert.json`

---

# BRIEF #11 — wf-70 Manufacturing Cost Recompute

**Mục đích**: Khi giá NL thay đổi (event `material.price_updated`) → recompute cost BOM của tất cả SP dùng NL đó.

**Trigger**: Webhook event `material.price_updated`

**Steps**:
1. Webhook với material_id + new_price
2. Postgres SELECT SP dùng NL này:
   ```sql
   SELECT DISTINCT parent_product_id FROM rnd_formulas WHERE material_id = $1;
   ```
3. Loop từng SP:
   - SELECT toàn bộ BOM
   - Code recompute total_cost
   - POST `/admin/manufacturing-cost/recompute/{product_id}`
4. Telegram báo: "Recompute cost {N} SP do NL X đổi giá"

**Output**: `n8n_wf-70-manufacturing-cost-recompute.json`

---

## 📋 CHECKLIST CHO MỖI WORKER (giống Batch 1)

- [ ] File JSON validate
- [ ] Tags `production` + `domain:` + `criticality:`
- [ ] Retry + onError mọi node fail
- [ ] Test 5 case sticky note
- [ ] README sticky note đầu flow
- [ ] TASK_LOG entry audit + kết quả
- [ ] Commit branch `n8n/<NN>-<slug>`

## 🎯 ĐẶC BIỆT BATCH 2

- 5/11 flow là **webhook-driven** (#1, #3, #5, #6, #9, #11) → cần test với Postman/curl payload
- 6/11 flow có **Telegram alert** → reuse credential `Telegram-lamhinhdepbot`
- 4/11 flow có **rate limit risk** (eInvoice API, GHN, GHTK) → BẮT BUỘC retry+wait
- 2/11 flow đụng **Google Sheets** (#7) → reuse credential googleSheets

---

*C11 — Brief Batch 2 — 2026-05-04*
