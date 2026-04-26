# Architecture Overview — WECHA ERP

> Phiên bản: v3 — 2026-04-26
> Maintainer: Lê Hữu Trí (CÔNG TY TNHH VUA AN TOÀN)

---

## Mục đích hệ thống

ERP đa ngành cho:
1. SX nguyên liệu F&B (bột trà, syrup, topping, hương liệu)
2. Bán + bảo trì máy pha chế (B2B + CMMS)
3. LMS đào tạo pha chế (public courses + franchise training)
4. Nhượng quyền WECHA (multi-brand, multi-branch)
5. POS bán lẻ + Shopee/Lazada/Tiki

---

## Tech stack (PINNED)

| Layer | Tech | Version | Lý do |
|---|---|---|---|
| Frontend | Next.js | 14.2 | App router, RSC, ISR |
| API | NestJS | 10.4 | Modular, DI, decorators |
| ORM | **Drizzle** | **0.38** | Type-safe SQL, lightweight (CHỐT — không Prisma) |
| Database | PostgreSQL | 16 | RLS + pgvector + JSONB |
| Cache/Queue | Redis | 7 | + BullMQ |
| Search/RAG | pgvector | 0.7 | Embedding 768d (Gemini) |
| Workflow | n8n | self-hosted | Automation pipeline |
| Reverse proxy | Caddy | 2 | Auto HTTPS |
| Storage | Cloudflare R2 | - | S3-compatible, cheap |
| AI | Claude API + Gemini | - | Routing theo task |
| Runtime | Node | 20 LTS | |
| Pkg manager | pnpm | 9.15 | Monorepo workspace |
| Container | Docker | 24+ | Multi-stage |
| CI/CD | GitHub Actions | - | |

---

## High-level architecture

```
                        ┌─────────────────────────────────┐
                        │       Cloudflare CDN/WAF        │
                        └─────────────┬───────────────────┘
                                      │
                                      ▼
                        ┌─────────────────────────────────┐
                        │       Caddy 2 (Reverse Proxy)   │
                        │   - Auto HTTPS, HSTS            │
                        │   - Rate limit                  │
                        │   - Security headers            │
                        └──────┬──────────────────────────┘
                               │
                ┌──────────────┴───────────────┐
                ▼                              ▼
        ┌──────────────┐               ┌──────────────┐
        │ Next.js Web  │               │  NestJS API  │
        │  (port 3000) │               │  (port 4000) │
        └──────┬───────┘               └──────┬───────┘
               │                              │
               └──────┬───────────────────────┘
                      │
        ┌─────────────┼─────────────┬──────────────┬─────────────┐
        ▼             ▼             ▼              ▼             ▼
  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │PostgreSQL│  │  Redis   │  │  pgvec   │  │   n8n    │  │ External │
  │   16     │  │    7     │  │  RAG     │  │ Workflow │  │   APIs   │
  └────┬─────┘  └──────────┘  └──────────┘  └──────────┘  └──────────┘
       │                                                       │
       ▼                                                       ▼
  ┌──────────┐                                         ┌──────────────┐
  │ Cloudfl. │                                         │ MISA, VNPay, │
  │   R2     │                                         │ MoMo, Shopee │
  │ Backups  │                                         │ Zalo OA      │
  └──────────┘                                         └──────────────┘
```

---

## Bounded contexts (11)

```
├── _core/              Auth, Users, Tenants, Permissions, RBAC
├── _platform/          Audit, Notifications, Files, Storage, Settings
├── commerce/           Orders, Payments, Refunds, Invoices, Pricing
├── inventory/          Products, Stock, Warehouses, Movements, Suppliers
├── manufacturing/      BOM, Recipes, Production, Materials, Machines
├── hr/                 Employees, Attendance, Payroll, Departments
├── ecommerce/          Shopee/Lazada/Tiki integration, Marketplace sync
├── marketing/          Campaigns, Loyalty, Vouchers, ZaloOA, Email
├── ai/                 Agents, RAG, Embeddings, Workflows, Cost tracking
├── lms/                Courses, Enrollments, Lessons, Certificates
└── ops/                Monitoring, Backup, Reports, Health checks
```

86 modules tổng cộng.

---

## Data architecture

### Multi-tenant model
**Hybrid:** shared DB + shared schema + 4 lớp defense:
1. NestJS Guard inject tenant từ JWT
2. AsyncLocalStorage propagate tenant context
3. Drizzle helper tự append `WHERE tenant_id = ?`
4. PostgreSQL Row Level Security (RLS)

### Migration strategy
- Drizzle migration files in `apps/api/src/database/migrations/`
- Naming: `XXXX_<verb>_<noun>.sql` + `XXXX_<verb>_<noun>.down.sql`
- Pre-deploy bắt buộc trước app deploy
- Backup auto-trigger trước migration production

### Backup strategy (3-2-1)
- **3** copies: Production DB + Local backup + R2 cloud
- **2** different media: SSD local + Cloud object storage
- **1** offsite: R2 (Cloudflare data center khác region)
- Frequency: 6h/lần local, daily cloud, weekly archive

---

## Security architecture

| Layer | Mechanism |
|---|---|
| Network | Cloudflare WAF + DDoS + Caddy rate limit |
| Transport | TLS 1.3 only, HSTS preload |
| Application | OWASP Top 10 mitigations (Rule 01) |
| Authentication | JWT (RS256) + Refresh + 2FA (TOTP) |
| Authorization | CASL (field-level) + RBAC + tenant isolation |
| Data at rest | PostgreSQL TDE + R2 server-side encryption |
| PII | AES-256-GCM encrypt + SHA-256 hash for lookup |
| Secrets | Doppler (Wave 3) — không `.env` plain |
| Audit | Append-only audit log, 7-10 năm retention |

---

## Observability

| Tool | Mục đích |
|---|---|
| Pino → Loki | Structured logs |
| OpenTelemetry → Tempo | Distributed tracing |
| Prometheus | Metrics |
| Grafana | Dashboards + alerting |
| Sentry | Error tracking |
| Uptime Robot | External health check |

---

## Compliance

| Standard | Áp dụng |
|---|---|
| **TT 99/2025/TT-BTC** | Kế toán DN (hiệu lực 01/01/2026, thay TT 200/2014) |
| **NĐ 13/2023/NĐ-CP** | Bảo vệ dữ liệu cá nhân (PDPL VN) |
| **NĐ 70/2025/NĐ-CP** | Hoá đơn điện tử |
| **TT 32/2025/TT-BTC** | HĐĐT từ máy tính tiền |
| OWASP Top 10 (2021) | Application security |
| OWASP API Top 10 (2023) | API security |
| NIST 800-63B AAL2 | Authentication assurance |
| PCI DSS v4.0 | Payment (outsource VNPay/MoMo) |

---

## Deployment topology

### Production
- VPS: 1 primary + 1 standby (PostgreSQL streaming replication)
- App: 2 NestJS instances + 2 Next.js instances behind Caddy
- DB: PostgreSQL 16 master + 1 read replica
- Redis: 1 instance + 1 standby (Sentinel)
- n8n: 1 instance, isolated from main app
- Monitoring: 1 instance (Grafana/Prometheus/Loki/Tempo)

### Staging
- VPS: 1 instance, all services
- DB: nightly backup từ production (anonymized PII)

### Dev
- Local Docker Compose

---

## Wave roadmap

| Wave | Focus | Timeline |
|---|---|---|
| **Wave 1** (current) | Core ERP: orders, inventory, accounting, POS, LMS | Q1-Q2 2026 |
| **Wave 2** | Hardening: RLS rollout, 2FA mandatory, audit completeness | Q3 2026 |
| **Wave 3** | Scale: Doppler secrets, R2 migration, multi-region | Q4 2026 |
| **Wave 4** | Advanced: AI agents production, franchise full lifecycle, IFRS reporting | Q1 2027 |

---

## Liên kết

- [Rules](.claude/rules/) — 17 file
- [Skills](.claude/skills/) — 14 folder
- [Hooks](.claude/hooks/) — 9 scripts
- [ADRs](docs/adr/) — Architecture decisions
- [Runbooks](docs/runbooks/) — Operational procedures
