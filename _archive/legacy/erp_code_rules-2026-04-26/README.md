# ARCHIVE — orchestrator-ceo/erp_code_rules/ (snapshot 2026-04-26)

## Lý do archive
Folder này được Letri + Opus dùng làm "chuẩn rules đầu tiên" trong ngày 25-26/4/2026. Sau đó được thay thế bởi bộ **erp-wecha-rules-v3** (17 rules + 14 skills + 9 hooks + ADRs + runbooks + compliance) chính thức.

## Thay thế bởi
- `CLAUDE.md` (root v3.0)
- `.claude/rules/` (17 file numbered)
- `.claude/skills/` (14 folder)
- `docs/adr/0001-keep-drizzle-not-prisma.md` (justify quyết định Drizzle)

## File trong archive này
- `CLAUDE.md` — rev em sửa Prisma → Drizzle ngày 26/4 (đã thay bằng CLAUDE.md v3 root)
- `README.md` — rev em ghi chú "skill kế thừa CLAUDE.md" (đã thay bằng README-v3.md)
- `AUDIT_TECH_STACK_ERP_CODE.md` — template prompt audit (sẽ move sang `docs/templates/`)
- `GAP_ANALYSIS_AND_FIX_PLAN.md` — gap analysis rev 2 (sẽ move sang `docs/plans/`)
- `REVIEW-124-TP-IMPORT.md` — danh sách 124 TP chờ import (sẽ move sang `docs/data-reviews/`)
- `REVIEW-EXCEL-17-04-INDEX.md` + `excel-17-04-by-brand/` — phân loại Excel 17/4 (sẽ move sang `docs/data-reviews/`)

## Khi cần tham chiếu
- Lịch sử quyết định Drizzle: xem `CLAUDE.md` cũ vs `docs/adr/0001-...`
- Lịch sử pattern "skill kế thừa": xem `README.md` cũ
- Re-import 124 TP nếu cần: dùng SQL trong `/tmp/import-tp-final.sql` (ngoài git)

> Theo INFORMATION-ARCHITECTURE.md section F: KHÔNG xóa, chỉ archive.
