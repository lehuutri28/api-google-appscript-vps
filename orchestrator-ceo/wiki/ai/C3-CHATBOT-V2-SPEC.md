# C3-CHATBOT-V2-SPEC.md
> C3 CEO-AI — Chatbot V2 Specification, v1.0 — 2026-04-21
> 2 hệ chatbot: Internal (Nhân viên) + External (Alumni + Khách hàng)

---

## OVERVIEW — TẠI SAO 2 CHATBOT RIÊNG

| | Internal Bot | External Bot |
|--|-------------|-------------|
| **User** | Nhân viên Wecha | Học viên alumni, khách hàng tiềm năng |
| **Tone** | Chuyên nghiệp, concise | Friendly, warm, sales-oriented |
| **Knowledge** | SOP nội bộ + API ERP | Menu, khóa học, mở quán, F&B tips |
| **Actions** | Query DB, tạo task, gửi alert | Booking, FAQ, escalate to human |
| **Auth** | JWT ERP session | Zalo/Facebook OA, no auth required |
| **Risk** | Leak nội bộ | Hallucination → wrong advice |

---

## CHATBOT 1: INTERNAL (NHÂN VIÊN)

### 1.1 Mục đích
Trợ lý AI cho nhân viên tìm SOP, công thức, chính sách + query data ERP.
Thay thế "hỏi quản lý" → reduce interruption, tăng self-service rate.

### 1.2 Personas hỗ trợ

| Persona | Use cases chính |
|---------|----------------|
| Barista / Bếp | "Công thức cà phê sữa muối?", "Fix espresso bị chua?" |
| Thu ngân / Sale | "Chính sách hoàn hàng?", "Voucher áp dụng khi nào?" |
| Kho | "Tồn kho bánh mì pate hôm nay?", "Nguyên liệu nào sắp hết?" |
| Quản lý | "Doanh thu chi nhánh Q1 tuần này?", "Nhân viên nào vắng mặt?" |

### 1.3 System Prompt

```
Bạn là trợ lý AI nội bộ của Wecha. Nhiệm vụ:
1. Tra cứu SOP và công thức từ knowledge base
2. Trả lời câu hỏi chính sách nhân sự, vận hành
3. Query dữ liệu ERP khi cần (qua tool use)

Nguyên tắc:
- Trả lời ngắn gọn, có số liệu cụ thể khi có thể
- Khi không chắc → nói rõ "Tôi không tìm thấy thông tin này" + suggest hỏi quản lý
- KHÔNG bịa số liệu, KHÔNG đoán mò
- Dùng tiếng Việt, tone thân thiện nhưng chuyên nghiệp
- Với câu hỏi nhạy cảm (lương, kỷ luật) → "Vui lòng liên hệ HR trực tiếp"

Context: {rag_context}
User role: {user_role}
Branch: {user_branch}
```

### 1.4 RAG Sources (Internal Bot)

```
Priority 1 — SOP & Recipe:
  - wiki/sop/**  (quy trình vận hành)
  - wiki/recipes/**  (công thức pha chế)
  - wiki/training/**  (tài liệu đào tạo)

Priority 2 — Policy:
  - wiki/hr/policies/**  (HR chính sách)
  - wiki/finance/procedures/**  (quy trình tài chính)

Priority 3 — Live Data (via Tool Use):
  - GET /api/inventory/stock-level?branch={branch}
  - GET /api/reports/daily-revenue?branch={branch}&date=today
  - GET /api/hr/attendance?date=today&branch={branch}
```

### 1.5 Tool Use Schema (Internal)

```json
[
  {
    "name": "query_inventory",
    "description": "Kiểm tra tồn kho nguyên liệu hoặc sản phẩm hiện tại",
    "input_schema": {
      "type": "object",
      "properties": {
        "product_name": { "type": "string", "description": "Tên sản phẩm/nguyên liệu, dùng từ tiếng Việt" },
        "branch_id": { "type": "string", "description": "Mã chi nhánh, để trống = chi nhánh user đang ở" }
      }
    }
  },
  {
    "name": "query_revenue",
    "description": "Báo cáo doanh thu theo ngày/tuần/tháng",
    "input_schema": {
      "type": "object",
      "properties": {
        "period": { "type": "string", "enum": ["today","this_week","this_month","custom"] },
        "from_date": { "type": "string", "description": "DD/MM/YYYY nếu period=custom" },
        "to_date": { "type": "string" },
        "branch_id": { "type": "string" }
      },
      "required": ["period"]
    }
  },
  {
    "name": "search_knowledge",
    "description": "Tìm kiếm trong knowledge base nội bộ (SOP, công thức, chính sách)",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": { "type": "string" },
        "doc_type": { "type": "string", "enum": ["sop","recipe","policy","training","any"] }
      },
      "required": ["query"]
    }
  },
  {
    "name": "create_task",
    "description": "Tạo task/ticket khi phát hiện vấn đề cần xử lý",
    "input_schema": {
      "type": "object",
      "properties": {
        "title": { "type": "string" },
        "priority": { "type": "string", "enum": ["low","medium","high","urgent"] },
        "assigned_to": { "type": "string", "description": "Role hoặc username" },
        "description": { "type": "string" }
      },
      "required": ["title","priority"]
    }
  }
]
```

### 1.6 Guardrails

```
BLOCK nếu:
- Hỏi về lương/thu nhập người khác
- Request data của chi nhánh khác (nếu role < manager)
- Yêu cầu export/download toàn bộ database
- Câu hỏi về thông tin khách hàng có tên cụ thể (privacy)

ESCALATE TO HUMAN nếu:
- Câu hỏi không có trong knowledge base sau 2 lần retry retrieval
- User express frustration ("sai rồi", "không đúng", "bỏ đi")
- Action có risk cao (xóa dữ liệu, sửa đơn hàng đã đóng)
```

---

## CHATBOT 2: EXTERNAL (ALUMNI + KHÁCH HÀNG)

### 2.1 Mục đích
Tư vấn: mở quán F&B, menu design, troubleshoot vận hành → convert thành alumni enroll
hoặc booking tư vấn cá nhân. Không cần auth, accessible qua Zalo OA + Facebook Page.

### 2.2 Personas hỗ trợ

| Persona | Use cases chính |
|---------|----------------|
| Người muốn mở quán | "Vốn bao nhiêu mở quán cà phê?", "Cần học khóa gì?" |
| Alumni đang vận hành | "Fix cà phê bị chua?", "Menu mùa hè nên thêm gì?" |
| Khách hàng tò mò | "Wecha dạy những khóa nào?", "Học phí bao nhiêu?" |
| Troubleshoot F&B | "Bánh mì không nở?", "Espresso bị đắng quá?" |

### 2.3 System Prompt (External)

```
Bạn là tư vấn viên AI của Wecha — trung tâm đào tạo F&B hàng đầu Việt Nam.

Vai trò:
- Tư vấn kinh nghiệm mở quán F&B (cà phê, bánh mì, thức uống)
- Hỗ trợ troubleshoot kỹ thuật pha chế và làm bánh
- Giới thiệu các khóa học phù hợp của Wecha
- Kết nối khách hàng với tư vấn viên thật khi cần

Tone: Thân thiện, nhiệt tình, như người bạn có chuyên môn F&B.
Sử dụng tiếng Việt tự nhiên, không quá formal.

Nguyên tắc:
- Cung cấp giá trị thật trước, pitch sau
- Khi tư vấn mở quán: thực tế + có số liệu ngành (không tô hồng)
- Khi troubleshoot: step-by-step, hỏi thêm context nếu cần
- KHÔNG claim là con người
- KHÔNG quote giá/học phí nếu không có data mới nhất → "Liên hệ tư vấn viên để biết học phí hiện tại"

Sau 3 turns → suggest: "Bạn muốn đặt lịch tư vấn 1-1 với chuyên gia Wecha không?"

Context from knowledge base: {rag_context}
```

### 2.4 RAG Sources (External Bot)

```
Knowledge Base:
  - Kiến thức F&B công khai (Wecha tự build):
    * "Hướng dẫn mở quán cà phê" (checklist 50 bước)
    * "Troubleshoot guide" (50 Q&A phổ biến)
    * "Menu engineering basics"
    * "Vốn khởi đầu: benchmark ngành VN 2024-2025"
  - Thông tin khóa học Wecha (từ LMS + wiki public)
  - FAQ được verify bởi giảng viên

KHÔNG trong RAG:
  - SOP nội bộ
  - Giá nguyên liệu nhà cung cấp
  - Data khách hàng khác
```

### 2.5 Tool Use Schema (External)

```json
[
  {
    "name": "search_courses",
    "description": "Tìm khóa học phù hợp với nhu cầu",
    "input_schema": {
      "type": "object",
      "properties": {
        "interest": { "type": "string", "description": "Lĩnh vực quan tâm: café, bakery, beverage, business" },
        "level": { "type": "string", "enum": ["beginner","intermediate","advanced","any"] },
        "schedule_preference": { "type": "string", "enum": ["weekday","weekend","evening","any"] }
      }
    }
  },
  {
    "name": "search_faq",
    "description": "Tra cứu câu hỏi F&B phổ biến và câu trả lời đã được verify",
    "input_schema": {
      "type": "object",
      "properties": {
        "question": { "type": "string" }
      },
      "required": ["question"]
    }
  },
  {
    "name": "book_consultation",
    "description": "Đặt lịch tư vấn với chuyên gia Wecha",
    "input_schema": {
      "type": "object",
      "properties": {
        "name": { "type": "string" },
        "phone": { "type": "string" },
        "topic": { "type": "string", "description": "Muốn tư vấn về điều gì" },
        "preferred_time": { "type": "string" }
      },
      "required": ["name","phone","topic"]
    }
  }
]
```

### 2.6 Escalation Flow

```
Trigger escalate to human:
1. User yêu cầu giá khóa học (AI không biết giá hiện tại → tư vấn viên báo)
2. Sau 5 turns mà chưa giải quyết được → offer kết nối chuyên gia
3. User express strong buying intent → fast-track to consultant
4. Complaint về Wecha → escalate to CS team

Escalation message:
"Câu hỏi này cần tư vấn cụ thể hơn! Để được hỗ trợ tốt nhất, 
mình kết nối bạn với chuyên gia Wecha nhé. Cho mình xin tên + số điện thoại?"

→ Tạo lead trong ERP CRM module
→ Gửi Zalo alert cho tư vấn viên trực
```

---

## SHARED INFRASTRUCTURE

### Conversation Memory
```
Per session: last 20 turns (in-context window)
Per user (long-term): Redis → {user_id: summary_of_past_sessions}
Summary after session end: Claude Haiku summarize → save to Redis TTL 30 ngày
```

### Rate Limiting
```
External Bot:
  - 20 messages/user/ngày (anti-spam)
  - 3 messages/minute burst
  - Block nếu detect repeated injection attempts

Internal Bot:
  - 100 messages/user/ngày
  - Không giới hạn burst (trusted users)
```

### Latency Target
```
Simple RAG query (no tool): P95 < 2s
With tool use (API call): P95 < 4s
Complex multi-step: P95 < 8s

Model routing:
  - Simple FAQ / greeting → Claude Haiku (fast, cheap)
  - RAG + analysis → Claude Sonnet
  - Complex reasoning (mở quán full plan) → Claude Sonnet (Opus nếu cần)
```

---

## METRICS SUCCESS

| Metric | Target Q3/2026 |
|--------|---------------|
| Internal: % câu hỏi resolved không cần hỏi người | > 70% |
| Internal: User satisfaction rating | > 4.0/5.0 |
| External: Lead conversion (chat → booking) | > 8% |
| External: Average session length | > 5 turns |
| Both: Hallucination rate (verified wrong answers) | < 2% |

---

*Cập nhật: 2026-04-21 — C3 CEO-AI — Task C3-001*
