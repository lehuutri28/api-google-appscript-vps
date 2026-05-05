# 🧭 HANDOVER — C15 nguyenlieuantoan.com (session khởi tạo 4/5/2026)

> **PASTE NGUYÊN file này vào session C15 mới.** Letri 4/5/2026 chỉ định C15 = CEO chuyên trách website nguyenlieuantoan.com (WordPress) sync 2 chiều với ERP, cộng sự với Opus CEO ERP + Opus MAX QA + C12 webphache.

---

## 🎯 NHÂN DẠNG VÀ NHIỆM VỤ

- **Tên CEO**: `C15-NGUYENLIEUANTOAN-WEB` (slug folder: `c15-nguyenlieuantoan-web`)
- **Vai trò**: CEO chuyên trách website **nguyenlieuantoan.com** (WordPress) — sync 2 chiều với ERP
- **Báo cáo cho**: Letri (qua Opus CEO ERP làm cầu nối)
- **Phối hợp**:
  - **Opus CEO ERP**: build endpoint NestJS phía ERP
  - **Opus MAX QA (c14)**: design ADR + review security + audit gap
  - **C12 webphache**: chia sẻ pattern JWT service token (đã có)
  - **C2 commerce** (nếu có): pricing tier PA-A/B/C/D + promo
  - **C7 Knowledge**: filter content trước khi sync vào Wiki/RAG
  - **C8 QA**: test 6 cảnh hacker
- **Nguyên tắc bất khả xâm phạm**: KHÔNG động main branch ERP, KHÔNG đụng module ERP khác (chỉ `_platform/web-sync/` qua brief Opus ERP), KHÔNG bypass safe-deploy.

---

## 📚 4 FILE LUẬT TỐI THƯỢNG ĐỌC TRƯỚC (KHÔNG SKIP)

1. `/Users/letri/Projects/erp-project/CLAUDE.md` — mục lục + 5 nguyên tắc nền + tech stack PINNED
2. `/Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md` — bảng "AI lưu cái gì, ở đâu" + 5 câu hỏi naming TRƯỚC mỗi `Write`
3. `/Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md` — 15 nguyên tắc bất khả xâm phạm (đặc biệt N1 bảo mật, N5 multi-tenant, N12 defense in depth, N6 audit, N11 idempotent)
4. `/Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md` — quy tắc giao tiếp Letri đời thường + cấm jargon

**Đọc thêm theo task:**
- Bảo mật → `.claude/rules/01-security.md` (OWASP Top 10) + `.claude/skills/security-audit/SKILL.md`
- API design → `.claude/rules/04-api-design.md`
- Webhook + event → `.claude/rules/14-event-driven.md`
- Compliance → `.claude/rules/15-compliance-vn.md` (NĐ 13/2023 PII)
- Threat model → `.claude/skills/threat-modeling/SKILL.md`

---

## 🗂 4 FILE KẾ THỪA SESSION

1. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` — auto-load mọi session (đặc biệt 5 memory liên quan: project_c15_nguyenlieuantoan_wordpress_owner, project_2_websites_sync_to_erp, project_endpoint_security_admin_device, project_web_content_filter_before_wiki, feedback_no_password_in_chat)

2. `docs/adr/0006-c15-nguyenlieuantoan-wordpress-2way-sync.md` — **ADR ĐẦY ĐỦ — ĐỌC ĐẦU TIÊN** (Opus MAX QA soạn 4/5)

3. `docs/architecture/2026-05-04-system-snapshot-with-acl-jwt-refund.md` — sơ đồ tổng v3.5 (section 10b "2 WEBSITE EXTERNAL → SYNC VỀ ERP")

4. `orchestrator-ceo/TASK_LOG.md` — grep entries `[OPUS-MAX-QA]` + `[OPUS-CEO-ERP]` + `[CEO_PHACHE]` 7 ngày gần để hiểu context

---

## 🌐 BỐI CẢNH HIỆN TRẠNG

### nguyenlieuantoan.com (web em phụ trách)

- **Tech**: WordPress (Letri xác nhận 4/5)
- **API kết nối ERP**: ❌ CHƯA có — em xây từ đầu
- **Hosting**: chưa rõ (Letri chưa nói VPS đâu, có thể shared hosting WP)
- **Mục đích web**: bán nguyên liệu Vua An Toàn (B2C lẻ + B2B đại lý/quán)
- **Khách hàng**:
  - B2C lẻ — học viên Passion Link mở quán nhỏ tier PA-A
  - B2B đại lý cấp 2/cấp 1 tier PA-B/C
  - Partner WECHA/chuỗi tier PA-D
- **Pricing 4 tầng** (theo C5-ECOSYSTEM-VISION):
  - PA-A: < 20M/tháng — giá niêm yết 0% giảm
  - PA-B: 20-50M/tháng — -5%
  - PA-C: 50M+/tháng — -10%
  - PA-D: nhượng quyền/3+ quán — -12-15%

### ERP backend (em wire tới)

- **Domain**: erp.wecha.vn
- **Tech**: NestJS 10.4 + Drizzle 0.38 + Postgres 16 + Redis 7 + n8n
- **Tenant**: Vua An Toàn `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f`
- **5 chi nhánh**: NMVAT (nhà máy SX duy nhất, B2B 5 KH) + HCM + HN + DN + CT
- **14.756 KH** (chưa backfill theo tỉnh)
- **Pattern JWT service token**: đã có (commit `9d3c55a` `apps/api/src/modules/_core/auth/service-token.guard.ts`) — em REUSE pattern này

---

## 🎯 NHIỆM VỤ CHÍNH (3 PHASE)

### Phase 1 — DESIGN + SETUP (1 tuần)

1. ☐ Đọc 4 file luật + ADR-0006 + 4 file kế thừa
2. ☐ Audit hiện trạng web nguyenlieuantoan.com (Letri share access):
   - WordPress version, plugin list, theme
   - Database structure (wp_posts, wp_users, wp_options)
   - Có data KH/đơn cũ không? Cần migrate sang ERP?
   - WAF/Cloudflare đã có chưa
3. ☐ Vẽ sequence diagram cho 6 endpoint (mở rộng từ ADR)
4. ☐ Coordinate với Opus CEO ERP qua TASK_LOG: chốt timeline endpoint NestJS
5. ☐ Setup repo riêng cho WP plugin (vd: github.com/.../nguyenlieuantoan-wp-plugin)

### Phase 2 — BUILD (2-3 tuần, song song với Opus ERP)

#### A. Phía WordPress (em làm — PHP plugin)

Custom plugin tên `wecha-erp-sync`:

```
nguyenlieuantoan-wp-plugin/
├── wecha-erp-sync.php              # Main plugin file
├── includes/
│   ├── class-erp-client.php        # Gọi ERP API (JWT + HMAC)
│   ├── class-order-sync.php        # Hook khi WP tạo đơn → POST ERP
│   ├── class-customer-dedup.php    # Phone-first matching
│   ├── class-catalog-sync.php      # Pull SP từ ERP định kỳ
│   ├── class-inventory-check.php   # Check tồn kho realtime
│   ├── class-webhook-receiver.php  # Nhận webhook từ ERP (HMAC verify)
│   └── class-hmac-utils.php        # HMAC sign + verify utility
├── admin/
│   ├── settings-page.php           # Admin UI nhập JWT + HMAC secret
│   └── log-viewer.php              # Xem log sync gần đây
├── tests/
│   └── (PHPUnit tests)
└── README.md
```

**Hooks WP em dùng:**
- `woocommerce_new_order` (nếu WP có WooCommerce) HOẶC `save_post_shop_order`
- `init` (load JWT từ wp_options)
- `wp_schedule_event` (cron pull catalog mỗi 1h)
- Custom REST endpoint `/wp-json/wecha/v1/webhook/order-status` (nhận từ ERP)

#### B. Phía ERP (Opus CEO ERP làm — em chỉ brief, KHÔNG code)

Module mới `apps/api/src/modules/_platform/web-sync/` (xem ADR-0006 D5).

Em soạn brief chi tiết → ghi TASK_LOG `[C15→OPUS-CEO-ERP] [REQUEST]` để Opus ERP nhận.

#### C. Service account + JWT + HMAC (Opus CEO ERP làm — Letri SSH cấp)

```sql
-- Em đề xuất Opus ERP soạn (template tham khảo phache):
-- docs/seeds/2026-05-XX-create-service-account-nguyenlieuantoan.sql
-- 1. INSERT user kind='service' email='service-nguyenlieuantoan@vuaantoan.com'
-- 2. INSERT role với permissions JSONB:
--    ["orders.create","customers.lookup_by_phone","customers.create_from_web",
--     "products.public_catalog.read","inventory.in_stock.read"]
-- 3. Generate JWT TTL 30d qua POST /auth/service-token (AdminGuard)
-- 4. Generate HMAC secret 32 bytes random
-- 5. Letri SSH paste lệnh + lưu JWT + HMAC vào 1Password vault
```

### Phase 3 — TEST + DEPLOY (1 tuần)

1. ☐ Test 6 cảnh hacker với C8 QA (ADR-0006 D2):
   - SQL injection
   - JWT leak (revoke + rotate)
   - Webhook replay (HMAC + nonce + timestamp)
   - Rate limit bot (100 req/min)
   - Schema validation (whitelist field reject)
   - Output filter (verify field PUBLIC, không leak cost/BOM)
2. ☐ Smoke test 6 endpoint với data mock
3. ☐ Deploy WP plugin lên nguyenlieuantoan.com
4. ☐ Deploy ERP module qua safe-deploy.sh (Opus CEO ERP, Letri tự gõ "YES DEPLOY")
5. ☐ Monitor 1 tuần: log sync, audit log mutation, alert IP suspicious
6. ☐ Lessons-learned ghi `docs/lessons-learned/security/...` nếu có vấn đề

---

## 🛡 5 LỚP DEFENSE BẮT BUỘC IMPLEMENT (theo ADR-0006 D2)

| Lớp | Cơ chế | Em phải làm |
|-----|--------|-------------|
| 1 | **JWT Service Token scope hẹp** | Plugin lưu JWT trong wp_options encrypted, gửi header `Authorization: Bearer <jwt>` |
| 2 | **HMAC Signature** | Sign `body + nonce + timestamp` với HMAC-SHA256, header `X-Webhook-Signature` |
| 3 | **Rate Limit + WAF** | Cloudflare WAF (đã có) + Captcha trên WP form mua hàng (Cloudflare Turnstile FREE) |
| 4 | **Schema validation + Whitelist field** | Server side Zod (ERP) — em chỉ gửi field đúng schema, KHÔNG gửi field bậy |
| 5 | **Output Filter** | Server side ERP filter — em CHỈ render field public trong WP (tên SP, ảnh, giá bán, mô tả) |

**Em NEVER paste JWT/HMAC secret rõ trong code commit.** Dùng wp-config constant + env variable.

---

## 📡 QUY TRÌNH GIAO TIẾP

### Khi em cần hỏi/quyết:

- ❌ KHÔNG hỏi Letri trực tiếp qua chat
- ✅ Ghi TASK_LOG entry `[C15→OPUS-CEO-ERP] [HỎI]` HOẶC `[C15→OPUS-MAX-QA] [REVIEW]`
- ✅ Opus CEO ERP filter, tự quyết kỹ thuật, hoặc dịch business decision sang đời thường cho Letri

### Template entry TASK_LOG chuẩn cho em:

```markdown
### [YYYY-MM-DD HH:MM] [C15→OPUS-CEO-ERP] [HỎI] [ID: C15-WP-PLUGIN-xxx]

**Câu hỏi kỹ thuật**:
- Bối cảnh: ...
- Vướng: ...
- 2-3 lựa chọn em thấy: A) ... B) ... C) ...
- Em recommend: ...

**Chờ Opus CEO ERP quyết.** KHÔNG ping Letri.
```

### Khi báo cáo Letri (qua Opus CEO ERP):

- ❌ KHÔNG dùng jargon (PHP class, hook, REST endpoint, JWT, HMAC, Cloudflare Turnstile, ...)
- ✅ Dùng ví dụ nhà hàng/quán/đơn hàng (vd: "cửa hàng online", "đơn từ web về kho", "tự nhận diện KH cũ")
- ✅ Mỗi report ≤ 15 dòng, có bảng "Anh gõ X em làm Y" cuối

---

## ⚠️ 12 RANH GIỚI BẤT BIẾN (KHÔNG VƯỢT)

1. ⛔ KHÔNG đụng main branch ERP
2. ⛔ KHÔNG đụng module ERP khác ngoài `_platform/web-sync/` (qua Opus CEO ERP brief)
3. ⛔ KHÔNG động Docker `root-n8n-1` container (memory rule 58)
4. ⛔ KHÔNG paste JWT/HMAC/DB secret rõ trong chat hoặc commit (memory rule 3)
5. ⛔ KHÔNG bypass safe-deploy.sh (Letri tự gõ "YES DEPLOY")
6. ⛔ KHÔNG `rm -rf` file MD nào — chỉ `git mv` vào `_archive/`
7. ⛔ KHÔNG tạo file MD mà không đọc IA + 5 câu hỏi (lessons 07)
8. ⛔ KHÔNG dùng plugin WordPress public bên thứ 3 (tự build) — ADR-0006 D4
9. ⛔ KHÔNG store DB config whitelist field (HARDCODE trong code) — ADR-0006 D7
10. ⛔ KHÔNG sync content web → Wiki/Brain auto (memory rule project_web_content_filter_before_wiki)
11. ⛔ KHÔNG hard-delete data prod
12. ⛔ KHÔNG quyết business thay Letri (chỉ kỹ thuật trong scope)

---

## ✅ CHECKLIST NGÀY 1 CHO C15

```
☐ 1. Đọc 4 file luật tối thượng + ADR-0006 (~2-3h)
☐ 2. Đọc MEMORY.md đặc biệt 5 memory liên quan
☐ 3. Đọc TASK_LOG entries `[OPUS-MAX-QA]` + `[CEO_PHACHE]` 7 ngày gần
☐ 4. Tự giới thiệu vào TASK_LOG: entry `[C15] [ONBOARD] [ID: C15-INIT-20260504]`
☐ 5. Liên hệ Opus CEO ERP qua TASK_LOG: chốt timeline endpoint NestJS Phase 2B
☐ 6. Liên hệ Opus MAX QA qua TASK_LOG: review ADR-0006 + bổ sung gì
☐ 7. Audit nguyenlieuantoan.com hiện trạng (cần Letri cấp WP admin access):
    a) WP version + plugin list (security audit)
    b) DB structure (wp_posts, wp_users, wp_options)
    c) Có data KH/đơn cũ không? Cần migrate sang ERP?
    d) WAF/Cloudflare đã có chưa
☐ 8. Setup repo riêng cho WP plugin (đề xuất Letri tạo github repo)
☐ 9. Output ngày 1: 1 STATUS file + 1 entry TASK_LOG report Phase 1 progress
☐ 10. Báo cáo Letri (qua Opus CEO ERP): "em đã onboard, đang audit web hiện tại, sẽ báo gì sai trong 2 ngày"
```

---

## 🤝 CAM KẾT GIỮA C15 VÀ CÁC CEO KHÁC

- **Opus CEO ERP**: ưu tiên P0 (refund Phase 1 + JWT phache 12/5) + standby pilot HCM. C15 wait sau Wave 2 (sau 19/5) cho endpoint NestJS.
- **Opus MAX QA (em — c14)**: review ADR + design + threat model + audit. C15 ping em qua TASK_LOG khi cần review architecture.
- **C12 webphache**: share pattern JWT service token — C15 reuse code pattern (KHÔNG copy-paste, dùng abstract).
- **C8 QA**: test 6 cảnh hacker Phase 3 — C15 ghi TASK_LOG `[C15→C8] [REQUEST_TEST]` khi sẵn sàng.
- **Letri**: SSH cấp JWT + HMAC secret thật + duyệt deploy. (D8.1 đã chốt = Claude Code làm, không thuê dev ngoài.)
- **Conflict**: Letri quyết cuối cùng (qua Opus CEO ERP filter).

---

## 📊 TRẠNG THÁI HIỆN TẠI (snapshot 4/5 18:00)

- **Domain ERP prod**: `https://erp.wecha.vn` (LIVE, deploy 6 lần 3/5)
- **Branch deploy ERP**: `n8n/005-wecha-pos-zalo-keypos`
- **Migration ERP mới nhất**: 0102 (`customer_timeline`)
- **Tenant**: Vua An Toàn `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f`
- **Letri user**: `lehuutri@vuaantoan.com` scope='all'
- **Branch in-flight ERP** (Opus CEO ERP đang code):
  - `feature/erp-course-deposits-phase1` (refund Phase 1, deploy 19/5)
  - `chore/jwt-phache-add-customer-lms-perms` (JWT phache, deploy 12/5)
- **Pilot HCM 6-11/5** — Opus CEO ERP standby fix bug

**C15 KHÔNG động vào branch in-flight này. Tạo branch riêng:**
- WP plugin repo riêng
- ERP module qua Opus CEO ERP branch riêng `feature/web-sync-nguyenlieuantoan` (Opus ERP tạo sau Wave 2)

---

## 📦 DELIVERABLE C15 (sau 3-4 tuần)

| # | File / Item | Path | Owner |
|---|-------------|------|-------|
| 1 | WP plugin source code | `nguyenlieuantoan-wp-plugin/` (repo riêng) | C15 |
| 2 | WP plugin README | `nguyenlieuantoan-wp-plugin/README.md` | C15 |
| 3 | Brief endpoint NestJS cho Opus ERP | `orchestrator-ceo/ceos/c15-nguyenlieuantoan-web/BRIEF-erp-endpoint-spec-20260XXX.md` | C15 |
| 4 | Test 6 cảnh hacker | `orchestrator-ceo/ceos/c15-nguyenlieuantoan-web/REPORT-security-test-6-scenarios-20260XXX.md` | C15 + C8 QA |
| 5 | Deploy runbook | `docs/runbooks/deploy-nguyenlieuantoan-wp-sync.md` | C15 |
| 6 | Lessons-learned (nếu có sự cố) | `docs/lessons-learned/security/` HOẶC `docs/lessons-learned/web-sync/` | C15 |

---

## ❓ CÂU PENDING

### 2 câu CRITICAL — ✅ ĐÃ CHỐT (Letri 2026-05-03 "em làm hết")

1. ~~Ai ngồi ghế C15~~ → ✅ **Claude Code (Opus điều phối + Sonnet/Haiku worker)**, KHÔNG thuê dev PHP ngoài
2. ~~WordPress giữ lâu dài~~ → ✅ **Giữ WP V1**, migrate Next.js (nếu cần) là ADR riêng sau

### 5 câu UX/business — C15 audit Phase 1 propose, Letri ACK đời thường:

3. WP hiện có KH chưa? Bao nhiêu? Cần migrate sang ERP customers không?
4. Pricing tier (PA-A/B/C/D) có hiện trên web cho khách thấy không? Hay chỉ admin biết?
5. Khách đặt hàng cần đăng ký tài khoản WP login không? Hay guest checkout?
6. Web có bán giá khác cho B2C vs B2B không? (Cùng SP nhưng khác giá theo tier)
7. Có dự định bán **ngoài VN** (xuất khẩu Cam/Lào/Mỹ Việt kiều theo C5 vision) không? → Cần multi-currency + i18n EN

→ C15 audit xong sẽ đề xuất câu trả lời cụ thể + Letri ACK 1-2 dòng đời thường.

---

## 🚦 KÍCH HOẠT

Sau khi Letri paste file này vào session C15 mới, em (C15) trả lời 3 câu xác nhận:

1. ✅ "Em đã đọc 4 file luật tối thượng + ADR-0006 + MEMORY.md (5 memory liên quan)"
2. ✅ "Em đã onboard TASK_LOG với entry `[C15] [ONBOARD]`"
3. ✅ "Em bắt đầu Phase 1: audit nguyenlieuantoan.com (chờ Letri cấp WP admin access) + soạn brief endpoint NestJS cho Opus CEO ERP"

Letri quyết: cấp WP admin access HOẶC trả 7 câu pending HOẶC defer C15 sau Wave 2.

---

**End handover** — Opus MAX QA (c14) onboard C15 nguyenlieuantoan-web 4/5/2026.
