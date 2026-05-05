# ADR-0006: C15 nguyenlieuantoan.com — WordPress sync 2 chiều với ERP

> Created: 2026-05-04
> Author: Opus MAX QA (c14) — kiến trúc sư + QC
> Status: **🚨 SUPERSEDED 2026-05-03** — audit thật phát hiện web là **Laravel + theme MaSaShop** (KHÔNG phải WordPress). Letri chốt **đập đi xây lại Next.js + giữ SEO**. Xem **ADR-0007**.
> Reviewers: Opus CEO ERP, C5 People+Eco, Letri

---

## Bối cảnh

**Vua An Toàn có 2 web bán hàng** (theo memory `project_2_websites_sync_to_erp`):
1. **phache.com.vn** (đào tạo + cọc khoá pha chế) — C12 webphache, đã có pattern JWT service token, deploy 12/5
2. **nguyenlieuantoan.com** (bán nguyên liệu B2C + B2B) — Letri xác nhận 4/5:
   - Tech: **WordPress** (CMS phổ biến, plugin ecosystem)
   - API ERP: **CHƯA có** — phải xây từ đầu
   - CEO owner: **CHƯA assign** → Letri chốt tạo **C15 mới** (KHÔNG merge C12)
   - Sync direction: **2 chiều** (Letri chốt) — web đẩy đơn về ERP + ERP push catalog/inventory ra web
   - KH dedup: **phone-first matching** (Letri chốt — chống rác data)

**Constraint chính:**
- ERP là **Source of Truth** cho mọi data nghiệp vụ (orders/customers/inventory/promo)
- ERP chứa **bí mật business** (cost, supplier, BOM, lương NV, factory_secret) — KHÔNG được lộ ra web public
- WordPress là **lớp untrusted** (plugin ecosystem có nhiều lỗ hổng historical)
- Hacker có thể tấn công qua: SQL injection, JWT leak, webhook replay, bot spam, supply chain WP plugin
- 14.756 KH ERP cần dedup khi web tạo đơn (chống tạo KH trùng)

**Tại sao phải decide bây giờ:**
- Letri đã chốt 5 câu C15 (4/5 17:50)
- Cần spec rõ trước khi C15 onboard (tránh design sai sau đó refactor)
- Cần đặt nền tảng kiến trúc cho phache.com.vn V2 + web sau này (nếu có) — DRY

---

## Quyết định

### D1. Tạo CEO C15 riêng (KHÔNG merge C12 webphache)

**C15 = `c15-nguyenlieuantoan-web`** (theo IA Section C naming `c<n>-<role>`).

**Trách nhiệm C15:**
- Build + maintain WordPress custom plugin tích hợp ERP
- Quản lý JWT service token + HMAC secret riêng cho web này
- Coordinate với Opus CEO ERP build endpoint
- Coordinate với C2 (commerce) cho promo + tier pricing
- Coordinate với C7 Knowledge cho content filter
- Monitor security log + audit endpoint exposed

### D2. Sync 2 chiều với 5 LỚP DEFENSE (Zero Trust)

```
┌─────────────────────────────────────────────────┐
│ LỚP 1: JWT Service Token (scope hẹp + TTL 30d)  │
│ LỚP 2: HMAC Signature (chống replay 5 phút)      │
│ LỚP 3: Rate Limit (100 req/min/IP) + Captcha     │
│ LỚP 4: Zod Schema + Whitelist Field              │
│ LỚP 5: Output Filter (whitelist field public)    │
└─────────────────────────────────────────────────┘
```

**Chi tiết từng lớp**: xem memory `project_c15_nguyenlieuantoan_wordpress_owner.md`.

### D3. KH dedup — Phone-first matching

```
WP đẩy đơn có SĐT → ERP normalize SĐT (+84/0901... → 0901...)
                  → SELECT id FROM customers WHERE phone='X'
                  → TÌM: reuse customer_id (không tạo mới)
                    KHÔNG: tạo mới với source='nguyenlieuantoan.com'
                  → Audit log dedup match
```

### D4. WordPress custom plugin (KHÔNG dùng plugin public)

- Tự build PHP plugin riêng — code review trước commit
- KHÔNG dùng plugin chợ trời (lý do: supply chain attack — historical CVE nhiều)
- Lưu code plugin trong git riêng (vd: repo `nguyenlieuantoan-wp-plugin`)

### D5. ERP module mới `_platform/web-sync/`

```
apps/api/src/modules/_platform/web-sync/
├── web-sync.module.ts
├── controllers/
│   └── nguyenlieuantoan.controller.ts
├── services/
│   ├── dedup.service.ts          # phone-first matching
│   ├── output-filter.service.ts  # whitelist field public
│   └── hmac-verify.service.ts
├── guards/
│   └── web-sync-hmac.guard.ts
├── dto/
│   ├── order-from-web.dto.ts     # Zod schema
│   └── customer-lookup.dto.ts
├── utils/
│   └── normalize-phone.ts
└── README.md
```

### D6. 6 endpoint REST cho C15

| Method | Path | Direction | Permission | Mô tả |
|--------|------|-----------|------------|-------|
| POST | `/web-sync/nguyenlieuantoan/orders/create` | WP → ERP | `orders.create` | Tạo đơn từ WP |
| POST | `/web-sync/nguyenlieuantoan/customers/lookup-or-create` | WP → ERP | `customers.lookup_by_phone` + `customers.create_from_web` | Dedup phone |
| GET | `/web-sync/nguyenlieuantoan/products/public-catalog` | ERP → WP (pull) | `products.public_catalog.read` | WP lấy SP công khai |
| GET | `/web-sync/nguyenlieuantoan/inventory/in-stock?sku=X` | ERP → WP (pull) | `inventory.in_stock.read` | Yes/No (KHÔNG số chính xác) |
| POST | `/web-sync/nguyenlieuantoan/webhook/order-status-changed` | ERP → WP (push) | (HMAC) | ERP báo đơn ship/giao |
| POST | `/web-sync/nguyenlieuantoan/webhook/inventory-changed` | ERP → WP (push) | (HMAC) | ERP báo SP hết hàng |

### D7. Output filter — whitelist field PUBLIC (HARDCODE trong code)

**ĐƯỢC PUSH ra WP:**
- Tên SP, ảnh, giá bán niêm yết, mô tả marketing
- In-stock yes/no (KHÔNG số tồn chính xác — chống đối thủ scrape)
- Promo code public (vd: BIRTHDAY-TRA, SUMMER10)
- Trạng thái đơn (pending/shipped/delivered)

**TUYỆT ĐỐI CẤM push ra WP:**
- Cost (giá vốn) — bí mật business
- Supplier (nhà cung cấp) — bí mật B2B
- BOM / công thức / factory_secret — memory rule security
- Staff PII (lương, HĐLĐ, KPI)
- KH PII của KH KHÁC
- Audit log + JWT secret + system config
- Số tồn chính xác

Whitelist này phải **HARDCODE** trong file `output-filter.service.ts`, **KHÔNG để DB config** (chống hacker SQL inject sửa whitelist).

### D8. Decisions ĐÃ CHỐT (Letri 2026-05-03)

- **D8.1 Ai ngồi ghế C15**: ✅ **Claude Code (Opus điều phối + Sonnet/Haiku worker)** — KHÔNG thuê dev PHP ngoài.
  - Lý do: tiết kiệm chi phí + không cần phỏng vấn + reuse pattern C12 phache đã có.
  - C15 = session Claude Code chuyên trách, onboard qua handover `HANDOVER-C15-NGUYENLIEUANTOAN-20260504-INIT.md`.
- **D8.2 WordPress giữ lâu hay migrate Next.js**: ✅ **Giữ WordPress cho V1**, KHÔNG migrate Next.js trong scope này.
  - Lý do: launch nhanh + giữ historical SEO + WP đã có content sẵn.
  - Nếu sau này cần migrate Next.js → mở ADR riêng (ADR-00XX), KHÔNG nằm trong scope ADR-0006.

---

## Lý do

### Tại sao 2 chiều thay vì 1 chiều?

**1 chiều (web → ERP)**: đơn giản nhưng:
- Web không biết tồn kho → cho khách order SP hết → cancel mệt
- Web không biết status đơn → khách không tracking được
- Web không sync giá mới → bán giá cũ → lỗ

**2 chiều có security tốt** (5 lớp defense): đủ an toàn + UX tốt cho khách.

### Tại sao 5 lớp defense thay vì 2-3?

Mỗi lớp chống 1 loại tấn công khác nhau (defense in depth — rule N12):
- JWT scope hẹp → chống lateral movement
- HMAC → chống MITM + replay
- Rate limit → chống brute force + DDoS
- Zod whitelist → chống injection + tampering
- Output filter → chống data exfiltration

Nếu 1 lớp thủng (vd: JWT leak), 4 lớp còn lại vẫn chặn được.

### Tại sao phone-first dedup?

- Phone là duy nhất (1 SĐT thường 1 KH)
- Email không phổ biến VN (KH B2C nhiều khi không có)
- Tên có thể trùng nhiều
- Phone phải normalize trước (vì format đa dạng: 0901, +84901, 84901)

### Tại sao custom plugin thay vì plugin public?

- WordPress plugin ecosystem có **historical CVE** rất nhiều (vd: WooCommerce, Yoast SEO, Elementor đã từng bị)
- Plugin public update chậm sau khi CVE phát hiện
- Custom plugin: control toàn bộ, code review trước deploy
- Code khoảng 500-800 LOC PHP — không quá lớn

### Tại sao output filter HARDCODE trong code?

- Nếu để DB config: hacker SQL inject sửa whitelist → leak data
- Hardcode: phải compile lại + deploy (yêu cầu access source repo + CI/CD)
- Trade-off: thay đổi whitelist phải qua code review + deploy → chậm hơn nhưng AN TOÀN hơn

---

## Hệ quả

### Tích cực

- ✅ Web có UX tốt (real-time tồn kho, status đơn, giá mới)
- ✅ Bảo mật cao (5 lớp defense + Zero Trust)
- ✅ KH không trùng lặp (phone-first dedup)
- ✅ Pattern reusable cho web khác sau này (phache V2, web mới...)
- ✅ Module `_platform/web-sync/` clean — dễ extend
- ✅ Code plugin tự control — code review chặt

### Tiêu cực / trade-off

- ❌ Effort 3-4 tuần (vs 1 tuần nếu 1 chiều đơn giản)
- ❌ Phải maintain 2 codebase (NestJS API + WordPress PHP plugin)
- ❌ Cần CEO C15 dev PHP — nhân lực mới (Letri pending decide)
- ❌ Whitelist field hardcode → thay đổi yêu cầu deploy lại
- ❌ HMAC secret rotation phải coordinate giữa ERP + WP plugin (rủi ro mất sync)

### Trung tính

- ⚖️ TTL JWT 30 ngày — cân bằng giữa security (không quá lâu) và UX (không phải rotate quá thường)
- ⚖️ Rate limit 100 req/min — đủ cho web traffic bình thường, chặn bot
- ⚖️ Audit log every mutation → tăng dung lượng DB nhưng cần thiết cho forensics

---

## Alternatives đã cân nhắc

### Option A: Sync 1 chiều (web → ERP only) đơn giản

- **Pros**: Effort 1 tuần, 1 lớp defense (JWT) đủ, ít maintain
- **Cons**: Web không biết tồn kho/giá mới/status, UX kém, khách complaint
- **Lý do reject**: Letri đã chốt 2 chiều, UX cần thiết cho web bán hàng

### Option B: Dùng plugin WordPress public (vd: WooCommerce REST API + custom hook)

- **Pros**: Effort 1-2 tuần, có sẵn community support
- **Cons**: Supply chain risk (CVE), không control code, khó extend riêng
- **Lý do reject**: Bảo mật ưu tiên (rule N1), không chấp nhận risk supply chain

### Option C: GraphQL API thay REST

- **Pros**: Client query field linh hoạt, ít over-fetching
- **Cons**: Stack hiện tại REST, team chưa quen GraphQL, security pattern phức tạp hơn (depth limit, complexity limit)
- **Lý do reject**: Stick với REST chuẩn ERP (rule 04-api-design)

### Option D: Email dedup thay phone

- **Pros**: Email là chuẩn quốc tế
- **Cons**: VN B2C nhiều khi KH không có/không nhớ email, phone phổ biến hơn
- **Lý do reject**: Letri đã chốt phone-first

### Option E: Server-side rendering web nguyenlieuantoan trên Next.js (migrate ngay)

- **Pros**: Stack thống nhất (Next.js như phache), bỏ WordPress
- **Cons**: Effort 2-3 tháng migrate content + SEO redirect, mất historical SEO
- **Lý do reject**: Defer Wave 4 nếu cần (D8.2 pending). V1 giữ WordPress để launch nhanh

### Option F: Output filter ở WP plugin (không phải ERP API)

- **Pros**: API ERP đơn giản hơn (full data)
- **Cons**: WP plugin bị compromise → leak full data
- **Lý do reject**: Defense in depth (rule N12) — filter ở **server side** mới an toàn

---

## Implementation timeline

| Phase | Việc | Effort | Owner | Khi nào |
|-------|------|--------|-------|---------|
| 1 | ~~Letri ACK 2 câu pending~~ | — | — | ✅ DONE 2026-05-03 |
| 2 | C15 onboard session (Claude Code) | 1 ngày | Letri tạo session C15 | Sau Wave 2 (>19/5) |
| 3 | Em (Opus MAX) finalize ADR + threat model | 4-6h | Opus MAX QA | Tuần sau |
| 4 | Service account + JWT mint + HMAC secret | 2h | Opus CEO ERP | Sau Phase 3 |
| 5 | 6 endpoint REST + dedup + output filter (NestJS) | 3-5 ngày | Opus CEO ERP / Sonnet worker | Sau Phase 4 |
| 6 | WordPress custom plugin (PHP) | 5-7 ngày | C15 | Song song Phase 5 |
| 7 | Test 6 scenario hacker (SQL inject, JWT leak, replay, bot spam, supply chain, exfiltration) | 2 ngày | C8 QA + Opus MAX QA review | Sau Phase 5+6 |
| 8 | Deploy + monitor 1 tuần | 1 ngày deploy + 7 ngày soak | Opus CEO ERP | Sau Phase 7 |

**Tổng effort**: 3-4 tuần (sau khi Letri ACK 2 câu pending).

**Priority**: **DEFER sau Wave 2** (sau pilot HCM 11/5 + refund Phase 1 deploy 19/5).

---

## Risk + Mitigation

| Risk | Severity | Mitigation |
|------|----------|------------|
| Claude Code viết PHP plugin có lỗi (ít train PHP hơn JS/TS) | 🟠 HIGH | Opus MAX QA review code + C8 QA test 6 cảnh hacker + PHPUnit test mandatory |
| HMAC secret rotation lỗi → mất sync | 🟠 HIGH | Có rollback procedure + alert auto + dual-secret window 24h |
| Output filter miss field nhạy cảm → leak | 🔴 CRITICAL | Code review by Opus MAX QA + automated test verify field whitelist |
| WordPress site bị hack độc lập (không qua plugin) | 🟠 HIGH | WP regular update + WAF Cloudflare + 2FA admin WP |
| KH dedup match sai (phone trùng nhưng người khác) | 🟡 MEDIUM | Audit log dedup hits + Letri review bất thường hàng tháng |

---

## Open questions

~~1. D8.1: Ai ngồi C15?~~ ✅ Closed 2026-05-03 — Claude Code điều phối
~~2. D8.2: WordPress giữ lâu dài hay migrate Next.js?~~ ✅ Closed 2026-05-03 — giữ WP V1

**Còn pending (C15 audit Phase 1 trả lời):**
3. Có cần migrate KH đang có trên WordPress (nếu có) sang ERP customers không?
4. Pricing tier (PA-A/B/C/D) có hiện trên web không? Hay chỉ admin biết?
5. Khách đặt hàng có cần tài khoản WP login không? Hay guest checkout?

→ C15 audit nguyenlieuantoan.com xong sẽ propose answer + Letri ACK đời thường.

---

## Tham khảo

- **Memory**:
  - [project_c15_nguyenlieuantoan_wordpress_owner.md](../../../../.claude/projects/-Users-letri-Projects-erp-project/memory/project_c15_nguyenlieuantoan_wordpress_owner.md)
  - [project_2_websites_sync_to_erp.md](../../../../.claude/projects/-Users-letri-Projects-erp-project/memory/project_2_websites_sync_to_erp.md)
  - [project_endpoint_security_admin_device.md](../../../../.claude/projects/-Users-letri-Projects-erp-project/memory/project_endpoint_security_admin_device.md)
  - [project_web_content_filter_before_wiki.md](../../../../.claude/projects/-Users-letri-Projects-erp-project/memory/project_web_content_filter_before_wiki.md)
- **Rule liên quan**:
  - `.claude/rules/01-security.md` — OWASP Top 10
  - `.claude/rules/02-multi-tenant.md` — Defense in depth N5
  - `.claude/rules/04-api-design.md` — REST chuẩn
  - `.claude/rules/14-event-driven.md` — Webhook pattern
- **Pattern existing**:
  - JWT service token: `apps/api/src/modules/_core/auth/service-token.guard.ts` (pattern phache)
  - Public lookup ẩn PII: `apps/api/src/modules/_core/customers/public-lookup.controller.ts`
- **Sơ đồ tổng**: [docs/architecture/2026-05-04-system-snapshot-with-acl-jwt-refund.md](../architecture/2026-05-04-system-snapshot-with-acl-jwt-refund.md) — section 10b "2 WEBSITE EXTERNAL → SYNC VỀ ERP"

---

**End ADR-0006** — Opus MAX QA (c14)
