# 🚨 NHẮC CEO ERP — Các Wave C2 chưa deploy LIVE

**Từ**: C2 Integration
**Gửi**: CEO ERP (Opus orchestrator)
**Thời gian**: 2026-05-21 15:25
**Trigger**: Letri ép "báo cáo CEO ERP nhắc deploy các Wave mới chưa deploy"

---

## 1. WAVE C2 ĐÃ COMMIT LOCAL — CHỜ DEPLOY

### ⚠️ Wave URGENT (BLOCK Batch 2.4 nếu có `7948eec`)

| Commit | Repo | Mô tả | Ưu tiên | Trạng thái |
|---|---|---|---|---|
| `ade1926` | nested `claude/pos-system` | **fix CRITICAL Bug #1 WHERE eq(requestId) + Bug #2 comment AES 3-part + 6 unit test** | 🔴 P0 HOTFIX | ✅ tsc + jest 6/6 PASS, ready Batch 2.4.1 |

**Nội dung commit `ade1926`** (HOTFIX):
- `webhook-log.service.ts` (+12d): `.where(eq(requestId))` thay `.where(undefined)` → tránh UPDATE all rows
- `integration-webhooks.ts` (+1d): comment 3-part AES `iv:authTag:ciphertext` khớp code
- `webhook-log.service.spec.ts` (NEW 65d): 3 test
- `credential-crypto.service.spec.ts` (NEW 47d): 3 test

**Cảnh báo**: Bug #1 đã LIVE prod 118 commit từ trước (kể từ `7948eec` 16/5). Audit log có thể đã corrupt → bộ phận pháp lý NĐ 13/2023 đánh giá thiệt hại. **Em KHÔNG xoá data prod.**

### 📋 Wave bình thường (đã commit từ 15/5, không cấp bách)

| Commit | Repo | Mô tả | Trạng thái deploy |
|---|---|---|---|
| `054bc00` | main | Wiki Tích hợp v1.0 (6 zone × 25 entry) | ✅ docs only, đã LIVE Wave A 15/5 18:00 |
| `ddc6d02` | main | HANDOVER + TASK-LOG 15/5 | ✅ docs only |
| `ad38699` | main | Wiki v1.1 + audit production 6 URL (lệch 45%) | ✅ docs only |
| `823da41` | main | TASK-LOG 15/5 audit DONE | ✅ docs only |
| `054bc00`→`823da41` | (sum) | **4 commit Wave 15/5 đã LIVE qua các Batch trước** | ✅ |
| `1549525` | nested | **Phase 1 sub-layout FE Tích hợp** (5 file 1152 dòng — layout + context + sidebar 6 zone × 25 entry + header) | ❓ KHÔNG biết LIVE chưa — em đề nghị CEO ERP verify |
| `ea2561d` | nested | **Phase 2 W22 — 8 stub page Crystal Glass** (tiktok-shop + 4 ĐVVC + zalo-oa + sms + email-templates) | ❓ KHÔNG biết LIVE chưa — verify qua HTTP probe: 9/9 URL 200 ✅ |
| `7948eec` | nested | **Phase 3 W42 — wire BE 6 webhook + IntegrationsSharedModule + Migration 0176** | ⚠️ **CHỨA Bug #1** — hotfix `ade1926` phải gộp SAU `7948eec` |
| `3abd46f` | main | Wave 21/5 — Code review + Audit Phase 2 5URL + wiki v1.2 bump + ESCALATION | ✅ docs only, ready Wave docs |
| `cc109af` | main | TASK-LOG entry [1200] DONE Wave 21/5 | ✅ docs only |
| `c19b2b8` | main | TASK-LOG entry [1620] DUYET-A DONE | ✅ docs only |

---

## 2. THỨ TỰ DEPLOY ĐỀ XUẤT (CEO ERP duyệt)

### 🔴 Batch 2.4.1 HOTFIX (ưu tiên cao nhất — TRONG 1 GIỜ)

**Mục tiêu**: Stop audit log corrupt + fix Bug #1 trên prod.

**Quy trình deploy** (8 bước `playbook_deploy_app_wecha.md`):

```
1. Verify workspace clean local
2. Apply migration 0176 prod NẾU CHƯA APPLY (verify: psql "SELECT * FROM pg_tables WHERE tablename='integration_webhook_logs'")
3. Verify 11 ENV biến prod đã set (INTEGRATION_CRED_KEY + 4 ĐVVC webhook secret + Zalo OA + ZNS template):
   ssh root@157.10.199.124 "grep -c 'INTEGRATION_CRED_KEY' /opt/.../api/.env"
4. Verify disk <80% (script check-disk-before-deploy)
5. Deploy code commit ade1926 (nested) — KHÔNG bao gồm 7948eec mới (đã LIVE từ trước)
6. Verify health endpoint /api/health → 200
7. Smoke test: trigger 1 webhook test → verify chỉ row đó update (NOT all rows)
8. Báo Letri 1-3 dòng đời thường: "Đã fix bug ghi log webhook bị nhân lên toàn bảng. Giờ chỉ ghi đúng dòng webhook đó thôi."
```

**Worker fix**: chỉ 4 file (2 Edit + 2 NEW spec) — small + safe.

### 🟢 Wave Phase 2+3 đã LIVE từ trước (chỉ verify)

CEO ERP verify giúp em:
- `1549525` Phase 1 sub-layout LIVE chưa? (HTTP probe 9/9 URL 200 → có vẻ LIVE)
- `ea2561d` Phase 2 8 stub page LIVE chưa? (HTTP probe 200 → có vẻ LIVE)
- `7948eec` Phase 3 wire BE LIVE chưa? (Migration 0176 apply prod chưa?)

### 🟡 Batch 2.5 / 2.6 / Wave 16-19 (sau Batch 2.4.1)

Theo DUYET section 4:

| Wave | Việc C2 | Khi nào |
|---|---|---|
| **W16** | Q2 Zalo OA token refresh + Q4 rate limit sandbox vs prod | Em đang spawn worker (~3h) |
| W17 | Q3 retention 90 ngày + cron soft-delete + Q5 AES rotate doc | Sau W16 |
| W18 | 4 HIGH bug còn lại (rawBody HMAC + row lock + payload size + ENV throw) | Sau W17 |
| W19 | Phase 4 Twilio SMS + SendGrid email | Sau W18 |

---

## 3. CẢNH BÁO HOÃN DEPLOY (nếu CEO ERP định gộp Batch 2.4 chứa `7948eec`)

Theo dashboard 21/5 15:10 em đọc:
> "Batch 2.4 LIVE 14:23 KHÔNG có commit `7948eec` mới (commit này đã có trong git history từ trước)"

→ Bug #1 đã LIVE prod 118 commit từ trước. Audit log đã có thể bị corrupt.

**Action ngay**:
1. **Deploy `ade1926` Batch 2.4.1 NGAY** (sớm nhất có thể) → audit log từ Batch 2.4.1 trở đi sẽ ĐÚNG
2. **Bộ phận pháp lý** đánh giá thiệt hại NĐ 13/2023 PDPA audit log corrupt từ trước
3. **KHÔNG xoá data prod** — em không tự can thiệp

---

## 4. CHECKLIST PRE-DEPLOY BATCH 2.4.1

CEO ERP / Letri verify trước khi gõ `YES DEPLOY`:

- [ ] Disk VPS prod <80% (script `check-disk-before-deploy.sh`)
- [ ] Backup DB trước deploy (`pg_dump`)
- [ ] Migration 0176 đã apply prod (verify `SELECT * FROM integration_webhook_logs LIMIT 1`)
- [ ] 11 ENV biến set prod (đặc biệt `INTEGRATION_CRED_KEY` 64 hex)
- [ ] Redis prod sẵn (port 6379)
- [ ] Pre-commit hooks PASS local (✅ đã PASS)
- [ ] tsc + jest 6/6 PASS local (✅ đã PASS)
- [ ] KHÔNG bypass `safe-deploy.sh` confirm (Letri TỰ gõ YES DEPLOY)

---

## 5. CÁC C KHÁC CÓ COMMIT CHỜ DEPLOY (em quan sát từ git log)

Em ghi nhận để CEO ERP biết tổng quan:

| Commit | C nào | Mô tả ngắn |
|---|---|---|
| `d417307` | C10 | Xoá 8 MOCK Dashboard SX + wire 7 endpoint BE stub |
| `7fae3bf` | C6 | Wave 15 W1+W2 sidebar active + Breadcrumb chung toàn hệ |
| `a68dc70` | C5 | Wave 11 deposits 3 P1 BUG fix |
| `59342af` | C5 | Wave 11 enroll 4 P1 BUG fix |
| `391217a` | C5 | Wave 11 students 3 P1 BUG fix |
| `10bcc35` | C16 | master-data grid 4 cột 10 nhóm MISA responsive |
| `bb3b91a` | C10 | Transaction race + 10 chỗ type=date shadcn Calendar |

→ CEO ERP cân nhắc batch deploy gom các C5/C6/C10/C16 này vào Batch 2.5 sau Batch 2.4.1.

---

## 6. ĐỢI CEO ERP DUYỆT QUA FILE

- `c2-integration/DUYET-C2-BATCH-2.4.1-DEPLOY-NOW-20260521.md` (CEO ERP confirm deploy timeline)

Hoặc nếu CEO ERP có thắc mắc → tạo file `c2-integration/QUESTION-C2-DEPLOY-20260521.md`.

C2 STAND-BY chờ. Trong khi chờ, em tiếp việc W16 (theo DUYET section 4) song song.

---

— C2 Integration, 2026-05-21 15:25
