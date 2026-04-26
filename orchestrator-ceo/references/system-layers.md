# SYSTEM LAYERS — Kiến Trúc Toàn Bộ Hệ Thống

> Đọc file này để hiểu TOÀN BỘ hệ thống, không chỉ 24 phân hệ ERP.
> Khi nhận task, orchestrator phải xác định task thuộc layer nào trước khi routing.

---

## TỔNG QUAN: 5 LAYER + 24 ERP MODULE

```
┌─────────────────────────────────────────────────────────┐
│  LAYER 1: OBSIDIAN (Thinking Layer)                     │
│  → Ghi nhớ, liên kết ý tưởng, phân tích sâu            │
│  → Tool: Obsidian app (local Mac M1)                    │
│  → Role: Tư duy + chiến lược (KHÔNG execute)           │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│  LAYER 2: WIKI (Verified Knowledge Layer)               │
│  → SOP, quy trình, tài liệu đã xác minh                │
│  → Tool: /admin/wiki trong ERP                          │
│  → Role: Source of truth — WIKI WINS khi có conflict    │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│  LAYER 3: AI DECISION ENGINE (Orchestrator Layer)       │
│  → Phân tích → Quyết định → Điều phối worker           │
│  → Tool: Claude Code (Sonnet 4.6 orchestrator)         │
│  → Workers: LM Studio / Antigravity / Claude subagents │
│  → Role: Quyết định đúng, không tự thực thi            │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│  LAYER 4: N8N AUTOMATION (Workflow Layer)               │
│  → Kết nối hệ thống, trigger tự động, webhook           │
│  → Tool: n8n v1.123.28 tại VPS port 5678               │
│  → 13+ workflows: chatbot, sync, báo cáo, alert        │
│  → Role: Automation bridge giữa ERP + external APIs    │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│  LAYER 5: ERP SYSTEM (Execution Layer)                  │
│  → 24 phân hệ, 102 bảng DB, 512+ API endpoints         │
│  → NestJS API (port 4000) + Next.js Web (port 3000)    │
│  → Role: Thực thi nghiệp vụ thực tế                    │
└─────────────────────────────────────────────────────────┘
```

---

## LAYER 1 — OBSIDIAN (Thinking)

| Mục | Chi tiết |
|-----|----------|
| Tool | Obsidian app, local Mac M1 |
| Mục đích | Capture suy nghĩ → link ý tưởng → phân tích chiến lược |
| Khi dùng | Trước khi ra quyết định lớn, sau khi học được điều mới |
| Output | Notes, graph, hypothesis — KHÔNG phải action |
| Rule | Obsidian = thinking only, KHÔNG execute ERP |

**Orchestrator dùng Obsidian khi:**
- Phân tích impact của thay đổi kiến trúc
- Review bài học từ session cũ
- Lập chiến lược phát triển module mới

---

## LAYER 2 — WIKI (Knowledge)

| Mục | Chi tiết |
|-----|----------|
| Tool | `/admin/wiki` trong ERP (wiki.module.ts) |
| Mục đích | Lưu SOP, quy trình xác minh, tài liệu hệ thống |
| Khi dùng | Validate quyết định trước khi execute |
| Output | SOP, API docs, pricing rules, workflow guidelines |
| Rule | **Wiki overrides all** khi có conflict |

**Trạng thái hiện tại (theo WIKI-AUDIT.md 17/4):**
- Tab Tổng Quan: live DB ✅
- Tab Bảng DB: search real-time ✅  
- Tab Sơ Đồ: SVG tĩnh ⚠️ (chưa dynamic)
- Knowledge base thật: ❌ chưa có (hardcode)
- Full-text search: ❌ chưa có

**Backlog Wiki:**
- Tạo `knowledge_nodes` + `knowledge_links` tables
- Module `/admin/knowledge` (Second Brain)
- Tích hợp chatbot → lưu knowledge từ chat

---

## LAYER 3 — AI DECISION ENGINE

| Mục | Chi tiết |
|-----|----------|
| Tool | Claude Code + Worker Stack 3 Tier |
| Mục đích | Phân tích, quyết định, điều phối |
| Workers | Tier 0: LM Studio / Tier 1: Antigravity / Tier 2: Claude |
| Rule | Không tự execute ERP, phải qua validation |

**Xem:** `SKILL.md` + `references/routing-matrix.md`

---

## LAYER 4 — N8N AUTOMATION

| Mục | Chi tiết |
|-----|----------|
| Tool | n8n v1.123.28, VPS 157.10.199.124:5678 |
| Mục đích | Kết nối ERP ↔ External APIs ↔ Chatbot |
| Workflows | 13+ flows active |

**13 Workflows hiện có:**
| # | Flow | Mục đích |
|---|------|----------|
| 1 | Facebook Chatbot V2 | CSKH Zalo/Facebook (46 nodes) |
| 2 | Chatbot RAG Product | Tư vấn SP via Qdrant vector |
| 3 | Sync Orders | Đồng bộ đơn hàng online |
| 4 | Low Stock Alert | Cảnh báo tồn kho thấp |
| 5 | Daily Report | Báo cáo doanh thu cuối ngày |
| 6 | Care Reminder | Nhắc CSKH tự động |
| 7 | Tuvan Khoa Template | Tư vấn khóa học |
| 8-13 | ... | (các flow khác) |

**External APIs cần tích hợp (chưa có):**
- Shopee / Lazada / Tiki
- VNPay / MoMo
- GHN / GHTK / J&T
- Zalo OA (official)
- MISA meInvoice / Viettel S-Invoice

---

## LAYER 5 — ERP SYSTEM (24 Phân hệ)

| Nhóm | Phân hệ | % |
|------|---------|---|
| A. Core | Auth, CSDL | 90-95% |
| B. Bán hàng | Sản phẩm, POS, Kho, Online, Đơn hàng | 70-95% |
| C. CRM | Khách hàng | 90% |
| D. Tài chính | Tài chính, HĐĐT, Bảng giá | 80-90% |
| E. HR | Hồ sơ, Chấm công, KPI, Lương, Khen thưởng, Năng lực, OKR, Giao việc | 90-95% |
| F. Sản xuất | BOM, DMS, Tài sản | 85% |
| G. Đào tạo | LMS, Bảo hành | 85% |

**Tổng: 88% hoàn thành**

---

## WORKPLACE LAYER (Cross-cutting)

Layer phối hợp con người — phải đi qua trước khi execute ERP nếu liên quan người.

| Công cụ | Mục đích | Khi nào dùng |
|---------|----------|--------------|
| Chat (chatbot nhân viên) | Giao tiếp nội bộ | Mọi lúc |
| Wiki Docs | Tài liệu, SOP | Cần lưu knowledge |
| Calendar / Lịch | Đặt lịch, nhắc | Scheduling |
| Approval workflow (n8n) | Phê duyệt | Hành động quan trọng |
| Tasks / Kanban (giao việc) | Phân công | Cần người làm |

**Rule Workplace:**
- Action liên quan người → Workplace trước → ERP sau
- Action thuần data → ERP trực tiếp

---

## PROCESS FLOW ĐẦY ĐỦ (7 bước bắt buộc)

```
Bước 1: THINK (Obsidian)
  → Phân tích intent sâu
  → Check bài học cũ (errors, fixes, strategies)
  → Xác định: ERP module nào? Missing area nào?
  → Output: hypothesis + system impact

Bước 2: VALIDATE (Wiki)
  → Check SOP, API docs, pricing rules
  → IF conflict → Wiki wins
  → IF missing → mark "needs data"

Bước 3: SYSTEM CHECK (ERP status)
  → API đã tích hợp chưa?
  → Frontend có full CRUD không?
  → Feature partial hay chưa implement?
  → Classify: READY | PARTIAL | NOT_IMPLEMENTED

Bước 4: DECIDE (AI Layer)
  → READY → execute bình thường
  → PARTIAL → fix phần còn thiếu
  → NOT_IMPLEMENTED → đề xuất implementation plan

Bước 5: EXECUTE (ERP Layer)
  → CASE 1 Operational: create/update order, CRM, trigger workflow
  → CASE 2 Improvement: API plan, frontend CRUD, feature steps
  → CASE 3 Error: fix bug, data mismatch, API failure

Bước 6: TEST (Critical)
  → Có break hệ thống hiện tại không?
  → Data có consistent không?
  → API response có được handle không?
  → IF fail → KHÔNG APPLY

Bước 7: LEARN
  → SUCCESS: save reusable logic → Wiki, insight → Obsidian
  → ERROR: save error + fix → Obsidian
  → WRONG: mark rejected, không reuse
```

---

## OUTPUT FORMAT CHUẨN (khi report)

```json
{
  "intent": "...",
  "erp_module": "...",
  "layer_involved": ["obsidian|wiki|ai|n8n|erp|workplace"],
  "system_status": "READY | PARTIAL | NOT_IMPLEMENTED",
  "obsidian_thinking": "...",
  "wiki_validation": "...",
  "missing_analysis": {
    "api": "...",
    "frontend": "...",
    "feature": "..."
  },
  "decision": "...",
  "action_type": "EXECUTE | FIX | BUILD",
  "action": "...",
  "test_result": "PASS | FAIL | SKIP",
  "final_answer": "...",
  "learning": {
    "obsidian_update": "...",
    "wiki_update": "...",
    "status": "success | error | rejected"
  }
}
```

---

## MISSING PRIORITIES (Top 4 — ảnh hưởng doanh thu trực tiếp)

| # | Thiếu | Layer | Impact |
|---|-------|-------|--------|
| 1 | API Shopee/Lazada/Tiki | N8N + ERP | Không bán online được |
| 2 | Thanh toán VNPay/MoMo | N8N + ERP | Không thanh toán online |
| 3 | Vận chuyển GHN/GHTK | N8N + ERP | Không gửi hàng được |
| 4 | Zalo OA chính thức | N8N + Workplace | Không tiếp cận KH tự động |
| 5 | Wiki Knowledge Base thật | Wiki Layer | Chatbot không học được |
| 6 | Second Brain /admin/knowledge | Wiki + AI | Knowledge decay |

---

*Cập nhật: 2026-04-20 — đọc cùng routing-matrix.md và SKILL.md*
