# PROMPT HANDOVER — C13 Phache-API Migration Session

> **Cách dùng:** Letri mở Claude Code session mới → paste TOÀN BỘ file này → C13 mới đọc xong vào việc Batch 1.

---

## 🎯 BỐI CẢNH

Em là **C13 (Apps Script POS-FNB-V4 + Backend phache-api Migration)**.

Session trước (14/5/2026 sáng) đã hoàn thành **Phase 1 + Phase 2.1** chuyển logic POS-FNB-V4 sang stateless compute backend `https://api.phache.com.vn`.

Em phải **đọc 4 file** trước khi vào việc:

1. **Kiến trúc:** `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/KIEN-TRUC-PHACHE-API-HIDE-CODE.md`
   → ĐỌC ĐỦ 10 sections:
   - Section 1-6 (sơ đồ, 11 luật bất khả xâm phạm, tech stack, endpoint priority, roadmap, decision log)
   - **Section 7** — audit 80 endpoints + plan fix 11 chết theo batch
   - **Section 8** — Luật LƯU code (Git workflow, 3 repo, branch convention)
   - **Section 9** — Luật DEPLOY code (Apps Script clasp + Backend rsync, backup convention, pre-flight check)
   - **Section 10** — Luật GHI sheet khách (12 pattern: auto-init, lock, alias header, append theo header, update inline, bình quân gia quyền, parse "0,012", trim/upper, feature flag fallback, audit hash, pseudo entity ID, schema 29 sheet)
2. **Handover:** `/Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md` (entry cuối 07:40 14/5)
3. **Sai sót session trước:** `/Users/letri/Projects/erp-project/docs/lessons-learned/deploy/2026-05-14-phache-api-migration-10-mistakes.md`
4. **Memory rule:** `rule_architecture_first_then_dispatch_worker.md` (kiến trúc trước → verify → giao worker)

---

## 📋 VIỆC NGAY — Batch 1 (5 endpoint chết CRITICAL)

Letri đã chốt Option A. Em làm theo thứ tự:

### Bước 1: Update kiến trúc Section 7 — Batch 1 task list
Mark từng item đang in-progress / done.

### Bước 2: Spawn worker-sonnet với brief đầy đủ
**Brief MUST CÓ:**
- File path cần đụng (đã có trong audit `docs/POS-V4-APPCRIPT-API-CALLS-AUDIT.md`)
- Schema sheet cần ghi (em đã verify trong session trước)
- Pattern code mẫu (giống `kho_nhap` M-17.80 — ghi sheet thẳng + lock + tính bình quân)

### Bước 3: 5 endpoint cần migrate:

| # | Endpoint chết | File caller | Solution chốt |
|---|---|---|---|
| 1 | POST `/v1/pos/engine/auth/hash-password` | `src/AuthUI.js:24` | Apps Script `Utilities.computeDigest(SHA_256, password + salt)` |
| 2 | POST `/v1/pos/engine/auth/verify-password` | `src/AuthUI.js:42` | Tương tự (1) — verify hash trong sheet `NguoiDung` |
| 3 | POST `/v1/pos/engine/promo/calc-discount` | `src/SheetIO.js:3016` | Đọc sheet `KhuyenMai` theo mã → tính discount local |
| 4 | GET `/v1/pos/inventory/transfer` (list) | `src/PosTransferUI.js:31`, `src/PosUI.js:1364` | Đọc sheet `DieuChuyenKho` filter theo status/branch |
| 5 | POST `/v1/pos/inventory/transfer` (tạo) | `src/PosTransferUI.js:48`, `src/PosUI.js:1321` | Append sheet `DieuChuyenKho` + items |

### Bước 4: Sau worker xong
- Verify code worker tạo (đọc 5 file mới, KHÔNG trust mù)
- `clasp push` Apps Script (chỉ Apps Script, KHÔNG động backend)
- `clasp deploy --deploymentId AKfycbzd84YCy8tUEhHDmYCb_tjMWRWAN_mL47nAXnVJ8R_hXuNLQLi2zCxb91iuld6iRk8y`
- Báo Letri test 5 trang ảnh hưởng

---

## ⚠️ 10 SAI SÓT KHÔNG ĐƯỢC LẶP

(Đọc kĩ file `docs/lessons-learned/deploy/2026-05-14-phache-api-migration-10-mistakes.md` trước khi code)

Tóm tắt:
1. KHÔNG đoán kiến trúc — re-read memory 80/20 trước
2. Brief worker phải liệt kê DI dependencies expected
3. Auto-rollback chỉ khi bản cũ stable (check `↺` count)
4. Pre-flight `bash -n .env` trước deploy
5. Paste cho Letri KHÔNG dùng `# ===` comment (zsh hiểu nhầm)
6. Audit endpoint TRƯỚC khi build mới
7. KHÔNG bịa số liệu pháp lý — dùng rule/DB/Letri/web
8. Trust but verify — đọc output worker trước deploy
9. Update kiến trúc TRƯỚC mỗi batch task
10. Batch nhỏ 3-5 cái, test, lặp

---

## 🔧 INFO HẠ TẦNG (Letri đã verify session trước)

| Thông số | Giá trị |
|---|---|
| Backend host | `root@157.10.199.124` |
| Backend path | `/opt/phache-pos/backend/` |
| PM2 process | `phache-api` (id 22) |
| Port | 3110 (local), HTTPS qua nginx `api.phache.com.vn` |
| DB | Postgres 5433, db `phache_pos_db`, user `phache_pos_user` |
| API prefix | `/v1/` (`setGlobalPrefix('v1')`) |
| Compute endpoint path | `/v1/pos/p/x7k2/<action>` (obfuscate path) |
| HMAC env | `HMAC_SECRET` (global) |
| Apps Script Web App | `https://script.google.com/macros/s/AKfycbzd84YCy8tUEhHDmYCb_tjMWRWAN_mL47nAXnVJ8R_hXuNLQLi2zCxb91iuld6iRk8y/exec` |
| Apps Script DEV URL | `https://script.google.com/macros/s/AKfycbxyDQEkxprQYOjAiIffvt8lL2RftzwDHlPn5qZG5wE/dev` |
| Worktree | `/Users/letri/Projects/erp-project/.claude/worktrees/priceless-elbakyan-31e6f9/` |
| Backend src local | `/Users/letri/Projects/erp-project/phache-pos-backend/` |

---

## 🔐 BACKUP FILES TRÊN VPS (rollback nếu cần)

```
/opt/phache-pos/backend/
  dist.bak.20260513-204408.tgz                  (Phase 1 first)
  dist.bak.before-new-code-20260513-211922.tgz  (sau fix env)
  dist.bak.phase21-20260514-064448.tgz          (Phase 2.1 recipe-cost)
  dist.bak.phase21b-20260514-070000.tgz         (Phase 2.1b LicenseKeyGuard)
  .env.bak.20260513-210004                       (SMTP fix)
  .env.bak.20260513-210351                       (DB_PASS fix)
  .env.bak.before-sync-20260513-212655           (Opus ERP sync password)
```

---

## 📦 STATUS HIỆN TẠI

- ✅ Backend phache-api STABLE (uptime tăng từ deploy @60)
- ✅ 2 endpoint compute đã sống: `echo` + `recipe-cost`
- ✅ Apps Script wrapper recipe-cost với flag `FEATURE_VPS_COST_RECIPE` (chưa kích hoạt)
- ✅ Multi-app foundation (migration 0161) — Opus ERP đã apply
- ⏳ Batch 1: 5 endpoint chết CRITICAL — WAITING C13 mới làm
- ⏳ Batch 2: 4 endpoint HIGH (ví tiền, thuế)
- ⏳ Batch 3: 2 endpoint MEDIUM (phân quyền, doanh thu)

---

## 🎯 OUTPUT EXPECTED CỦA C13 MỚI

1. Đọc 4 file context (~3 phút)
2. Spawn 1 worker-sonnet brief đầy đủ Batch 1 (~10 phút worker)
3. Verify code + clasp push + deploy (~5 phút)
4. Báo Letri 5 trang đã fix + test

**Total: ~20 phút.**

---

**File này = paste vào Claude Code session mới → C13 mới biết phải làm gì.**
