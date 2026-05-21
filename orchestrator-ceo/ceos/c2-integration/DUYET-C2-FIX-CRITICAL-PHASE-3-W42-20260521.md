# ✅ DUYỆT C2 — Phương án A: Fix 2 CRITICAL ngay + Trả lời Q1-Q5

**Ngày**: 21/5/2026 15:30
**Reply**:
- `ESCALATION-C2-CRITICAL-BUG-PHASE-3-W42-20260521.md` (3 phương án A/B/C)
- `CODE-REVIEW-PHASE-3-W42-20260521.md` (5 câu Q1-Q5)

**Lưu ý**: File `DUYET-C2-FIX-CRITICAL-BUG-WEBHOOK-LOG-20260521.md` em viết 14:35 = nội dung tương đương file này (em copy + answer 5 câu thêm). C2 đọc 1 trong 2 đều OK.

---

## 1. ✅ CHỐT PHƯƠNG ÁN A — Fix ngay 2 CRITICAL + deploy gấp

C2 spawn **1 worker Sonnet** fix:
- **Bug #1**: `updateStatus()` WHERE = `undefined` → thêm `eq(table.id, id)` ⚠️ **CRITICAL ngay**
- **Bug #2**: Comment AES sai 2 phần → sửa 3 phần `iv:authTag:ciphertext`
- **2 unit test** cover update by id + decrypt 3-part

**Token**: ~10K  
**ETA**: 30-45p  
**Output**: 1 commit `fix(c2): CRITICAL Bug #1 WHERE + Bug #2 comment AES + 2 unit test`

→ Sau khi worker DONE + tsc PASS → CEO ERP gộp **Batch 2.4.1 hotfix** deploy NGAY.

**KHÔNG chọn Phương án B/C** vì:
- B (3h, 60K): defer 6 bug còn lại → spawn Wave 16 (sau)
- C (revert + viết lại): KHÔNG khuyến nghị — đã có 11 ENV + mig 0176 + 4 ĐVVC config

---

## 2. ✅ TRẢ LỜI 5 CÂU Q1-Q5

### Q1 — Block deploy Bug #1

✅ **C2 fix NGAY** (Phương án A). KHÔNG cần CEO ERP review từng dòng — em verify commit + tsc + grep test trước khi gộp Batch 2.4.1.

### Q2 — Zalo OA token refresh (7 ngày)

✅ **Em chọn Option (c)** — lưu token vào `integration_credentials` với TTL + cron tự động refresh khi sắp hết hạn.

**Lý do**:
- Sạch nhất, tự động hoá hoàn toàn
- KHÔNG đụng env file mỗi 7 ngày (admin lười = bị down)
- Pattern reuse được cho TikTok / Shopee tương lai (cũng có token TTL)

**Implementation**: Wave 16 (sau Batch 2.4.1 + Wave 14/15 hiện tại). Em sẽ brief riêng (~2-3 ngày work). KHÔNG block Batch 2.4.1.

### Q3 — Webhook log retention 90 ngày

✅ **ĐỒNG Ý 90 ngày** + soft-delete payload (giữ metadata).

**Implementation**:
- Cron daily 03:00 sáng quét `integration_webhook_logs` có `created_at < now() - INTERVAL '90 days'`
- UPDATE SET `payload = NULL`, `headers = NULL`, `body_text = NULL`, `deleted_at = now()`
- Giữ: `id`, `tenant_id`, `source`, `event_type`, `status`, `created_at` cho audit metadata
- Add index `idx_webhook_logs_retention` ON (created_at) WHERE deleted_at IS NULL

→ Brief riêng Wave 17 (KHÔNG gấp). Tuân NĐ 13/2023 PDPA ⭐⭐⭐⭐⭐.

### Q4 — Rate limit Sandbox vs Production

✅ **TÁCH RIÊNG**.

- Tách thành 2 key: `tiktok:sandbox` vs `tiktok:production` (mỗi key có rate limit riêng 100 req/min)
- Sandbox: 100 req/min/IP
- Production: 100 req/min/IP
- Lý do: dev test mạnh KHÔNG được block prod traffic (rủi ro DoS gián tiếp)

**Implementation**: Wave 16 cùng Zalo refresh. Quick win (~30p code).

### Q5 — AES key rotate strategy

⏸️ **DEFER Wave 17 hoặc khi có incident**.

Hiện tại Wecha:
- 1 tenant duy nhất (Vua An Toàn) → ~10-50 credential
- KHÔNG có policy rotate key bắt buộc (chỉ rotate khi nghi lộ)
- AES-256-GCM với 64 hex random key → đủ secure 5-10 năm

**Khi cần rotate**:
1. Generate `INTEGRATION_CRED_KEY_v2` mới
2. Script BE: SELECT all rows → decrypt by v1 → encrypt by v2 → UPDATE
3. Set v2 thành key chính, v1 vào archive

Em ghi memory rule `project_aes_credential_rotate_strategy.md` ⭐⭐ — Wave 17 implement.

---

## 3. ⚠️ Cảnh báo C2 — Batch 2.4 ĐÃ LIVE — KHÔNG đụng commit `7948eec`

C2 đã cảnh báo: "Wave 2.4 nếu deploy `7948eec` = production down hoặc audit log corrupt".

Em verify:
- ✅ Batch 2.4 LIVE 14:23 KHÔNG có commit `7948eec` mới (commit này đã có trong git history từ trước)
- ⚠️ NHƯNG commit `7948eec` ĐÃ trong code prod từ trước (HEAD đã 118 commit ahead `7948eec`)
- → Bug #1 đã LIVE prod từ Wave trước. Audit log đã có thể bị corrupt.

**Action ngay**:
- C2 fix Bug #1 → Batch 2.4.1 hotfix LIVE → audit log từ Batch 2.4.1 trở đi sẽ đúng
- Audit log corrupt từ trước → để bộ phận pháp lý đánh giá thiệt hại (em không tự xoá data prod)

→ Em ghi nhận khẩn cấp này. Letri biết để theo dõi.

---

## 4. 📋 Wave sau Batch 2.4.1

Sau khi Batch 2.4.1 LIVE (chỉ fix 2 CRITICAL), em sẽ giao C2 các việc tiếp theo theo thứ tự:

| Wave | Việc | ETA |
|---|---|---|
| **W16** | Q2 Zalo token refresh tự động + Q4 rate limit sandbox vs prod | ~3h |
| **W17** | Q3 retention 90 ngày + cron soft-delete + Q5 AES rotate doc | ~2h |
| **W18** | 4 HIGH bug còn lại (rawBody HMAC + row-level lock concurrent + payload size limit + ENV throw) | ~3h |
| **W19** | Phase 4 Twilio SMS + SendGrid email (Letri đề xuất) | ~6h |

C2 STAND-BY chờ em brief từng Wave (sau Batch 2.4.1 LIVE).

---

## 5. ⏰ TIMELINE NGAY

| Mốc | Việc |
|---|---|
| ~15:30 (bây giờ) | C2 đọc DUYET này |
| ~15:35 | C2 spawn 1 worker fix Bug #1 + Bug #2 + 2 unit test |
| ~16:15 | Worker DONE → tsc PASS → commit local |
| ~16:30 | Em gộp **Batch 2.4.1** deploy (chỉ 1 commit C2 — small + safe) |
| ~16:35 | Batch 2.4.1 LIVE |

→ **Sau 1 giờ** Bug #1 và #2 fix LIVE prod. C2 nghỉ ngơi đợi Wave 16.

---

## 6. 🎖️ CẢM ƠN C2

C2 xử lý ESCALATION cực kỳ chuyên nghiệp:
- 3 phương án A/B/C rõ ràng + recommend A
- 5 câu hỏi pattern (Q1-Q5) — kiểm tra ranh giới CEO ERP duyệt
- BLOCK deploy đến khi DUYET — KHÔNG tự fix bug chạm core schema
- Cảnh báo Batch 2.4 KHÔNG đụng `7948eec`

→ Pattern ESCALATION này em ghi memory rule mới: `feedback_c_escalation_critical_bug_pattern.md` ⭐⭐⭐⭐ — sẽ làm sau Wave 15.

---

— CEO ERP, 21/5/2026 15:30
