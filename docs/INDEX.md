# 📚 docs/ — Index

> Mục lục tổng `docs/` — đọc đầu tiên khi cần tìm tài liệu hệ thống.
> Cập nhật: 2026-04-26 | Owner: Lê Hữu Trí
> Theo IA Section B.

---

## 🗺 Bản đồ subfolder

| Subfolder | Mục đích | Naming | Số file |
|-----------|----------|--------|---------|
| [adr/](./adr/) | Architecture Decision Records — lịch sử quyết định kiến trúc lớn | `NNNN-decision-slug.md` | 4 + template |
| [audits/](./audits/) | Báo cáo audit (tech stack, security, UI, perf) | `YYYY-MM-DD-<topic>.md` | 8 |
| [compliance/](./compliance/) | Tài liệu pháp lý VN (TT, NĐ) + PCI-DSS | `<luật>-<năm>-<slug>.md` | 6 |
| [data-reviews/](./data-reviews/) | Review data 1-lần (SP, KH, BOM, import) | `YYYY-MM-DD-<topic>/` (folder) | 2 |
| [lessons-learned/](./lessons-learned/) | Bài học từ sai sót — subfolder theo domain | `<domain>/YYYY-MM-DD-NN-<slug>.md` | 5 + 9 subfolder |
| [memory-rules/](./memory-rules/) | Memory rules share team (commit git) | `<slug>.md` | 3 |
| [plans/](./plans/) | Kế hoạch, roadmap, gap analysis | `YYYY-MM-DD-<topic>.md` | 4 |
| [platform/](./platform/) | Monitoring + ops platform docs | varied | 5 |
| [routes/](./routes/) | Route classification + 404 handling | varied | 1 |
| [runbooks/](./runbooks/) | Quy trình vận hành (deploy, rollback, restore) | `<verb>-<noun>.md` | 4 |
| [templates/](./templates/) | Templates tái dùng (prompt, post-mortem) | `<topic>-template.md` | 1 |

---

## 📜 ADR (Architecture Decision Records)

| File | Quyết định | Status |
|------|-----------|--------|
| [adr/0001-keep-drizzle-not-prisma.md](./adr/0001-keep-drizzle-not-prisma.md) | Giữ Drizzle (chốt 26/4) | Accepted |
| [adr/0002-multi-regime-accounting.md](./adr/0002-multi-regime-accounting.md) | Hỗ trợ multi accounting regime (TT99/TT200/TT133) | Accepted |
| [adr/0003-cloudflare-r2.md](./adr/0003-cloudflare-r2.md) | Cloudflare R2 thay S3 cho object storage | Accepted |
| [adr/0004-monorepo-structure.md](./adr/0004-monorepo-structure.md) | Turborepo + pnpm workspace | Accepted |
| [adr/ADR-template.md](./adr/ADR-template.md) | Template cho ADR mới | — |

---

## 🔍 Audits gần nhất

| File | Topic | Severity |
|------|-------|----------|
| [audits/2026-04-26-reorg-step3-verification.md](./audits/2026-04-26-reorg-step3-verification.md) | Reorg v3 verification | OK |
| [audits/2026-04-26-phase1-crosslinks-verification.md](./audits/2026-04-26-phase1-crosslinks-verification.md) | Phase 1 cross-links | OK |
| [audits/2026-04-21-c9-full-ui-audit.md](./audits/2026-04-21-c9-full-ui-audit.md) | C9 UI audit | Medium |
| [audits/2026-04-21-a11y-audit.md](./audits/2026-04-21-a11y-audit.md) | Accessibility WCAG | Medium |
| [audits/2026-04-21-c9-feature-proposals.md](./audits/2026-04-21-c9-feature-proposals.md) | C9 feature proposals | — |
| [audits/2026-04-21-c9-iter3-regression.md](./audits/2026-04-21-c9-iter3-regression.md) | C9 iter3 regression | Medium |
| [audits/2026-04-21-c9-ui-bug-queue.md](./audits/2026-04-21-c9-ui-bug-queue.md) | C9 UI bug queue | — |
| [audits/2026-04-26-c9-iter3-baseline-diff.md](./audits/2026-04-26-c9-iter3-baseline-diff.md) | C9 iter3 baseline diff | — |
| [audits/webphache-2026-05-02-tech-stack.md](./audits/webphache-2026-05-02-tech-stack.md) | Phache hosting + DB + 28 khoá + URL routing (legacy 2011) | Medium |
| [audits/n8n_2026-05-02-V4-full-node-detail.md](./audits/n8n_2026-05-02-V4-full-node-detail.md) | C11 — FULL 207 node V4 Facebook chia 28 cụm business | — |
| [audits/n8n_2026-05-02-V4-chat-history-overview.md](./audits/n8n_2026-05-02-V4-chat-history-overview.md) | C11 — 26 node CHAT_HISTORY overview + flow path | — |
| [audits/n8n_2026-05-02-V4-chat-history-deep-full-code.md](./audits/n8n_2026-05-02-V4-chat-history-deep-full-code.md) | C11 — Full JS code 7 cặp lay+xapxep_lichsu (cốt lõi context) | — |

---

## ⚖️ Compliance VN

| File | Áp dụng từ |
|------|-----------|
| [compliance/tt99-2025-accounting.md](./compliance/tt99-2025-accounting.md) | **TT 99/2025** mới — chế độ kế toán DN | 2025-07-01 (effective) |
| [compliance/tt200-2014-accounting-legacy.md](./compliance/tt200-2014-accounting-legacy.md) | TT 200/2014 (legacy, sắp hết hiệu lực) | 2014 |
| [compliance/tt133-2016-accounting-sme.md](./compliance/tt133-2016-accounting-sme.md) | TT 133/2016 SME | 2016 |
| [compliance/nd13-2023-pdpl-vn.md](./compliance/nd13-2023-pdpl-vn.md) | NĐ 13/2023 — bảo vệ dữ liệu cá nhân | 2023-07-01 |
| [compliance/pci-dss-scope.md](./compliance/pci-dss-scope.md) | PCI-DSS scope cho card payment | — |
| [compliance/accounting-regimes-comparison.md](./compliance/accounting-regimes-comparison.md) | So sánh 3 regime kế toán | — |

---

## 📋 Plans (active)

| File | Status |
|------|--------|
| [plans/2026-04-26-system-completion-plan.md](./plans/2026-04-26-system-completion-plan.md) | ⭐ Plan 7-chiều hoàn thiện hệ thống — 17-19h ≈ 3 ngày |
| [plans/2026-04-26-gap-analysis-vs-claude-md.md](./plans/2026-04-26-gap-analysis-vs-claude-md.md) | Gap analysis chuẩn vs codebase |
| [plans/2026-04-26-duplication-audit.md](./plans/2026-04-26-duplication-audit.md) | Audit 17 rules + 14 skills duplicate |
| [plans/2026-04-26-inheritance-refactor-proposal.md](./plans/2026-04-26-inheritance-refactor-proposal.md) | 5-tier inheritance proposal (Q2 chờ Letri) |
| [plans/webphache-2026-05-02-redesign-strategy.md](./plans/webphache-2026-05-02-redesign-strategy.md) | ⭐ Phache redesign 2026 — UI trends + conversion funnel + 17 API ERP + 6 wave 8 tuần |
| [plans/webphache-2026-05-02-wave-c-fix-broken-pages.md](./plans/webphache-2026-05-02-wave-c-fix-broken-pages.md) | Wave C — Fix 8 broken pages (4 testimonial CRITICAL) + audit DB content cho Wave D |
| [plans/n8n_2026-05-02-oa-zalo-upgrade-plan.md](./plans/n8n_2026-05-02-oa-zalo-upgrade-plan.md) | C11 — Plan tổng OA Zalo upgrade (4 phase A→D) |
| [plans/n8n_2026-05-02-oa-zalo-detailed-plan-v2.md](./plans/n8n_2026-05-02-oa-zalo-detailed-plan-v2.md) | C11 — Plan v2 chi tiết + nguyên tắc bất biến (3 cấm) |
| [plans/n8n_2026-05-02-oa-zalo-mapping-table.md](./plans/n8n_2026-05-02-oa-zalo-mapping-table.md) | C11 — Bảng đối chiếu 18 cụm V4 vs OA Zalo |
| [plans/n8n_2026-05-02-oa-zalo-wave-1-phase-a.md](./plans/n8n_2026-05-02-oa-zalo-wave-1-phase-a.md) | C11 — Wave 1 Phase A AI intent + history (23 node) |
| [plans/n8n_2026-05-02-oa-zalo-architecture-design.md](./plans/n8n_2026-05-02-oa-zalo-architecture-design.md) | C11 — Sơ đồ Mermaid OA Zalo (10 cụm + 3 anchor) — chờ Letri duyệt |

---

## 🛠 Runbooks

| File | Mục đích |
|------|---------|
| [runbooks/deploy-production.md](./runbooks/deploy-production.md) | Deploy production (Hybrid 3 nguyên tắc) |
| [runbooks/rollback-procedure.md](./runbooks/rollback-procedure.md) | Rollback khi deploy lỗi |
| [runbooks/incident-response.md](./runbooks/incident-response.md) | Response khi incident production |
| [runbooks/database-restore.md](./runbooks/database-restore.md) | Restore DB từ backup |
| [runbooks/webphache-deploy.md](./runbooks/webphache-deploy.md) | Deploy phache.com.vn qua FTP cPanel Mat Bao |

---

## 📊 Data reviews

| File | Topic |
|------|-------|
| [data-reviews/2026-04-26-124-tp-import/README.md](./data-reviews/2026-04-26-124-tp-import/README.md) | 124 thành phẩm chờ import (cần Letri OK) |
| [data-reviews/2026-04-26-excel-17-04-products/README.md](./data-reviews/2026-04-26-excel-17-04-products/README.md) | Phân loại Excel 17/4 (831 dòng, 13 brand) |

---

## 📚 Lessons Learned

5 lesson hôm nay 26/4 chia 4 domain. Xem [lessons-learned/README.md](./lessons-learned/README.md).

| Domain | Lesson |
|--------|--------|
| architecture | flat-folder-not-scalable |
| classification | regex-substring-match-trap, packaging-vs-brand-confusion |
| n8n | if-strict-bool-trap (+14 inline pitfalls index) |
| reporting | percent-without-formula |
| verify | do-not-guess-without-verify |
| deploy | webphache-2026-05-02-01-php-bump, webphache-2026-05-02-02-violated-ia (+ 4 lesson 2026-04-26 build/cors/backup/3-violations) |

---

## 🧠 Memory Rules (share team)

3 rule trong [memory-rules/](./memory-rules/):
1. [no-delete-archive-only.md](./memory-rules/no-delete-archive-only.md) — CRITICAL
2. [lessons-learned-required.md](./memory-rules/lessons-learned-required.md) — HIGH
3. [think-about-scale-before-design.md](./memory-rules/think-about-scale-before-design.md) — HIGH

---

## 📐 Architecture

[architecture-overview.md](./architecture-overview.md) — Overview kiến trúc hệ thống

---

## 🚦 Khi nào tạo file mới ở đâu

→ Đọc [INFORMATION-ARCHITECTURE.md](../INFORMATION-ARCHITECTURE.md) ở root project.

Tóm tắt 5-bước checklist trước khi tạo file:
1. Đây là loại gì? (rule / skill / audit / plan / data-review / lesson / memory)
2. Đã có file tương tự chưa? `grep -r "<topic>"`
3. Có thuộc 1 trong 8 ô bảng A-H trong IA không?
4. Tên file theo naming convention chưa?
5. Có cần update INDEX (`docs/INDEX.md` này hoặc `MEMORY.md`) không?

Nếu "không biết" cho câu 1-3 → **HỎI Letri trước khi tạo**.
