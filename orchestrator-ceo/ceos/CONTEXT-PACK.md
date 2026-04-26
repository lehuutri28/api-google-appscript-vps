# CONTEXT PACK — Inject đầu mỗi CEO con (cache-friendly)

> File này cố định, KHÔNG sửa thường xuyên. Mọi CEO con phải đọc đầu tiên.
> Mục tiêu: prompt cache 90%+ hit rate.

## 1. Doanh nghiệp

- **Ngành**: F&B (Food & Beverage) đa kênh + LMS khóa học
- **Brand**: Wecha (POS), Học Mộ Quán (LMS)
- **Hướng đi**: Multi-location franchise + Omnichannel + AI-first + Workplace OS + Data-driven
- **Chủ doanh nghiệp**: Letri (letri28 / lehuutri28@gmail.com)

## 2. Production

| Hệ | URL / Path |
|---|---|
| ERP Web | `https://erp.wecha.vn` → `127.0.0.1:3000` |
| ERP API | `https://erp.wecha.vn/api` → `127.0.0.1:4000` |
| LMS | `https://hocmoquan.com` |
| n8n | port 5678 (docker `root-n8n-1`), host=`hocmoquan.com` |
| VPS | `157.10.199.124` · SSH `ssh root@157.10.199.124` |
| Project VPS | `/opt/pos-system` |
| n8n data | `/root/.n8n` (uid 1000) |

**Ports VPS:** 3000 (web), 4000 (api), 5678 (n8n), 5432 (postgres host), 6333-6334 (qdrant)

## 3. Stack

- **Backend**: NestJS (port 4000)
- **Frontend**: Next.js (port 3000)
- **DB**: PostgreSQL (host 5432) — 102 bảng, 512+ endpoints
- **Automation**: n8n v1.123.28 (13+ workflows active)
- **Vector**: Qdrant (6333-6334)
- **AI**: Google Vertex Gemini 2.5-flash · Claude Opus/Sonnet · LM Studio local
- **Infra**: Docker · Nginx · Certbot SSL

## 4. Code location (local)

- `/Users/letri/Projects/erp-project/claude/pos-system/` — repo legacy/mirror
- `/Users/letri/ai-system/pos-system/` — repo active
- `/opt/pos-system/` — production VPS (pull qua SSH)

## 4.1. ⚠️ ĐỌC BẮT BUỘC TRƯỚC KHI NHẬN TASK MỚI

**Lịch sử + Quy tắc bất biến:**
1. `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/WORK-HISTORY-pre-9CEO.md` — lịch sử 57 session pre-9CEO (8/4→18/4)
2. `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/CONTEXT-PACK-INVARIANT-RULES.md` — 17 quy tắc BẤT BIẾN (không được phá)
3. `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/UI-MOBILE-RULES.md` — pattern UI mobile-first (W34 đã build, không phá)
4. `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/WORK-HISTORY-APPEND-UI-REGRESSION.md` — bug regression mới phát hiện

**Design system (CEO làm UI phải theo + C9 audit theo):**
5. `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/UI-BASE-DESIGN-SYSTEM.md` — BASE Glass Morphism 41 section, 1179 dòng
6. `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/ERP-UI-DESIGN-EXTENSIONS.md` — 10 pattern ERP-specific bổ sung (modal gradient, badge code, permission chip, stat icon tinted, sidebar nested group, ...)
7. `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/README.md` — index tất cả docs wiki

**C9 audit rule**: bất kỳ trang nào vi phạm 1 trong 3 → fail audit
- Hình mẫu Letri đưa (ground truth screenshot)
- lms-ui-design-system.md (rule base)
- ERP-UI-DESIGN-EXTENSIONS.md (rule ERP)

### ⚠️ Quy tắc quan trọng về Design System vs Feature

Hai file `lms-ui-design-system.md` + `ERP-UI-DESIGN-EXTENSIONS.md` **CHỈ CUNG CẤP CÁCH HIỂN THỊ** (glass effect, color, typography, spacing, modal pattern, button style, layout responsive).

**TUYỆT ĐỐI KHÔNG copy feature/tính năng** từ các design system này (vì chúng lấy ví dụ từ LMS/HRM — không khớp F&B ERP).

**Quy tắc cho CEO C1-C7 khi làm trang mới:**

1. **Tự đề xuất feature đúng phân hệ** của mình (ERP F&B Wecha có phân hệ gì → feature tương ứng)
   - Ví dụ: /admin/users của ERP F&B cần: CRUD user, phân role theo chi nhánh, reset password, audit login — KHÔNG phải copy LMS student profile
   - /admin/pos cần: order entry, split bill, discount, print receipt — không phải LMS attendance
2. **Đề xuất feature trình Letri duyệt** trước khi code (append TASK_LOG.md entry ĐỀ_XUẤT)
3. **Sau duyệt** → code theo design system (chỉ style, không copy feature LMS)
4. **C9 audit**: chỉ kiểm cách hiển thị đúng design system, KHÔNG kiểm feature đúng/sai (feature là trách nhiệm CEO phân hệ)

**Workflow chuẩn feature mới:**
```
CEO phân hệ → đề xuất list feature cho trang X → TASK_LOG.md → Letri duyệt
→ CEO code backend API + FE
→ C9 audit visual (style) khớp design system
→ C8 audit functional (click test)
→ Deploy
```

**Tránh trùng task. Tránh phá tính năng cũ. Đặc biệt KHÔNG phá UI mobile responsive đã build session W34 (13/4).**

## 5. 24 Module ERP (88% tổng)

- **Core**: Auth, CSDL (90-95%)
- **Bán hàng**: Sản phẩm, POS, Kho, Online, Đơn hàng (70-95%)
- **CRM**: Khách hàng (90%)
- **Tài chính**: Tài chính, HĐĐT, Bảng giá (80-90%)
- **HR** (8 module): Hồ sơ, Chấm công, KPI, Lương, Khen thưởng, Năng lực, OKR, Giao việc (90-95%)
- **Sản xuất**: BOM, DMS, Tài sản (85%)
- **Đào tạo**: LMS, Bảo hành (85%)

## 6. 13 n8n Workflows

1. Facebook Chatbot V2 (46 nodes, active)
2. Chatbot RAG Product (Qdrant)
3. Sync Orders
4. Low Stock Alert
5. Daily Report
6. Care Reminder
7. Tuvan Khoa Template
8-13. Các flow khác

## 7. Gap cần fix (theo P0/P1)

**P0 (Doanh thu):**
1. Event emitter bug (Orders/Inventory/Payments) — BUG-001/002/003
2. Thanh toán online: VNPay, MoMo, ZaloPay, QR bank (0%)
3. Marketplace: Shopee, Lazada, Tiki, TikTok (0%)
4. Shipping: GHN, GHTK, J&T, Viettel Post (W6 đang dở 50%)
5. Import 1143 SP gốc (VPS còn 17 SP) — W17
6. 6 trang frontend thiếu: platforms, shipping-config, live-chat, chatbot-settings, inventory-sync, revenue-dashboard — W16

**P1 (Ổn định):**
- HĐĐT MISA/Viettel (80%)
- Zalo OA official
- Kế toán kép (H02)
- Security audit (H03)

**P2 (Scale):**
- Wiki KB thật + Second Brain
- Multi-tenant
- OLAP/BI

## 8. Worker Stack 3 Tier

| Tier | Tool | Cost | Dùng cho |
|---|---|---|---|
| 0 | LM Studio local (Gemma 3n E4B) | Free | Parse, classify, format |
| 1 | Antigravity (Gemini 3.1 Pro, Claude Sonnet/Opus Thinking, GPT-OSS) | Free | Code, analysis, long-context |
| 2 | Claude Code (Haiku/Sonnet/Opus) | Max 20x quota | Cần Bash/Write/Edit repo |

**Rule:** Prefer Tier 0 → 1 → 2. Chỉ dùng Tier 2 khi bắt buộc cần shell hoặc repo edit.

## 9. Quy tắc "Wiki wins"

Khi conflict giữa code vs Wiki SOP → **Wiki thắng**. Update code theo Wiki, không ngược lại.

## 10. Process flow 7 bước (BẮT BUỘC)

1. **THINK** (Obsidian) — phân tích intent, bài học cũ
2. **VALIDATE** (Wiki) — check SOP, API docs
3. **SYSTEM CHECK** — READY / PARTIAL / NOT_IMPLEMENTED
4. **DECIDE** — execute / fix / build plan
5. **EXECUTE** — action thực sự (code, n8n, config)
6. **TEST** — không break, data consistent, API handle
7. **LEARN** — save success → Wiki / error → Obsidian / rejected → log

## 11. Security boundary

- KHÔNG commit secret (.env, credentials.json)
- KHÔNG push force main
- KHÔNG drop DB table/column khi chưa có migration reversible
- KHÔNG deploy production ngoài giờ 09:00-17:00 trừ khi critical

---

*Version 1.0 — 2026-04-20 — inject đầu mọi CEO con session để tiết kiệm context.*
