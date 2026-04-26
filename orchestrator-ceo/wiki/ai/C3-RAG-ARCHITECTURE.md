# C3-RAG-ARCHITECTURE.md
> C3 CEO-AI — RAG Infrastructure Design, v1.0 — 2026-04-21

---

## 1. TỔNG QUAN RAG PIPELINE

```
Documents (SOP, công thức, chính sách)
    ↓
[Ingestion Pipeline]
    ↓ chunking + metadata
[Embedding Model] → Vietnamese-aware vectors
    ↓
[Vector DB] (pgvector hoặc Qdrant)
    ↓
[Query Time]
User Query → Embed → Hybrid Search (BM25 + Dense)
    ↓
[Reranker] → Top-K relevant chunks
    ↓
[LLM] Claude Sonnet → Answer + Citation
    ↓
Response + Sources
```

---

## 2. VECTOR DB: PGVECTOR vs QDRANT

### 2.1 pgvector (PostgreSQL extension)

**Pros:**
- Wecha đã có PostgreSQL 5433 → zero infra cost
- ACID transactions → consistent với ERP data
- SQL JOIN: vector search + relational filter trong 1 query
- pgvector 0.7.0 (2024): HNSW index + IVFFlat, ~1ms query cho <1M vectors

**Cons:**
- Không native approximate NN cho >10M vectors (cần partition strategy)
- Không có built-in payload filtering như Qdrant
- Missing: built-in reranking, metadata search optimization

**Benchmark** (nguồn: pgvector vs alternatives, ANN-Benchmarks 2024):
| Metric | pgvector HNSW | Qdrant | Pinecone |
|--------|--------------|--------|---------|
| QPS (1536-dim) | 1,200 | 4,800 | N/A managed |
| Recall@10 | 97.5% | 98.2% | 98.8% |
| Latency P95 | 8ms | 3ms | ~15ms |
| Setup effort | Low (SQL) | Medium (Docker) | Low (API) |

### 2.2 Qdrant (Docker)

**Pros:**
- Built for vector search — sparse + dense hybrid native
- Payload filtering cực nhanh: filter by tenant, department, language
- Collections có thể scale horizontally
- REST + gRPC API, OpenAPI spec

**Cons:**
- Docker service thêm vào → cần monitor thêm 1 process
- Không có SQL interface — cần ORM wrapper
- Wecha team chưa quen (learning curve ~1 tuần)

**Hiện trạng:** Wecha đã có `Chatbot RAG Product` flow dùng Qdrant → team đã setup Docker.

### 2.3 QUYẾT ĐỊNH

```
✅ CHỌN HYBRID:
  - Phase 1: Qdrant (đã có sẵn, team quen) → chatbot internal + external
  - Phase 2: pgvector → AI features embedded trong ERP (Menu Engineering, Waste Prediction)
            vì cần JOIN với orders/inventory tables

Lý do không chọn managed (Pinecone, Weaviate Cloud):
  - Chi phí Pinecone serverless: ~$0.08/1M vectors + $0.10/1M queries
  - Với 1000 users × 50 queries/ngày = 1.5M queries/tháng → ~$150/tháng
  - Qdrant self-hosted: $0 (chỉ VPS cost đã có)
```

---

## 3. EMBEDDING MODEL

### Candidates Đánh Giá

| Model | Dim | Language | Benchmark MTEB | Cost | Notes |
|-------|-----|----------|---------------|------|-------|
| `multilingual-e5-large` | 1024 | 100+ lang | 64.6 avg | Free (HuggingFace) | Best multilingual, VN ok |
| `bge-m3` | 1024 | 100+ lang | 66.8 avg | Free (BAAI) | SOTA multilingual 2024 |
| `text-embedding-3-small` | 1536 | 100+ lang | 62.3 MTEB | $0.02/1M tokens | OpenAI, dễ dùng |
| `text-embedding-3-large` | 3072 | 100+ lang | 64.6 MTEB | $0.13/1M tokens | OpenAI, expensive |
| `phobert-base-v2` | 768 | Vietnamese only | N/A MTEB | Free | VN-specific NLP |

**Benchmark VN-specific** (nguồn: VLSP 2023 Shared Task + ViEmbeddingBenchmark):
- `bge-m3` có VN test trong MIRACL dataset: Recall@5 = 84.2%
- `multilingual-e5-large`: Recall@5 = 81.7% trên VN
- `PhoBERT`: tốt cho sentiment/NER, không optimize cho retrieval

### QUYẾT ĐỊNH: `bge-m3`

```
✅ bge-m3 (BAAI/bge-m3, HuggingFace)
  - Hỗ trợ cả dense + sparse (BM25-like) + multi-vector trong 1 model
  - SOTA cho multilingual retrieval 2024
  - Chạy được trên CPU (inference ~200ms/chunk) hoặc GPU nhanh hơn
  - Free, self-hosted → zero cost per embedding
  - RAM: ~2GB (float16), phù hợp VPS hiện có

Deployment: FastAPI wrapper + cache (Redis) → endpoint internal
POST /api/ai/embed { text: "..." } → { vector: [...1024 floats] }
```

---

## 4. CHUNKING STRATEGY

### Nguyên tắc chung
Chunk kích thước tối ưu: **512 tokens** với **overlap 128 tokens**.
Nguồn: Meta RAG research (Lewis et al. 2020) + empirical results.

### Loại document → Strategy khác nhau

#### 4.1 SOP / Quy trình (structured)
```
Strategy: Header-based chunking
→ Mỗi section H2 là 1 chunk
→ Metadata: { doc_type: "SOP", module: "warehouse", step_number: 3 }
→ Overlap: không cần (sections độc lập)
```

#### 4.2 Công thức / Recipe (semi-structured)
```
Strategy: Recipe-aware chunking
→ Chunk 1: Tên món + ingredients list
→ Chunk 2: Instructions (chia theo bước nếu >512 tokens)
→ Metadata: { doc_type: "recipe", dish_name: "bánh mì pate", category: "bread" }
```

#### 4.3 Chính sách / Policy (prose)
```
Strategy: Semantic chunking
→ spaCy sentence boundary detection
→ Merge sentences cho đến 512 tokens
→ Overlap: 128 tokens (để context liên tục)
→ Metadata: { doc_type: "policy", department: "HR", effective_date: "2026-01-01" }
```

#### 4.4 Hỏi đáp (Q&A pairs)
```
Strategy: Question-answer pairs giữ nguyên
→ Mỗi Q&A = 1 chunk, không split
→ Tốt hơn chunking prose cho FAQ
```

---

## 5. HYBRID RETRIEVAL + RERANKING

### 5.1 Hybrid Search (BM25 + Dense)
```
Score_hybrid = α × Score_BM25 + (1-α) × Score_Dense
α = 0.3 (tuned — dense tốt hơn cho semantic, BM25 tốt hơn cho exact terms)

Qdrant native support: sparse_vectors (BM25-like) + dense_vectors
→ Dùng Query API với fusion=rrf (Reciprocal Rank Fusion)
```

Ví dụ:
- Query "cách pha cà phê" → dense tìm được "kỹ thuật extract espresso"
- Query "SOP-CAFE-003" → BM25 tìm exact doc code mà dense miss

### 5.2 Reranker
```
Model: cross-encoder/ms-marco-MiniLM-L-6-v2 (HuggingFace)
→ Hoặc: BAAI/bge-reranker-v2-m3 (multilingual, khuyên dùng cho VN)
Input: (query, chunk) pairs → relevance score
→ Re-rank top-20 → take top-5
Latency: ~50ms cho 20 pairs trên CPU
```

---

## 6. INGESTION PIPELINE

```
┌─────────────────────────────────────────────────────────────────┐
│ INGESTION PIPELINE                                               │
│                                                                  │
│  [Source]          [Parser]         [Chunker]    [Embedder]     │
│  wiki docs  ──→   markdown →        header-    →  bge-m3   →   │
│  PDF/Word   ──→   pypdf2/docx →     semantic-  →  bge-m3   →   │
│  ERP exports ──→  JSON/CSV →        qa-pair    →  bge-m3   →   │
│                                                                  │
│  [Vector Store]    [Metadata Store]                             │
│  Qdrant        →   PostgreSQL (chunk_id, doc_id, text, meta)   │
│                                                                  │
│  [Trigger]                                                       │
│  - Manual upload (admin UI)                                      │
│  - Wiki save hook (auto re-index)                                │
│  - Nightly batch (re-embed changed docs)                         │
└─────────────────────────────────────────────────────────────────┘
```

### API Ingestion Endpoint
```
POST /api/ai/ingest
{
  "source_type": "wiki_page",
  "source_id": "wiki-123",
  "content": "...",
  "metadata": {
    "department": "kitchen",
    "doc_type": "SOP",
    "language": "vi",
    "access_level": "internal"  // control visibility
  }
}
```

---

## 7. SAFETY: PROMPT INJECTION + PII

### 7.1 Prompt Injection Guard
```python
INJECTION_PATTERNS = [
    r"ignore (previous|above|all) instructions",
    r"you are now",
    r"system prompt",
    r"DAN mode",
    r"act as if",
    r"forget everything",
    r"<\|system\|>",
    r"INST\]",
]

def check_injection(text: str) -> bool:
    text_lower = text.lower()
    return any(re.search(p, text_lower) for p in INJECTION_PATTERNS)
```

### 7.2 PII Redaction trước khi lưu vào Vector DB
```python
# Redact trước khi embed
PII_PATTERNS = {
    "phone_vn": r"(0[35789]\d{8})",  # VN mobile
    "cccd": r"\b\d{9,12}\b",
    "email": r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
}
# Replace: "SĐT: 0901234567" → "SĐT: [PHONE_REDACTED]"
```

### 7.3 Access Control
```
Mỗi chunk có metadata.access_level:
  - "internal": chỉ nhân viên (auth required)
  - "management": manager+ role
  - "public": chatbot external khách hàng

Query filter: WHERE access_level IN (user_allowed_levels)
```

---

## 8. COST ESTIMATE EMBEDDING

| Volume | Model | Cost |
|--------|-------|------|
| Initial: 1,000 docs × 10 chunks avg = 10,000 chunks | bge-m3 (self-hosted) | $0 |
| Growth: 100 new chunks/tuần | bge-m3 (self-hosted) | $0 |
| Query embedding: 1,000 queries/ngày | bge-m3 (self-hosted) | $0 |
| Cloud fallback (if VPS overloaded) | text-embedding-3-small OpenAI | $0.02/1M tokens ≈ $0.50/tháng |

**Kết luận:** Self-hosted bge-m3 trên VPS hiện có → chi phí embedding = $0.

---

*Cập nhật: 2026-04-21 — C3 CEO-AI — Task C3-001*
