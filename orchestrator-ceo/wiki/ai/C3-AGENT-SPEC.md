# C3-AGENT-SPEC.md
> C3 CEO-AI — AI Agent Orchestration Design, v1.0 — 2026-04-21

---

## 1. TỔNG QUAN MULTI-AGENT ARCHITECTURE

```
                    ┌─────────────────────────────┐
                    │       PLANNER AGENT          │
                    │  (Claude Sonnet 4.6)          │
                    │  - Decompose task             │
                    │  - Route to sub-agents        │
                    │  - Synthesize results         │
                    └─────────────┬───────────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
    ┌─────────▼─────┐   ┌─────────▼─────┐  ┌─────────▼─────┐
    │  RESEARCHER    │   │   EXECUTOR     │  │  SPECIALIST   │
    │  Agent         │   │   Agent        │  │  Agent        │
    │  (Sonnet/Haiku)│   │  (Haiku)       │  │  (Sonnet)     │
    │  - RAG query   │   │  - API calls   │  │  - F&B domain │
    │  - Web search  │   │  - DB query    │  │  - Chemistry   │
    │  - Summarize   │   │  - Write task  │  │  - Menu eng.  │
    └───────────────┘   └───────────────┘  └───────────────┘
```

### Khi nào dùng Multi-Agent vs Single Agent

| Complexity | Approach | Model |
|------------|----------|-------|
| Simple FAQ, 1 tool call | Single agent | Haiku |
| RAG + 1-2 tool calls | Single agent | Sonnet |
| Multi-step research + action | Multi-agent Planner + sub | Sonnet |
| Complex analysis + domain | Multi-agent + Specialist | Sonnet (Opus nếu cần) |

---

## 2. PLANNER AGENT

### 2.1 Trách nhiệm
- Nhận user request → phân tích intent
- Decompose thành sub-tasks
- Assign mỗi sub-task cho agent phù hợp
- Collect results → synthesize → final answer
- Retry nếu sub-agent fail

### 2.2 System Prompt

```
Bạn là Planner Agent của hệ thống AI Wecha.

Khi nhận một yêu cầu phức tạp:
1. Phân tích: yêu cầu cần những loại thông tin nào?
2. Decompose: chia thành sub-tasks độc lập
3. Route: mỗi sub-task phù hợp với agent nào?
   - RESEARCHER: cần tìm kiếm thông tin, RAG query, web search
   - EXECUTOR: cần gọi API, query database, tạo record
   - SPECIALIST: cần phân tích chuyên sâu F&B, chemistry, pricing
4. Parallel khi có thể: các task không phụ thuộc nhau → run cùng lúc
5. Synthesize: combine kết quả → trả lời cuối cùng

Output format:
{
  "intent": "...",
  "sub_tasks": [
    { "id": "T1", "agent": "researcher", "query": "...", "depends_on": [] },
    { "id": "T2", "agent": "executor", "action": "...", "depends_on": ["T1"] }
  ]
}
```

### 2.3 Task Graph Execution

```python
class TaskGraph:
    def execute(self, tasks: List[Task]) -> Dict[str, Result]:
        results = {}
        pending = list(tasks)
        
        while pending:
            # Find tasks ready to run (all dependencies satisfied)
            ready = [t for t in pending 
                     if all(dep in results for dep in t.depends_on)]
            
            if not ready:
                raise ValueError("Circular dependency detected")
            
            # Run ready tasks in parallel
            async with asyncio.gather(*[
                self.run_task(task, results) for task in ready
            ]) as task_results:
                for task, result in zip(ready, task_results):
                    results[task.id] = result
                    pending.remove(task)
        
        return results
```

---

## 3. RESEARCHER AGENT

### 3.1 Trách nhiệm
- RAG query từ Qdrant vector DB
- Hybrid search (dense + sparse)
- Summarize retrieved chunks
- Flag khi thông tin không đủ tin cậy

### 3.2 Tools Available

```json
[
  {
    "name": "rag_search",
    "description": "Tìm kiếm semantic trong knowledge base Wecha",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": { "type": "string" },
        "collection": { "type": "string", "enum": ["internal","external","recipes","sop"] },
        "top_k": { "type": "integer", "default": 5, "maximum": 20 },
        "min_score": { "type": "number", "default": 0.6, "description": "Minimum relevance score 0-1" }
      },
      "required": ["query"]
    }
  },
  {
    "name": "web_search",
    "description": "Tìm kiếm web cho thông tin F&B công khai, giá thị trường, trends",
    "input_schema": {
      "type": "object",
      "properties": {
        "query": { "type": "string" },
        "language": { "type": "string", "default": "vi" },
        "date_range": { "type": "string", "enum": ["week","month","year","any"] }
      },
      "required": ["query"]
    }
  }
]
```

### 3.3 Confidence Scoring

```python
def assess_retrieval_confidence(results: List[Chunk]) -> ConfidenceLevel:
    if not results:
        return ConfidenceLevel.NO_INFO
    
    max_score = max(r.score for r in results)
    
    if max_score >= 0.85:
        return ConfidenceLevel.HIGH      # Trả lời trực tiếp
    elif max_score >= 0.70:
        return ConfidenceLevel.MEDIUM    # Trả lời + note "xác nhận với quản lý"
    elif max_score >= 0.60:
        return ConfidenceLevel.LOW       # Trả lời + flag uncertainty
    else:
        return ConfidenceLevel.NO_INFO   # "Không tìm thấy thông tin"
```

---

## 4. EXECUTOR AGENT

### 4.1 Trách nhiệm
- Gọi ERP API endpoints (đọc + ghi có giới hạn)
- Query database qua ERP API
- Tạo tasks, alerts
- KHÔNG có quyền xóa, không có quyền sửa financial records

### 4.2 Action Whitelist

```yaml
# Chỉ những action này được phép
allowed_actions:
  read:
    - GET /api/inventory/**
    - GET /api/reports/**
    - GET /api/products/**
    - GET /api/orders/**
    - GET /api/hr/attendance/**
  write:
    - POST /api/tasks          # Tạo task mới
    - POST /api/alerts         # Tạo alert
    - POST /api/crm/leads      # Tạo lead từ external chatbot
    - POST /api/notifications  # Gửi thông báo
  
  # KHÔNG cho phép:
  # DELETE, /api/finance/**, /api/auth/**, /api/users/**
```

### 4.3 Safety Gate

```python
class ExecutorSafetyGate:
    REQUIRES_CONFIRMATION = [
        "delete",
        "bulk_update",
        "send_external_message",  # Zalo/Email gửi thật
        "create_order",
    ]
    
    def check(self, action: Action) -> bool:
        if action.type in self.REQUIRES_CONFIRMATION:
            # Ghi vào pending queue → Planner báo user
            # KHÔNG execute tự động
            return False
        return True
```

---

## 5. SPECIALIST AGENT (F&B DOMAIN)

### 5.1 Trách nhiệm
- Phân tích Food Chemistry
- Menu Engineering classification
- Recipe troubleshooting với domain knowledge sâu
- Nutritional calculation

### 5.2 Specialist Knowledge Context

```
Specialist Agent được inject context đặc biệt:
1. Food chemistry principles (curated prompt, ~2000 tokens)
2. VN ingredient flavor profiles (từ Ingredient Matrix A2)
3. Menu engineering framework (BCG matrix + F&B adaptation)
4. Wecha's recipe standards và brand guidelines

Reasoning style: Chain-of-thought, cite sources, quantify uncertainty
```

### 5.3 Ví dụ Specialist Reasoning

```
User: "Espresso của mình bị chua quá, dù grind medium-fine rồi"

Specialist Agent thought:
→ Chua trong espresso = under-extraction hoặc low-quality bean
→ Variables: grind size (đã check), water temp, extraction time, dose, pressure
→ Medium-fine grind + chua → likely water temp quá thấp (<90°C) 
   hoặc extraction time quá ngắn (<20s)
→ Ask clarifying questions: temp đang là bao nhiêu? Shot time bao lâu?

Response: "Vị chua trong espresso thường do under-extraction. Mình cần check thêm 2 điểm:
1. Nhiệt độ nước: nên ở 90-94°C (cà phê rang nhạt cần cao hơn ~93-94°C)
2. Thời gian chiết: 25-30 giây cho double shot 36g
Bạn đang chiết trong bao nhiêu giây và máy set nhiệt độ bao nhiêu?"
```

---

## 6. MEMORY SYSTEM

### 6.1 Short-term (Conversation)
```
Window: 20 turns (context window management)
Implementation: Messages array trong Claude API
Trim strategy: Remove oldest turns khi > 20, giữ system prompt
```

### 6.2 Long-term User Memory
```
Storage: Redis → key: "memory:{user_id}", TTL: 30 ngày
Content: Claude Haiku generated summary sau mỗi session

Format:
{
  "user_id": "...",
  "role": "barista",
  "branch": "Q1",
  "last_seen": "2026-04-15",
  "frequent_topics": ["espresso","inventory"],
  "past_issues": ["espresso chua - fixed by temp adjustment"],
  "preferences": "likes detailed step-by-step"
}
```

### 6.3 Knowledge Memory (Wiki Updates)
```
Khi chatbot học được thông tin mới, verified:
→ Tạo wiki draft → wait for human review → publish
KHÔNG auto-publish vào wiki không qua review
```

---

## 7. COST CONTROL ROUTING

```
Complexity classifier (fast, runs before main LLM call):
  - Input: user message text
  - Model: Claude Haiku (classify only, cheap)
  - Output: complexity_level ∈ {simple, medium, complex}

simple (50% of queries):
  - Greeting, simple FAQ, lookup single fact
  - → Claude Haiku ($0.25/1M input tokens)
  - Target: 80% answer accuracy

medium (35% of queries):
  - RAG retrieval + 1-2 tool calls
  - → Claude Sonnet ($3/1M input tokens)
  - Target: 90% answer accuracy

complex (15% of queries):
  - Multi-step reasoning, specialist domain
  - → Claude Sonnet với extended thinking
  - Escalate to Claude Opus-4.7 chỉ khi Sonnet fail rate > 20%
  - Target: 95% answer accuracy
```

### Monthly Cost Estimate (1000 active users)
```
Assumptions:
  - 1000 users × 5 sessions/tháng × 8 messages/session = 40,000 messages
  - Simple (50%): 20,000 × ~500 tokens = 10M tokens → Haiku = $2.50
  - Medium (35%): 14,000 × ~2000 tokens = 28M tokens → Sonnet = $84
  - Complex (15%): 6,000 × ~4000 tokens = 24M tokens → Sonnet = $72

  Total LLM cost: ~$158/tháng
  Embedding (bge-m3 self-hosted): $0
  Qdrant (self-hosted): $0

  → Total AI infrastructure: ~$160-180/tháng cho 1000 active users
  → Per user: ~$0.16-0.18/tháng (rất tối ưu)
```

---

## 8. ERROR HANDLING + FALLBACK

```
Level 1 — Retry: Nếu LLM timeout/error → retry 1 lần với Haiku (faster)
Level 2 — Degrade: Nếu RAG fail → trả lời từ LLM knowledge only + caveat
Level 3 — Fallback: Nếu tất cả fail → "Xin lỗi, hệ thống đang bảo trì. 
           Vui lòng liên hệ [hotline] hoặc thử lại sau 5 phút."
Level 4 — Alert: Nếu error rate > 5% trong 10 phút → Telegram alert kỹ thuật

Monitoring:
  - Log mọi tool call + result + latency vào bảng ai_agent_logs
  - Dashboard n8n: success/fail rate, avg latency, cost/ngày
  - Weekly report: top questions answered, unanswered topics (→ fill knowledge gap)
```

---

*Cập nhật: 2026-04-21 — C3 CEO-AI — Task C3-001*
