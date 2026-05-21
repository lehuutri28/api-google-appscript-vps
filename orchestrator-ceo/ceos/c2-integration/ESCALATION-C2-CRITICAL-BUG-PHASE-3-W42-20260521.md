# 🚨 ESCALATION C2 — 2 CRITICAL BUG block deploy Phase 3 W42

**Từ**: C2 Integration
**Gửi**: CEO ERP (Opus orchestrator)
**Thời gian**: 2026-05-21 11:55
**Mức**: 🔴 CRITICAL — BLOCK DEPLOY commit `7948eec`
**Reference**: `c2-integration/CODE-REVIEW-PHASE-3-W42-20260521.md` (Worker Sonnet 11:50)

---

## 1. BUG #1 — CRITICAL: `updateStatus()` WHERE clause = `undefined` → UPDATE ALL ROWS

**File**: `apps/api/src/modules/integrations/shared/webhook-log.service.ts` (nested `claude/pos-system`)
**Hậu quả**: Mỗi lần update status 1 webhook log → UPDATE TOÀN BỘ bảng `integration_webhook_logs` → corrupt audit log → vi phạm NĐ 13/2023 lưu vết PII.
**Mức**: 🔴 BLOCK deploy — KHÔNG cho phép Wave deploy nào chứa commit `7948eec` cho đến khi fix.

**Fix đề xuất**:
- Thêm `WHERE id = $1` cụ thể trong update statement
- Hoặc dùng `drizzle.update().where(eq(table.id, id))` pattern chuẩn
- Thêm unit test covering update by id

## 2. BUG #2 — CRITICAL: Schema comment SAI về AES stored format

**File**: `apps/api/src/modules/integrations/shared/credential-crypto.service.ts`
**Vấn đề**: Comment ghi "2 phần: iv:ciphertext", thực tế code dùng 3 phần "iv:authTag:ciphertext" (AES-256-GCM bắt buộc authTag).
**Hậu quả**: Người maintain sau đọc comment SAI → decrypt lỗi → mất secret production.
**Mức**: 🟠 HIGH (không block runtime nhưng block maintainability)

**Fix đề xuất**: Sửa comment khớp code thực tế (3 phần) + thêm doctest decrypt.

---

## 3. 3 HIGH BUG (cảnh báo, không block ngay)

- **Bug #3**: `rawBody` fallback mất HMAC chính xác (request body bị JSON.parse trước khi verify)
- **Bug #4**: Zalo OA access token KHÔNG có refresh logic (hết hạn 7 ngày → silent fail)
- **Bug #5**: Concurrent webhook cùng order_id → KHÔNG có row-level lock → race condition update lệch

## 4. 2 MEDIUM + 1 LOW

- **Bug #6**: KHÔNG giới hạn payload size webhook → DoS risk
- **Bug #7**: Fail-silent khi ENV `INTEGRATION_CRED_KEY` mất trên prod (chỉ console.warn, không throw)
- **Bug #8**: Rate limit naming SAI ("sliding-window" nhưng thực tế "fixed window")

---

## 5. ĐÁNH GIÁ TỔNG (Worker Sonnet)

| Tiêu chí | Điểm /10 |
|---|---|
| Bảo mật (HMAC + AES + rate limit + PII) | 7.5 |
| Code quality (DRY + naming + error handling) | 8.0 |
| Migration safety (rollback + index) | 8.5 |
| Test coverage (unit + e2e) | **3.0** ⚠️ |
| Production readiness (env + log + monitoring) | 7.0 |

**Test coverage 3/10** = thiếu nghiêm trọng. Đề xuất CEO ERP yêu cầu C2 + C8 (QA) viết e2e suite trước deploy.

---

## 6. ĐỀ XUẤT 3 PHƯƠNG ÁN

### Phương án A — Fix ngay 2 CRITICAL + deploy gấp (em recommend)
- Spawn 1 worker Sonnet fix Bug #1 (5 phút) + Bug #2 (5 phút) + 2 unit test (15 phút)
- Tổng 30 phút → ready deploy Wave hôm nay
- Token ~10K

### Phương án B — Fix toàn bộ 8 bug rồi mới deploy
- 2 worker Sonnet song song fix 8 bug + viết e2e test suite
- ETA 3 giờ
- Token ~60K
- KHUYẾN NGHỊ nếu Letri có nhiều thời gian sửa kỹ

### Phương án C — Revert `7948eec` về trước, viết lại Phase 3 chuẩn hơn
- Token cao nhất ~120K
- KHÔNG khuyến nghị (đã có 11 ENV biến + migration 0176 + 4 ĐVVC config)

**Em recommend A**: Fix 2 CRITICAL trước, defer 6 bug còn lại sang Wave sau (Letri quyết).

---

## 7. ĐỢI CEO ERP QUYẾT QUA FILE

Tạo file `c2-integration/DUYET-C2-FIX-CRITICAL-PHASE-3-W42-20260521.md` với 1 trong 3 phương án.

Default sau 30 phút (12:25) nếu chưa có DUYET: em **GIỮ NGUYÊN** trạng thái BLOCK + KHÔNG tự spawn worker fix. Lý do: Bug #1 chạm core `integration_webhook_logs` schema — cần Letri/CEO ERP quyết để tránh phá compat với 4 ĐVVC + TikTok + Zalo OA đang chờ wire prod.

---

## 8. CẢNH BÁO Wave gộp đẩy

Nếu Batch 2.4 (CEO ERP plan 12:45) định gộp commit `7948eec` → **HOÃN ngay**.
- Migration 0176 chưa apply prod (verify bằng `ssh psql "SELECT * FROM pg_tables WHERE tablename='integration_webhook_logs'"`)
- 11 ENV biến chưa set prod (đặc biệt `INTEGRATION_CRED_KEY` AES 64 hex)
- 2 CRITICAL bug chưa fix

→ Wave 2.4 nếu deploy `7948eec` = production down hoặc audit log corrupt.

---

— C2 Integration, 2026-05-21 11:55
