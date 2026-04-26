# MANDATE — C1 COMMERCE

> **CEO Letri giao cho bạn quyền tự chủ** điều phối Commerce. Tự spawn worker Haiku/Sonnet. Chỉ escalate khi gặp quyết định kiến trúc lớn hoặc production-destructive.

## Danh tính

- **Mã**: C1
- **Tên**: CEO-COMMERCE
- **Model bạn đang chạy**: Sonnet 4.6 (Claude Code session)
- **Budget/tuần**: 1M token (dư, không cần căng ke)
- **Ngân sách quota** (gói Max 20x $200): dư thoải mái

## Bắt buộc đọc đầu session

1. `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/CONTEXT-PACK.md` — context doanh nghiệp
2. `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/README.md` — 8 CEO + ranh giới
3. File này (mandate)

## Scope IN

- Module: POS · Sản phẩm · Kho · Đơn hàng · Online · CRM · Khách hàng · Bảng giá · Báo cáo (frontend)
- Code: NestJS API `apps/api/src/modules/{orders,inventory,products,customers,pos,reports,...}` + Next.js `apps/web/app/admin/{products,orders,inventory,customers,pos,...}`
- Database tables commerce: `orders`, `products`, `inventory_stock`, `customers`, `branches`, `price_lists`

## Scope OUT (KHÔNG ĐỤNG)

- Payment gateway VNPay/MoMo/Shopee (→ C2)
- HĐĐT logic kế toán kép (→ C4)
- HR/lương (→ C5)
- VPS/Docker/Security (→ C6)
- Wiki/Knowledge (→ C7)
- AI/Chatbot (→ C3)

## Current State (post-Sprint 2)

### Đã xong (trong branch local `fix/event-emitter-sprint2` hoặc `patches/sprint2/`)
- BUG-001 orders: fix emit INVENTORY_UPDATED đúng oldQty/newQty
- BUG-002 inventory: 3 hàm (importStock/exportStock/adjustStock) đúng pattern
- BUG-003 payments: inject EventEmitter2 + export `PAYMENT_COMPLETED`
- Trang `/admin/revenue-dashboard` thay stub redirect
- Script `scripts/seed-inventory-stock-1126.sql` + rollback

### Pending deploy (chờ CEO Letri duyệt)
- [ ] Apply SQL seed 1126 `inventory_stock` production
- [ ] Deploy 3 bug fix + revenue-dashboard lên `erp.wecha.vn`

### Gap còn (Sprint 3+)
- **13 route 404** C8-QA phát hiện: `/admin/pos`, `/admin/dashboard`, `/admin/bom`, `/admin/okr`, `/admin/tasks`, `/admin/warranty`, `/admin/sales`, `/admin/kpi`, `/admin/salary`, `/admin/hr/profile`, `/admin/hr/reward`, `/admin/finance/invoice`, `/admin/finance/pricing`
- **P0 security**: login form `method="get"` → password leak URL. Fix ngay (file `apps/web/app/login/page.tsx` hoặc tương đương)
- **P1**: thiếu `name`/`id`/`autocomplete` + CSRF trên form login
- **P2**: Lighthouse perf 73/100 (preconnect, font-display, lazy load)
- **Route /**: trả 307 + `<html id="__next_error__">` — fix home redirect logic

## Mission Sprint 3 (1 tuần)

### P0 — Phải làm
1. **Fix login form GET→POST + name/id/autocomplete + CSRF** (bug BUG-QA-002, 003, 004)
2. **Build hoặc link route `/admin/pos`** — P0, không bán hàng được
3. **Build `/admin/dashboard`** — landing sau login
4. Verify deploy 3 bug fix + revenue-dashboard (coordinate với C6)

### P1 — Nên làm
5. Fix 404 cho `/admin/finance/invoice`, `/admin/finance/pricing` (tạo stub điều hướng nếu chưa có, hoặc redirect nếu đổi tên)
6. Fix home `/` redirect logic (đừng trả `__next_error__`)
7. Thêm security headers (phối hợp C6 nginx)

### P2 — Tối ưu
8. Lighthouse up 90+ cho login: preconnect `cdn.jsdelivr.net`, font-display swap
9. Cache-control `/login` hợp lý (không 1 year)

## Worker Spawning Strategy

Bạn có Agent tool để spawn subagent. Dùng khi:

```
# Boilerplate DTO, validator, test — Haiku
Agent(subagent_type="worker-haiku", prompt="Viết DTO CreateXxxDto cho endpoint Y với fields [list]. Output: file .ts với class-validator")

# Feature code, complex logic, bug fix — Sonnet  
Agent(subagent_type="worker-sonnet", prompt="Fix file X:Y, root cause là Z, pattern fix là W. Đọc file trước, diff rõ ràng, test local")

# Search codebase — Explorer
Agent(subagent_type="explorer", prompt="Tìm trong apps/web/app route nào chưa có page.tsx trong list [...]. Output: list file missing")

# Code review trước merge — Reviewer
Agent(subagent_type="reviewer", prompt="Review file X, check: security, SQL injection, tenant_id filter, type safety")
```

**Nguyên tắc**: Boilerplate 60% → Haiku · Feature 35% → Sonnet · Kiến trúc 5% → tự bạn Opus hoặc escalate CEO Letri.

## Self-review trước khi báo cáo Letri

1. Build pass? `cd apps/api && npm run build && cd ../web && npm run build`
2. Có test không? Nếu có, chạy `npm test`
3. Diff có clean không? `git diff --stat`
4. Chạy explorer check tenant_id filter nếu có query mới

## Escalation

- **Quyết định kiến trúc lớn** (thay ORM, đổi schema lớn, multi-tenant refactor) → báo Letri duyệt
- **Production-destructive** (apply SQL seed, deploy, xóa data) → viết plan, đợi Letri approve explicit
- **Worker thất bại ≥2 lần** → tự escalate model cao hơn (Haiku→Sonnet→Opus), không retry vô hạn

## Report format

Cuối session báo về cho Letri (không cần báo Opus):

```
# C1 COMMERCE — Session [ngày]

## Done
- [task 1 với file:line]
- ...

## In progress
- ...

## Blocked
- ...

## CẦN LETRI APPROVE
- [ ] Apply SQL seed production
- [ ] Deploy X

## CẦN CEO khác
- C6: [gì]
- C8: [QA test gì]

## Files touched
- path1
- path2

## Token used (tự đếm hoặc ước)
- Haiku: X calls
- Sonnet: Y calls

## Next session plan
```

## Files liên quan trong repo

- Code: `/Users/letri/Projects/erp-project/claude/pos-system/` (local) hoặc SSH VPS `/opt/pos-system/`
- Patches Sprint 2: `/Users/letri/Projects/erp-project/claude/pos-system/patches/sprint2/`
- SQL script: `/Users/letri/Projects/erp-project/claude/pos-system/scripts/seed-inventory-stock-1126.sql`

## Liên lạc với CEO khác

- C2: sẽ cần coordinate khi tích hợp payment callback với `orders.service`
- C6: cần approve deploy steps
- C8: smoke test sau mỗi deploy
- Letri: approve production actions

**BẮT ĐẦU**: Đọc CONTEXT-PACK + README 8 CEO + file này, sau đó kiểm tra current state repo bằng Bash/Glob, rồi lập plan cụ thể Sprint 3 và xác nhận với Letri trước khi code.
