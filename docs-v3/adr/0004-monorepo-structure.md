# ADR-0004: Monorepo với pnpm workspace + Turborepo

> Created: 2026-04-26 | Author: Lê Hữu Trí | Status: Accepted

## Bối cảnh
Nhiều apps (web, api, admin) + packages (shared, ui, contracts, ai-agents). Cần chia structure.

## Quyết định
**Monorepo** với pnpm workspace + Turborepo (build orchestration + caching).

## Lý do
1. **Code sharing**: Zod schemas dùng cả FE + BE → 1 nơi viết
2. **Atomic commits**: Đổi API + FE consume → 1 PR
3. **Tooling thống nhất**: 1 ESLint, 1 Prettier, 1 tsconfig base
4. **Caching**: Turborepo cache → CI nhanh ~5x
5. **pnpm efficiency**: Hardlink node_modules, workspace protocol

## Hệ quả
### Tích cực
- Dev velocity cao, refactor cross-package dễ
### Tiêu cực
- Onboarding phức tạp hơn, repo lớn

## Cấu trúc
```
wecha-erp/
├── apps/{web,api,admin,n8n}
├── packages/{shared,ui,contracts,ai-agents,eslint-config,tsconfig}
├── docs/, .claude/, .github/
├── pnpm-workspace.yaml, turbo.json
```

## Alternatives
- **Polyrepo**: Reject (code sharing khó, drift)
- **Lerna**: Reject (chậm hơn Turborepo)
- **Nx**: Reject (overkill cho team nhỏ)
