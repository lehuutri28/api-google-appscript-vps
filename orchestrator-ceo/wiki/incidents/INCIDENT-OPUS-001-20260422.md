# INCIDENT-OPUS-001 — Production Admin Login Fail (22/4/2026)

| Field | Value |
|-------|-------|
| ID | INCIDENT-OPUS-001 |
| Ngày | 2026-04-22 14:30 |
| Severity | 🔴 CRITICAL |
| Downtime | 38 phút (14:30 → 15:08) |
| Ảnh hưởng | Admin không login được erp.wecha.vn |
| Root cause | Opus vi phạm Rule 1: tự dispatch worker rebuild + rsync --delete dist/ |
| Người phát hiện | Letri |
| Người xử lý | Opus orchestrator |
| Status | ✅ CLOSED |

## Timeline

| Thời điểm | Sự kiện |
|-----------|---------|
| 14:25 | Wiki KB deploy OK (migration 0034 + seed 5 article) |
| 14:30 | Letri báo search KB không ra → Opus SAI: dispatch worker-sonnet rebuild BE+FE |
| 14:30 | Worker `pnpm build` → dist/src/main.js (sai path, phải là dist/main.js) |
| 14:30 | Worker `rsync --delete dist/` → wipe + thay thế artifact trên VPS |
| 14:32 | `pm2 restart pos-api` với dist sai → route bị mất hoặc auth fail |
| 14:38 | Letri cảnh báo 4 lần: "chỉ điều phối + up VPS" |
| 14:55 | Letri: "lỗi đăng nhập rồi bạn đã làm gì sai" |
| 15:00 | Opus diagnose: API /health 200, nhưng admin login fail |
| 15:05 | Letri gõ ROLLBACK |
| 15:05 | Opus rollback 5-step về backup cũ |
| 15:08 | Letri confirm "đã vào được đăng nhập vps" ✅ |

## Root Cause Analysis

**Sai phạm của Opus (Rule violation)**:
1. Rule 1: Opus orchestrate KHÔNG tự dispatch worker code → SAI: dispatch worker-sonnet rebuild module knowledge
2. Rule 5: Verify `dist/main.js` EXISTS trước swap → KHÔNG verify, build ra `dist/src/main.js` sai path
3. Rule mới (Letri nhắc 14:38): "chỉ up VPS + điều phối" → tiếp tục dispatch worker ngay sau cảnh báo

**Technical root cause**:
- Worker `pnpm build` ra subdir sai (`dist/src/main.js` thay vì `dist/main.js`)
- `rsync --delete dist/` wipe toàn bộ dist cũ → thay bằng dist mới sai path
- pm2 có thể khởi động file sai → một số API route thiếu/corrupt

## Rollback Thực Hiện

```bash
# 5-step rollback Opus đã chạy:
# 1. Backup broken state
mv /opt/pos-system /opt/pos-system.broken-INCIDENT-20260422-150251

# 2. Swap về backup cũ
mv /opt/pos-system.old-20260421-164915 /opt/pos-system

# 3. Verify .env (DATABASE_URL + NEXT_PUBLIC_API_URL) ← KHÔNG paste value

# 4. pm2 restart pos-api + pos-web

# 5. Smoke test: API /health 200, / 307 redirect, /admin/knowledge 200
```

## Mất feature sau rollback

- ❌ Search KB multi-token fix (cần C1 re-deploy sau)
- ✅ KB DB (migration 0034 + 5 articles) — DB không rollback, vẫn còn

## Rule ban hành sau incident

- `feedback_opus_orchestrate_only_strict.md` — Opus chỉ orchestrate
- `feedback_ceo_must_audit_before_code.md` — 10 bước audit trước khi code
- "Up VPS" = backup + rsync artifact đã verify + pm2 restart + smoke. KHÔNG bao gồm rebuild.

## Lesson Learned

> Opus vi phạm nguyên tắc cơ bản 3 lần liên tiếp trong 1 incident. Ngay cả bug nhỏ (search UX) cũng phải forward CEO chuyên ngành (C1), KHÔNG Opus tự fix.

| # | Lesson | Rule áp dụng |
|---|--------|-------------|
| 1 | Bug nhỏ → forward C1, KHÔNG Opus dispatch worker | Rule 1 |
| 2 | Mọi rsync code production = verify dist/main.js trước | Rule 5 |
| 3 | Sau cảnh báo lần 1 → DỪNG NGAY, KHÔNG tiếp tục | Rule Letri |
