# SYSTEM COMPLETION PLAN — trước khi code feature mới

> Date: 2026-04-26 | Worker: worker-sonnet-4-6
> Yêu cầu Letri: "hoàn thiện hệ thống ngon trước khi thêm chức năng"
> Branch: chore/reorg-v3 | Đọc: 17 rules + 14 skills + CLAUDE.md + IA + 5 lessons + 2 audit + 1 gap analysis
> Phương pháp: 7 chiều kiểm tra (Consistency / Completeness / Executability / Safety / Cross-ref / Enforcement / Onboarding)

---

## Tổng quan

| Chiều | Issue tìm thấy | Nghiêm trọng nhất |
|-------|----------------|-------------------|
| 1. Consistency | 4 | Stack table CLAUDE.md lặp rules/00 — 2 nguồn sự thật |
| 2. Completeness | 6 | Thiếu rule file upload đầy đủ, WebSocket, queue error handling |
| 3. Executability | 5 | 5 local CLAUDE.md chưa tạo, MIGRATION_REGISTRY.md chưa có |
| 4. Safety | 5 | .claude/settings.json chưa có → hooks on-edit KHÔNG chạy, RLS chưa bật |
| 5. Cross-ref | 7 | 7 medium-priority link từ duplication audit chưa xử lý |
| 6. Enforcement | 4 | Nhiều rule critical chỉ "khuyến nghị" không có hook enforce |
| 7. Onboarding | 3 | docs/INDEX.md chưa có, setup script chưa có, threat-models dir chưa có |
| **Codebase gap** | 8 | RLS chưa bật, no rate limit, no helmet, no refresh revoke, backup manual |

**Tổng: 42 issue** — KHÔNG tính các issue đã ghi trong `2026-04-26-gap-analysis-vs-claude-md.md` (không lặp)

---

## CRITICAL — phải fix TRƯỚC khi code feature mới

### C1 — `.claude/settings.json` chưa tồn tại → hooks on-edit KHÔNG chạy

| | |
|---|---|
| **File ảnh hưởng** | `.claude/hooks/on-edit/01-block-sensitive-dirs.sh`, `02-alert-payment-changes.sh` |
| **Vấn đề** | Hooks README ghi rõ cần `.claude/settings.json` để Claude Code đăng ký on-edit hooks. File này chưa tồn tại. 2 hooks on-edit = dead code. |
| **Hậu quả** | Claude Code có thể edit auth/, payments/ mà không nhận cảnh báo. Payment alert Telegram không trigger. |
| **Fix đề xuất** | Tạo `.claude/settings.json` với block `PreToolUse` theo mẫu đã ghi trong `hooks/README.md#cài-đặt-5-config-claude-code` |
| **Effort** | 15 phút |
| **Verify** | `ls /Users/letri/Projects/erp-project/.claude/settings.json` → hiện MISSING |

### C2 — 5 local CLAUDE.md "sharp edges" chưa tồn tại

| | |
|---|---|
| **File ảnh hưởng** | `apps/api/src/modules/_core/auth/CLAUDE.md`, `commerce/payments/CLAUDE.md`, `ai/CLAUDE.md`, `database/migrations/CLAUDE.md`, `apps/n8n/CLAUDE.md` |
| **Vấn đề** | `.claude/README.md` ghi rõ 5 local CLAUDE.md cho "sharp edges" — nhưng tất cả đều MISSING. Worker sẽ không có warning khi navigate vào các module nhạy cảm nhất. |
| **Hậu quả** | AI edit auth/payments mà không có extra constraint context → dễ vi phạm rule 01/02. |
| **Fix đề xuất** | Tạo 5 file với nội dung ngắn (≤50 dòng) theo pattern: 3 rule bổ sung + links sang rules liên quan + "Trước khi sửa file này hỏi Letri" |
| **Effort** | 1 giờ (tạo cả 5) |
| **Verify** | `find /Users/letri/Projects/erp-project/claude/pos-system -name "CLAUDE.md"` → chỉ thấy node_modules |

### C3 — RLS chưa bật trên production DB

| | |
|---|---|
| **File ảnh hưởng** | Schema 20 bảng nghiệp vụ (orders, payments, invoices, customers, products, v.v.) |
| **Vấn đề** | `gap-analysis-vs-claude-md.md` verify bằng grep schema: `KHÔNG tìm thấy ENABLE ROW LEVEL SECURITY`. Rule 02 ghi đây là defense cuối. Hiện chỉ có app-layer filter (tenant_id WHERE clause). |
| **Hậu quả** | Nếu lớp 1-3 bị bypass (bug query, admin tool, Drizzle helper thiếu) → data cross-tenant leak. Vi phạm NĐ 13/2023 (phạt 50-100M VND). |
| **Fix đề xuất** | Wave 2 như đã plan: migration `enable_rls_<table>.sql` cho 20 bảng. Riêng `MIGRATION_REGISTRY.md` phải tạo trước để track số migration (tránh conflict migration number) |
| **Effort** | 2-3 ngày (20 migration + test) |
| **Note** | Đã có trong Wave 2 plan — nhắc lại vì là CRITICAL cho security |

### C4 — Backup không có cron tự động

| | |
|---|---|
| **File ảnh hưởng** | `/opt/scripts/backup-db.sh` (VPS), crontab |
| **Vấn đề** | Verified SSH: `crontab -l` rỗng. Script `backup-db.sh` chỉ chạy manual trước deploy. 10 file backup hiện tại đều là `db-pre-{event}`. Rule 03 yêu cầu cron 6h. |
| **Hậu quả** | Nếu server crash bất thình lình → mất data đến deploy trước (có thể nhiều ngày). |
| **Fix đề xuất** | `crontab -e` thêm `0 */6 * * * /opt/scripts/backup-db.sh >> /var/log/backup.log 2>&1`. Verify `crontab -l` sau. |
| **Effort** | 30 phút (Opus ssh, không cần worker) |
| **Verify** | Đã xác nhận MISSING qua SSH 2026-04-26 |

### C5 — MIGRATION_REGISTRY.md chưa có (91 migration chưa documented)

| | |
|---|---|
| **File ảnh hưởng** | `apps/api/src/database/migrations/` (91 file .sql) |
| **Vấn đề** | Rule 03 section 3.4 yêu cầu mọi migration có entry trong MIGRATION_REGISTRY.md. 91 migration đã apply chưa documented. Memory rule ghi "Migration number coordination" — 4 branch đã trùng số 0036-0039. |
| **Hậu quả** | Worker mới không biết số migration tiếp theo → trùng số → conflict khi merge. |
| **Fix đề xuất** | Tạo `docs/plans/MIGRATION_REGISTRY.md` với table 91 migration hiện tại + cột: số, ngày, owner, ticket, risk, rollback time. |
| **Effort** | 2 giờ (script tự động extract từ tên file + điền thủ công các cột) |

### C6 — Helmet + Rate limit CHƯA có trên production

| | |
|---|---|
| **File ảnh hưởng** | `apps/api/src/main.ts` |
| **Vấn đề** | Verified grep: không thấy `helmet` hoặc `throttler` trong deps. Rule 01 A05 yêu cầu helmet BẮT BUỘC. Rule 01 API4 yêu cầu rate limit cho login endpoint. Đây là OWASP A05 + A04 mitigation. |
| **Hậu quả** | Missing security headers (X-Frame-Options, CSP, HSTS, etc.). `/auth/login` có thể bị brute force. |
| **Fix đề xuất** | Wave 1.2 như đã plan: `pnpm add helmet @nestjs/throttler` + config theo mẫu trong rule 01. |
| **Effort** | 1 giờ (đã có code mẫu đầy đủ trong rule 01) |

### C7 — Refresh token revoke chưa có

| | |
|---|---|
| **File ảnh hưởng** | `apps/api/src/modules/_core/auth/auth.service.ts` |
| **Vấn đề** | Verified grep: không tìm thấy `blacklist`, `revoke`, `jti` trong auth module. Rule 01 A07 yêu cầu Redis blacklist + token reuse detection → revoke ALL. |
| **Hậu quả** | Stolen refresh token không thể bị revoke. Security incident không có defense. |
| **Fix đề xuất** | Wave 1.2: implement Redis blacklist theo code mẫu trong rule 01 section A07 |
| **Effort** | 3 giờ |

---

## HIGH — fix trong 1-2 ngày

### H1 — docs/INDEX.md chưa tồn tại

| | |
|---|---|
| **File** | `docs/INDEX.md` |
| **Vấn đề** | `INFORMATION-ARCHITECTURE.md` section "INDEX.md sẽ ở 3 chỗ" ghi rõ `docs/INDEX.md` là mục lục docs/ — link mọi audit/plan/runbook. File chưa tồn tại. Hiện có 20+ file trong docs/. |
| **Hậu quả** | Worker mới không biết docs có gì → đọc nhầm file cũ hoặc tạo trùng. |
| **Fix** | Tạo `docs/INDEX.md` — table của mọi file trong docs/ + 1 dòng mô tả + ngày. |
| **Effort** | 30 phút |

### H2 — docs/threat-models/ directory chưa tồn tại

| | |
|---|---|
| **File** | `docs/threat-models/` |
| **Vấn đề** | Rule 01 A04 ghi: "Output threat model: `docs/threat-models/<feature>.md`". Thư mục chưa tồn tại. Khi worker code feature payment/PII sẽ không có chỗ lưu threat model. |
| **Fix** | `mkdir -p docs/threat-models && touch docs/threat-models/README.md` + template STRIDE |
| **Effort** | 15 phút |

### H3 — 7 medium-priority cross-links từ duplication audit chưa xử lý

| # | Case | File A → File B | Action |
|---|------|-----------------|--------|
| A7 | Test cross-tenant | rules/01 L43-L55 → rules/02 L258 | Thêm cross-ref 2 chiều |
| B1 | Audit log schema | rules/01 A09 → rules/11 L285 | Thêm `→ xem rule 11 section audit` |
| B8 | Cross-bounded-context | rules/14 L218-L246 → rules/00 L83 | Thêm `→ xem rule 00 section 2` |
| B11 | Compliance checklist | skills/code-review L119 → rules/15 | Đã có cross-ref! Verify OK |
| C4 | Security checklist | rules/01 L583 ↔ skills/code-review L21 | Sync danh sách 12 vs 15 items |
| C5 | Test security | rules/06 L175 → skills/testing-strategy L174 | Thêm cross-ref |
| C6 | AAA pattern | rules/06 L43 → skills/testing-strategy L121 | Thêm cross-ref (link đã trong rule 06 L42) |

**Note:** B11 đã được xử lý trong Phase 1. C6 có thể đã xử lý. Cần verify lại 5 case còn lại.

| **Effort** | 1 giờ (5 edit nhỏ) |

### H4 — Consistency: Stack table CLAUDE.md vs rules/00 có 2 nguồn

| | |
|---|---|
| **File** | `CLAUDE.md` L44-L62 vs `rules/00` L98-L130 |
| **Vấn đề** | 2 bảng stack liệt kê gần giống nhau. Duplication audit group A ghi: cắt CLAUDE.md giữ 8 dòng key + link sang rules/00. Chưa thực hiện (chỉ Phase 1 cross-link, chưa cắt). |
| **Hậu quả** | Khi update version → phải sửa 2 chỗ. Sẽ lệch nhau theo thời gian. |
| **Fix** | Phase 2 duplication audit: cắt CLAUDE.md stack table từ ~18 dòng → 8 dòng + `→ Chi tiết rules/00#stack` |
| **Effort** | 30 phút |

### H5 — Consistency: rules/09 section "Database performance" lặp 100% rules/03

| | |
|---|---|
| **File** | `rules/09-performance.md` section 6 vs `rules/03` section 7-8 |
| **Vấn đề** | EXPLAIN ANALYZE, connection pool, slow query log config = 3 code block lặp 95%. Cross-ref đã thêm nhưng nội dung gốc chưa xóa. Phase 1 chỉ thêm link, Phase 2 (cắt nội dung) chưa làm. |
| **Fix** | Xóa 3 code block trong rules/09, giữ chỉ link. Tiết kiệm ~35 dòng. |
| **Effort** | 30 phút |

### H6 — Consistency: rules/05 sections 6,7,11 lặp skills/frontend-component

| | |
|---|---|
| **File** | `rules/05-frontend.md` vs `skills/frontend-component/SKILL.md` |
| **Vấn đề** | Loading/Error/Empty, Optimistic updates, Accessibility code blocks ~90% overlap. Cross-ref đã thêm nhưng code cũ chưa cắt. |
| **Fix** | Phase 2: giữ summary 5 dòng mỗi section + link, cắt code detail (~80 dòng) |
| **Effort** | 45 phút |

### H7 — next.config.mjs có `ignoreBuildErrors: true`

| | |
|---|---|
| **File** | `apps/web/next.config.mjs` |
| **Vấn đề** | Verified trong gap analysis: `ignoreBuildErrors: true` — CI sẽ pass dù có TS error. Wave 1.1 đã plan nhưng chưa done. |
| **Hậu quả** | TypeScript lỗi thật bị hide → bug production. |
| **Fix** | Xóa flag + fix TS errors phát sinh dần (có thể nhiều). Làm trên branch riêng. |
| **Effort** | 2-4 giờ (phụ thuộc số TS error) |

---

## MEDIUM — làm trong 1 tuần

### M1 — Completeness: Chưa có rule về WebSocket

| | |
|---|---|
| **Vấn đề** | Rule 09 ghi target `5000 concurrent WebSocket`. CLAUDE.md stack ghi `Socket.io (chưa verify)`. Không có rule nào hướng dẫn worker code WebSocket đúng cách cho multi-tenant. Khi POS cần realtime, worker không biết pattern. |
| **Fix đề xuất** | Thêm section vào `rules/14-event-driven.md`: WebSocket auth pattern (token query param, validate tenant), message schema, broadcast scope (tenant-scoped KHÔNG global). |
| **Effort** | 2 giờ |

### M2 — Completeness: Chưa có rule/skill về queue error handling cụ thể

| | |
|---|---|
| **Vấn đề** | Rule 14 có Outbox pattern nhưng chưa có pattern cho pg-boss job failure: retry strategy, dead letter queue, alert khi job fail N lần. Worker mới không biết làm thế nào. |
| **Fix đề xuất** | Thêm section vào `skills/n8n-workflow/SKILL.md` hoặc `rules/10-error-handling.md`: pg-boss failure handling template. |
| **Effort** | 1 giờ |

### M3 — Completeness: Chưa có skill về e-commerce sync (Shopee/Lazada/Tiki)

| | |
|---|---|
| **Vấn đề** | CLAUDE.md ghi có tích hợp Shopee/Lazada/Tiki nhưng không có skill nào cover: webhook format, rate limit per platform, order sync idempotency, inventory sync. Worker sẽ tự code theo cách riêng. |
| **Fix đề xuất** | Tạo `skills/ecommerce-sync/SKILL.md` hoặc gộp vào `skills/pos-fnb/`. |
| **Effort** | 3 giờ |

### M4 — Completeness: Audit log module chưa verified rõ ràng

| | |
|---|---|
| **Vấn đề** | Gap analysis ghi ❓ "chưa verify" cho audit log module. Rule 01 A09 + rule 11 + N6 đều require audit log immutable. Không rõ module đã có chưa hay chưa có. |
| **Fix đề xuất** | Worker verify: `grep -rn "audit_log\|AuditLog\|audit.log" apps/api/src/modules/` → documented trong `docs/audits/YYYY-MM-DD-audit-log-verification.md`. |
| **Effort** | 30 phút verify + 30 phút document |

### M5 — Completeness: Chưa có hướng dẫn secret rotation khi bị leak

| | |
|---|---|
| **Vấn đề** | Rule 01 hook `04-block-secrets.sh` có comment "Nếu secret đã từng commit ở past → ROTATE NGAY". Nhưng không có runbook hướng dẫn cụ thể: rotate secret VNPay, MISA, JWT, Google API. |
| **Fix đề xuất** | Tạo `docs/runbooks/rotate-secrets.md` với checklist cho từng loại secret. |
| **Effort** | 1 giờ |

### M6 — Enforcement: Hook `03-type-check.sh` check TypeScript nhưng ignoreBuildErrors vẫn còn

| | |
|---|---|
| **Vấn đề** | Pre-commit hook 03 chạy `tsc --noEmit` nhưng nếu `tsconfig.json` exclude files hay `ignoreBuildErrors: true` trong Next config → hook pass giả. |
| **Fix** | Fix H7 trước. Sau đó verify hook 03 thực sự catch TS errors. |
| **Effort** | 15 phút sau H7 |

### M7 — Enforcement: Không có hook check "bảng mới có tenant_id chưa"

| | |
|---|---|
| **Vấn đề** | Hook `05-check-tenant-id.sh` chỉ check `.repository.ts` files có query thiếu filter. Không check schema file mới có field `tenant_id notNull` chưa. Developer quên thêm tenant_id vào schema → hook không catch. |
| **Fix đề xuất** | Thêm check: staged `schema/*.ts` có `pgTable` nhưng không có `tenant_id` → cảnh báo. |
| **Effort** | 1 giờ |

### M8 — Cross-ref: Đề xuất inheritance refactor proposal chưa quyết định

| | |
|---|---|
| **Vấn đề** | `docs/plans/2026-04-26-inheritance-refactor-proposal.md` đề xuất 5-tier inheritance để giảm 55-85% token load. Chưa có quyết định YES/NO + ADR. |
| **Fix** | Letri review proposal → quyết → tạo ADR 0005 nếu đồng ý. |
| **Effort** | 30 phút review + 30 phút ADR nếu approve |

### M9 — Enforcement: Phase 2 duplication audit chưa có timeline/owner

| | |
|---|---|
| **Vấn đề** | Phase 2 (cắt content trùng, ~350 dòng) chưa có plan cụ thể. Phase 1 verification report ghi "Decide later: Phase 2". Không có owner/deadline. |
| **Fix** | Assign vào Wave 1.2 hoặc Wave 2 với owner worker-sonnet. |
| **Effort** | 4 giờ (5 file cần edit) |

### M10 — Onboarding: Không có setup script cho dev mới

| | |
|---|---|
| **Vấn đề** | `.claude/hooks/README.md` có hướng dẫn cài husky nhưng không có script tự động. Dev mới phải đọc 7 bước. `.claude/settings.json` chưa tạo. Không có `scripts/dev-setup.sh`. |
| **Fix đề xuất** | Tạo `scripts/dev-setup.sh`: install husky, copy .claude/settings.json, verify gitleaks, verify pnpm version. |
| **Effort** | 1 giờ |

---

## LOW — nice to have

### L1 — Lessons-learned: deploy/ và security/ domains chưa có lesson nào

`docs/lessons-learned/deploy/README.md` và `security/README.md` tồn tại nhưng chưa có lesson file. Khi deploy incident xảy ra → lesson không được viết. Low vì chưa có incident, không khẩn cấp.

### L2 — _PATTERNS.md chưa có pattern nào

`docs/lessons-learned/_PATTERNS.md` ghi "(Chưa có pattern nào)". Nên review sau khi có thêm lessons để tổng hợp.

### L3 — ADR template chưa có example

`docs/adr/ADR-template.md` tồn tại nhưng không có ví dụ filled-out. Worker mới không biết ADR trông như thế nào.

### L4 — docs/memory-rules/ chỉ có README, chưa có rule file nào

Folder được tạo theo IA map nhưng chưa có file rule nào. Fine vì memory rules cá nhân ở `~/.claude/`.

### L5 — Skill code-review có 90+ checklist nhưng không có "time budget" per item

Reviewer cần biết item nào cần 5 phút vs 30 phút. Nice to have cho efficiency.

---

## Roadmap đề xuất

### Ngay hôm nay (Critical — không code feature nếu chưa xong)

| | Task | Effort | Worker |
|---|------|--------|--------|
| C1 | Tạo `.claude/settings.json` | 15 phút | Opus tự tạo |
| C4 | Cài backup cron 6h trên VPS | 30 phút | Opus SSH |
| H2 | Tạo `docs/threat-models/` + README | 15 phút | Opus tự tạo |
| H1 | Tạo `docs/INDEX.md` | 30 phút | worker-haiku |
| **Total** | | **90 phút** | |

### Day 2 — Sharp edges + Registry

| | Task | Effort | Worker |
|---|------|--------|--------|
| C2 | Tạo 5 local CLAUDE.md | 1 giờ | worker-sonnet |
| C5 | Tạo MIGRATION_REGISTRY.md (91 entries) | 2 giờ | worker-sonnet |
| H3 | 7 medium cross-links (5 còn thiếu) | 1 giờ | worker-haiku |
| **Total** | | **4 giờ** | |

### Day 3-4 — Security Wave 1.2

| | Task | Effort | Worker |
|---|------|--------|--------|
| C6 | Helmet + Rate limit | 1 giờ | worker-sonnet |
| C7 | Refresh token revoke | 3 giờ | worker-sonnet |
| H7 | Fix ignoreBuildErrors + TS errors | 2-4 giờ | worker-sonnet |
| **Total** | | **6-8 giờ** | |

### Day 5-7 — Content cleanup + Medium items

| | Task | Effort | Worker |
|---|------|--------|--------|
| H4 | Cắt CLAUDE.md stack table | 30 phút | worker-haiku |
| H5 | Cắt rules/09 duplicates | 30 phút | worker-haiku |
| H6 | Cắt rules/05 duplicates | 45 phút | worker-haiku |
| M4 | Verify audit log module | 1 giờ | worker-sonnet |
| M5 | Runbook rotate-secrets | 1 giờ | worker-sonnet |
| M10 | dev-setup.sh | 1 giờ | worker-sonnet |
| **Total** | | **~5 giờ** | |

### Tuần 2 — Wave 2 (đã có plan riêng)

| | Task | Effort |
|---|------|--------|
| C3 | RLS 20 bảng | 2-3 ngày |
| M7 | Hook tenant_id schema check | 1 giờ |
| M1 | WebSocket rule | 2 giờ |
| M2 | Queue error handling | 1 giờ |
| M3 | Ecommerce sync skill | 3 giờ |
| M8 | ADR 0005 inheritance | 1 giờ |
| M9 | Phase 2 duplication | 4 giờ |

### Tổng effort

| Phase | Thời gian |
|-------|-----------|
| Ngay hôm nay | 1.5 giờ |
| Day 2 | 4 giờ |
| Day 3-4 | 6-8 giờ |
| Day 5-7 | 5 giờ |
| Tuần 2 | 3-4 ngày |
| **Tổng trước Wave 1.2** | **~17-19 giờ (khoảng 3 ngày làm việc)** |

---

## Quyết định cần Letri phê duyệt

### Q1 — Phase 2 duplication audit có làm không?

Cắt ~350 dòng trùng (rules/09, rules/05, CLAUDE.md stack). Tiết kiệm 7-10% token mỗi session. Risk thấp (chỉ redirect, không xóa nội dung gốc). Cần Letri OK trước khi worker-haiku làm.

**Khuyến nghị:** YES — làm Day 5, worker-haiku, 2 giờ.

### Q2 — 5-tier inheritance proposal có adopt không?

`docs/plans/2026-04-26-inheritance-refactor-proposal.md` đề xuất auto-load files theo keyword. Giảm 55-85% token per session. Cần Letri đọc proposal 30 phút → quyết định → ADR 0005.

**Khuyến nghị:** Đọc proposal, nếu OK thì implement tuần 2.

### Q3 — WebSocket có cần rule riêng không?

Nếu POS cần realtime (order status update, kitchen display) → cần rule. Nếu chưa plan WebSocket → skip M1.

**Khuyến nghị:** Hỏi Letri "POS cần realtime không?" trước khi viết rule.

### Q4 — Local CLAUDE.md 5 file viết gì?

Worker cần Letri xác nhận: mỗi local CLAUDE.md có rule gì thêm ngoài global rules? Ví dụ: auth CLAUDE.md có "Phải hỏi Letri trước khi đổi JWT TTL"? Hay chỉ là link + copy paste key rules?

**Khuyến nghị:** Worker soạn draft 5 file → Letri review → approve.

### Q5 — Staging environment có chưa?

Wave 1.2 plan yêu cầu test 24h trên staging trước khi deploy production. Gap analysis ghi "cần Letri OK setup staging nếu chưa có". Chưa rõ staging đã có domain `staging.wecha.vn` hay chưa.

**Khuyến nghị:** Letri xác nhận. Nếu chưa có → hoặc test local 2h hoặc tạo staging nhanh.

---

## Tham chiếu

- Gap analysis codebase vs chuẩn: `docs/plans/2026-04-26-gap-analysis-vs-claude-md.md`
- Duplication audit 17 rules + 14 skills: `docs/plans/2026-04-26-duplication-audit.md`
- Phase 1 cross-links đã làm: `docs/audits/2026-04-26-phase1-crosslinks-verification.md`
- Multi-tenant audit (58/66 = 87.9% OK): `docs/multi-tenant-audit.md`
- Inheritance refactor proposal: `docs/plans/2026-04-26-inheritance-refactor-proposal.md`

---

> Worker: worker-sonnet-4-6 | Audit 7 chiều: 17 rules + 14 skills + CLAUDE.md + IA + 5 lessons + 2 audits + gap analysis
> Không lặp issue đã có trong duplication-audit. Tập trung "thiếu gì để code an toàn".
