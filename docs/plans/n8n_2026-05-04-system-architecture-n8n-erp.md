# Hệ thống tự động hoá n8n ↔ ERP — Sơ đồ kiến trúc tổng

**Date**: 2026-05-04
**Author**: C11 N8N AUTOMATION (chuyên gia kết nối n8n + ERP)
**Status**: ARCHITECTURE PROPOSAL — chờ Letri duyệt
**Reference**: `n8n_2026-05-04-flow-erp-gap-analysis.md` + `n8n_2026-05-04-22-flow-worker-dispatch-plan.md`

---

## 1. Sơ đồ kiến trúc tổng (high level)

```mermaid
flowchart TB
    subgraph EXT["🌐 EXTERNAL — Khách hàng + Sàn"]
        FB[Facebook Page<br/>Messenger + Comment]
        ZL[Zalo OA<br/>chat + form]
        SP[Shopee API]
        LZ[Lazada API]
        TK[Tiki API]
        WEB[Landing Wecha]
        BANK[VietQR / MoMo / VNPay]
    end

    subgraph N8N["⚙️ N8N AUTOMATION (root-n8n-1 VPS)"]
        direction TB
        CHATBOT[Chatbot V4 FB + OA Zalo<br/>active production]
        ECOM[Sàn TMĐT sync<br/>wf-50/51/52]
        FIN[Tài chính<br/>wf-15 IPN, wf-58 einvoice, wf-59 cashbook]
        OPS[Vận hành<br/>wf-55 PO, wf-56 MRP, wf-61 ship, wf-62 HR]
        CARE[Care + CRM<br/>wf-53 RFM, wf-54 reminder, wf-67 LMS]
        ALERT[Alert<br/>wf-57 HACCP, wf-63 PR overdue, wf-64-66]
    end

    subgraph ERP["🏛 ERP NestJS (api.phache.com.vn)"]
        direction TB
        ORDERS[orders]
        INV[inventory + warehouses]
        MFG[manufacturing + mrp + bom]
        FIN_M[payments + cashbook + einvoice]
        CRM[customer-crm + segments]
        HR[hr-employees + attendance]
        AUDIT[stock-audits + haccp]
    end

    subgraph DB["🗄 DATA"]
        PG_N8N[(n8n DB<br/>port 5432)]
        PG_ERP[(phache_pos_db<br/>port 5433)]
    end

    subgraph NOTIFY["📢 NOTIFICATION"]
        TG[Telegram bot Letri + sale]
        ZNS[Zalo ZNS/CS message]
        EMAIL[Email]
    end

    %% External → n8n
    FB -.webhook.-> CHATBOT
    ZL -.webhook.-> CHATBOT
    SP -.webhook+poll.-> ECOM
    LZ -.webhook+poll.-> ECOM
    TK -.webhook+poll.-> ECOM
    WEB -.webhook order.-> OPS
    BANK -.IPN.-> FIN

    %% n8n → ERP
    ECOM ==> ORDERS
    OPS ==> ORDERS
    OPS ==> INV
    OPS ==> MFG
    OPS ==> HR
    FIN ==> FIN_M
    CARE ==> CRM
    ALERT ==> AUDIT

    %% n8n + ERP → DB
    N8N -. SQL .-> PG_N8N
    N8N -. SQL .-> PG_ERP
    ERP -. ORM .-> PG_ERP

    %% n8n → Notification
    ALERT -.-> TG
    CARE -.-> ZNS
    CHATBOT -.-> ZNS
    OPS -.-> TG
```

---

## 2. Sơ đồ data flow — 1 đơn hàng từ Shopee đến đối soát

```mermaid
sequenceDiagram
    autonumber
    participant Shopee
    participant N8N as n8n wf-50
    participant API as ERP API
    participant DB as phache_pos_db
    participant TG as Telegram
    participant ZNS as Zalo OA
    participant CARE as wf-54 care reminder

    Shopee->>N8N: webhook order_created
    N8N->>N8N: validate HMAC + parse
    N8N->>API: POST /admin/orders (idempotent)
    API->>DB: INSERT orders + order_items
    API-->>N8N: 201 + order_id
    N8N->>API: GET /products để map SKU
    N8N->>DB: UPDATE inventory.stock - quantity
    N8N->>TG: alert "Đơn mới Shopee #1234, 250k"
    Note over N8N: 1h sau order completed
    N8N->>API: POST /einvoice/issue/{order_id}
    Note over N8N: 7 ngày sau
    CARE->>API: GET /orders WHERE created_at = today-7d
    CARE->>ZNS: gửi Zalo "Cảm ơn anh chị, sản phẩm dùng tốt chứ?"
```

---

## 3. Sơ đồ data flow — Sản xuất MRP daily

```mermaid
sequenceDiagram
    autonumber
    participant CRON as Cron 5h sáng
    participant MRP as wf-56 MRP
    participant API as ERP API
    participant DB as phache_pos_db
    participant TG as Telegram quản lý SX

    CRON->>MRP: trigger daily 5:00
    MRP->>API: GET /production-schedule WHERE date = today
    MRP->>API: GET /bom (formulas) cho từng SP
    MRP->>MRP: tính tổng NL cần = SUM(qty × bom)
    MRP->>API: GET /inventory NL hiện có
    MRP->>MRP: gap = needed - on_hand
    alt gap > 0
        MRP->>API: POST /purchase-orders (auto draft)
        MRP->>TG: "PO draft cho NL X (5kg) chờ duyệt"
    else gap <= 0
        MRP->>TG: "MRP today OK, đủ NL sản xuất"
    end
    MRP->>DB: INSERT mrp_runs (date, summary, gap_count)
```

---

## 4. Sơ đồ kết nối Credentials + Security

```mermaid
flowchart LR
    subgraph N8N_CRED["n8n credentials"]
        PG[Postgres-N8N<br/>2By0AVeOLdPhXh8P]
        VTX[Vertex AI<br/>thaylehuutri SA]
        TG_C[Telegram bot<br/>passionlink_bot]
        FB_C[FB page tokens<br/>23 page]
        ZL_C[Zalo OA token<br/>+ refresh sheet]
        SP_C[Shopee partner_key]
        LZ_C[Lazada app_key]
        ERP_C[ERP API JWT<br/>letri admin]
    end

    subgraph FLOWS["Flow groups"]
        F1[Chatbot] --> VTX
        F1 --> ZL_C
        F1 --> FB_C
        F1 --> PG
        F2[E-commerce sync] --> SP_C
        F2 --> LZ_C
        F2 --> ERP_C
        F3[Care + Reminder] --> ZL_C
        F3 --> ERP_C
        F4[Alert] --> TG_C
        F4 --> PG
        F5[Finance] --> ERP_C
        F5 --> PG
    end
```

---

## 5. Phân tầng flow theo loại trigger

```mermaid
mindmap
  root((22 flow ERP<br/>automation))
    Webhook
      Shopee/Lazada/Tiki order
      Bank IPN VietQR
      FB comment
      Zalo OA message
      Online order landing
    Cron Schedule
      0:00 HR attendance sync
      3:00 RFM scoring
      5:00 MRP daily
      6:00 Care reminder
      7:00 PO auto + CMMS
      8:00 PR overdue + LMS reminder
      9:00 WIP audit
      22:00 HACCP daily check
      23:00 Cashbook EOD + waste
    Event Driven
      order.completed → einvoice
      order.ready → shipping
      return.created → auto-approve
      NL.price_update → mfg cost recompute
    Manual
      Stock audit reminder
      Asset warranty alert
      Certificate alert
```

---

## 6. Kế hoạch dispatch (tăng tốc — 4 batch)

| Batch | Khi | Worker | Flow | Output |
|---|---|---|---|---|
| 1 | Hôm nay (4/5) | C11 | Vẽ 4 sơ đồ + brief 8 flow đơn giản | 8 file MD brief paste-ready |
| 2 | 5/5 | 2 haiku + 1 sonnet | wf-72/64/65/66 (4 cron alert) + wf-60 webhook | 5 workflow JSON commit |
| 3 | 6-8/5 | 3 sonnet song song | wf-55/56/58/59/61/62/63/68/69/70 (10 medium) | 10 workflow JSON |
| 4 | 9-12/5 | 1 opus | wf-50 Shopee → wf-51 Lazada → wf-52 Tiki tuần tự | 3 workflow JSON |
| 5 | 13/5 | C11 | Catalog + integration test | Wiki catalog |

---

## 7. Lưu ý kiến trúc (chuyên gia)

### 7.1 Credentials sharing — bottleneck Vertex 429
- 14 chain V4 dùng chung 1 SA → 429 hôm nay
- **Fix**: tạo 3 SA Vertex (sale-bot, content-bot, analytics-bot), chia 14 chain
- Long-term: bật Billing Vertex → 360 RPM Tier 1

### 7.2 Idempotency — KHÔNG được tạo đơn 2 lần
- Mỗi webhook order phải có **Idempotency-Key** (vd: `shopee-order-{order_id}`)
- ERP module `n8n-webhooks` đã có table `webhook_idempotency` — REUSE

### 7.3 Audit trail (rule N9 supreme)
- Mọi execution n8n → lưu `workflow_executions` table ERP
- Mọi AI decision → lưu `agent_executions`
- Mọi event → `event_log`
- KHÔNG tin n8n internal log

### 7.4 Multi-tenant từ đầu (rule N5)
- Mọi flow phải có `tenant_id` filter trong query DB
- Reference customer ở Shopee có thể nhiều tenant → map qua `customer-segments`

### 7.5 Anti-pattern phải tránh (lessons-learned đã ghi)
1. KHÔNG hardcode token vào workflow JSON (lesson 22/4)
2. KHÔNG đoán schema FB vs Zalo (lesson 4 lần fail của em)
3. KHÔNG quên retry+onError trên AI chain (lesson 4/5 V4 down 429)
4. KHÔNG `queryReplacement` array (lesson 28/4)
5. KHÔNG xoá node mà quên grep `$node["X"]` downstream (lesson 1/5)

---

## 8. C11 cam kết tốc độ

- **Hôm nay 4/5**: vẽ 4 sơ đồ + soạn 8 brief đơn giản trong 4-5 giờ
- **Tuần tới**: dispatch 3 batch worker → đến cuối tuần có 13 flow chạy thử
- **Tuần kế**: dispatch batch 4 (3 sàn TMĐT) + integration test
- **2 tuần đạt**: 22 flow chạy production

Cost ước tính: ~$8-10 (~250k VND) cho toàn bộ 22 flow.

---

## 9. Câu hỏi chờ Letri quyết (gọn)

1. **Sơ đồ trên đủ chưa?** — anh muốn em bổ sung sơ đồ nào (vd security flow, error escalation)?
2. **Bắt đầu batch 1 ngay** (em soạn 8 brief paste-ready) hay anh xem sơ đồ trước?
3. Worker dispatch — anh OK em tự spawn haiku/sonnet không cần hỏi từng cái?

---

*C11 N8N AUTOMATION — System Architecture Diagram — 2026-05-04*
