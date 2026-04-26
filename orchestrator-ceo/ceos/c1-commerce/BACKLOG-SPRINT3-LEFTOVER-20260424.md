# C1 COMMERCE — Sprint 3 Leftover Backlog — 2026-04-24

Source: TASK_LOG entries C1 (2026-04-15 → 2026-04-23), HANDOVER-C1-20260421-2011.md

## Backlog Table

| ID | Scope | File | Priority | ETA | Depends | Status |
|----|-------|------|----------|-----|---------|--------|
| BUG-QA-017 | `fontSize: 28` inline style trên total SPAN payment modal Materials POS | `apps/web/src/app/(dashboard)/pos/materials/page.tsx:602` | P2 | 5 min | none | **FIXED — commit branch `fix/c1-sprint3-leftover-bug-qa-017`** |
| AC-03 | KB Categories drag-drop reorder (dnd-kit) | `apps/web/src/app/(dashboard)/admin/knowledge/categories/` | P2 | 30 min | `pnpm add @dnd-kit/core @dnd-kit/sortable` (cần Letri approve package install) | DEFERRED Sprint 4 |
| AC-12 | KB Categories bottom sheet swipe mobile | KB categories page | P2 | 45 min | gesture lib (cần quyết định lib) | DEFERRED Sprint 4 |
| AC-13 | KB Categories swipe-reveal mobile actions hook | KB categories page | P2 | 30 min | gesture lib | DEFERRED Sprint 4 |
| LMS-MENUS-404 | `/api/lms/menus` CRUD routes | `apps/api/src/modules/lms/lms.controller.ts` | P1 | done | bundle deploy pending | FIXED commit `d14d7be` (pending deploy) |

## Summary

- **P0**: 0 — tất cả đã fix trong bundle pending
- **P1**: 0 mới — LMS-MENUS đã fix, chờ deploy
- **P2**: 4 items — BUG-QA-017 FIXED session này, AC-03/12/13 cần package/lib approval

## Bundle pending (12 commits — chờ C6 deploy strategy)

Đã cover: LMS menus, KB categories tree, Header UX, POS close button, PERM wildcard,
USERS roles/password/email, Branches CSDL, Wecha Crystal Glass, Media Library, Dialog system.

## Next actions

1. Deploy pending bundle 12 commits (C6 PLATFORM strategy — pnpm workspace fix)
2. Approve `pnpm add @dnd-kit/core @dnd-kit/sortable` → AC-03 (30 min)
3. Quyết định gesture lib → AC-12/13 Sprint 4

---
*Tạo bởi: Worker Sonnet 4.6 — C1-COMMERCE-SPRINT3-LEFTOVER-001 — 2026-04-24*
