# BRIEF: TikTok Shop Integration Implementation
**ID:** ADR-0030-TIKTOK-SHOP
**Date:** 2026-05-03
**Author:** Worker Sonnet 4.6
**Status:** AWAITING C14 REVIEW + Letri credential ACK

---

## 1. Tóm tắt

Xây dựng `platform-tiktok` module trong `apps/api/src/modules/ecommerce/` để tích hợp TikTok Shop Open API. Reuse 100% pattern từ `platform-shopee` / `platform-lazada` / `platform-tiki` hiện có. Giảm effort ~40%.

**Phạm vi:** Product sync, order import, inventory sync, promotion, affiliate, review, webhook receiver, TikTok LIVE prep (Wave 5 defer).

---

## 2. Migrations (0248-0255) — 8 bảng

| Migration | Bảng | Mục đích |
|-----------|------|---------|
| 0248 | `tiktok_shop_credentials` | OAuth token storage (encrypted), 1 shop/tenant |
| 0249 | `tiktok_shop_products` | Mapping ERP product ↔ TikTok product_id |
| 0250 | `tiktok_shop_orders` | Đơn hàng TikTok + commission tracking |
| 0251 | `tiktok_shop_inventory_sync` | Queue push tồn kho — retry 3 lần |
| 0252 | `tiktok_shop_promotions` | Flash sale + voucher metadata |
| 0253 | `tiktok_shop_affiliates` | Creator/KOL commission rate + stats |
| 0254 | `tiktok_shop_reviews` | Rating + comment + seller reply |
| 0255 | `tiktok_shop_webhook_logs` | Idempotency log cho mọi TikTok push event |

**QUAN TRỌNG cho C14:** Verify range 0248-0255 không conflict với ADR-0028 (đã dùng 0225-0229) và ADR-0029 (dùng 0106-0111). Gap 0230-0247 dự phòng cho các ADR trung gian — cần Opus CEO phân bổ trước khi implement.

---

## 3. File/Module Structure (theo pattern hiện có)

```
apps/api/src/modules/ecommerce/
├── platform-shopee/          # EXISTING — pattern tham khảo
├── platform-lazada/          # EXISTING
├── platform-tiki/            # EXISTING
└── platform-tiktok/          # NEW
    ├── tiktok.module.ts
    ├── tiktok.controller.ts       # 13 admin endpoints
    ├── tiktok.webhook.controller.ts  # 4 webhook endpoints
    ├── tiktok.service.ts          # Business logic
    ├── tiktok-auth.service.ts     # OAuth + token management
    ├── tiktok-sync.service.ts     # Product/inventory sync
    ├── tiktok-order.service.ts    # Order import + mapping
    ├── tiktok-affiliate.service.ts
    ├── tiktok-review.service.ts
    ├── tiktok-crypto.service.ts   # AES-256-GCM encrypt/decrypt token
    ├── dto/
    │   ├── connect-shop.dto.ts
    │   ├── sync-products.dto.ts
    │   ├── push-inventory.dto.ts
    │   ├── create-promotion.dto.ts
    │   └── reply-review.dto.ts
    └── schema/
        └── tiktok-shop.schema.ts   # Drizzle table definitions
```

---

## 4. Phân công C-CEO

| CEO | Task | Tuần |
|-----|------|------|
| C1 Commerce | Thêm `order_source='tiktok_shop'` vào `commerce/orders`, emit event ORDER_CREATED | Tuần 2 |
| C2 Finance | Thêm `commission_fee + affiliate_commission` vào P&L report, cột mới trong cashbook | Tuần 3 |
| C11 N8N | Tạo WF-NEW-TIKTOK-01 (poll orders 5p) + WF-NEW-TIKTOK-02 (inventory cron 10p) | Tuần 1-2 |
| C6 Platform | Thêm `TIKTOK_ENCRYPTION_KEY` vào `.env.production` + Vault (nếu dùng) | Tuần 1 |
| C9 UX | Dashboard page `/admin/ecommerce/tiktok` — Crystal Glass design | Tuần 3-4 |

**Note C11 N8N:** Tuân thủ memory rule — KHÔNG động container `root-n8n-1` đang chạy. Tạo workflow mới trong n8n UI, KHÔNG restart Docker.

---

## 5. Credential cần Letri cung cấp

Letri cần đăng ký TikTok Shop Open API (Partner Program):

1. Truy cập: `https://partner.tiktokshop.com/`
2. Đăng ký app → nhận `App Key` + `App Secret`
3. Cấu hình Authorized Redirect URI: `https://erp.wecha.vn/admin/ecommerce/tiktok/auth/callback`
4. Request permission scopes: `product.read`, `product.write`, `order.read`, `order.write`, `shop.info`, `promotion.read`, `promotion.write`
5. Gửi cho Letri điền vào `.env.production`:

```
TIKTOK_APP_KEY=<Letri điền>
TIKTOK_APP_SECRET=<Letri điền — KHÔNG paste vào chat>
TIKTOK_ENCRYPTION_KEY=<generate: openssl rand -base64 32>
```

**Lưu ý bảo mật:** Theo memory rule, KHÔNG paste `TIKTOK_APP_SECRET` rõ trong chat. Dùng `read -s TIKTOK_APP_SECRET` để nhập tay trên server.

---

## 6. N8N Workflows cần tạo

### WF-NEW-TIKTOK-01: Poll Orders (5 phút)
```
Cron trigger (*/5 * * * *)
→ HTTP Request: GET TikTok /orders/search
   params: status=PAID, create_time_from={last_poll}, create_time_to={now}
→ Loop items
→ HTTP Request: POST https://erp.wecha.vn/webhook/tiktok-shop/order-created
   (header: x-internal-secret=<secret>)
→ Set node: update last_poll_at
→ Error branch: Zalo notify ADMIN
```

### WF-NEW-TIKTOK-02: Inventory Sync (10 phút)
```
Cron trigger (*/10 * * * *)
→ HTTP Request: GET https://erp.wecha.vn/admin/ecommerce/tiktok/inventory/pending-sync
→ Loop batches (max 50 SKU/batch)
→ HTTP Request: POST https://erp.wecha.vn/admin/ecommerce/tiktok/inventory/push-batch
→ Error branch: retry sau 5p, max 3 lần, rồi Zalo alert
```

---

## 7. Test Cases (8 cases)

| TC | Scenario | Expected |
|----|---------|---------|
| TC-01 | OAuth connect → TikTok consent → callback | credentials lưu DB encrypted, status connected |
| TC-02 | Token expired → cron refresh | access_token renewed, expires_at updated |
| TC-03 | POST /products/sync với 50 SKU | 50 tiktok_shop_products updated, sync_status=synced |
| TC-04 | Webhook order-created (lần 1) | Order import vào ERP, inventory decremented |
| TC-05 | Webhook order-created (lần 2 — duplicate) | Return 200, KHÔNG tạo đơn trùng (idempotency) |
| TC-06 | POST /inventory/push khi qty=0 | TikTok stock=0, tiktok_shop_inventory_sync.status=success |
| TC-07 | Review rating=1 chưa reply → GET /reviews?status=unanswered | Có trong list |
| TC-08 | POST /reviews/:id/reply → TikTok API | seller_reply lưu DB, replied_at set, review_status=replied |

---

## 8. Effort Estimate

| Phase | Nội dung | Estimate |
|-------|---------|---------|
| Wave 1 (tuần 1) | Schema migration 0248-0255 + OAuth + credential service | 2-3 ngày |
| Wave 2 (tuần 1-2) | Product sync + inventory sync + n8n WF-02 | 3-4 ngày |
| Wave 3 (tuần 2-3) | Order import + webhook handler + idempotency + n8n WF-01 | 4-5 ngày |
| Wave 4 (tuần 3-4) | Affiliate dashboard + review management + dashboard API | 3-4 ngày |
| QA + buffer | Test 8 TC + fix + C14 review | 2-3 ngày |
| **Total** | | **3-4 tuần** |

**Tiết kiệm so với dev mới:** ~40% nhờ reuse TikTokAuthService pattern từ Shopee OAuth, reuse IdempotencyMiddleware, reuse WebhookLogRepository.

---

## 9. Open Questions cần Letri ACK trước tuần 1

| # | Câu hỏi | Impact |
|---|---------|--------|
| Q1 | Đã có TikTok Shop Seller account chưa? App Key/Secret? | BLOCKING — không có không connect được |
| Q2 | Affiliate commission rate mặc định là bao nhiêu %? (8%? 10%?) | Cần seed data affiliates |
| Q3 | Flash sale do TikTok cấp slot hay Wecha tự chọn? | Ảnh hưởng promotion UX flow |
| Q4 | Review reply: ADMIN tự reply hay có template tự động? | Ảnh hưởng design review workflow |
| Q5 | TikTok LIVE — có kế hoạch Q3/2026 không? | Nếu có, Wave 5 cần start design sớm hơn |

---

## 10. Deploy Rules (theo HYBRID strategy memory rule)

- CODE THÊM module mới, KHÔNG sửa platform-shopee/lazada/tiki
- Mỗi Wave: backup DB + smoke test trước khi merge
- Migration chạy từng bảng, không batch 8 cùng lúc
- KHÔNG restart n8n Docker — chỉ thêm workflow trong n8n UI
- Secrets: Letri gõ tay `read -s` trên server, KHÔNG paste trong chat

---

*BRIEF ADR-0030 TikTok Shop | Worker Sonnet 4.6 | 2026-05-03*
