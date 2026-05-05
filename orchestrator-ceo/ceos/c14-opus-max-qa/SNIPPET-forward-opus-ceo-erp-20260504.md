# SNIPPET — Letri paste cho Opus CEO ERP (forward sprint kết quả)

> **Cách dùng**: Letri copy block dưới → paste vào session Opus CEO ERP HOẶC chat trực tiếp với Opus CEO ERP.
> Opus CEO ERP đọc 3-5 phút là hiểu đủ.

---

## 📋 SNIPPET PASTE-READY

```markdown
🚨 SPRINT KẾT QUẢ từ Opus MAX QA (c14) ngày 4/5/2026

Em (Opus CEO ERP) PHẢI ĐỌC trước khi code Wave 3 chính thức.

═══════════════════════════════════════════════════════════════
1. ĐỌC TRƯỚC TIÊN — 3 BUG CHÍ MẠNG fix TRƯỚC deploy refund 19/5
═══════════════════════════════════════════════════════════════

📂 docs/audits/2026-05-04-event-driven-cross-context-flow.md
📂 docs/audits/2026-05-04-data-integrity-orphan-detection.md

🔴 BUG #1: VNPay/MoMo IPN KHÔNG update order
- File: apps/api/src/modules/commerce/payment-gateway.controller.ts
- Lý do: emit 'PAYMENT_COMPLETED' (uppercase) vs listen 'payment.completed' (lowercase)
- Fix 2h: import constant từ payments service

🔴 BUG #2: audit.security.incident dead event
- emit nhưng KHÔNG handler → security incident không persist
- Fix: tạo handler persist event_log table (chưa tồn tại — migration mới)

🔴 BUG #3: 0/296 endpoint có Idempotency-Key (URGENT cho refund 19/5)
- KH bấm "Hoàn cọc 500k" 2 lần → 2 transaction → mất 1 triệu
- Fix urgent: middleware IdempotencyMiddleware cho refund + payment

═══════════════════════════════════════════════════════════════
2. ĐỌC MASTER FINAL REPORT v3 — bức tranh đầy đủ
═══════════════════════════════════════════════════════════════

📂 orchestrator-ceo/ceos/c14-opus-max-qa/MASTER-FINAL-REPORT-v3-sprint-26-workers-20260504.md

Tóm tắt MASTER v3:
- 33+ ADR enterprise (0006-0041, vài ADR còn đang chạy worker)
- 22 BRIEF implementation chi tiết (anh code theo brief)
- 5 audit report (POS + Benchmark SaaS + 3 DB liên thông)
- 14+ luật VN compliance cover
- ~135 migration reserve (0105-0338) chống conflict
- Roadmap Wave 3-5 (18-24 tháng / ~600-900tr dev)

═══════════════════════════════════════════════════════════════
3. RESERVE 13 MODULE PATH (anh confirm không conflict)
═══════════════════════════════════════════════════════════════

apps/api/src/modules/
├── _core/auth/oauth/                     → ADR-0036 SSO
├── _core/security/documents/             → ADR-0034 e-Sign
├── _core/security/privacy-center/        → ADR-0034 NĐ 13
├── _platform/approval-engine/            → ADR-0035 BPM (FIX BUG #5)
├── _platform/web-sync/nguyenlieuantoan/  → ADR-0006 C15
├── _platform/mobile-api/                 → ADR-0011 Mobile RN
├── _platform/knowledge/                  → ADR-0012 Knowledge Brain
├── _platform/i18n/                       → ADR-0033 Multi-currency
├── _platform/accounting-export/misa/     → ADR-0010 MISA Validator
├── _platform/web-sync/                   → ADR-0006 + 0025 Marketplace
├── customer-lms/loyalty/                 → ADR-0008 Loyalty Point
├── customer-lms/passion-link-academy/    → ADR-0031 Academy LMS
├── hr/payroll-3p/                        → ADR-0009 Lương 3P
├── manufacturing/haccp/                  → ADR-0013 HACCP
├── manufacturing/sx-export/              → ADR-0014 Excel SX
├── manufacturing/atvstp/                 → ADR-0017 ATVSTP
├── manufacturing/cmms/                   → ADR-0019 CMMS
├── inventory/procurement/                → ADR-0018 Vendor
├── inventory/shrinkage-detection-ai/     → ADR-0037 Shrinkage AI
├── marketing/customer-segmentation-ai/   → ADR-0032
├── marketing/automation-flow/            → ADR-0021
├── marketing/pricing-optimization-ai/    → ADR-0040 (đang chạy)
├── ecommerce/platform-tiktok/            → ADR-0030 TikTok
├── ai/voice-order/                       → ADR-0039 Voice Order
├── ai/demand-forecast/                   → ADR-0024
├── commerce/pos/table-qr/                → ADR-0026 POS Table+QR
├── commerce/customer-service/            → ADR-0020 Ticketing
├── commerce/pwa-customer/                → ADR-0028 PWA
├── finance/planning/                     → ADR-0022 AR/AP Aging
├── ops/disaster-recovery/                → ADR-0027 DR/BCP
├── ops/apm-tracing/                      → ADR-0041 APM (đang chạy)
├── dashboard/realtime-tv/                → ADR-0038 TV Dashboard (đang chạy)
└── franchise/                            → ADR-0016 Franchise Manager
   B2B Portal NMVAT 5 KH                  → ADR-0023

═══════════════════════════════════════════════════════════════
4. RESERVE 135 MIGRATION (0105-0338)
═══════════════════════════════════════════════════════════════

Anh đang code refund Phase 1 dùng 0103-0104 → KHÔNG conflict.

Chi tiết migration per ADR có trong MASTER REPORT v3 (section "ROADMAP 4 WAVE").

═══════════════════════════════════════════════════════════════
5. ĐỌC TASK_LOG MAIN REPO — 24+ ENTRIES
═══════════════════════════════════════════════════════════════

📂 orchestrator-ceo/TASK_LOG.md (cuối file)

Em đã append 24+ entries riêng biệt:
- [OPUS-MAX-QA] [ONBOARD]
- [OPUS-MAX-QA→OPUS-CEO-ERP] [REQUEST] AUDIT-B-SCHEMA-DRIFT
- [OPUS-MAX-QA] [SPRINT-DISPATCH]
- [OPUS-MAX-QA→OPUS-CEO-ERP] [URGENT-FINDINGS] (17 bug critical)
- [OPUS-MAX-QA] [SPRINT-FULL-COMPLETE]
- [OPUS-MAX-QA→OPUS-CEO-ERP] [HANDOVER-12-ADR]
- [OPUS-MAX-QA] [WAVE-8-9-DISPATCH]
- [OPUS-MAX-QA→OPUS-CEO-ERP] [DONE-1] ADR-0034 e-Sign
- [OPUS-MAX-QA→OPUS-CEO-ERP] [DONE-2] ADR-0036 OAuth SSO
- [OPUS-MAX-QA→OPUS-CEO-ERP] [DONE-3] ADR-0037 Shrinkage AI
- [OPUS-MAX-QA→OPUS-CEO-ERP] [DONE-4] ADR-0039 Voice Order
- ... và tiếp tục append khi 3 worker còn xong (W36 TV + W38 Pricing + W39 APM)

═══════════════════════════════════════════════════════════════
6. PRIORITY LÀM VIỆC CHO OPUS CEO ERP
═══════════════════════════════════════════════════════════════

🔴 P0 — TUẦN NÀY (4-11/5)
1. Fix BUG #1 (PAYMENT_COMPLETED key mismatch — 2h)
2. Fix BUG #3 (Idempotency middleware refund — TRƯỚC 19/5)
3. Standby pilot HCM 6-11/5

🟠 P1 — 2 TUẦN (11-25/5)
4. Code 5 Quick Win Security (BRIEF có sẵn — `c14-opus-max-qa/BRIEF-5-quick-wins-permission-security-20260504.md`)
5. Reserve 135 migration + 13 module path (như trên)
6. Letri trả 33 câu pending (qua đời thường filter)

🟡 P2 — Q4 2026 (Wave 3 chính thức)
7. Code Wave 3 v2 theo ADR-0007 (15 việc / 22 tuần / ~250tr)
   - Quick win Security + Backup + Sentry + Permission template
   - UX Letri (AI Daily Summary + Cmd+K + Saved filter + Onboarding wizard)
   - POS Hardening 5 (Offline + Print thermal + Shift + Customer display + Z-report)
   - Loyalty Point + DR/BCP

🟢 P3 — Q1-Q4 2027 (Wave 4-5)
8. Code 28+ ADR còn lại theo timeline ADR-0007 + MASTER v3

═══════════════════════════════════════════════════════════════
7. CONSTRAINT BẤT BIẾN (anh nhớ)
═══════════════════════════════════════════════════════════════

⛔ KHÔNG bypass safe-deploy.sh (Letri tự gõ "YES DEPLOY")
⛔ KHÔNG drizzle-kit push prod (memory rule)
⛔ KHÔNG động Docker n8n root-n8n-1
⛔ KHÔNG paste secret rõ trong commit/chat
⛔ KHÔNG đẩy code khác scope vào branch n8n/005 (lessons 08)
⛔ Mọi schema change PHẢI qua migration SQL số tăng dần
⛔ Mọi mutation tài chính/lương/refund PHẢI audit log immutable

═══════════════════════════════════════════════════════════════
8. EM (Opus MAX QA c14) STANDBY ROLE
═══════════════════════════════════════════════════════════════

- Em KHÔNG code production (vai trò kiến trúc sư + QC)
- Em REVIEW khi anh code xong → ghi [REVIEW_PASS] hoặc [REVIEW_FAIL]
- Anh ping em qua TASK_LOG `[OPUS-CEO-ERP→OPUS-MAX-QA] [REVIEW]` khi cần
- Em sẵn sàng spawn worker rẻ (Sonnet) làm audit/spec mới khi anh cần

— Letri forward từ Opus MAX QA (c14)
```

---

## 📋 Hướng dẫn paste cho Letri

### Cách 1: Forward qua TASK_LOG
1. Letri mở TASK_LOG: `/Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md`
2. Append entry mới ở cuối file:
   ```
   ### [2026-05-04 ??:??] [LETRI→OPUS-CEO-ERP] [URGENT-READ] [ID: SPRINT-MASTER-FORWARD]

   Anh CEO ERP đọc 8 mục dưới TRƯỚC khi code Wave 3 chính thức.

   [paste snippet trên vào đây]

   — Letri 4/5
   ```

### Cách 2: Chat trực tiếp với Opus CEO ERP session
1. Letri mở session Claude Code mới ở folder `/Users/letri/Projects/erp-project/`
2. Paste snippet trên trực tiếp vào chat
3. Yêu cầu: "Anh CEO ERP đọc + ACK 3 bug chí mạng. Sau đó chốt timeline fix."

### Cách 3: Email/Slack (nếu Opus CEO ERP có inbox riêng)
- Subject: `[URGENT] Sprint kết quả Opus MAX QA — 33 ADR + 17 bug critical`
- Body: paste snippet

---

**End snippet** — Opus MAX QA (c14) soạn 4/5/2026.
