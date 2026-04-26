# Wiki AI — Wecha AI Stack Documentation

> C3 CEO-AI Task: C3-001 | Completed: 2026-04-21

## Documents

| File | Description | Status |
|------|-------------|--------|
| [C3-AI-RESEARCH-ROADMAP.md](C3-AI-RESEARCH-ROADMAP.md) | 7 AI research projects, priority matrix, timeline | ✅ v1.0 |
| [C3-RAG-ARCHITECTURE.md](C3-RAG-ARCHITECTURE.md) | Vector DB choice, embedding model, chunking, hybrid search | ✅ v1.0 |
| [C3-CHATBOT-V2-SPEC.md](C3-CHATBOT-V2-SPEC.md) | Internal + External chatbot spec, prompts, guardrails | ✅ v1.0 |
| [C3-AGENT-SPEC.md](C3-AGENT-SPEC.md) | Multi-agent planner + executor + specialist design | ✅ v1.0 |
| [C3-COST-PROJECTION.md](C3-COST-PROJECTION.md) | Monthly cost by phase, local vs cloud routing | ✅ v1.0 |

## Key Decisions

- **Vector DB:** Qdrant (existing) + pgvector (ERP-integrated features)
- **Embedding:** bge-m3 self-hosted (free, SOTA multilingual)
- **Chatbot models:** Haiku (simple) → Sonnet (main) → Opus (rare)
- **Phase 1 cost:** ~$130-150/tháng cho 200 users
- **Priority:** A3 Menu Engineering → A7 Nutritional Calc → A2 Ingredient Matrix → A1 Chemistry AI
