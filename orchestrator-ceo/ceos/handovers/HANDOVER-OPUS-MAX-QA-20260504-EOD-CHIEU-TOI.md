# 🔄 HANDOVER OPUS MAX QA — 4/5/2026 EOD chiều-tối

> **Session**: Opus 4.7 (1M) chiều-tối 4/5 — kế thừa từ Opus CEO ERP EOD sáng + Opus MAX QA (c14)
> **Vai trò**: Orchestrator điều phối worker, KHÔNG tự code (memory rule `feedback_opus_max_role_architect_only`)
> **Kết quả**: 2 deploy production + 8 branch code mới + 1 INCIDENT migration đã đóng + 35 brief đã phân loại

---

## ✅ ĐÃ XONG (deploy production)

### Deploy 1 — 11:31:54 — `c20a177`
- `feature/users-scope-all-dropdown` merge vào n8n/005
- Dropdown "Chi nhánh" sửa NV thêm option "Tất cả CN (admin/sếp)"
- BE validation `scope='all'` qua role permission `users.edit`

### Deploy 2 — 16:59:45 — fix 3 BUG critical chặn refund 19/5
- `fix/payment-event-key-mismatch` (`1bd652b` BUG #1 + `3b29a27` BUG #2)
- `fix/idempotency-middleware-payment-refund` (`b041e40` BUG #3)
- Migration 0108 + 0109 apply prod 17:08 (NO-FK fix do drift `tenants` table)

---

## 📦 8 BRANCH CODE PUSHED (chờ Letri tạo PR)

| # | Branch | Commit | Việc | BLOCKER trước merge |
|---|--------|--------|------|--------------------|
| 1 | `feat/security-qw1-qw3` | `9cc7bc8` | QW1 JWT TTL 4h + QW3 IP whitelist (migration 0106+0107) | **Phải seed IP whitelist trước** — không seed = khoá luôn /admin |
| 2 | `fix/payment-event-key-mismatch` | `3b29a27` | BUG #1 + BUG #2 (đã apply prod migration 0109) | ✅ DEPLOYED — Letri tạo PR để close branch |
| 3 | `fix/idempotency-middleware-payment-refund` | `b041e40` | BUG #3 (đã apply prod migration 0108) | ✅ DEPLOYED — Letri tạo PR để close branch |
| 4 | `feat/misa-validator-skeleton` | `f7497b5` | MISA AMIS Validator (migration 0110) | Kế toán Nhi confirm 9 mapping cột |
| 5 | `feat/excel-sx-recon-skeleton` | `17302c5` | Excel SX Reconciliation (migration 0111) | Nhi confirm 6 mapping manufacturing |
| 6 | `feat/realtime-tv-dashboard-skeleton` | (commit mới push 17:25) | Realtime TV Dashboard (migration 0112) | Chốt vị trí TV ở chi nhánh nào |
| 7 | `chore/symlink-safe-deploy-ia-compliance` | `cfc4be4` | Symlink IA-compliant | Local only — root erp-project KHÔNG có origin |
| 8 | `feat/users-scope-all-dropdown` | `c20a177` | ✅ Đã merge n8n/005 + deploy 11:31 | Có thể delete branch sau khi PR close |

---

## 🚨 INCIDENT đã đóng — bài học cho session sau

**Lỗi**: Worker code reference FK `tenants(id)` + `users(id)` trong migration 0108+0109 → fail apply prod vì table `tenants` KHÔNG tồn tại (Audit B drift mới chưa fix).

**Fix**: Inline SQL paste-ready BỎ FK constraint (heredoc psql) → migration apply OK 17:08.

**Bài học cho session sau**: Mọi worker code migration MỚI **PHẢI** verify FK reference table có tồn tại prod TRƯỚC khi apply. Memory rule mới đề xuất:
- Trước apply migration prod, chạy `\dt <fk_table>` verify
- Hoặc bỏ FK constraint, dùng UUID standalone (đỡ drift)

**Cảnh báo**: schema Drizzle local CÓ `tenants.ts` nhưng prod KHÔNG có table `tenants`. Đây là drift cần fix trong session sau (extend Audit B).

---

## 📊 35 BRIEF OPUS MAX — phân loại sẵn

### Tier A (5 brief, ~15 tuần) — kick worker được NGAY
1. ✅ 5-quick-wins-security — đã làm QW1+QW3+QW2 guide, QW4 chờ Letri SSH, QW5 defer Wave 2
2. ✅ misa-amis-validator — skeleton xong (`f7497b5`), chờ Nhi sign-off
3. ✅ excel-sx-reconciliation — skeleton xong (`17302c5`), chờ Nhi sign-off
4. ✅ realtime-dashboard — skeleton xong (`feat/realtime-tv-dashboard-skeleton`)
5. ⏳ oauth-sso — **CHƯA LÀM** — cần Letri verify Google/FB/Apple/Zalo developer accounts

### Tier B (13 brief, ~65 tuần) — kick song song được, batch 2-3
1. loyalty-point-system (4-6t, mig 0113-0116)
2. customer-service-sla (4-5t, mig 0117-0124)
3. lms-workflow-automation (5-6t)
4. haccp-compliance (4-6t, mig 0125-0127) — cần Letri CCP values
5. procurement (4-6t, mig 0128-0138)
6. mobile-app-nv-cn (8-10t) — cần senior RN dev
7. approval-workflow-engine (5-7t, mig 0139-0146)
8. cmms-equipment (5-7t, mig 0147-0156)
9. ai-demand-forecast (7-8t, mig 0157-0162) — Python service
10. inventory-shrinkage-ai (5-7t, mig 0163-0170) — Letri ACK privacy
11. performance-apm (4-5t, mig 0171-0175) — cost +1-1.5tr/tháng
12. pricing-optimization-ai (5-7t, mig 0176-0183) — cần ADR-0024 demand model live
13. (chỗ dự phòng)

### Tier C (7 brief, ~45 tuần) — BLOCK chờ Letri quyết
**5 CÂU LETRI PHẢI TRẢ** (mở khoá Tier C):
1. **B2B Portal**: 5 KH NMVAT là ai + hạn mức tín dụng per customer policy?
2. **C13 Apps Script**: VNPay/MoMo merchant TK nào + VPS provider (DigitalOcean/Vultr/Mắt Bão/FPT?) + 2 SP đầu bán lifetime?
3. **Multi-currency**: market xuất khẩu confirm (USD/KHR/LAK/EUR/CNY?)
4. **e-Sign Document**: FPT.eContract hay DocuSign? Luật sư review NĐ 13/2023 chưa?
5. **ATVSTP**: Phòng kiểm nghiệm lab ở đâu (TP HCM/HN?) + CCP values từ tư vấn HACCP?

### Tier D (7 brief, ~65 tuần) — Wave 4-5, dependency chưa làm
- franchise-manager, passion-link-academy, payroll-3p, marketplace-supply, pwa-customer-app, pos-table-map-qr, knowledge-brain-drive, tiktok-shop

---

## 🎯 P0 SESSION SAU (theo deadline)

### 🔴 GẤP NHẤT — Pilot HCM 6-11/5
- Letri chủ lực, em standby fix bug
- KHÔNG động n8n container (memory rule 58)

### 🟠 P1 — Trước 19/5 deploy refund Phase 1
- ✅ BUG #1+#2+#3 đã prod-ready
- Letri tạo 3 PR fix-bugs để close branch
- Smoke test khi có khách thật trả VNPay/MoMo (cần set 6 env: `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `MOMO_PARTNER_CODE`, `MOMO_ACCESS_KEY`, `MOMO_SECRET_KEY`, `MOMO_*_RETURN_URL`)

### 🟡 P2 — 12/5 cấp JWT phache
- Spec sẵn từ session 4/5 sáng
- 5 perm thêm: `customer_lms.deposits.create + .view`, `customer_lms.refunds.create + .view + .approve`

### 🟢 P3 — Khi rảnh
- QW4 audit user revoke (Letri SSH chạy SELECT)
- QW2 Cloudflare config (anh click 1h)
- Letri seed IP whitelist (chạy `curl ifconfig.me` từ VP + nhà) → deploy QW1+QW3
- 5 câu Tier C để mở khoá 7 brief
- Batch 2 worker (Loyalty + SLA + Approval Engine — 3 brief Tier B kick được không cần Letri input)

---

## 📋 MIGRATION COORDINATION (tiếp theo)

```
0001-0107  ← deployed prod
0108_idempotency_keys.sql              ← 4/5 17:08 prod
0109_event_log.sql                      ← 4/5 17:08 prod (NO-FK fix)
0110_misa_validator.sql                 ← skeleton chờ deploy
0111_excel_sx_recon.sql                 ← skeleton chờ deploy
0112_tv_dashboard.sql                   ← skeleton chờ deploy
[NEXT] 0113_*.sql                       ← session sau reserve
```

Session sau dùng **0113 trở đi**.

---

## 🛡 RỦI RO + CẢNH BÁO

1. **Drift `tenants` table prod KHÔNG có** — mọi migration mới reference `tenants(id)` PHẢI bỏ FK hoặc verify trước. Schema Drizzle local có `tenants.ts` nhưng prod thiếu.
2. **Worker không tự push branch** — W3 TV Dashboard nhầm "gitignored" → suýt mất code. Session sau worker prompt PHẢI nhắc rõ "pos-system là git repo riêng có origin GitHub, BẮT BUỘC commit + push".
3. **VNPay/MoMo env empty prod** — gateway disabled. Set env trước khi bán online.
4. **Repo root `erp-project` KHÔNG có origin** — branch ở root chỉ commit local. Code thật ở `claude/pos-system/` mới có origin.
5. **pm2 pos-api restart count 167** — KHÔNG crash loop, chỉ là cumulative từ deploy. Verify bằng log: NestApplication started OK.

---

## 📋 PROMPT BÀN GIAO SESSION SAU

```
Bạn là Opus orchestrator session 5/5/2026 — kế thừa từ session chiều-tối 4/5 (Opus MAX QA mode).

ĐỌC TRƯỚC (5 file):
1. /Users/letri/Projects/erp-project/CLAUDE.md
2. /Users/letri/Projects/erp-project/.claude/rules/00-supreme-principles.md
3. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
4. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
5. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-MAX-QA-20260504-EOD-CHIEU-TOI.md  ← FILE NÀY

P0 SESSION 5/5:
1. Pilot HCM 6/5 standby fix bug
2. Letri tạo 7 PR (4 PR fix-bugs đã prod + 4 PR skeleton chờ sign-off)
3. Letri trả 5 câu Tier C → mở khoá 7 brief
4. QW4 audit user (Letri SSH SELECT từ phache_pos_db)
5. QW2 Cloudflare click + chụp ảnh em verify
6. Seed IP whitelist → deploy QW1+QW3 (Tier 2)
7. Set 5 env VNPay/MoMo prod khi bán online

KHÔNG VI PHẠM (memory rules):
- KHÔNG drizzle-kit push prod
- KHÔNG động Docker root-n8n-1
- KHÔNG bypass YES DEPLOY
- KHÔNG paste password/IP/secret rõ trong chat
- KHÔNG scp full .env → prod (DOWN 502)
- Branch deploy hiện tại = n8n/005 (rule mới chuyển dần về main, defer sau pilot)

Migration reserve session 5/5: 0113+
DB prod: phache_pos_db @ 127.0.0.1:5433 (trust auth, DB_PASS rỗng)
Tenant: 2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f
Letri = lehuutri@vuaantoan.com

Drift cảnh báo: prod KHÔNG có table `tenants` — mọi migration mới reference FK PHẢI verify trước.
```

---

## 🎯 35 BRIEF OPUS MAX — DANH SÁCH ĐẦY ĐỦ ĐỂ NHỚ

Tham khảo file gốc:
- Folder: `/Users/letri/projects/erp-project/orchestrator-ceo/ceos/c14-opus-max-qa/`
- Master: `MASTER-FINAL-REPORT-v4-sprint-41-adr-20260504.md` (450 dòng, 41 ADR)
- Snippet forward: `SNIPPET-forward-opus-ceo-erp-20260504.md`

**Tổng effort còn lại**: ~190 tuần dev = 24 tháng × 1 dev = ~800tr-1.2 tỷ với AI worker.

**Ước tính nếu tiếp tục pattern hiện tại** (1 batch 3 worker / 3-4h / session):
- Hôm nay: 3 brief skeleton (MISA + Excel SX + TV Dashboard)
- 30 ngày sessions tương đương: ~30 brief skeleton (Tier A+B)
- Sau đó: cycle review + fix + iterate → production ~Q2 2027 với pattern AI worker

---

**End handover** — Opus 4.7 (1M) Orchestrator session 4/5/2026 EOD chiều-tối.
**Time**: 17:30 — Letri yêu cầu nghỉ.
**Status**: Production stable, 8 branch pushed, 35 brief classified, 5 câu Tier C chờ Letri quyết.
