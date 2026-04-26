# DUPLICATION AUDIT — 17 rules + 14 skills

> Date: 2026-04-26 | Worker: sonnet-4-6
> Total files scanned: 32 (17 rules + 14 skills + CLAUDE.md + INFORMATION-ARCHITECTURE.md)
> Total lines reviewed: 10,415

---

## Tổng kết

- **High-priority MERGE (>85% overlap):** 11 cases
- **Medium-priority REVIEW (70-85%):** 7 cases
- **Low-priority KEEP (<70%, intentional context):** 6 cases
- **Stack/version mentions repeating:** 8 chỗ → consolidate to CLAUDE.md

---

## Group A: rules 00-08 (foundational)

| # | Section | File A (giữ) | File B (cắt+link) | Overlap % | Đề xuất |
|---|---------|--------------|-------------------|-----------|---------|
| A1 | "Pre-code checklist" (đọc CLAUDE.md → rule → skill → grep → check pkg.json) | `rules/00` L51-L58 | `rules/16` L7-L17 | ~95% | **MERGE**: giữ ở 00, rule 16 mục 1 thay bằng `→ xem rule 00 section 7` |
| A2 | "Khi user vi phạm rule" (CRITICAL→TỪ CHỐI, HIGH→TỪ CHỐI, etc.) | `rules/16` L19-L28 | `CLAUDE.md` L124-L128 | ~90% | **MERGE**: giữ đầy đủ ở rule 16, CLAUDE.md chỉ giữ bảng rút gọn 4 dòng |
| A3 | "Argon2id password hash code block" | `rules/01` L72-L86 | `skills/security-audit` L79 (checklist mention) | ~85% | **KEEP**: rule 01 có code đầy đủ; security-audit chỉ checklist item, không trùng |
| A4 | "Pino redact list" (password, token, national_id, cccd...) | `rules/01` L327-L342 | `rules/11` L28-L40 | ~95% | **MERGE**: giữ canonical tại rule 11 (logging context tự nhiên hơn); rule 01 section A09 thay bằng "→ xem rule 11 section 1" |
| A5 | "Bounded contexts 11 contexts + module paths" | `rules/00` L62-L77 | `skills/architecture` L7-L10 (link + list) | ~70% | **KEEP**: skills/architecture dùng link `→ xem rules/00` nên OK, nhưng nên xóa list lặp ở architecture |
| A6 | "tenant_isolation policy SQL + service_role bypass SQL" | `rules/02` L138-L157 | `skills/database-migration` L111-L133 | ~95% | **MERGE**: giữ ở rule 02 là canonical; database-migration thay bằng `→ xem rules/02 section Lớp 4` |
| A7 | "Test cross-tenant bắt buộc" (Tenant A không đọc Tenant B, 404 không 403) | `rules/01` L43-L55 | `rules/02` L258-L303 | ~80% | **REVIEW**: rule 01 là security test; rule 02 là isolation test — cùng pattern nhưng context khác. Giữ cả 2, thêm cross-reference |
| A8 | "Cursor pagination code block" (findMany, +1 trick, hasMore, nextCursor) | `rules/03` L132-L159 | `skills/api-development` L88-L109 | ~90% | **MERGE**: giữ ở rule 03; api-development section 4 thay bằng `→ xem rules/03 section 2.1` |
| A9 | "Zod schema CreateOrder example" | `rules/05` L165-L177 | `skills/api-development` L19-L40 | ~85% | **MERGE**: giữ ở skills/api-development (context rõ hơn — step 2 workflow 8 bước); rule 05 giữ một đoạn ngắn hơn làm ví dụ |
| A10 | "tenantFilter() helper + usage" | `rules/02` L100-L118 | nhiều nơi dùng theo convention | n/a | **KEEP**: helper được reference nhiều nơi, không lặp |
| A11 | "EXPLAIN ANALYZE sql block" | `rules/03` L464-L474 | `rules/09` L131-L138 | ~95% | **MERGE**: giữ ở rule 03 (database context); rule 09 section 6 thay bằng `→ xem rules/03 section 7` |
| A12 | "Connection pool Pool config" | `rules/03` L481-L493 | `rules/09` L140-L151 | ~95% | **MERGE**: giữ ở rule 03; rule 09 xoá block, thêm link |
| A13 | "Slow query log postgresql.conf" | `rules/03` L458-L463 | `rules/09` L123-L130 | ~95% | **MERGE**: giữ ở rule 03; rule 09 section 6 "Database performance" thay bằng link |

---

## Group B: rules 09-16 (operational)

| # | Section | File A (giữ) | File B (cắt+link) | Overlap % | Đề xuất |
|---|---------|--------------|-------------------|-----------|---------|
| B1 | "Audit log table schema" (audit_logs, CREATE INDEX, REVOKE UPDATE/DELETE) | `rules/11` L285-L313 | `rules/01` section A09 mention | ~75% | **REVIEW**: rule 01 chỉ nói "log sự kiện", rule 11 có schema. Không trùng về nội dung — chỉ trùng context. Thêm link từ 01→11 |
| B2 | "Backup strategy 3-2-1 (Tier 1/2/3/4)" | `rules/03` L409-L428 | `rules/12` L353-L358 | ~90% | **MERGE**: giữ đầy đủ ở rule 03; rule 12 section 8 chỉ giữ bảng tóm tắt + link |
| B3 | "Pre-deploy checklist" (Backup DB, test migration staging, down.sql) | `rules/03` section 3.4 L320-L336 | `rules/12` section 6 L298-L320 | ~85% | **MERGE**: rule 03 là về migration safety; rule 12 là về CD pipeline. Khác context nhưng trùng checklist. Giữ cả 2 nhưng rule 12 cross-link sang 03 thay vì repeat |
| B4 | "Event handler idempotent + withTenantContext pattern" | `rules/14` L182-L208 | `rules/13` (agent execution context) | ~70% | **KEEP**: rule 14 về event handler; rule 13 về AI agent — dùng pattern khác nhau |
| B5 | "n8n workflow tracking schema (workflow_executions table)" | `rules/09` (không có) | `skills/n8n-workflow` L78-L125 | n/a | Chỉ ở 1 chỗ — OK |
| B6 | "Human-in-the-loop pattern" (confidence < 0.85 → escalate human_review_tasks) | `rules/13` L163-L204 | `skills/ai-agent-design` L265-L298 | ~85% | **MERGE**: rule 13 là canonical (pattern + schema); skills/ai-agent-design thay bằng `→ xem rules/13 section 4` |
| B7 | "Agent định nghĩa YAML scope + forbidden" | `rules/13` L21-L82 | `skills/ai-agent-design` L21-L23 (link) | ~0% | **KEEP**: ai-agent-design đã link sang rule 13 đúng cách |
| B8 | "Cross-bounded-context qua port/adapter" | `rules/00` L83-L91 | `rules/14` L218-L246 | ~75% | **REVIEW**: rule 00 là pattern tổng quát; rule 14 là implementation cụ thể. Thêm link từ 14→00 |
| B9 | "TT 99/2025 tên báo cáo đổi + retention" | `rules/15` L111-L128, L120-L135 | `skills/accounting-tt99` L19-L50, L309-L322 | ~85% | **MERGE**: rule 15 là compliance tổng quát (yêu cầu hệ thống); accounting-tt99 skill có implementation detail. Không merge hoàn toàn nhưng xóa bảng retention trùng — giữ ở accounting-tt99, rule 15 link sang |
| B10 | "NĐ 70/2025 invoice format + requirement" | `rules/15` L175-L230 | `skills/pos-fnb` L260-L318 (implementation) | ~70% | **KEEP**: rule 15 = compliance requirement; pos-fnb = implementation cụ thể. Context khác hoàn toàn |
| B11 | "Compliance checklist" (PII encrypt, TT99, NĐ70, audit retention) | `rules/15` L263-L283 | `skills/code-review` L119-L125 | ~75% | **REVIEW**: code-review checklist là rút gọn từ rule 15. Thêm link từ code-review→15 |

---

## Group C: 14 skills

| # | Section | File A (giữ) | File B (cắt+link) | Overlap % | Đề xuất |
|---|---------|--------------|-------------------|-----------|---------|
| C1 | "Cursor pagination repository pattern" | `skills/api-development` L88-L109 | `skills/database-migration` (không có) | n/a | OK |
| C2 | "Loading/Error/Empty 3 state pattern" | `rules/05` L249-L280 | `skills/frontend-component` L154-L198 | ~90% | **MERGE**: giữ ở skills/frontend-component (ngữ cảnh build component); rule 05 section 6 rút thành ví dụ tóm tắt + link |
| C3 | "Optimistic updates pattern" | `rules/05` L307-L330 | `skills/frontend-component` L202-L222 | ~90% | **MERGE**: giữ ở skills/frontend-component; rule 05 section 7 thay bằng link |
| C4 | "Security checklist 12-item" (Zod, tenant_id, no secret, etc.) | `rules/01` L583-L596 | `skills/code-review` L21-L36 (15-item) | ~80% | **REVIEW**: rule 01 = commit-time self-check; code-review = PR reviewer checklist. Roles khác — giữ cả 2 nhưng sync danh sách |
| C5 | "Test security bắt buộc" (cross-tenant 404, SQL injection 422, rate limit 429) | `rules/06` L175-L202 | `skills/testing-strategy` L174-L229 | ~75% | **REVIEW**: rule 06 concept ngắn gọn; testing-strategy implementation cụ thể. Thêm link từ 06→testing-strategy |
| C6 | "Test unit naming AAA pattern" | `rules/06` L43-L82 | `skills/testing-strategy` L121-L172 | ~80% | **REVIEW**: rule 06 pattern ngắn; testing-strategy đầy đủ hơn. testing-strategy KHÔNG trùng — mở rộng rule 06. Thêm cross-ref |
| C7 | "Accessibility checklist" (aria-label, contrast, focus, keyboard) | `rules/05` L432-L443 | `skills/frontend-component` L225-L233 | ~90% | **MERGE**: giữ ở rule 05 (canonical compliance WCAG); skills/frontend-component rút gọn thành link |
| C8 | "RLS migration template" | `rules/02` L138-L157 | `skills/database-migration` L111-L133 | ~95% | **MERGE**: giữ ở rule 02; database-migration section 4 thay link (đã ghi ở A6) |
| C9 | "Expand-contract 3 deploy pattern" | `rules/03` L279-L308 | `skills/database-migration` L47-L81 | ~95% | **MERGE**: giữ ở skills/database-migration (là skill chuyên sâu hơn); rule 03 giữ summary + link |
| C10 | "Security audit checklist" | `skills/security-audit` L52-L96 | `skills/code-review` L21-L55 | ~75% | **REVIEW**: security-audit = deep audit; code-review = quick PR check. Không merge, thêm cross-ref |
| C11 | "Accounting TT99 retention table" | `skills/accounting-tt99` L309-L322 | `rules/15` L120-L135 | ~85% | **MERGE**: giữ ở accounting-tt99 (chi tiết nghiệp vụ); rule 15 L127-135 xóa, thêm link |
| C12 | "Saga pattern + compensations" | `rules/14` L257-L296 | `skills/architecture` L188-L190 (link) | ~0% | **KEEP**: architecture đã link đúng cách |

---

## Stack/version mentions duplicate

| File | Line | Content | Action |
|------|------|---------|--------|
| `rules/00` | L98-L130 | Full stack table (Next.js 14.2, NestJS 10.4, Drizzle 0.38, ...) | **KEEP** — đây là canonical. CLAUDE.md summary table giữ lại nhưng đơn giản hơn |
| `CLAUDE.md` | L44-L62 | Stack table (lặp gần hết rule 00) | **CẮT 50%**: giữ bảng "quick overview" 8 dòng chính, xóa hàng trùng, thêm `→ Chi tiết rules/00#stack` |
| `rules/03` | L118 | "Drizzle ORM 0.38.x" trong stack backend | Phần trong rule 00, OK |
| `skills/database-migration` | L1-L8 (frontmatter) | "PostgreSQL 16 + pgvector" implicit | OK — không explicit |
| `skills/ai-agent-design` | L13-L15 | Model names (Haiku 4.5, Sonnet 4.6, Opus 4.7) | **MOVE**: giữ ở CLAUDE.md#stack hoặc rules/00. skills link sang |
| `rules/13` | L224-L231 | Pricing table claude models (in USD) | **KEEP ở rule 13** — business logic cần biết giá để track cost |
| `CLAUDE.md` | L61 | `n8n self-hosted (9 workflows)` | OK |
| `CLAUDE.md` | L57 | `pnpm 9.15 + Turborepo 2.4` | **REMOVE từ CLAUDE.md** — đã ở rules/00 L151 |

---

## Phân tích đặc biệt: skills vs rules trùng nhiều nhất

### 1. skills/security-audit vs rules/01-security

- Overlap: ~60% (danh sách check trùng nhau nhưng format khác)
- rules/01 = mandatory implementation rules (code phải làm gì)
- skills/security-audit = threat model framework + pentest tools + incident response
- **Verdict: KEEP cả 2** — mục đích khác nhau. Thêm intro "Xem rules/01 cho implementation detail" ở đầu skill

### 2. skills/database-migration vs rules/03-database-drizzle

- Overlap: ~45% (pattern chung nhưng skill đi sâu hơn)
- rules/03 = rules Claude phải follow khi code
- skills/database-migration = how-to guide cho task migration phức tạp
- **Verdict: MERGE 3 section** (A6, A11, A12, C9) — cắt ~70 dòng trùng

### 3. skills/testing-strategy vs rules/06-testing

- Overlap: ~40%
- rules/06 = targets, patterns, anti-patterns
- skills/testing-strategy = templates code đầy đủ, k6 load test
- **Verdict: KEEP cả 2** — skill mở rộng rule, không phải thay thế. Thêm cross-ref

### 4. skills/frontend-component vs rules/05-frontend

- Overlap: ~55% (Loading/Error/Empty, Optimistic update, form pattern)
- **Verdict: MERGE 3 section** (C2, C3, C7) — skill giữ code example đầy đủ, rule 05 link sang skill

### 5. skills/ai-agent-design vs rules/13-ai-agents

- Overlap: ~50%
- rules/13 = safety rules + audit schema + mandatory constraints
- skills/ai-agent-design = decision tree + RAG + cost optimization + evaluation framework
- **Verdict: MERGE 1 section** (B6 — human-in-the-loop pattern). Giữ riêng các phần còn lại

### 6. skills/accounting-tt99 vs rules/15-compliance-vn

- Overlap: ~35% (retention table, tên báo cáo)
- rules/15 = legal compliance requirements
- skills/accounting-tt99 = implementation schema + journal entry code
- **Verdict: MERGE retention table** (C11) — giữ ở skill, rule 15 link sang

### 7. skills/code-review vs rules/16-claude-behavior

- Overlap: ~30%
- rules/16 = cách Claude hành xử + quy trình review PR ở mức cao
- skills/code-review = 90+ checklist chi tiết
- **Verdict: KEEP cả 2**. rules/16 section 5 thêm `→ xem skills/code-review cho full checklist`

---

## Khuyến nghị Bước 2

### Top 5 file cần refactor đầu tiên (impact lớn nhất)

**1. rules/09-performance.md** — cắt được ~35 dòng
- Section 6 "Database performance" (slow query + EXPLAIN + connection pool) = lặp 100% rules/03
- Action: Xóa 3 code block, thay bằng `Xem rules/03 section 7 và 8`

**2. rules/05-frontend.md sections 6,7,11** — cắt được ~80 dòng
- Loading/Error/Empty, Optimistic updates, Accessibility
- Action: Giữ summary 5 dòng mỗi section, link sang `skills/frontend-component`

**3. rules/13-ai-agents.md section 4** — cắt được ~45 dòng
- Human-in-the-loop pattern trùng với skills/ai-agent-design
- Action: Giữ khái niệm + schema, xóa code implementation, link sang skill

**4. CLAUDE.md stack table** — cắt được ~20 dòng
- 50% rows trong bảng stack đã có đầy đủ ở rules/00
- Action: Giữ 8 dòng key tech, xóa chi tiết, thêm link

**5. rules/02-multi-tenant.md section Lớp 4 vs skills/database-migration section 4** — cắt được ~30 dòng từ database-migration
- RLS migration template trùng ~95%
- Action: database-migration section 4 thay bằng link

---

### Tổng ước tính

| Metric | Số liệu |
|---|---|
| Dòng dự kiến cắt (merge) | ~350 dòng |
| Dòng add (cross-link, ~3 dòng/case) | ~60 dòng |
| Net reduction | ~290 dòng (~2.8% tổng 10,415 dòng) |
| Token tiết kiệm mỗi lần load context đầy đủ | ~7-10% |
| Risk (phá nội dung) | Thấp — chỉ redirect, không xóa nội dung gốc |

---

## Files không có vấn đề (sạch)

Các file sau **không có duplication đáng kể** — nội dung chuyên biệt hoàn toàn:

- `rules/07-git-workflow.md` — branch strategy, commit convention, PR template
- `rules/08-code-quality.md` — naming, function rules, DRY, ESLint config
- `rules/10-error-handling.md` — error hierarchy, GlobalExceptionFilter, retry/circuit breaker
- `rules/14-event-driven.md` — Outbox pattern, event schema, Saga
- `rules/15-compliance-vn.md` (phần NĐ 13, consent, PDPL) — không bị lặp
- `skills/franchise-wecha/SKILL.md` — domain hoàn toàn riêng
- `skills/lms-courses/SKILL.md` — domain hoàn toàn riêng
- `skills/manufacturing-fnb/SKILL.md` — domain hoàn toàn riêng
- `skills/pos-fnb/SKILL.md` — domain hoàn toàn riêng
- `skills/n8n-workflow/SKILL.md` — domain hoàn toàn riêng
- `skills/architecture/SKILL.md` — tổng quan + ADR + hexagonal, không trùng

---

## Phương án thực thi

### Phase 1 (Quick wins, ~2 giờ)
Chỉ thêm cross-links — không xóa nội dung:
1. rules/16 mục 1 → thêm `(chi tiết: rules/00 section 7)`
2. rules/09 section 6 → thêm `(xem rules/03 section 7-8)`
3. rules/05 section 6,7,11 → thêm `(code đầy đủ: skills/frontend-component)`
4. rules/13 section 4 → thêm `(implementation: skills/ai-agent-design)`
5. skills/code-review Compliance section → thêm `(chi tiết: rules/15)`

### Phase 2 (Actual merge, ~4 giờ)
Xóa code blocks trùng + redirect:
1. rules/09 section 6: xóa 3 block (~35 dòng)
2. database-migration section 4: link sang rules/02 (~30 dòng)
3. CLAUDE.md stack table: rút gọn (~20 dòng)
4. rules/05 sections 6,7,11: giữ summary, xóa code detail (~80 dòng)
5. rules/13 section 4: xóa code, giữ concept (~45 dòng)

### Phase 3 (Verification)
- Chạy `grep -r "findMany" .claude/` để verify không còn code block nào bị "mồ côi"
- Test load từng skill independently vẫn có đủ thông tin

---

> Audit hoàn thành: 2026-04-26 | Sonnet-4-6 | Token budget: ~80K input, ~5K output
