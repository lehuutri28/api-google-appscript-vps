# Cập nhật kiến trúc 3/5/2026 — Opus CEO ERP session 1-3/5

> Bổ sung cho `01-current-state-audit.md` (Opus CRM 30/4) — liệt kê tất cả endpoint/module/component MỚI thêm trong session này để CEO sau nhìn 1 bản đồ thấy luôn.
>
> Owner: Opus CEO ERP | Ngày: 3/5/2026 | Status: Production (deployed 6 lần)

---

## 🆕 Tổng quan thay đổi 1-3/5

```mermaid
graph TB
  subgraph "BE — apps/api/src/modules"
    A1[auth/admin.guard.ts NEW]
    A2[auth/service-token.guard.ts NEW]
    A3[auth/auth.service.mintServiceToken+rotate NEW]
    A4[auth/auth.controller.+POST /service-token + /rotate NEW]
    A5[customers/public-customers.controller.ts NEW]
    A6[customers/customers.service.getAllocationStats NEW]
    A7[customers/customers.service.create+actor auto-assign NEW]
    A8[customer-crm/customer-crm.service.greetBirthday NEW]
    A9[orders/orders.service.create+promotionCode wire NEW]
    A10[orders/orders.service.findOne select+productId+branchId NEW]
    A11[orders/orders.service C9 race condition guard NEW]
    A12[promotions/promotions.service.incrementUsedCount NEW]
  end

  subgraph "FE — apps/web/src/app + components"
    F1[components/customer-allocation-report.tsx NEW]
    F2[components/birthday-widget.tsx NEW]
    F3[admin/customers/operations.tsx + report widget UPDATED]
    F4[admin/customers/page.tsx + filter chi nhánh UPDATED]
    F5[admin/customers/+id/page.tsx + tab Lịch sử 360° UPDATED]
    F6[admin/crm/page.tsx + birthday widget + filter branchId UPDATED]
    F7[pos/checkout + return wire API thật UPDATED]
    F8[pos/bill wire /orders/:id/receipt UPDATED]
    F9[pos/data-management+history+devices+combo bỏ mock UPDATED]
    F10[components/sidebar.tsx + menu Thiết lập KH UPDATED]
  end

  subgraph "DB — migrations apply prod"
    D1[0101_customer_branches_secret APPLIED 2/5]
    D2[0102_customer_timeline 24col APPLIED 2/5]
    D3[0103_refund_requests CHƯA tạo — TODO Phase 1]
  end

  A4 --> A3
  A5 --> A2
  F1 --> A6
  F2 --> A8
  F3 --> F1
  F6 --> F2
```

---

## 🔌 3 endpoint mới cho phache integration

```mermaid
sequenceDiagram
  autonumber
  participant Letri as Letri (admin)
  participant ERP as ERP /auth
  participant Phache as Phache web backend
  participant Public as ERP /public

  Note over Letri,ERP: 12/5 — cấp lần đầu
  Letri->>ERP: POST /auth/service-token<br/>{serviceUserId, label, ttlDays:30}<br/>(Bearer admin JWT, AdminGuard)
  ERP-->>Letri: {token, expiresAt, ttlDays:30}
  Letri->>Phache: scp .env (PHACHE_TOKEN)

  Note over Phache,Public: Hàng ngày — phache lookup KH
  Phache->>Public: GET /public/customers/lookup?phone=0901<br/>(Bearer phache token, ServiceTokenGuard)
  Public-->>Phache: {hits, data: [{id, fullName, phone, email, classification}]}
  Note right of Public: Ẩn 8 PII: notes, totalSpent,<br/>totalDebt, taxCode, companyName,<br/>birthday, school, address

  Note over Phache,ERP: 25 ngày sau — auto rotate
  Phache->>ERP: POST /auth/service-token/rotate<br/>{currentToken}
  ERP-->>Phache: {token mới TTL 30d, label cũ}
  Phache->>Phache: atomic write cache/jwt-current.txt
```

**Chống hacker:** rate limit 60/phút + ServiceTokenGuard verify `kind='service'` + script test 9 cảnh `scripts/test-phache-endpoints.sh`.

---

## 📊 Báo cáo phân bổ KH theo CN — flow

```mermaid
graph LR
  USER[Sếp/Letri] --> UI[/admin/customers/operations/]
  UI --> WIDGET[CustomerAllocationReport widget]
  WIDGET --> API[GET /customers/stats/allocation]
  API --> SVC[customers.service.getAllocationStats]
  SVC --> DB1[customers + customer_branches + branches]
  SVC --> RESPONSE{Stats}
  RESPONSE --> R1[totalCustomers]
  RESPONSE --> R2[unassignedCount + Pct]
  RESPONSE --> R3[branchStats[] count+pct each CN]
  RESPONSE --> R4[topUnassigned[8] by totalSpent]

  WIDGET --> BANNER1[Banner đỏ nếu unassigned > 50%]
  WIDGET --> BANNER2[Banner xanh INFO NMVAT — 5 KH B2B hợp lệ]
  WIDGET --> CARDS[6 stat cards: Chưa gán + 4CN + NMVAT]
  WIDGET --> BARS[Bar chart % phân bổ]
  WIDGET --> TABLE[Top 8 KH chưa gán có doanh thu]
```

NMVAT logic (Letri 3/5 đính chính): chỉ 5 KH hợp lệ — **PLHCM, PLHN, PLCT, PLDN, KH_AV**. KH khác KHÔNG gán NMVAT.

---

## 🎂 Birthday widget Phase A

```mermaid
graph TD
  USER[Sếp/NV CSKH] --> CRM[/admin/crm/]
  CRM --> WIDGET[BirthdayWidget]
  WIDGET --> API1[GET /customer-crm/birthdays-today]
  API1 --> SVC[getBirthdaysToday tenantId]
  SVC --> DB[customers + customer_timeline LEFT JOIN]
  DB --> RESPONSE[{id, fullName, phone, birthday, classification, greetedToday}]

  WIDGET --> ACTION1[Nút Copy → clipboard template lời chúc]
  ACTION1 --> TEMPLATE["🎂 Chúc {tên} sinh nhật vui...<br/>🍵 Mã BIRTHDAY-TRA giảm 5% trà<br/>📚 Mã BIRTHDAY-COURSE giảm 10% khoá học"]

  WIDGET --> ACTION2[Nút Gửi → modal chọn kênh Zalo/SMS/Email/Gặp]
  ACTION2 --> API2[POST /customer-crm/birthdays/:id/greet]
  API2 --> SVC2[greetBirthday: INSERT customer_timeline reference_type='birthday_greeting']

  PHASE_B[Phase B — defer 1 tuần sau pilot] -.cron 7h.-> AUTO[CEO C11 wire n8n workflow Zalo OA]
```

**Phase B cron 7h sáng auto-greeting:** đợi CEO C11 build n8n workflow + brief sẵn `2026-05-02-BRIEF-BIRTHDAY-AUTO-GREETING-CRON-ZALO.md`.

---

## 🛒 POS pilot HCM 6/5 — flow bán hàng

```mermaid
graph LR
  NV[NV CN HCM] --> POS_HOME[/pos/]
  POS_HOME --> DRINKS[/pos/drinks - đã wire DB ✅]
  POS_HOME --> MATERIALS[/pos/materials - đã wire ✅]
  POS_HOME --> COURSES[/pos/courses - đã wire ✅]

  DRINKS --> CHECKOUT[/pos/checkout]
  CHECKOUT --> VOUCHER[applyVoucher: GET /promotions/validate ✅]
  CHECKOUT --> CREATE[POST /orders → orders.service.create]
  CREATE --> RACE_GUARD[C9: WHERE quantity >= qty + throw nếu thiếu kho]
  CREATE --> PROMOTION_INC[promotions.incrementUsedCount nếu có promotionCode]
  CREATE --> AUTO_ASSIGN[customer_branches.INSERT nếu KH mới + NV CN tạo]
  CREATE --> BILL[/pos/bill?orderId=X]
  BILL --> RECEIPT[GET /orders/:id/receipt → BillData mapping]

  RETURN[/pos/return] --> SEARCH[GET /orders?search= debounce 300ms ✅]
  RETURN --> DETAIL[GET /orders/:id load items thật ✅]
  RETURN --> POST_REFUND[POST /returns ghi DB ✅]

  EMPTY[/pos/data-management,history,devices,combo<br/>BỎ mock 3/5 → empty state]
```

---

## 🏗 Cấu trúc folder mới session này

```
apps/api/src/modules/
├── auth/
│   ├── admin.guard.ts                     ⭐ NEW (chỉ scope='all')
│   ├── service-token.guard.ts             ⭐ NEW (kind='service')
│   ├── auth.service.ts                    ⭐ MODIFIED (+ mintServiceToken + rotateServiceToken)
│   ├── auth.controller.ts                 ⭐ MODIFIED (+ POST /service-token + /rotate)
│   ├── auth.module.ts                     ⭐ MODIFIED (+ provide AdminGuard + ServiceTokenGuard + export JwtModule)
│   └── branch-acl.service.ts              ⭐ MODIFIED (isAdminScope private→public + getUserContext)
├── customers/
│   ├── public-customers.controller.ts     ⭐ NEW (lookup chống PII leak)
│   ├── customers.service.ts               ⭐ MODIFIED (+ getAllocationStats + create+actor auto-assign)
│   ├── customers.controller.ts            ⭐ MODIFIED (+ Get stats/allocation + branchAcl context)
│   ├── customers.dto.ts                   ⭐ MODIFIED (+ CustomerQueryDto.unassigned)
│   └── customers.module.ts                ⭐ MODIFIED (+ PublicCustomersController + AuthModule import)
├── customer-crm/
│   ├── customer-crm.service.ts            ⭐ MODIFIED (getBirthdaysToday + greetedToday + greetBirthday)
│   └── customer-crm.controller.ts         ⭐ MODIFIED (+ POST /birthdays/:id/greet)
├── orders/
│   ├── orders.service.ts                  ⭐ MODIFIED (PromotionsService inject + C9 race + findOne+productId)
│   ├── orders.dto.ts                      ⭐ MODIFIED (+ CreateOrderDto.promotionCode)
│   └── orders.module.ts                   ⭐ MODIFIED (+ PromotionsModule import)
└── promotions/
    ├── promotions.service.ts              ⭐ MODIFIED (+ incrementUsedCount)
    └── promotions.module.ts               ⭐ MODIFIED (+ exports)

apps/web/src/components/
├── customer-allocation-report.tsx         ⭐ NEW
└── birthday-widget.tsx                    ⭐ NEW

apps/web/src/app/(dashboard)/
├── admin/
│   ├── crm/page.tsx                       ⭐ MODIFIED (+ BirthdayWidget + useDatabase + total từ data.total)
│   ├── customers/page.tsx                 ⭐ MODIFIED (+ filter chi nhánh useDatabase + dropdown unassigned)
│   ├── customers/[id]/page.tsx            ⭐ MODIFIED (+ tab "Lịch sử 360°" customer_timeline)
│   └── customers/operations/page.tsx      ⭐ MODIFIED (+ <CustomerAllocationReport>)
├── pos/checkout/page.tsx                  ⭐ MODIFIED (applyVoucher → API thật)
├── pos/return/page.tsx                    ⭐ MODIFIED (search/select/confirm wire API)
├── pos/bill/page.tsx                      ⭐ MODIFIED (wire /orders/:id/receipt)
└── pos/{data-management,history,devices,combo}/page.tsx  ⭐ MODIFIED (bỏ mock data, empty state)

DB migrations apply prod:
- 0101_customer_branches_secret.sql      ✅ APPLIED 2/5
- 0102_customer_timeline.sql             ✅ APPLIED 2/5
- 0103_refund_requests.sql               ❌ TODO Phase 1 (deadline 19/5)

Docs root erp-project (2 branch chưa push):
- chore/mandate-rule-luu-file-2026-05-02:
    + MANDATE-ALL-CEO-COMMUNICATE-LETRI.md (RULE LƯU FILE TỐI THƯỢNG)
    + ceos/HANDOVER-PROTOCOL.md (nhắc đọc 4 file rules)
    + lessons-learned/architecture/2026-05-02-07-md-files-violated-ia-naming.md
    + lessons-learned/architecture/2026-05-02-08-wrong-branch-naming-mixed-scope.md
    + audits/2026-05-02-test-acl-bypass-script.md
    + audits/2026-05-02-misplaced-md-files-bulk.md
    + seeds/import-customer-branches-from-xlsx.sql
    + seeds/2026-05-02-create-birthday-promotions.sql
    + seeds/2026-05-12-create-service-account-phache.sql
    + design/2026-05-02-customer-allocation-report-mockup.html
- feat/c12-webphache-onboarding-docs:
    + briefs/2026-05-02-BRIEF-CLAUDE-XLSX-PHAN-KH-THEO-TINH.md (NMVAT 5 KH)
    + briefs/2026-05-02-BRIEF-PHACHE-WEBSITE-REDESIGN-ERP.md
    + briefs/2026-05-02-BRIEF-PHACHE-SERVICE-ACCOUNT-JWT.md (cURL test sample)
    + briefs/2026-05-02-BRIEF-BIRTHDAY-AUTO-GREETING-CRON-ZALO.md
    + scripts/test-phache-endpoints.sh

Memory (~/.claude/.../memory/):
- project_nmvat_only_5_b2b_customers.md  ⭐ NEW
- MEMORY.md (index updated)
```

---

## 📈 Đánh giá hệ thống sau session

### ✅ Điểm cộng
- ACL 3 lớp (scope/branch/manager) hoạt động + admin scope='all' bypass đã fix
- POS pilot ready: voucher + return + tab Lịch sử + auto-assign + báo cáo phân bổ
- Phache integration: code xong endpoint + spec + script test
- Documentation: handover đầy đủ + rule lưu file + 2 lessons-learned
- 6 lần deploy thành công không downtime

### ⚠️ Điểm trừ
- Branch `n8n/005` chứa lẫn n8n + ACL + CRM + POS + service-token (lessons 08)
- Refund Phase 1 chưa code (deadline 19/5 — CEO mới làm)
- 5 POS page (`data-management`, `history`, `devices`, `combo`) còn empty state, chưa wire BE thật
- Phache backfill 14.756 KH theo tỉnh — đang chờ Letri trả file xlsx
- 22+ file CEO khác đặt sai chỗ (audit MD bulk) — Wave 2 migrate sau pilot
- Birthday Phase B (cron 7h Zalo OA auto) chưa start — đợi CEO C11

### 🎯 Roadmap CEO kế thừa (theo deadline)

| Deadline | Việc | Người |
|----------|------|-------|
| 6/5 | Pilot HCM go-live | Letri + 2 NV |
| 6-11/5 | Soak | Letri smoke + báo bug |
| 12/5 | Cấp JWT phache (SQL apply + mint) | CEO mới + Letri SSH |
| 12/5+ | Update SQL seed phache thêm 3 perm `customer_lms.*` | CEO mới |
| 13-18/5 | Code refund_requests Phase 1 | CEO mới |
| 19/5 | Deploy refund Phase 1 | CEO mới + Letri YES DEPLOY |
| Hàng tuần | CEO mới scan TASK_LOG → reply CEO khác | CEO mới |
| Sau 11/5 | Migrate 22+ MD đặt sai chỗ (Wave 2) | CEO mới |

---

## 🔗 Reference

- HANDOVER này: `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-CEO-ERP-20260503-EOD.md`
- Audit Opus CRM trước: `docs/architecture/01-current-state-audit.md`
- 2 lessons-learned em ghi: `docs/lessons-learned/architecture/2026-05-02-07-md-files-violated-ia-naming.md` + `2026-05-02-08-wrong-branch-naming-mixed-scope.md`
- Memory NMVAT: `~/.claude/projects/.../memory/project_nmvat_only_5_b2b_customers.md`
- 5 brief: `orchestrator-ceo/briefs/2026-05-02-BRIEF-*.md`
- IA: `INFORMATION-ARCHITECTURE.md`
