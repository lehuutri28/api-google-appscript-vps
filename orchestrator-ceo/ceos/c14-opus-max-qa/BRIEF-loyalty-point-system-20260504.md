# BRIEF: Loyalty Point System — Implementation Spec cho Opus CEO ERP

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0008-LOYALTY-20260504)
> ADR ref: `docs/adr/0008-loyalty-point-system.md`
> Recipient: Opus CEO ERP (C1 Commerce + team)
> Status: Ready for implementation review

---

## Tóm tắt bằng tiếng đời thường

Hệ thống tích điểm để giữ chân khách hàng. Khách mua hàng được tích điểm, điểm đổi được tiền giảm giá. Khách mua nhiều (tier cao) thì được cộng điểm nhiều hơn. Sinh nhật được cộng gấp đôi. Giới thiệu bạn mới mua lần đầu thì được 50 điểm. Khoá học Passion Link cũng tích điểm.

Chống gian lận: nếu 1 người kiếm quá nhiều điểm trong 1 ngày hoặc đổi nhiều quá, hệ thống sẽ báo động cho quản lý kiểm tra trước khi duyệt.

Điểm có hạn dùng 12 tháng — nếu khách không hoạt động thì mất, nhưng được báo trước 30 ngày để có cơ hội dùng hoặc quay lại mua để điểm không bị xóa.

---

## Ưu tiên implement

**Phase 1 (Sprint hiện tại — 2 tuần):**
1. Schema + migration (0108-0111)
2. Loyalty account auto-create khi KH đặt đơn lần đầu
3. EP-3 earn (gắn vào order completion hook)
4. EP-4 redeem cơ bản (không cần approval flow)
5. EP-1 + EP-2 KH xem balance + lịch sử

**Phase 2 (Tuần 3-4):**
6. EP-6 admin adjust thủ công
7. EP-7 admin cấu hình rules
8. EP-5 admin dashboard
9. EP-8 fraud alerts
10. Approval flow cho redeem > 500 pts
11. Batch job expire + notification n8n

---

## Effort Estimate

| Task | Người phụ trách | Ước tính |
|---|---|---|
| Schema + migration 0108-0111 | C1 Commerce | 0.5 ngày |
| LoyaltyAccountService (earn logic) | C1 | 1 ngày |
| LoyaltyRedeemService (spend + validation) | C1 | 1 ngày |
| EP-1, EP-2 KH APIs | C1 | 0.5 ngày |
| EP-3 earn internal hook vào orders | C1 | 0.5 ngày |
| EP-4 redeem API | C1 | 1 ngày |
| EP-5, EP-6, EP-7, EP-8 admin APIs | C1 | 1.5 ngày |
| Approval flow + manager notification | C1 + C11 n8n | 1 ngày |
| Redis caching cho balance | C1 | 0.5 ngày |
| Batch job expire (cron) | C1 | 0.5 ngày |
| n8n workflow expire warning | C11 | 1 ngày |
| Tier auto-upgrade logic | C1 | 0.5 ngày |
| Fraud alert detection | C1 | 0.5 ngày |
| Unit tests (5 happy path + 5 error) | C1 | 1 ngày |
| **TOTAL** | | **~10 ngày = 2 tuần** |

**Buffer +50% cho edge cases, review, QA: ~3 tuần thực tế**
**Total estimate: 3-4 tuần**

---

## Module structure đề xuất

```
apps/api/src/modules/marketing/loyalty/
├── loyalty.module.ts
├── loyalty.controller.ts          # EP-1, EP-2, EP-4 (customer-facing)
├── loyalty-admin.controller.ts    # EP-3, EP-5, EP-6, EP-7, EP-8 (admin)
├── loyalty.service.ts             # Business logic core
├── loyalty-earn.service.ts        # Earn calculation + tier check
├── loyalty-redeem.service.ts      # Redeem validation + approval
├── loyalty-expire.service.ts      # Expire batch logic
├── loyalty-fraud.service.ts       # Anti-fraud detection
├── loyalty-tier.service.ts        # Tier upgrade/downgrade
├── dto/
│   ├── earn-loyalty.dto.ts
│   ├── redeem-loyalty.dto.ts
│   ├── adjust-loyalty.dto.ts
│   ├── loyalty-rule.dto.ts
│   └── ...
├── schema/
│   ├── loyalty-accounts.schema.ts
│   ├── loyalty-transactions.schema.ts
│   ├── loyalty-tiers.schema.ts
│   ├── loyalty-rules.schema.ts
│   ├── loyalty-redemptions.schema.ts
│   └── loyalty-fraud-alerts.schema.ts
└── loyalty.scheduler.ts           # Cron expire + tier recalc
```

---

## Migration Reserve

> Kiểm tra migration số mới nhất trong `apps/api/src/database/migrations/` TRƯỚC khi tạo.
> Rule: `feedback_migration_number_coordination`

Đề xuất reserve (verify thực tế trước khi dùng):
- **0108** — Create loyalty tables (6 bảng + enum types + indexes)
- **0109** — Seed loyalty_tiers default (5 tiers: Bronze → Diamond)
- **0110** — Seed loyalty_rules default (7 rules: base earn, tier multipliers, birthday, referral, spend config, expiry config)
- **0111** — Add `referred_by_customer_id UUID` to `customers` table (nếu chưa có field này)

---

## Rules liên quan cần tuân thủ

### Khi implement schema:
- `rule N5`: Mọi bảng có `tenant_id uuid NOT NULL` + index compound `(tenant_id, ...)`
- `rule N6`: Audit fields `created_at, created_by, updated_at, updated_by` trên mọi bảng có mutation
- `loyalty_transactions`: TUYỆT ĐỐI không có `updated_at` — append-only, bất biến

### Khi implement endpoints:
- `rule N11`: Idempotency-Key header BẮT BUỘC với EP-3, EP-4, EP-6. Validate format `/^[a-zA-Z0-9_-]{16,128}$/`
- `rule N14`: Soft-delete trên `loyalty_accounts`, `loyalty_rules`, `loyalty_redemptions`
- Rule 04 API: URL format, response format, error code RFC 7807
- Rule 02 Multi-tenant: Guard + Service + Drizzle middleware + RLS

### Liên kết memory rules:
- **`project_thu_phai_phan_loai_chiu_thue`**: Điểm đổi = giảm giá (không phải doanh thu). Khi KH dùng 200 điểm = giảm 200.000đ → DT ghi sổ là giá sau giảm. KHÔNG cộng 200.000đ vào DT. Confirm với kế toán Nhi trước khi live.
- **`NMVAT 5 KH B2B`**: NMVAT chỉ phục vụ 5 KH B2B (PLHCM/PLHN/PLCT/PLDN/KH_AV). Loyalty account vẫn tạo đủ cho 5 KH này nhưng nên tag `is_b2b = true` để báo cáo tách biệt. Không cần feature khác biệt.
- **`project_pos_visibility_per_branch`**: Loyalty account gắn `customer_id` — không phải `branch_id`. KH có thể dùng điểm ở bất kỳ chi nhánh nào (không lock branch). Confirm lại với Letri nếu muốn khác.
- **`feedback_security_nl_sx_no_leak_pos`**: Loyalty API không expose thông tin giá cost/BOM. Chỉ expose điểm + tier, không expose revenue_12m raw (chỉ show "cần thêm X doanh số để lên tier").

---

## Test Scenarios (10 case bắt buộc pass trước khi merge)

### Happy path:

**TC-1: Earn cơ bản (PA-A tier)**
- KH tier Bronze đặt đơn 500.000đ
- Expected: earn `floor(500000/10000) * 1.0 = 50 points`
- Balance: 0 + 50 = 50

**TC-2: Earn với tier multiplier (Silver)**
- KH tier Silver (x1.2) đặt đơn 500.000đ
- Expected: `floor(500000/10000) * 1.2 = floor(60) = 60 points`
- Balance cộng 60

**TC-3: Birthday bonus**
- KH tier Bronze, tháng hiện tại = tháng sinh nhật
- Đặt đơn 500.000đ
- Expected: base 50 pts + birthday bonus (50 * 2 = 100 pts) = 150 pts (hoặc base * 1 + base * 2 = tùy rule implementation, document rõ)
- Note: clarify với Letri: birthday x2 là nhân tier hay cộng thêm 1 lần base?

**TC-4: Redeem hợp lệ**
- KH có 200 pts, đơn 500.000đ
- Redeem 150 pts → discount 150.000đ
- Validate: 150.000 < 500.000 * 0.5 = 250.000 → OK
- Balance: 200 - 150 = 50

**TC-5: Referral earn**
- KH A giới thiệu KH B
- KH B đặt đơn đầu tiên hoàn thành
- KH A nhận 50 pts (EARN_REFERRAL)

**TC-6: Idempotency earn**
- Gọi EP-3 với cùng `Idempotency-Key` 2 lần
- Lần 2 return response lần 1 (không earn double)
- Balance không thay đổi ở lần 2

### Error path:

**TC-7: Redeem vượt 50% đơn**
- KH có 1000 pts, đơn 100.000đ
- Redeem 200 pts (200.000đ) > 100.000 * 0.5 = 50.000đ
- Expected: 422 `EXCEEDS_MAX_REDEEM_PCT`

**TC-8: Combo point + promo code**
- Đơn đã áp promo code `SUMMER20`
- KH cố redeem 50 pts
- Expected: 422 `COMBO_NOT_ALLOWED`

**TC-9: Fraud alert trigger**
- KH earn 1200 pts trong 1 ngày (ví dụ: 12 đơn x 100pts)
- Expected: `loyalty_fraud_alerts` tạo record OPEN + manager nhận notification
- KH vẫn earn bình thường (alert không block earn, chỉ flag)

**TC-10: Multi-tenant isolation**
- Tenant A có KH với id `cust-123` (500 pts)
- Tenant B có KH với id `cust-123` (100 pts)
- GET balance với JWT tenant A chỉ thấy 500 pts
- TUYỆT ĐỐI không cross-tenant

---

## n8n Workflows cần tạo (C11 phụ trách)

### WF-LOYALTY-01: Expire Warning (30 ngày)
- Trigger: daily cron 8:00 AM
- Logic: query `loyalty_accounts WHERE soft_expire_at BETWEEN now() AND now()+30days`
- Action: gửi Zalo/email "Bạn còn X điểm sắp hết hạn vào ngày DD/MM"
- Note: tuân thủ rule `feedback_n8n_docker_dont_touch` — không restart n8n container

### WF-LOYALTY-02: Tier Upgrade Notification
- Trigger: internal webhook từ LoyaltyTierService khi upgrade
- Action: gửi congratulations message qua Zalo + email
- Include: badge tier mới, benefits mới

### WF-LOYALTY-03: Fraud Alert Manager Notification
- Trigger: webhook từ LoyaltyFraudService khi tạo alert
- Action: gửi Zalo cho manager on-duty với link `/admin/loyalty/fraud-alert`

---

## Câu hỏi cần Letri confirm trước khi implement

> Ghi vào TASK_LOG format `HỎI` nếu cần Letri trả lời

1. **Birthday bonus calculation**: x2 toàn bộ (tier * birthday) hay birthday thêm 1 lần base? Ví dụ Silver (x1.2) + birthday tháng sinh: tổng multiplier = 1.2 * 2 = 2.4? hay 1.2 + 1.0 = 2.2? → Recommend: cộng dồn (1.2 + 1.0 bonus = 2.2x) để tránh quá cao

2. **Loyalty cross-brand**: KH mua ở Passion Link tích điểm có dùng được ở Wecha store không? Recommend: cùng loyalty account (customer_id), cross-brand OK

3. **Referral tracking**: hệ thống hiện tại có track "ai giới thiệu ai" chưa? Nếu chưa có `referred_by_customer_id` trong `customers` → cần migration 0111 + UI nhập

4. **Downgrade tier**: nếu KH PA-C nhưng loyalty tier Gold, khi revenue_12m giảm xuống dưới Silver threshold → downgrade tier loyalty hay giữ nguyên? → Recommend: tier loyalty downgrade độc lập với tier pricing PA

5. **Điểm đổi & kế toán**: confirm với Nhi (kế toán) về cách ghi sổ khi KH dùng điểm giảm giá — giảm doanh thu hay ghi vào chi phí khuyến mãi?

---

## Checklist trước khi deploy lên production

- [ ] Verify migration numbers không trùng (check file mới nhất trong migrations/)
- [ ] Test 10 TC bên trên pass hết
- [ ] Redis cache cho balance endpoint hoạt động (TTL 60s)
- [ ] Cron job expire không chạy trong giờ cao điểm (schedule 2:00 AM)
- [ ] Fraud alert thresholds confirm với Letri trước khi go-live
- [ ] n8n WF-LOYALTY-01 test với 1 KH real trước khi bật toàn bộ
- [ ] KHÔNG expose `revenue_12m` raw trong EP-1 response (chỉ show gap đến tier tiếp)
- [ ] Backup DB trước khi chạy migration 0108 (rule: `feedback_deploy_must_backup`)
- [ ] Confirm với Letri về approval threshold 500 pts (có thể muốn khác)

---

## Files liên quan

- ADR: `/docs/adr/0008-loyalty-point-system.md`
- Rule N5/N6/N11/N14: `/apps/api/src/modules/` — xem convention module hiện có
- Pattern reference module: xem `apps/api/src/modules/marketing/campaigns/` (cùng context)
- TASK_LOG: `/orchestrator-ceo/TASK_LOG.md` — ghi entry HỎI nếu cần clarify
