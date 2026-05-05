# 🗺 Sơ đồ tổng hệ thống erp.wecha.vn — snapshot 4/5/2026

> **Vẽ bởi**: OPUS-MAX-QA (c14) — kiến trúc sư + QC
> **Cập nhật**: 4/5/2026 (post 6 lần deploy 3/5)
> **Phiên bản**: v3.5 (gồm CRM ACL Day 2 + JWT phache + chuẩn bị Refund Phase 1 + C13 Apps Script product line)
> **Loại file**: architecture snapshot (IA Section B — `docs/architecture/YYYY-MM-DD-<topic>.md`)

---

## 1️⃣ ĐỜI THƯỜNG — Đọc cho Letri (chủ doanh nghiệp)

```
                            ☁ INTERNET (khách hàng + nhân viên)
                                       │
                                       ▼
                         ┌──────────────────────────┐
                         │  Cloudflare (chống DDoS) │   ← lá chắn ngoài cùng
                         └────────────┬─────────────┘
                                      │
                         ┌────────────▼─────────────┐
                         │  Caddy (phát HTTPS tự    │   ← bảo vệ + phân luồng
                         │   động + giới hạn lượt)  │
                         └────────────┬─────────────┘
                                      │
                ┌─────────────────────┼─────────────────────┐
                │                     │                     │
                ▼                     ▼                     ▼
         ╔═════════════╗       ╔═════════════╗       ╔═════════════╗
         ║  Web nhân   ║       ║  API kho dữ  ║       ║  phache.    ║
         ║   viên      ║◀─────▶║  liệu        ║◀─────▶║  com.vn     ║
         ║ (port 3000) ║       ║  (port 4000) ║  JWT  ║  (web KH)   ║
         ╚══════╤══════╝       ╚══════╤══════╝       ╚═════════════╝
                │                     │
                │           ┌─────────┴─────────┬───────────┐
                ▼           ▼                   ▼           ▼
            (browser)   ┌──────┐            ┌──────┐    ┌──────┐
                        │ Sổ   │            │ Bộ   │    │ Tự    │
                        │ kế   │            │ nhớ  │    │ động  │
                        │ toán │            │ tạm  │    │ (n8n) │
                        │Postgr│            │Redis │    │       │
                        └──────┘            └──────┘    └───┬───┘
                                                            │
                       ┌────────────────────────────────────┴───────────────────┐
                       │                                                        │
                       ▼                                                        ▼
              9 CỔNG NỐI BÊN NGOÀI                            CHATBOT KH/NV
              ────────────────────                             ──────────────
              💳 VNPay + MoMo (KH trả tiền)                  🤖 Zalo OA (live)
              🛒 Shopee + Lazada + Tiki (đơn online)         🤖 Facebook (live)
              🚚 GHN + GHTK + J&T + Viettel Post (giao)     🤖 RAG sản phẩm (sẵn sàng)
              📄 MISA meInvoice (HĐĐT, đang nửa)             🤖 Chatbot nhân viên (live)
              💰 MISA AMIS (kế toán, ổn)                     🤖 HRM chatbot (live)
              👁 Gemini Vision (AI nhìn ảnh)
```

**Đọc sơ đồ trên 30 giây:**
- Khách + NV mở web → Cloudflare chặn xấu → Caddy bảo vệ → vào Web/API
- API đọc/ghi vào kho dữ liệu Postgres + nhớ tạm Redis + đẩy việc tự động cho n8n
- 9 cổng nối ngoài cho thanh toán/đơn/giao/hoá đơn/AI
- 5 chatbot tự động (3 live + 2 sẵn sàng)

---

## 2️⃣ 5 LAYER (tầng) HỆ THỐNG — chuẩn Letri 20/4

```
┌───────────────────────────────────────────────────────────────────┐
│ LAYER 1: OBSIDIAN (Suy nghĩ)                                       │
│ → Letri ghi chú + chiến lược (Mac local, không vào ERP)            │
│ → Không thực thi, chỉ tư duy                                       │
└──────────────────────────────┬────────────────────────────────────┘
                               │ ý tưởng → validate
                               ▼
┌───────────────────────────────────────────────────────────────────┐
│ LAYER 2: WIKI (Kiến thức xác minh)                                 │
│ → SOP + quy trình + Recipe — `/admin/wiki` trong ERP               │
│ → Wiki overrides all khi có conflict                               │
│ → Status: tab Tổng Quan ✅, tab Bảng DB ✅, KB thật ❌ (hardcode)   │
└──────────────────────────────┬────────────────────────────────────┘
                               │ knowledge → quyết
                               ▼
┌───────────────────────────────────────────────────────────────────┐
│ LAYER 3: AI DECISION (11 CEO orchestrator)                         │
│ → Opus orchestrator + 11 CEO con (C1-C12) + Opus MAX QA (c13)      │
│ → 3 tier worker: LM Studio (free) / Antigravity / Claude Code      │
│ → Quyết định, KHÔNG tự thực thi (qua validation)                   │
└──────────────────────────────┬────────────────────────────────────┘
                               │ decision → automate
                               ▼
┌───────────────────────────────────────────────────────────────────┐
│ LAYER 4: N8N AUTOMATION (15 workflows)                             │
│ → Container `root-n8n-1` port 5678                                 │
│ → CHATBOT (Zalo/FB) + SYNC (orders/inventory) + REPORT (daily)     │
│ → ALERT (low stock 6h) + WEBHOOK (VNPay/MoMo IPN)                  │
│ → ⛔ TUYỆT ĐỐI KHÔNG động Docker container (memory rule 58)         │
└──────────────────────────────┬────────────────────────────────────┘
                               │ workflow → execute
                               ▼
┌───────────────────────────────────────────────────────────────────┐
│ LAYER 5: ERP SYSTEM (Thực thi nghiệp vụ thực tế)                  │
│ → 71 module NestJS / 11 bounded contexts / 102 migration / 14756 KH│
│ → API NestJS port 4000 + Web Next.js port 3000                     │
│ → Postgres 16 + Redis 7 + pgvector 0.7 (RAG)                       │
└───────────────────────────────────────────────────────────────────┘

WORKPLACE (cross-cutting): Chatbot NV + Wiki + Calendar + Approval n8n + Tasks
→ Action liên quan người → Workplace TRƯỚC → ERP SAU
→ Action thuần data → ERP trực tiếp
```

---

## 3️⃣ BOUNDED CONTEXTS — 11 nhóm × 71 module (verified 4/5)

```mermaid
graph TB
    subgraph CORE["🔐 _core (11 module)"]
        AUTH[auth + service-token]
        RBAC[roles + permissions]
        TENANT[tenants + companies + branches]
        USER[users + databases]
        MEDIA[media + dms]
        WIKI[wiki + reports + redis]
    end

    subgraph PLATFORM["⚙️ _platform"]
        AUDIT[audit_logs append-only]
        NOTIF[notifications]
    end

    subgraph COMMERCE["🛍 commerce (7 module)"]
        ORDERS[orders]
        POS[pos ⭐ 5 page live]
        PAY[payments + payment-gateway + payment-requests]
        SHIP[shipments]
        SALES[sales-channels]
    end

    subgraph INVENTORY["📦 inventory (7 module)"]
        INV[inventory + inventory-rules + inventory-sync]
        STOCK[stock-audits + stock-documents + stock-transfers]
        WIP[wip-inventory]
    end

    subgraph MFG["🏭 manufacturing (8 module) — NMVAT only"]
        MAN[manufacturing + manufacturing-cost + warehouse + stock]
        MRP[mrp + production-schedule]
        RND[rnd-formulas + sops]
        SECRET[🔒 factory_secret 4 lớp defense]
    end

    subgraph HR["👥 hr (12 module)"]
        EMP[hr-employees + hr-departments]
        ATT[hr-attendance + hr-daily-work]
        PERF[hr-kpi + hr-okr + hr-rewards + hr-competency]
        PAY2[hr-payroll + hr-salary]
        WORK[hr-tasks + hr-work-system]
    end

    subgraph ECOM["🌐 ecommerce (4 module)"]
        SHOPEE[platform-shopee]
        LAZADA[platform-lazada]
        TIKI[platform-tiki]
        ONLINE[online-orders]
    end

    subgraph LMS["🎓 lms (3 module)"]
        LMS_CORE[lms]
        COURSES[courses + course_schedules]
        CUST_LMS[customer-lms ⭐ phache wire]
    end

    subgraph MARKET["📣 marketing (4 module)"]
        CAMPAIGN[campaigns]
        PROMO[promotions ⭐ BIRTHDAY-TRA + BIRTHDAY-COURSE]
        CRM[customer-crm + customer-segments]
    end

    subgraph AI_NS["🤖 ai/automation (5 module)"]
        CHAT[chatbot]
        CHAT_HRM[chatbot-hrm]
        RAG[chatbot-rag ⚠️ Gemini+Qdrant ready]
        KNOW[knowledge]
        N8N_WH[n8n-webhooks]
    end

    AUTH --> RBAC
    AUTH --> TENANT
    POS --> ORDERS
    POS --> PAY
    POS --> INV
    ORDERS --> SHIP
    MAN --> WIP
    MRP --> MAN
    LMS_CORE --> COURSES
    COURSES --> CUST_LMS
    CRM --> CAMPAIGN
    CRM --> PROMO

    style SECRET fill:#ff6b6b,color:#fff
    style POS fill:#4CAF50,color:#fff
    style CUST_LMS fill:#D4A373,color:#fff
    style PROMO fill:#D4A373,color:#fff
    style RAG fill:#ffd93d
```

**Hot spot tuần này (4-19/5):**
- ⭐ `customer-lms.refunds` + `course_deposits` + `refund_requests` (Opus ERP đang code Phase 1)
- ⭐ `auth/service-token` + `/public/customers/lookup` (JWT phache 4 perm mới deploy 12/5)
- ⭐ POS 5 page bỏ mock (3/5 done) + Birthday widget (3/5 done)

---

## 4️⃣ DATA HIERARCHY — Tenant → Company → DB → Branch → Warehouse → Product

```
┌─────────────────────────────────────────────────────────────────────┐
│ TENANT: Vua An Toàn (2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f)          │
│ MST: 0313334177 — Bà Điểm, TP.HCM                                    │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  1 Company      │
                    │ (CTY VUA AN     │
                    │  TOÀN TNHH)     │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┬──────────────┬──────────────┐
              ▼              ▼              ▼              ▼              ▼
        ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
        │ NMVAT 🏭 │   │ HCM 🏪   │   │  HN 🏪   │   │  DN 🏪   │   │  CT 🏪   │
        │ Nhà máy  │   │ Chi nhánh│   │ Chi nhánh│   │ Chi nhánh│   │ Chi nhánh│
        │ B2B 5 KH │   │ HCM      │   │ Hà Nội   │   │ Đà Nẵng  │   │ Cần Thơ  │
        │ ⭐⭐⭐    │   │          │   │          │   │          │   │          │
        └────┬─────┘   └────┬─────┘   └────┬─────┘   └────┬─────┘   └────┬─────┘
             │              │              │              │              │
        ┌────┴────┐    ┌────┴────┐    ┌────┴────┐    ┌────┴────┐    ┌────┴────┐
        │ KHO SX  │    │ KHO bán │    │ KHO bán │    │ KHO bán │    │ KHO bán │
        │ 🔒 NL bí│    │ + LMS   │    │ + LMS   │    │ + LMS   │    │ + LMS   │
        │ mật, NV │    │ training│    │         │    │         │    │         │
        │ CN khác │    │         │    │         │    │         │    │         │
        │ KHÔNG   │    │         │    │         │    │         │    │         │
        │ thấy    │    │         │    │         │    │         │    │         │
        └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘

NMVAT 5 KH B2B HỢP LỆ (Letri 3/5 chốt — memory rule ⭐⭐⭐):
  1. PLHCM (Passion Link HCM)
  2. PLHN  (Passion Link HN)
  3. PLCT  (Passion Link CT)
  4. PLDN  (Passion Link DN)
  5. KH_AV (Khách Anh Việt)
```

**14.756 KH** chưa backfill `customer_branches` theo tỉnh — chờ Letri trả file Excel.

---

## 5️⃣ CRM ACL DAY 2 (deploy 3/5) — sơ đồ 3 lớp phân quyền

```
                         REQUEST: GET /api/customers
                                    │
                                    ▼
              ┌─────────────────────────────────────┐
              │ LỚP 1: JWT Guard (Auth)             │
              │ → Verify JWT token + extract user   │
              │ → Reject 401 nếu không có token     │
              └─────────────────────┬───────────────┘
                                    │
                                    ▼
              ┌─────────────────────────────────────┐
              │ LỚP 2: Permissions Guard (RBAC)     │
              │ → Check role có `customers.view`    │
              │ → Reject 403 nếu thiếu              │
              └─────────────────────┬───────────────┘
                                    │
                                    ▼
              ┌─────────────────────────────────────┐
              │ LỚP 3: Branch Filter (Service)      │
              │ → IF user.scope='all' (admin):      │
              │     SELECT WHERE tenant_id = X      │
              │   IF user.scope='branch' (NV):      │
              │     JOIN customer_branches          │
              │     WHERE cb.branch_id IN user_brs  │
              │ → KH "Chưa gán" → chỉ admin thấy    │
              └─────────────────────┬───────────────┘
                                    │
                                    ▼
              ┌─────────────────────────────────────┐
              │ Postgres + RLS (chưa bật, Wave 3)   │
              │ → Defense lớp 4 sẽ thêm sau         │
              └─────────────────────────────────────┘

Frontend filter (mới 3/5):
  Header dropdown "📍 Tất cả CN / ⚠ Chưa gán / từng CN"
  → BE param `?branchId=...` hoặc `?unassigned=1`
  → KH Letri báo trưa 4/5 đã fix commit f78c325
```

---

## 6️⃣ JWT PHACHE (mint 3/5, cấp 12/5) — Service token integration

```
                       phache.com.vn (web khách hàng)
                                  │
                                  │ HTTPS + JWT service token
                                  ▼
       ┌────────────────────────────────────────────────┐
       │ ServiceTokenGuard (apps/api/src/modules/auth/) │
       │ → Verify token kind='service'                  │
       │ → Check label, mintedBy, expiresAt             │
       │ → Inject permissions vào request               │
       └────────────────┬───────────────────────────────┘
                        │
       ┌────────────────┴────────────────┐
       │                                 │
       ▼                                 ▼
┌──────────────────────┐   ┌──────────────────────────┐
│ /public/customers/   │   │ /admin/customer-lms/*    │
│ lookup               │   │ (18 module có sẵn)       │
│ → Filter 8 PII       │   │                          │
│ → Search by phone    │   │ → courses.read           │
│ → KHÔNG leak email/  │   │ → cohorts.read           │
│   address/birthday   │   │ → enrollments.create     │
└──────────────────────┘   │ → deposits.create  (mới) │
                           │ → refunds.create   (mới) │
                           └──────────────────────────┘

7 perm phache JWT (4 mới Letri chốt 4/5):
  ✓ customers.view
  ✓ customer_crm.interactions.write
  ✓ courses.available.read
  ⭐ customer_lms.courses.read       (mới)
  ⭐ customer_lms.cohorts.read       (mới)
  ⭐ customer_lms.enrollments.create (mới)
  ⭐ customer_lms.deposits.create    (mới — gắn với refund Phase 1)
  ⭐ customer_lms.refunds.create     (mới — gắn với refund Phase 1)

Endpoint mint + rotate:
  POST /auth/service-token        (AdminGuard, mint TTL 1-365d)
  POST /auth/service-token/rotate (phache tự rotate)
```

---

## 7️⃣ REFUND PHASE 1 (deploy 12-19/5) — workflow đặt cọc + hoàn cọc

```
KHÁCH HÀNG                phache.com.vn              ERP API                  ADMIN/CSKH
    │                          │                         │                         │
    │ 1. Bấm "Đặt cọc 500k"    │                         │                         │
    │─────────────────────────▶│                         │                         │
    │                          │ 2. POST /customer-lms/  │                         │
    │                          │    deposits/create      │                         │
    │                          │ (ServiceToken phache)   │                         │
    │                          │────────────────────────▶│                         │
    │                          │                         │ 3. INSERT course_       │
    │                          │                         │    deposits             │
    │                          │                         │    status='pending'     │
    │                          │                         │ 4. Sinh QR VietQR       │
    │                          │                         │    qua qr-payment       │
    │                          │   {qrUrl, depositId}    │                         │
    │                          │◀────────────────────────│                         │
    │   [QR code hiện]         │                         │                         │
    │◀─────────────────────────│                         │                         │
    │                          │                         │                         │
    │ 5. Quét QR + chuyển 500k │                         │                         │
    │     vào TK Vua An Toàn   │                         │                         │
    │                          │                         │                         │
    │                          │                         │ 6. n8n WF-15 Payment   │
    │                          │                         │    IPN Webhook nhận   │
    │                          │                         │    UPDATE status=      │
    │                          │                         │    'paid' + ts         │
    │                          │                         │                         │
    │ === Sau khi khách đổi ý + muốn rút === │                         │
    │                          │                         │                         │
    │ 7. Bấm "Yêu cầu hoàn"   │                         │                         │
    │─────────────────────────▶│                         │                         │
    │                          │ 8. POST /customer-lms/  │                         │
    │                          │    refunds/request      │                         │
    │                          │────────────────────────▶│                         │
    │                          │                         │ 9. INSERT refund_      │
    │                          │                         │    requests             │
    │                          │                         │    status='pending'     │
    │                          │                         │ 10. Notify CSKH        │
    │                          │                         │     (Zalo/email)        │
    │                          │                         │────────────────────────▶│
    │                          │                         │                         │ 11. Mở /admin/
    │                          │                         │                         │   customer-lms/
    │                          │                         │                         │   refunds
    │                          │                         │                         │
    │                          │                         │ 12. POST /:id/approve  │
    │                          │                         │◀────────────────────────│
    │                          │                         │ 13. UPDATE status=     │
    │                          │                         │    'approved'           │
    │                          │                         │    + audit_log          │
    │                          │                         │                         │
    │                          │  === NV CHUYỂN TIỀN TAY (Phase 1) ===  │
    │                          │                         │                         │ 14. Internet
    │                          │                         │                         │   Banking
    │                          │                         │                         │   chuyển TK
    │                          │                         │                         │   khách
    │                          │                         │ 15. POST /:id/mark-    │
    │                          │                         │    refunded             │
    │                          │                         │    + upload bill ảnh    │
    │                          │                         │◀────────────────────────│
    │                          │                         │ 16. UPDATE status=     │
    │                          │                         │    'refunded' + ts +    │
    │                          │                         │    refund_proof_url     │
    │                          │                         │ 17. Notify khách       │
    │ 18. Email + Zalo         │                         │     (Zalo/email)        │
    │     "Đã hoàn 500k"      │                         │                         │
    │◀─────────────────────────────────────────────────────                        │

PHASE 2 (defer 1 tháng): bước 14-15 thay bằng auto VNPay/MoMo refund API
```

---

## 8️⃣ 11 CEO ORCHESTRATOR — chuỗi điều phối

```
                              👤 LETRI (chủ DN, không code)
                                       │
                                       │ 1 cầu nối DUY NHẤT
                                       ▼
                          ┌───────────────────────────┐
                          │  OPUS CEO ORCHESTRATOR    │
                          │  (filter + dịch 2 chiều)  │
                          └────────────┬──────────────┘
                                       │
            ┌──────────┬───────────────┼───────────────┬──────────┐
            ▼          ▼               ▼               ▼          ▼
       ┌────────┐  ┌────────┐    ┌─────────┐    ┌────────┐  ┌────────┐
       │ C1     │  │ C3 AI  │    │ C8 QA   │    │ C9 UX/ │  │ C11    │
       │Commerce│  │chatbot │    │test+QA  │    │ UI ⭐   │  │ N8N    │
       └────────┘  └────────┘    └─────────┘    └────────┘  └────────┘

       ┌────────┐  ┌────────┐    ┌─────────┐    ┌────────┐  ┌────────┐
       │ C4     │  │ C5     │    │ C6      │    │ C7     │  │ C12    │
       │Finance │  │People+ │    │Platform │    │Knowledge│  │Phache  │
       │        │  │ Eco-   │    │         │    │         │  │ web    │
       │        │  │ system │    │         │    │         │  │        │
       └────────┘  └────────┘    └─────────┘    └────────┘  └────────┘

       ┌────────┐  ┌──────────────┐         ┌──────────────────────┐
       │ C10    │  │ ⭐ C13       │         │ ⭐ OPUS CEO ERP      │
       │Manufac.│  │ Apps Script  │         │ (active, code refund)│
       │        │  │ lifetime     │         │                      │
       │        │  │ 250-790k     │         │                      │
       │        │  │ (gift PA-A   │         │                      │
       │        │  │  + sale học  │         │                      │
       │        │  │  viên nhỏ)   │         │                      │
       └────────┘  └──────────────┘         └──────────────────────┘

       ┌──────────────────────────────────┐
       │ ⭐ OPUS MAX QA (c14) — em        │
       │ kiến trúc sư + QC, ngang OPUS    │
       │ CEO ERP, không code production   │
       └──────────────────────────────────┘

WORKER STACK 3 TIER:
  Tier 0: LM Studio local (free, classify/format)
  Tier 1: Antigravity (Gemini/Claude free, output text)
  Tier 2: Claude Code (Opus/Sonnet/Haiku, code+SSH+Bash)

Tổng: 13 CEO + ~10 worker pool song song
```

---

## 9️⃣ 15 N8N WORKFLOWS — automation snapshot

```
┌────┬──────────────────────────────┬──────────┬─────────────────────┐
│ #  │ Workflow                      │ Trigger  │ Mục đích đời thường │
├────┼──────────────────────────────┼──────────┼─────────────────────┤
│ 01 │ Low Stock Alert              │ Cron 6h  │ Cảnh báo tồn thấp  │
│ 02 │ POS Inventory Sync           │ Cron     │ Đồng bộ kho POS    │
│ 03 │ Transfer Approval            │ Manual   │ Phê duyệt chuyển kho│
│ 04 │ Daily Revenue Report         │ Cron     │ Báo doanh thu cuối ngày│
│ 05 │ Employee Onboarding          │ Manual   │ Onboard NV mới     │
│ 06 │ Product Sync TCT→Branches    │ Cron     │ Đồng bộ SP từ TCT  │
│ 07 │ Pending Orders Alert         │ Cron     │ Cảnh báo đơn chờ   │
│ 08 │ Ticket Triage Daemon         │ Cron     │ Phân loại ticket   │
│ 15 │ Payment IPN Webhook          │ Webhook  │ Nhận callback VNPay/MoMo│
│ 35 │ FB Tư vấn khoá học (đang dev) │ Webhook  │ Chatbot tư vấn FB  │
│ 37 │ FB Get Page Token            │ Webhook  │ Lấy token FB Page  │
│ 38 │ FB Comment Auto Reply        │ Webhook  │ Reply comment FB   │
│ 39 │ Zalo Token Reconcile         │ Manual   │ Refresh Zalo token │
│ 40 │ Zalo OA AI Phân tích (v1+v2) │ Webhook  │ AI đọc chat Zalo   │
│ 41 │ Zalo Chat History Helper     │ Webhook  │ Lưu lịch sử chat   │
└────┴──────────────────────────────┴──────────┴─────────────────────┘

⚠️ Container `root-n8n-1` port 5678 — TUYỆT ĐỐI KHÔNG động Docker
   (memory rule 58 — webhook FB+Zalo+sàn TMĐT có in-flight state)

Backlog n8n:
  • CPOS-V4 Telegram alert (C11 dev)
  • Birthday cron 7h sáng (Phase B sau pilot HCM)
```

---

## 🔟 INTEGRATIONS — 9 cổng external + 3 sắp ra

| Loại | Provider | Status | File ref | Note |
|------|----------|--------|----------|------|
| 💳 Payment | VNPay | ✅ Production | `payments/vnpay.service.ts` | + IPN qua n8n WF-15 |
| 💳 Payment | MoMo | ✅ Production | `payments/momo.service.ts` | + IPN qua n8n WF-15 |
| 🛒 Marketplace | Shopee | ✅ Production | `platform-shopee/` | Sync orders + inventory |
| 🛒 Marketplace | Lazada | ✅ Production | `platform-lazada/` | Sync orders |
| 🛒 Marketplace | Tiki | ✅ Production | `platform-tiki/` | Sync + webhook |
| 🚚 Shipping | GHN | ✅ Production | `shipping-adapters/ghn.adapter.ts` | |
| 🚚 Shipping | GHTK | ✅ Production | `shipping-adapters/ghtk.adapter.ts` | |
| 🚚 Shipping | J&T | ✅ Production | `shipping-adapters/jt.adapter.ts` | |
| 🚚 Shipping | Viettel Post | ✅ Production | `shipping-adapters/viettelpost.adapter.ts` | |
| 📄 E-Invoice | MISA meInvoice | ⚠️ Partial | `einvoice/` | Framework ready, API mock |
| 💰 Accounting | MISA AMIS | ✅ Production | (external sync) | TT 99/2025 chuẩn |
| 💬 Chat | Zalo OA | ✅ Production | `conversation-tracking/` + 3 n8n WF | |
| 🤖 AI Vision | Gemini 2.5 Flash | ✅ Production | (Vision API) | OCR ảnh hoá đơn |
| 🤖 AI RAG | Gemini Embedding + Qdrant | ⚠️ Ready | `chatbot-rag.service.ts` | Chưa bật prod flag |
| ☁ Storage | Cloudflare R2 | 📅 Wave 3 | (chưa migrate) | Local FS hiện tại |
| 🔐 Secrets | Doppler | 📅 Wave 3 | (chưa migrate) | `.env` plain hiện tại |
| 📊 Monitoring | Sentry + Grafana + Loki | 📅 Wave 3 | (chưa setup) | |

---

## 1️⃣0️⃣a MISA AMIS INTEGRATION ⭐⭐⭐⭐ (Letri cảnh báo 4/5)

```
┌──────────────────────────────────────────────────────────────────────┐
│ FLOW: ERP → MISA AMIS → Khai thuế nhà nước                            │
└──────────────────────────────────────────────────────────────────────┘

   ERP (Postgres)              EXPORT EXCEL                MISA AMIS
   ─────────────               ─────────────                ─────────
   ┌──────────┐               ┌──────────────┐             ┌──────────┐
   │ orders   │               │ Mapping cột   │             │ Sổ cái   │
   │ payments │ ─────────▶    │ ERP → MISA    │ ──────────▶ │ Sổ chi   │
   │ invoices │               │ (CHUẨN TT99)  │             │ tiết     │
   │ payroll  │               │ ⭐⭐⭐⭐ ĐÚNG  │             │ Bảng cân │
   │ cashbook │               │   100% CỘT    │             │ đối      │
   │ inventory│               └──────────────┘             └────┬─────┘
   └──────────┘                                                  │
                                                                 │
                                                                 ▼
                                                       ┌────────────────┐
                                                       │ KHAI THUẾ      │
                                                       │ • VAT          │
                                                       │ • TNDN         │
                                                       │ • TNCN         │
                                                       │ • Báo cáo NN   │
                                                       └────────────────┘

⚠️ CẢNH BÁO TỐI THƯỢNG (Letri 4/5):
   • Sai 1 cột Excel → sổ MISA lệch → khai thuế sai → PHẠT 1.5-3x
   • Sai mã TK kế toán (TK 111/112/131/331...) theo TT 99/2025
   • Sai cờ chiu_thue=TRUE → tính DT thuế sai (memory rule riêng)
   • Sai định dạng số/ngày locale VN → MISA parse fail

ĐỐI CHIẾU 2 CHIỀU:
   ERP nội bộ ↔ MISA AMIS chính thức
   • Nếu lệch → audit lệch ở đâu (ERP sai? Excel sai? MISA sai?)
   • Kế toán review hàng kỳ (tuần/tháng/quý)

LIÊN QUAN:
   • Memory: project_misa_amis_excel_export_critical (⭐⭐⭐⭐)
   • Memory: project_thu_phai_phan_loai_chiu_thue (cờ chiu_thue)
   • Skill: .claude/skills/accounting-tt99/SKILL.md
   • Reference: reference_misa_pattern_company_data
```

---

## 1️⃣0️⃣b 2 WEBSITE EXTERNAL → SYNC VỀ ERP

```
   WEBSITE KHÁCH HÀNG                                    ERP (SoT)
   ──────────────────                                    ──────────

   ┌────────────────────────┐                          ┌──────────┐
   │ phache.com.vn          │                          │          │
   │ (C12 webphache)        │ ─── JWT service ──────▶  │          │
   │ • Đăng ký khoá học     │     token (deploy 12/5)  │          │
   │ • Đặt cọc 500k (19/5)  │                          │          │
   │ • Yêu cầu hoàn cọc     │                          │  ERP     │
   │ • Tương tác CRM 360°   │                          │  Postgres│
   └────────────────────────┘                          │  pos_db  │
                                                       │          │
   ┌────────────────────────┐                          │  • orders│
   │ nguyenlieuantoan.com   │ ◀── 2 CHIỀU ──────────▶ │  • custo │
   │ (C15 — chốt 4/5) ✅    │     JWT + HMAC + 5 lớp   │  • payme │
   │ • Tech: WordPress       │     defense (Zero Trust) │  • shipm │
   │ • Bán NL Vua An Toàn   │     ADR-0006              │  • promo │
   │ • B2C + B2B            │                          │  • inven │
   │ • Pricing 4-tier       │     WP → ERP: orders +   │          │
   │   PA-A/B/C/D           │       customer dedup     │          │
   │ • Vận chuyển GHN/GHTK  │       (phone-first)      │          │
   │ • Thanh toán VNPay/MoMo│     ERP → WP: catalog +  │          │
   │ • API ERP: ❌ xây mới  │       in-stock yes/no +  │          │
   │ • Plugin WP: custom    │       order status       │          │
   │   (KHÔNG plugin chợ)   │                          │          │
   └────────────────────────┘                          └──────────┘

✅ ĐÃ CHỐT (Letri 4/5/2026 17:50) — xem ADR-0006:
   1. Tech stack: WordPress ✅
   2. API ERP: chưa có → xây mới module `_platform/web-sync/`
   3. JWT service token: reuse pattern C12 webphache (scope hẹp + TTL 30d)
   4. CEO: tạo C15 mới (KHÔNG merge C12) → handover INIT 4/5
   5. Sync: 2 chiều với 5 lớp defense (Zero Trust)
   6. KH dedup: phone-first matching (chống rác data)
   7. Plugin WP: custom build (KHÔNG plugin public — supply chain risk)

✅ 2 CÂU CRITICAL — CHỐT 2026-05-03 ("em làm hết"):
   • D8.1: Claude Code (Opus điều phối + Sonnet/Haiku worker) — KHÔNG thuê ngoài
   • D8.2: Giữ WordPress V1 — migrate Next.js (nếu cần) là ADR riêng sau

📋 PRIORITY: DEFER sau Wave 2 (sau pilot HCM 11/5 + refund Phase 1 deploy 19/5).
   Effort: 3-4 tuần khi C15 onboard.
```

---

## 1️⃣0️⃣d LƯƠNG 3P + COMPLIANCE BLLĐ 2019 ⭐⭐⭐⭐ (Letri cảnh báo 4/5)

```
┌──────────────────────────────────────────────────────────────────┐
│ HỆ THỐNG LƯƠNG 3P (Position + Person + Performance)               │
│ Phải XÂY CHUẨN — sai pháp luật = phạt 5-150tr + NV kiện           │
└──────────────────────────────────────────────────────────────────┘

CÔNG THỨC:
  TỔNG LƯƠNG = P1 + P2 + P3 + PHỤ CẤP + THƯỞNG − BHXH/BHYT/BHTN/TNCN

  P1 (Position)   ← bậc lương vị trí (cố định theo job grading)
  P2 (Person)     ← năng lực cá nhân (kinh nghiệm + chứng chỉ + kỹ năng)
  P3 (Performance)← hiệu suất KPI/OKR mỗi kỳ (% target × base)

╔════════════════════════════════════════╗
║ MODULE ERP HIỆN CÓ vs GAP 3P           ║
╠════════════════════════════════════════╣
║ ✅ hr-employees, hr-departments         ║ OK
║ ✅ hr-attendance, hr-daily-work         ║ OK
║ ✅ hr-tasks, hr-work-system             ║ OK
║ ⚠️ hr-kpi, hr-okr                       ║ Verify đủ field P3
║ ⚠️ hr-rewards                           ║ Verify policy auto theo P3
║ ⚠️ hr-competency                        ║ Verify đủ field P2
║ 🔴 hr-salary                            ║ REWORK — tách P1+P2+P3
║ 🔴 hr-payroll                           ║ REWORK — formula 3P + BH + TNCN
╚════════════════════════════════════════╝

⚖️ COMPLIANCE PHÁP LUẬT VN BẮT BUỘC:
  • BLLĐ 2019 (45/2019/QH14)
  • NĐ 145/2020 (chi tiết BLLĐ)
  • NĐ 38/2022 (lương tối thiểu vùng — HCM = V1)
  • TT 10/2020 (HĐLĐ mẫu)
  • Luật BHXH 58/2014 + BHYT + BHTN
  • TT 96/2015 (chi phí lương được trừ TNDN)
  • NĐ 12/2022 (xử phạt 5-150tr/vi phạm)
  • TT 99/2025 (hạch toán lương mới)

WORKFLOW EM ĐỀ XUẤT:
  Đầu kỳ: assign P1+P2 (fix)
       ↓
  Trong kỳ: track KPI/OKR (hr-kpi + hr-okr)
       ↓
  Cuối kỳ: tính P3 = base × % KPI
       ↓
  Tổng hợp gross → khấu trừ → net
       ↓
  Pay slip cho NV (TT 10/2020 chuẩn)
       ↓
  Export → MISA AMIS (memory rule misa export)
       ↓
  Khai thuế TNCN nhà nước

CẢNH BÁO:
  🔴 Lương = nhạy cảm → KHÔNG paste rõ trong chat
  🔴 HĐLĐ phải có luật sư duyệt template
  🔴 BHXH/BHYT/BHTN tính sai = bị truy thu

CEO OWNER ĐỀ XUẤT:
  • C5 People+Eco — lead design 3P framework
  • C4 Finance — review compliance + thuế TNCN
  • Opus CEO ERP — code sau spec done
  • Opus MAX QA (em) — review architecture
  • Letri — duyệt + thuê luật sư review HĐLĐ
```

---

## 1️⃣0️⃣e PRODUCT LINE C13 — Apps Script lifetime (mới biết 4/5)

```
┌─────────────────────────────────────────────────────────────────┐
│ C13 PRODUCT LINE — Apps Script + Google Sheet, lifetime 250-790k │
│ (KHÔNG nằm trong tenant ERP, độc lập)                            │
└─────────────────────────────────────────────────────────────────┘

ĐỐI TƯỢNG (2 nguồn):
  ┌───────────────────────┐         ┌────────────────────────────┐
  │ NGUỒN 1: SALE         │         │ NGUỒN 2: GIFT lock-in NL   │
  │                       │         │                            │
  │ Học viên Passion Link │         │ KH mua nguyên liệu PA-A    │
  │ tốt nghiệp → mở quán  │         │ (< 20M/tháng)              │
  │ nhỏ DT < 40M/tháng    │         │ → tặng kèm phần mềm        │
  │                       │         │ → lock-in dùng hệ Wecha    │
  │ Trả 250-790k lifetime │         │ → upgrade ERP khi scale   │
  │ (1 lần, không monthly)│         │                            │
  └──────────┬────────────┘         └─────────────┬──────────────┘
             │                                    │
             └────────────┬───────────────────────┘
                          ▼
              ┌──────────────────────┐
              │ KH lấy Google Sheet  │
              │ + nhập key activation│
              └──────────┬───────────┘
                         │ HTTPS → VPS riêng C13
                         ▼
              ┌──────────────────────┐
              │ VPS C13 (giấu code)  │
              │ • Validate key       │
              │ • Auto-payment hook  │
              │ • Generate key mới   │
              └──────────────────────┘

TECH STACK RIÊNG (KHÔNG dùng ERP NestJS):
  • Frontend: Google Apps Script + Google Sheet (cho khách)
  • Backend: VPS riêng (giấu source code)
  • Auth: Key activation
  • Payment: VNPay/MoMo nhỏ HOẶC bank transfer
  • Lifetime license (KHÔNG subscription)

CẢNH BÁO (cho Opus MAX QA khi audit):
  ⛔ KHÔNG động VPS C13 (như n8n container)
  ⛔ KHÔNG paste C13 keys rõ trong audit
  ⛔ KHÔNG áp 11 bounded contexts ERP cho C13 (khác stack)
  ⛔ C13 KHÔNG nằm trong tenant Vua An Toàn ERP
```

---

## 1️⃣1️⃣ ROADMAP 4 WAVE — chiến lược phát triển

```
                                          NĂM 2026                        NĂM 2027
                Q1 ─────── Q2 ──────── Q3 ─────── Q4 ───┼──── Q1 ────── Q2 ──────
                                                        │
   WAVE 1     ████████████████████████                  │
   (Core ERP)  orders, inv, accounting, POS, LMS        │
                                                        │
   WAVE 2                  ████████████                 │
   (Hardening)             RLS rollout, 2FA mandatory,  │
                           audit completeness           │
                                                        │
   WAVE 3                              ████████████     │
   (Scale)                             Doppler secrets, │
                                       R2 migration,    │
                                       monitoring,      │
                                       backup cron 6h   │
                                                        │
   WAVE 4                                          ████████████████
   (Advanced)                                      AI agents prod, │
                                                   franchise full, │
                                                   IFRS reporting, │
                                                   marketplace B2B │
                                                   xuất khẩu KH/Lào│

P0 NGAY (4-19/5):
  • Refund Phase 1 (course_deposits + refund_requests, deploy 12-19/5)
  • JWT phache 4 perm mới (deploy 12/5)
  • Pilot HCM 6-11/5 (NV CN HCM test ACL)

3 ĐỀ XUẤT C5 (chờ Letri duyệt):
  • Bảng giá 4 tầng PA-A/B/C/D (1 trang A4) — 1 tuần
  • Video "Nhà máy của tôi" 5-10 phút — 2 tuần
  • Bộ tài liệu bán hàng (catalog + case study + điều khoản) — 2 tuần
```

---

## 1️⃣2️⃣ TOP 7 RISK + MITIGATION (em flag để Opus ERP biết)

| # | Risk | Severity | Mitigation hiện có | Còn thiếu |
|---|------|----------|--------------------|-----------|
| 1 | Refund Phase 1 deadline 19/5 — chưa code | 🔴 CRITICAL | Plan v3 + brief sẵn | Opus ERP code 4-6 ngày |
| 2 | JWT phache chưa cấp prod | 🔴 CRITICAL | Spec done, script test 9 cảnh | Letri SSH cấp 12/5 |
| 3 | Schema drift nếu có → 0103/0104 fail prod | 🟠 HIGH | Brief audit B sẵn (em soạn) | Opus ERP chạy audit B trước 12/5 |
| 4 | Pilot HCM 6/5 — NV CN thấy data CN khác | 🟠 HIGH | Commit f78c325 fix /admin/customers | Audit A 9 page admin còn lại |
| 5 | RLS chưa bật 20 bảng | 🟡 MEDIUM | App filter + Drizzle middleware (3 lớp) | Wave 3 — bật RLS lớp 4 |
| 6 | Backup manual, không cron 6h | 🟡 MEDIUM | safe-deploy.sh có backup pre-deploy | Wave 1.2 cron 6h + R2 weekly |
| 7 | Branch `n8n/005-wecha-pos-zalo-keypos` mixed scope | 🟡 MEDIUM | Lessons-learned 08 ghi | Refactor 1 tuần post-Wave 2 |

---

## 1️⃣3️⃣ CHỐT — sơ đồ in 1 trang A3 cho Letri xem

```
                  ╔═══════════════════════════════════╗
                  ║     ERP.WECHA.VN — V3.4           ║
                  ║     SNAPSHOT 4/5/2026             ║
                  ╠═══════════════════════════════════╣
                  ║ 1 PHÁP NHÂN                       ║
                  ║   └ 1 COMPANY (Vua An Toàn)       ║
                  ║      └ 5 CHI NHÁNH                ║
                  ║         (NMVAT + HCM/HN/DN/CT)    ║
                  ║                                   ║
                  ║ 71 MODULE / 11 BOUNDED CONTEXTS   ║
                  ║   └ 102 MIGRATION (latest 0102)   ║
                  ║      └ 14.756 KH                  ║
                  ║                                   ║
                  ║ 9 CỔNG NỐI BÊN NGOÀI ✅           ║
                  ║   VNPay/MoMo/Shopee/Lazada/Tiki   ║
                  ║   GHN/GHTK/J&T/Viettel/Zalo OA    ║
                  ║                                   ║
                  ║ 15 N8N WORKFLOW (auto)            ║
                  ║   chatbot+sync+report+alert       ║
                  ║                                   ║
                  ║ 13 CEO ORCHESTRATOR (Opus + 12)   ║
                  ║   3 TIER WORKER POOL              ║
                  ║                                   ║
                  ║ 3 BRAND                           ║
                  ║   Passion Link (đào tạo)          ║
                  ║   Vua An Toàn (nhà máy SX)        ║
                  ║   Wecha (ERP+POS+chuỗi)           ║
                  ║                                   ║
                  ║ DEPLOY: erp.wecha.vn (live)       ║
                  ║ BRANCH: n8n/005-wecha-pos-zalo    ║
                  ║                                   ║
                  ║ NEXT MILESTONE                    ║
                  ║   • 6-11/5: Pilot HCM             ║
                  ║   • 12/5: JWT phache + 4 perm     ║
                  ║   • 19/5: Refund Phase 1          ║
                  ╚═══════════════════════════════════╝
```

---

## 📚 LIÊN KẾT

- Sơ đồ tổng cũ (26/4): [docs/architecture-overview.md](../architecture-overview.md)
- Cập nhật 3/5 (Opus CEO ERP): [docs/architecture/2026-05-03-system-update-opus-ceo-erp.md](2026-05-03-system-update-opus-ceo-erp.md)
- 5 layer + 24 ERP module (Letri): [orchestrator-ceo/references/system-layers.md](../../orchestrator-ceo/references/system-layers.md)
- Quy trình CN→Kho→Hàng→POS: [orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md](../../orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md)
- Tầm nhìn 3 brand + LTV: [orchestrator-ceo/wiki/ecosystem/C5-ECOSYSTEM-VISION.md](../../orchestrator-ceo/wiki/ecosystem/C5-ECOSYSTEM-VISION.md)
- BRIEF audit B (em soạn): [orchestrator-ceo/ceos/c14-opus-max-qa/BRIEF-audit-B-schema-drift-20260504.md](../../orchestrator-ceo/ceos/c14-opus-max-qa/BRIEF-audit-B-schema-drift-20260504.md)

---

**End sơ đồ tổng v3.4** — Opus MAX QA (c13) vẽ 4/5/2026.
