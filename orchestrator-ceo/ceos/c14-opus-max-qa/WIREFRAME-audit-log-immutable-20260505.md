# WIREFRAME — Audit Log Immutable (Gap #16)

**File:** `/Users/letri/projects/erp-project/orchestrator-ceo/ceos/c14-opus-max-qa/WIREFRAME-audit-log-immutable-20260505.md`
**Compliance:** NĐ 13/2023 (BVDLCN) + ISO 27001 A.12.4 + Memory rule N9
**Effort Sonnet:** ~24h (3 ngày)
**Date:** 2026-05-05 — C14 Opus MAX QA

---

## 1. Migration

**File:** `apps/api/src/db/migrations/0050_audit_logs_immutable.sql`
**Số reserve:** `0050` (check TASK_LOG trước commit, claim trong bảng migration tracking)

Bảng `audit_logs`:
- PK `id` UUID, `tenant_id`, actor (`user_id`+email+role snapshot)
- `action` enum string, `target_module` + `target_type` + `target_id` + `target_name` snapshot
- `before_data` / `after_data` / `changes` JSONB
- Request meta: method, url, ip (INET), user_agent
- `severity` (info/warn/critical), `retention_until` DATE (default `NOW() + INTERVAL '5 years'`)
- KHÔNG `updated_at`/`deleted_at` — IMMUTABLE
- 4 index: `(tenant_id,created_at DESC)`, `(actor_user_id,created_at DESC)`, `(target_module,target_type,target_id)`, partial `(severity,created_at DESC) WHERE severity IN ('warn','critical')`
- 2 trigger `BEFORE UPDATE/DELETE` raise exception `'audit_logs is immutable'`
- REVOKE UPDATE,DELETE ON audit_logs FROM PUBLIC
- Partition theo month sau 1 năm (defer)

---

## 2. Interceptor + Decorator + Cron

### 2.1 Global Interceptor
**File:** `apps/api/src/common/interceptors/audit.interceptor.ts`
- Hook vào `APP_INTERCEPTOR` global
- Skip GET trừ endpoint marked `@AuditRead()` (export, sensitive list)
- Mutation method (POST/PATCH/PUT/DELETE) → log async sau response success
- Lookup `before_data` qua `req.auditContext.before` (set bởi service trước khi mutate)
- Compute `changes = diff(before, after)` (lodash isEqual key-by-key)
- Push job vào BullMQ queue `audit-log` (KHÔNG block main thread)
- Mask sensitive field từ decorator metadata

### 2.2 Decorator @Auditable()
**File:** `apps/api/src/common/decorators/auditable.decorator.ts`
```ts
@Auditable({ module: 'products', action: 'update', sensitive: ['costPrice','isSecretRecipe'] })
```
- Set metadata reflect → interceptor đọc
- `sensitive[]` → mask `***` trong `before/after/changes`
- Default skip field: `password`, `passwordHash`, `jwt`, `refreshToken`, `secret`, `apiKey`

### 2.3 Cron Retention
**File:** `apps/api/src/modules/audit/audit-retention.cron.ts`
- Schedule: daily 03:00 ICT
- Step 1: SELECT WHERE `retention_until < CURRENT_DATE` → export batch JSON.gz → upload S3 `audit-archive/YYYY/MM/`
- Step 2: Verify upload checksum → mới DELETE (raw SQL bypass trigger qua role `audit_archiver` SECURITY DEFINER function)
- Log meta cron run vào `audit_logs` chính nó (action='retention_purge', severity='warn')

---

## 3. UI — 3 page

### 3.1 List `/admin/audit-logs/page.tsx`
- Filter sidebar: actor (autocomplete user), module (select), action (multi), severity (chip info/warn/critical), date range (default 7d)
- Search bar full-text vào `target_name`
- Bảng 7 cột: `created_at` (relative+tooltip ISO) | actor (email+role badge) | action (icon) | module/type | target (link → detail) | severity (badge màu) | IP
- Row hover → highlight; click → modal diff viewer (JSON colorized red=before, green=after, yellow=changed key)
- Button **Export Excel** (top right) → server-side stream CSV/XLSX, log chính action='export' severity='warn'
- Pagination cursor-based (`created_at, id`) — KHÔNG offset (audit table sẽ rất lớn)

### 3.2 Detail `/admin/audit-logs/[id]/page.tsx`
- Header: severity banner + breadcrumb
- 4 section: Actor card / Target card / Diff viewer (full before/after) / Request meta (IP geolocation, UA parsed)
- Sidebar **Actor history 24h trước** — list 50 action gần nhất của actor này → truy ngược chuỗi hành vi
- Button "Copy permalink" cho luật sư

### 3.3 Critical `/admin/audit-logs/critical/page.tsx`
- Filter cứng `severity='critical'`
- Header alert đỏ "X sự kiện critical 24h"
- Realtime subscribe (SSE/WebSocket) — mỗi critical mới → toast + sound
- Button "Acknowledge" (KHÔNG sửa log — chỉ insert log mới `action='audit_acknowledge'`)

---

## 4. Sensitive Masking Util
**File:** `apps/api/src/common/utils/mask-pii.ts`
- `maskPhone('0901234567')` → `'0901***567'`
- `maskEmail('letri@vuaantoan.com')` → `'l***@vuaantoan.com'`
- `maskCMND('079...')` → giữ 3 đầu + 3 cuối
- Auto detect via regex trong `before_data`/`after_data` recursive

---

## 5. Task Decomposition cho Sonnet

- [ ] Sonnet (4h): Migration `0050` + 2 trigger + REVOKE + seed test
- [ ] Sonnet (5h): Interceptor + Decorator + BullMQ queue + worker
- [ ] Sonnet (3h): Mask PII util + unit test 20 case
- [ ] Sonnet (2h): Cron retention + S3 archive + SECURITY DEFINER fn
- [ ] Sonnet (4h): UI list page + filter + diff modal
- [ ] Sonnet (3h): UI detail page + actor history sidebar
- [ ] Sonnet (2h): UI critical page + realtime SSE
- [ ] Haiku (1h): DTO + Zod schema + types share

---

## 6. Risk & Mitigation
| Risk | Mitigation |
|---|---|
| Audit table phình (10M+ row/năm) | Partition month + cursor pagination + index covering |
| Block main request | BullMQ async + fail-soft (log fail → Sentry, KHÔNG throw) |
| Trigger chặn cron DELETE | SECURITY DEFINER function role `audit_archiver` |
| PII leak qua `after_data` | Mask util + decorator `sensitive[]` + default skip list |
| Replay/tamper archive S3 | SHA-256 checksum + S3 Object Lock WORM 5 năm |

---

## 7. Cần Letri quyết (4 câu)

1. **Retention 5 năm OK chưa?** NĐ 13 yêu cầu min 2 năm, ISO 27001 khuyến nghị 3-7 năm. 5 năm = trung dung + đồng bộ TT 200 lưu chứng từ kế toán.
2. **Archive S3 hay local NAS?** S3 Wasabi ~6$/TB/tháng có Object Lock. Local NAS rẻ hơn nhưng ko WORM → rủi ro tamper khi kiểm thuế.
3. **Bật audit cho GET sensitive endpoint nào?** Đề xuất: `/products/cost-report`, `/cashbook/export`, `/recipes/secret`, `/users/list`, `/audit-logs/*`. Letri thêm/bớt?
4. **Critical alert gửi đâu?** Đề xuất: Telegram bot @wecha_critical + email letri@ + ghi TASK_LOG. Có cần SMS Viettel ko (tốn 800đ/SMS)?

---

**Status:** WIREFRAME ready → giao C2/C5 Sonnet implement sau khi Letri duyệt 4 câu trên.
