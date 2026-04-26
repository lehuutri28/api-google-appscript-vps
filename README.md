# WECHA ERP — Rules + Skills + Hooks Package v3

> Bộ chuẩn engineering cho **CÔNG TY TNHH VUA AN TOÀN** (MST 0313334177).
> Dùng chung cho cả người và AI (Claude Code, Cursor, GitHub Copilot).

---

## Mục đích

Package này thiết lập:
- **17 Rules** — quy tắc bắt buộc (security, multi-tenant, database, ...)
- **14 Skills** — kiến thức chuyên sâu theo domain (auto-load khi cần)
- **9 Hooks** — automation enforcement (pre-commit, pre-push, on-edit)
- **Architecture docs** — overview, ADRs, runbooks
- **Compliance docs** — TT 99/2025, NĐ 13/2023, PCI DSS

Mục tiêu: AI và developer cùng dùng 1 bộ chuẩn → giảm drift, tăng chất lượng, đảm bảo compliance.

---

## Cấu trúc

```
erp-wecha-rules-v3/
├── CLAUDE.md                       # North star — đọc đầu tiên
├── README.md                       # File này
│
├── .claude/
│   ├── README.md                   # Hướng dẫn dùng .claude/
│   ├── rules/                      # 17 rules
│   │   ├── 00-supreme-principles.md
│   │   ├── 01-security.md
│   │   ├── 02-multi-tenant.md
│   │   ├── 03-database-drizzle.md
│   │   ├── 04-api-design.md
│   │   ├── 05-frontend.md
│   │   ├── 06-testing.md
│   │   ├── 07-git-workflow.md
│   │   ├── 08-code-quality.md
│   │   ├── 09-performance.md
│   │   ├── 10-error-handling.md
│   │   ├── 11-logging-observability.md
│   │   ├── 12-devops-cicd.md
│   │   ├── 13-ai-agents.md
│   │   ├── 14-event-driven.md
│   │   ├── 15-compliance-vn.md
│   │   └── 16-claude-behavior.md
│   │
│   ├── skills/                     # 14 skills
│   │   ├── architecture/
│   │   ├── security-audit/
│   │   ├── database-migration/
│   │   ├── api-development/
│   │   ├── frontend-component/
│   │   ├── testing-strategy/
│   │   ├── code-review/
│   │   ├── n8n-workflow/
│   │   ├── ai-agent-design/
│   │   ├── accounting-tt99/
│   │   ├── manufacturing-fnb/
│   │   ├── lms-courses/
│   │   ├── pos-fnb/
│   │   └── franchise-wecha/
│   │       └── SKILL.md (mỗi folder)
│   │
│   └── hooks/                      # 9 hooks
│       ├── README.md               # Cài đặt + config
│       ├── pre-commit/
│       │   ├── 01-run-formatter.sh
│       │   ├── 02-run-linter.sh
│       │   ├── 03-type-check.sh
│       │   ├── 04-block-secrets.sh
│       │   └── 05-check-tenant-id.sh
│       ├── pre-push/
│       │   ├── 01-run-tests.sh
│       │   └── 02-check-migration-down.sh
│       └── on-edit/
│           ├── 01-block-sensitive-dirs.sh
│           └── 02-alert-payment-changes.sh
│
├── docs/
│   ├── architecture-overview.md    # Tech stack + bounded contexts
│   ├── adr/                        # Architecture Decision Records
│   │   ├── ADR-template.md
│   │   ├── 0001-keep-drizzle-not-prisma.md
│   │   ├── 0002-multi-regime-accounting.md
│   │   ├── 0003-cloudflare-r2.md
│   │   └── 0004-monorepo-structure.md
│   ├── runbooks/                   # Operational procedures
│   │   ├── incident-response.md
│   │   ├── deploy-production.md
│   │   ├── rollback-procedure.md
│   │   └── database-restore.md
│   └── compliance/                 # Legal & regulatory
│       ├── tt99-2025-accounting.md
│       ├── nd13-2023-pdpl-vn.md
│       └── pci-dss-scope.md
│
└── apps/                           # Local CLAUDE.md ở "sharp edges"
    ├── api/
    │   └── src/
    │       ├── modules/
    │       │   ├── _core/auth/CLAUDE.md
    │       │   ├── commerce/payments/CLAUDE.md
    │       │   └── ai/CLAUDE.md
    │       └── database/migrations/CLAUDE.md
    └── n8n/CLAUDE.md
```

---

## Quick start

### Cho AI (Claude Code, Cursor)

1. Copy package này vào root project
2. AI sẽ tự load `CLAUDE.md` (root) làm north star
3. AI sẽ tự load Local `CLAUDE.md` khi điều hướng vào folder con
4. AI tự load skills khi context match

### Cho developer

1. Đọc `CLAUDE.md` (root) — 5 phút
2. Đọc Rule 00 (Supreme Principles) — 10 phút
3. Skim 17 rules, đọc kỹ rule liên quan task hiện tại
4. Setup hooks: xem [`.claude/hooks/README.md`](.claude/hooks/README.md)

### Setup hooks (1 lần)

```bash
# Cài husky
pnpm add -D husky
pnpm husky init

# Cài gitleaks
brew install gitleaks  # macOS
# hoặc: sudo apt install gitleaks

# Symlink hooks
mkdir -p .husky
cat > .husky/pre-commit << 'HOOK'
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"
for hook in .claude/hooks/pre-commit/*.sh; do
  [ -x "$hook" ] && "$hook" || exit $?
done
HOOK
chmod +x .husky/pre-commit

# Tương tự cho pre-push
```

---

## Tech stack (PINNED — không tự đổi)

| Layer | Tech | Version |
|---|---|---|
| Frontend | Next.js | **14.2** |
| API | NestJS | **10.4** |
| ORM | **Drizzle** | **0.38** (chốt giữ, KHÔNG Prisma) |
| Database | PostgreSQL | **16** + pgvector |
| Cache/Queue | Redis | **7** |
| Workflow | n8n | self-hosted |
| Reverse proxy | Caddy | **2** |
| Storage | Cloudflare R2 | (Wave 3) |
| AI | Claude API + Gemini | - |
| Runtime | Node | **20 LTS** |
| Pkg manager | pnpm | **9.15** |

Xem [`docs/architecture-overview.md`](docs/architecture-overview.md) chi tiết.

---

## Compliance

| Standard | Tham chiếu |
|---|---|
| **TT 99/2025/TT-BTC** | [docs/compliance/tt99-2025-accounting.md](docs/compliance/tt99-2025-accounting.md) |
| **NĐ 13/2023/NĐ-CP** | [docs/compliance/nd13-2023-pdpl-vn.md](docs/compliance/nd13-2023-pdpl-vn.md) |
| **PCI DSS v4.0** | [docs/compliance/pci-dss-scope.md](docs/compliance/pci-dss-scope.md) |
| OWASP Top 10 | Rule 01 |
| NIST 800-63B AAL2 | Rule 01 |

---

## Severity system

| Severity | Hành động |
|---|---|
| 🔴 CRITICAL | Refuse, không có exception |
| 🟠 HIGH | Refuse + suggest alternative |
| 🟡 MEDIUM | Warn + ask confirmation |
| 🟢 LOW | Suggest improvement |

---

## Versioning

- v1: Initial (basic rules)
- v2: Skills + hooks added
- **v3 (current)**: TT 99/2025 update + 11 bounded contexts + Local CLAUDE.md ở sharp edges

---

## Maintainer

- **Author**: Lê Hữu Trí
- **Company**: CÔNG TY TNHH VUA AN TOÀN
- **MST**: 0313334177
- **Email**: kt.vuaantoan@gmail.com
- **Phone**: 0777722777

---

## Contribution

Đề xuất rule/skill/hook mới:
1. Tạo issue ở repo
2. PR với justification rõ ràng
3. Review bởi Trí + 1 senior dev
4. Merge sau approval

Bug ở rule/skill: ping Trí trên Telegram.

---

## License

Internal use only — CÔNG TY TNHH VUA AN TOÀN.
