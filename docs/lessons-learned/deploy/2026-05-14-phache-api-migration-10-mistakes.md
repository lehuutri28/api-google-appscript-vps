# Lessons Learned — 14/5/2026 — Phache-API Migration (Phase 1 + 2.1)

> Session C13 — chuyển logic POS-FNB-V4 sang stateless compute backend.
> 10 sai sót phát sinh — ghi nhớ để không lặp lại.

---

## Sai sót #1 — Đoán kiến trúc thay vì hỏi Letri intention

**Hiện tượng:** Em đề xuất Hướng A (DB lưu menu khách) + Hướng B (DB cache) trước khi hỏi Letri intention thật.

**Hậu quả:** Lãng phí 30 phút thiết kế A/B → Letri pivot Hướng C (stateless, KHÔNG store data khách).

**Cách tránh:**
- TRƯỚC khi vẽ kiến trúc → re-read memory `feedback_pos_80vps_20sheet_split.md`
- Hỏi Letri 1 câu rõ: "Có lưu data khách lên VPS không?" trước khi propose
- Memory rule 80/20 đã ghi rõ — em quên check

---

## Sai sót #2 — Brief worker thiếu DI dependency

**Hiện tượng:** Worker tạo `compute.module.ts` không import `JwtModule`. Build pass nhưng backend crash khi reload (`Nest can't resolve dependencies of HmacGuard ← JwtService`).

**Hậu quả:** Deploy fail lần 1 → auto-rollback → mất 5 phút debug.

**Cách tránh:**
- Brief worker phải LIỆT KÊ DI dependencies expected:
  - `HmacGuard` cần `ConfigService` (global) + `NonceService`
  - `LicenseGuard` cần `JwtService` (KHÔNG global, mỗi consumer module phải import `JwtModule`)
  - `AuditService` global OK
- Tham khảo `bank-webhooks.module.ts` + `orders.module.ts` (đã có pattern) trước khi tạo module mới

---

## Sai sót #3 — Script auto-rollback fail vì dist cũ cũng hỏng

**Hiện tượng:** Deploy fail HTTP 502 → script tự tar xzf dist.bak → restart phache-api → vẫn HTTP 502. Backend đã crash 583 lần từ TRƯỚC khi em động (do `.env` SMTP hỏng + DB_PASS rỗng + bank-webhooks DI fail).

**Hậu quả:** Lãng phí thời gian rollback vô ích.

**Cách tránh:**
- TRƯỚC khi deploy → check `pm2 list` cột `↺` (restart count). Nếu > 100 trong 24h → backend ĐÃ crash loop từ trước.
- Auto-rollback chỉ có ý nghĩa nếu bản cũ stable. Verify bản cũ stable bằng `pm2 logs --lines 50` trước deploy.

---

## Sai sót #4 — Em quên check `.env` cú pháp trước deploy

**Hiện tượng:** SMTP_FROM_NAME có khoảng trắng không quote → bash source `.env` fail → DB_PASS không load → ConfigValidation reject.

**Hậu quả:** Letri phải sửa 2 dòng `.env` trước khi backend lên được.

**Cách tránh:**
- Pre-flight check: `bash -n /opt/phache-pos/backend/.env` để verify cú pháp.
- Hoặc grep dòng có space chưa quote: `awk -F= 'val ~ / / && val !~ /^"/'`

---

## Sai sót #5 — Em paste script có comment `# ===` cho Letri

**Hiện tượng:** Letri paste script trong Terminal → zsh hiểu `==` trong comment là lệnh → báo `zsh: == not found`.

**Hậu quả:** Letri phải paste lại lần 2.

**Cách tránh:**
- Memory đã có (`feedback_c13_role.md` — paste-ready script).
- LUÔN dùng `echo "label"` thay vì `# === label ===` trong script paste cho Letri.

---

## Sai sót #6 — Em không audit endpoint TRƯỚC khi build mới

**Hiện tượng:** Nhảy thẳng code Phase 2.1 `recipe-cost` → sau đó mới phát hiện có 11 endpoint chết khác (transfer, wallet, tax-summary, ...).

**Hậu quả:** UI Kho hàng → Điều chuyển vẫn báo lỗi mã 0 — Letri phải báo em mới biết.

**Cách tránh:**
- Pre-migration audit: dùng worker-haiku quét toàn bộ `apiPost/apiGet/...` → list endpoint → curl test status → biết cái nào chết.
- LÀM AUDIT TRƯỚC KHI BUILD MỚI.

---

## Sai sót #7 — Em bịa logic NĐ 68 cho NĐ 141

**Hiện tượng:** Letri nói "thuế đi theo 141" → em đoán "ngưỡng nâng từ 100tr → 200tr?" thay vì hỏi rõ.

**Hậu quả:** Letri phải nhắc 2 lần. Sau khi check DB → ngưỡng thật là **1 tỷ** (gấp 10).

**Cách tránh:**
- Memory rule N15 "Không đoán, không bịa" — em vi phạm.
- Khi gặp số liệu pháp lý/thông tư → CHỈ dùng nguồn:
  1. Memory `.claude/rules/15-compliance-vn.md`
  2. DB config (`apipos_tax_thresholds`, `apipos_tax_industry_groups`)
  3. Hỏi Letri / search web (nếu được phép)

---

## Sai sót #8 — Trust worker output không verify

**Hiện tượng:** Worker báo "build pass" nhưng em không đọc 3 file worker tạo trước khi deploy. Sau deploy mới phát hiện thiếu `JwtModule`.

**Hậu quả:** Deploy fail.

**Cách tránh:**
- Luật "trust but verify": SAU worker xong → đọc tóm tắt 3 file mới + grep imports + grep providers trước khi deploy.
- Cost: thêm 1 phút check, tiết kiệm 10 phút debug.

---

## Sai sót #9 — Không update kiến trúc TRƯỚC khi code

**Hiện tượng:** Em định fix 11 endpoint chết → spawn worker ngay → Letri nhắc "Có ghi kiến trúc hết chưa?".

**Hậu quả:** Phải dừng giữa chừng update kiến trúc.

**Cách tránh:**
- Memory rule `rule_architecture_first_then_dispatch_worker.md` — em vi phạm.
- LUẬT: kiến trúc TRƯỚC → verify → giao worker. Mỗi batch task PHẢI cập nhật `KIEN-TRUC-PHACHE-API-HIDE-CODE.md` trước khi code.

---

## Sai sót #10 — Đề xuất fix tất cả 1 lần thay vì batch nhỏ

**Hiện tượng:** Em đề xuất 3 options A/B/C — B/C là batch lớn (9-11 cái 1 lần worker).

**Hậu quả:** Letri ghét lan man + tốn token. Letri đã chốt batch nhỏ từ memory `skill_worker_dispatch_playbook.md`.

**Cách tránh:**
- LUÔN đề xuất batch nhỏ trước (3-5 cái), test, rồi batch tiếp.
- Tránh "worker 1 phát fix hết" — risk cao + khó debug.

---

## Tổng kết bài học

| # | Sai sót | Bài học |
|---|---|---|
| 1 | Đoán kiến trúc | Hỏi intention TRƯỚC khi propose |
| 2 | Brief thiếu DI | Liệt kê dependencies expected trong brief |
| 3 | Auto-rollback mù | Check `↺` count + log trước khi deploy |
| 4 | Không check .env | Pre-flight `bash -n .env` |
| 5 | Comment `===` trong paste | KHÔNG comment, dùng `echo` |
| 6 | Không audit endpoint | Worker-haiku scan TRƯỚC khi build mới |
| 7 | Bịa số liệu pháp lý | Chỉ dùng rule/DB/Letri/web |
| 8 | Trust worker không verify | Đọc output worker trước deploy |
| 9 | Không update kiến trúc | Kiến trúc TRƯỚC mỗi batch task |
| 10 | Batch lớn | Batch nhỏ 3-5 cái, test, lặp |

---

**File memory cross-ref:**
- `feedback_pos_80vps_20sheet_split.md`
- `rule_architecture_first_then_dispatch_worker.md`
- `feedback_c13_role.md`
- `feedback_no_password_in_chat.md`
- `skill_worker_dispatch_playbook.md`
