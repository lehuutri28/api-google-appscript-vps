# .claude/ — Hướng dẫn

> Folder này chứa configuration cho Claude Code và các AI assistants tương thích.

---

## Cấu trúc

```
.claude/
├── README.md           # File này
├── rules/              # 17 rules - LUẬT (bắt buộc tuân theo)
├── skills/             # 14 skills - KIẾN THỨC (auto-load khi liên quan)
└── hooks/              # 9 hooks - TỰ ĐỘNG ENFORCE
```

---

## Rules vs Skills vs Hooks

| | Rules | Skills | Hooks |
|---|---|---|---|
| **Bản chất** | Luật | Kiến thức + pattern | Code tự động chạy |
| **Khi load** | Mọi tương tác | Khi context match | Trên git event/file edit |
| **Bắt buộc** | YES | Optional reference | YES (technically) |
| **Ai đọc** | AI + người | AI (chủ yếu) | Git/Claude Code (auto) |
| **Update** | Hiếm, careful | Khi có pattern mới | Khi có lỗ hổng phát hiện |

---

## Rules (17 files)

| # | File | Tóm tắt |
|---|---|---|
| 00 | `00-supreme-principles.md` | Nguyên tắc tối cao — override mọi rule khác |
| 01 | `01-security.md` | OWASP, password, JWT, encryption |
| 02 | `02-multi-tenant.md` | 4 lớp defense, RLS, tenant context |
| 03 | `03-database-drizzle.md` | Schema, migration, transactions |
| 04 | `04-api-design.md` | REST, validation, versioning |
| 05 | `05-frontend.md` | Next.js, accessibility, performance |
| 06 | `06-testing.md` | Unit, integration, E2E coverage |
| 07 | `07-git-workflow.md` | Branch, commit, PR convention |
| 08 | `08-code-quality.md` | TypeScript strict, naming, complexity |
| 09 | `09-performance.md` | Caching, query optimization, bundling |
| 10 | `10-error-handling.md` | Idempotency, retry, circuit breaker |
| 11 | `11-logging-observability.md` | Pino, OpenTelemetry, metrics |
| 12 | `12-devops-cicd.md` | Docker, GitHub Actions, deploy |
| 13 | `13-ai-agents.md` | Routing matrix, cost guard, scope |
| 14 | `14-event-driven.md` | Outbox, BullMQ, idempotent handlers |
| 15 | `15-compliance-vn.md` | TT 99/2025, NĐ 13/2023, NĐ 70/2025 |
| 16 | `16-claude-behavior.md` | Workflow, escalation, self-check |

---

## Skills (14 folders)

| # | Folder | Khi nào load |
|---|---|---|
| 1 | `architecture/` | Quyết định structure, ADR |
| 2 | `security-audit/` | Audit, threat modeling |
| 3 | `database-migration/` | Tạo/review migration |
| 4 | `api-development/` | Build endpoint, OpenAPI |
| 5 | `frontend-component/` | React component, form |
| 6 | `testing-strategy/` | Viết test, mock, fixture |
| 7 | `code-review/` | Review PR |
| 8 | `n8n-workflow/` | Build n8n workflow |
| 9 | `ai-agent-design/` | Build/improve AI agents |
| 10 | `accounting-tt99/` | Module kế toán, hoá đơn, BCTC |
| 11 | `manufacturing-fnb/` | F&B raw materials, BOM, máy móc |
| 12 | `lms-courses/` | Course, enrollment, certificate |
| 13 | `pos-fnb/` | POS terminal, ca làm việc, e-invoice |
| 14 | `franchise-wecha/` | Nhượng quyền, royalty, supply chain |

Mỗi skill có file `SKILL.md` với:
- Khi nào load
- Domain context
- Schema patterns
- Code examples
- Anti-patterns

---

## Hooks (9 scripts)

Xem [`hooks/README.md`](hooks/README.md) cho cài đặt chi tiết.

| Loại | File | Chặn nếu fail |
|---|---|---|
| pre-commit | `01-run-formatter.sh` | No (auto-fix) |
| pre-commit | `02-run-linter.sh` | YES |
| pre-commit | `03-type-check.sh` | YES |
| pre-commit | `04-block-secrets.sh` | YES (gitleaks) |
| pre-commit | `05-check-tenant-id.sh` | No (warn only) |
| pre-push | `01-run-tests.sh` | YES |
| pre-push | `02-check-migration-down.sh` | YES |
| on-edit | `01-block-sensitive-dirs.sh` | No (warn only) |
| on-edit | `02-alert-payment-changes.sh` | No (alert only) |

---

## Local CLAUDE.md ở "sharp edges"

Ngoài root `CLAUDE.md`, có 5 local files ở module nhạy cảm:

- `apps/api/src/modules/_core/auth/CLAUDE.md`
- `apps/api/src/modules/commerce/payments/CLAUDE.md`
- `apps/api/src/modules/ai/CLAUDE.md`
- `apps/api/src/database/migrations/CLAUDE.md`
- `apps/n8n/CLAUDE.md`

AI sẽ load these khi navigate vào folder tương ứng.

---

## Workflow load order (Claude Code)

1. Root `CLAUDE.md` — north star
2. Active rules — auto load all 17
3. Local `CLAUDE.md` — when navigating into folder
4. Skills — when context matches
5. Hooks — fired on git events / file edits

---

## Update guideline

### Sửa rule
- Discuss trên Telegram trước
- PR với justification + impact analysis
- Review bởi Trí + 1 senior

### Thêm skill mới
- Khi có pattern mới reusable
- Format theo template các skill cũ
- Test với 3-5 use case thật

### Thêm hook
- Khi có 1 loại lỗi/violation lặp lại
- Test offline trước
- Document trong `hooks/README.md`

---

## Anti-patterns

- ❌ Skip hook bằng `--no-verify` thường xuyên (= rule không hữu ích)
- ❌ Tạo skill quá specific, chỉ dùng 1 lần
- ❌ Tạo rule cấm mà không nói tại sao
- ❌ Document quá dài, không actionable
- ❌ Local CLAUDE.md ở mọi folder (= noise, AI ignore)

---

## Liên hệ

Question / improvement: ping Trí trên Telegram.
