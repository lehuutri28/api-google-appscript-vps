# C3-COST-PROJECTION.md
> C3 CEO-AI — Token Budget + Cost Projection, v1.0 — 2026-04-21

---

## 1. GIÁ MODEL (April 2026)

| Model | Input | Output | Notes |
|-------|-------|--------|-------|
| Claude Haiku 4.5 | $0.80/1M | $4/1M | Classify, simple FAQ |
| Claude Sonnet 4.6 | $3/1M | $15/1M | Main workhorse |
| Claude Opus 4.7 | $15/1M | $75/1M | Architecture, complex analysis only |
| bge-m3 (self-hosted) | $0 | $0 | Embedding, self-hosted |
| text-embedding-3-small | $0.02/1M | — | OpenAI fallback |

---

## 2. USAGE SCENARIO — 3 PHASES

### Phase 1: MVP (Q2-Q3/2026) — 200 active users
```
Chatbot Internal: 200 nhân viên × 3 sessions/tuần × 6 msgs = 3,600 msgs/tuần
Chatbot External: 300 leads/tháng × 4 turns avg = 1,200 turns/tháng

Monthly message volume:
  Internal: 3,600 × 4.3 weeks = ~15,500 msgs/tháng
  External: ~1,200 msgs/tháng
  Total: ~16,700 msgs/tháng

Token estimate per message: avg 1,500 tokens total (input+output)
Total tokens: 16,700 × 1,500 = 25M tokens/tháng

Routing split:
  Haiku 50%: 12.5M tokens → $10 (input) + $10 (output at 1:5 ratio) = $20
  Sonnet 45%: 11.25M tokens → $33.75 (input) + $33.75 (output) = $67.50
  Opus  5%: 1.25M tokens → $18.75 (input) + $18.75 (output) = $37.50

Subtotal LLM: ~$125/tháng
Qdrant (self-hosted): $0
bge-m3 (self-hosted): $0 (infra cost ~$5 VPS overhead)

TOTAL PHASE 1: ~$130/tháng
```

### Phase 2: Growth (Q4/2026) — 1,000 active users
```
Scale factor: 5× users → ~4× messages (efficiency gains)
Estimated messages: ~65,000/tháng
Estimated tokens: 97.5M tokens/tháng

Routing (more fine-tuned, less Opus needed):
  Haiku 55%: 53.6M → $42.9 + $42.9 = $86
  Sonnet 42%: 41M → $123 + $123 = $246
  Opus   3%: 2.9M → $43.5 + $43.5 = $87

Subtotal LLM: ~$419/tháng

With prompt caching (30% cache hit rate for system prompts):
  Savings: 30% × $419 × 0.9 (input heavy) = ~$113 savings
  
NET PHASE 2: ~$310/tháng
```

### Phase 3: Scale (2027) — 5,000 active users + AI Research Features
```
Estimate: 300,000 msgs/tháng

LLM base cost: ~$1,500/tháng
Caching optimization: -30% = ~$1,050/tháng
Local model offload (A1/A2/A3 batch processing): -20% = ~$840/tháng

AI Research features (Menu Eng, Waste Prediction):
  Batch analysis weekly: 10M tokens/tháng → Sonnet = $30
  
TOTAL PHASE 3: ~$870/tháng (mục tiêu với tối ưu)
```

---

## 3. LOCAL vs CLOUD MODEL ROUTING

### Khi nào dùng Local (LM Studio)

```
✅ Dùng local khi:
  - Batch processing không cần realtime (waste prediction, menu engineering weekly)
  - Classify đơn giản (routing, intent detection)
  - Draft generation chờ human review
  - Sensitive data cần privacy (employee performance data)

✅ Model local candidate:
  - Llama 3.1 8B (Q4_K_M): tốt cho intent classify, summarize
  - Qwen2.5 7B: Vietnamese tốt hơn Llama trên tasks VN
  - Phi-3 Mini: nhẹ, nhanh, cho classify
  
⚠️ Không dùng local cho:
  - Realtime chatbot response (latency ~3-5s vs cloud 0.5s)
  - Complex multi-step reasoning
  - Tool use với nhiều bước

Cost saving potential: 20-30% monthly bill nếu offload batch tasks
```

### Decision Matrix Local vs Cloud

| Task | Latency Required | Privacy | → Model |
|------|-----------------|---------|---------|
| Intent classify | < 100ms | Low | Haiku API |
| Simple FAQ | < 1s | Low | Haiku API |
| RAG + answer | < 2s | Medium | Sonnet API |
| Weekly batch report | Hours OK | High | Local Qwen2.5 |
| Menu engineering | Minutes OK | High | Local / Sonnet batch |
| Chemistry analysis | Minutes OK | Low | Sonnet API |
| Architecture design | Hours OK | Low | Opus API |

---

## 4. PROMPT CACHING STRATEGY

Claude API có prompt caching → giảm cost 90% cho cached portions.

### Cache Candidates

```
System prompts (large, repeated every request):
  - Internal chatbot system prompt: ~2,000 tokens
  - RAG context (common knowledge): ~1,500 tokens
  - Tool definitions: ~1,000 tokens
  Total cacheable: ~4,500 tokens/request
  
Cache hit rate estimate: 70% (same collection sessions within TTL)
Savings: 4,500 × 0.7 × $3/1M × volume = significant

Specialist agent F&B context: ~3,000 tokens → cache aggressively
```

### Implementation
```python
messages = [
    {
        "role": "user",
        "content": [
            {
                "type": "text",
                "text": SYSTEM_PROMPT + RAG_CONTEXT,  # Cacheable portion
                "cache_control": {"type": "ephemeral"}
            },
            {
                "type": "text",
                "text": user_query  # Non-cached, user-specific
            }
        ]
    }
]
```

---

## 5. ANTIGRAVITY FREE TIER INTEGRATION

```
Antigravity models available (FREE với gói Ultra):
  - Gemini 3.1 Pro High/Low
  - Gemini Flash
  - Claude Sonnet Antigravity
  - Claude Opus Thinking Antigravity

Strategy — dùng Antigravity cho:
  ✅ Research tasks (không realtime): A1, A2, A6 batch analysis
  ✅ Long-form content generation: wiki docs, reports
  ✅ Architecture review: second opinion cho C3 decisions
  
  ❌ KHÔNG dùng Antigravity cho:
  - Chatbot realtime responses (quá chậm — xem feedback_antigravity_slow.md)
  - Production pipelines critical path
  - Time-sensitive user queries

Monthly saving từ Antigravity: ~$50-100 nếu dùng cho research batch
```

---

## 6. TOKEN BUDGET PER TASK TYPE

| Task | Haiku | Sonnet | Opus | Monthly Volume | Monthly Cost |
|------|-------|--------|------|---------------|-------------|
| Intent classify | 200 tok | — | — | 100K | $0.016 |
| Simple FAQ | 800 tok | — | — | 20K msgs | $13 |
| RAG chatbot | — | 2,000 tok | — | 40K msgs | $240 |
| Menu analysis | — | 8,000 tok | — | 4 branches × weekly = 16 | $2 |
| Weekly waste prediction | — | — | — | Local | $0 |
| Architecture design (C3) | — | — | 50,000 tok | 2/tháng | $15 |
| **TOTAL (Phase 1)** | | | | | **~$270/tháng** |

*Note: Phase 1 ước tính thực tế cao hơn bảng trên một chút do overhead tokens (tools, context)*

---

## 7. COST ALERT THRESHOLDS

```yaml
alerts:
  - name: "Daily LLM cost spike"
    condition: daily_cost > $20
    action: Telegram alert to admin
    
  - name: "Monthly budget warning"  
    condition: mtd_cost > $250 (Phase 1)
    action: Auto-switch to Haiku-heavy routing
    
  - name: "Monthly budget hard cap"
    condition: mtd_cost > $350
    action: Throttle to 50% message rate, alert CEO
    
  - name: "Opus overuse"
    condition: opus_calls_today > 50
    action: Alert + manual review required
```

---

## 8. SUMMARY — KPI THÁNG ĐẦU TIÊN

| KPI | Target |
|-----|--------|
| LLM cost/tháng (200 users) | < $150 |
| Cost per resolved query | < $0.01 |
| Cache hit rate | > 40% |
| Local model offload rate | > 20% |
| Opus usage % | < 5% |

---

*Cập nhật: 2026-04-21 — C3 CEO-AI — Task C3-001*
