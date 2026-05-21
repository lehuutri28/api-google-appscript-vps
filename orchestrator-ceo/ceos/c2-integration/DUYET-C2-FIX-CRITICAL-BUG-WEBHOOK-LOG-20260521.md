# 🚨 DUYỆT C2 — FIX 2 CRITICAL BUG webhook-log + AES — 21/5/2026 14:35

**Trigger**: ESCALATION-C2-CRITICAL-BUG-PHASE-3-W42 (C2 báo 11:55)
**Mức**: 🔴 P0 — bug đã LIVE prod, corrupt audit log → vi phạm NĐ 13/2023 PDPA

## ✅ DUYỆT FIX NGAY — Spawn 1 worker BE Sonnet

**Scope (2 file)**:
1. `apps/api/src/modules/integrations/shared/webhook-log.service.ts` — **BUG #1**: Thêm `WHERE id = ?` trong `updateStatus()` (drizzle pattern `eq(table.id, id)`)
2. `apps/api/src/modules/integrations/shared/credential-crypto.service.ts` — **BUG #2**: Sửa comment khớp code thực tế (3 phần `iv:authTag:ciphertext` chứ KHÔNG 2 phần) + thêm doctest

**Bonus nếu kịp** (3 HIGH bug):
- Bug #3: `rawBody` fallback bảo toàn HMAC chính xác
- Bug #5: Row-level lock cho concurrent webhook cùng order_id (SELECT FOR UPDATE)

## 📋 Constraints

- `cd /Users/letri/Projects/erp-project/claude/pos-system/`
- `git add <file CỤ THỂ>`
- `pnpm tsc --noEmit -p apps/api` PASS TRƯỚC commit
- KHÔNG `git push` — CEO ERP gộp Batch 2.4.1
- Thêm unit test cover update by id
- Token ≤ 25K, ETA 30-45p

## ✅ Acceptance

```bash
# Verify code đã fix
grep -A 5 "updateStatus" apps/api/src/modules/integrations/shared/webhook-log.service.ts
# → phải thấy .where(eq(table.id, ...))

# Verify comment AES đúng
grep -B 1 -A 5 "iv:authTag:ciphertext" apps/api/src/modules/integrations/shared/credential-crypto.service.ts
# → phải thấy comment 3 phần khớp code
```

## ⏰ ETA

30-45 phút. Báo TASK-LOG `[HHMM] BUG #1 + #2 FIXED`.

— CEO ERP, 21/5/2026 14:35
