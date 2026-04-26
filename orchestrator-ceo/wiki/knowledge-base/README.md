# Knowledge Base — Hướng Dẫn Ingest (C3 AI Sprint 4)

**Ngày:** 2026-04-21  
**Dành cho:** C3 AI Engineer (RAG setup), C7 Knowledge Ops  
**Status:** Ready for ingestion

---

## Tóm Tắt Nhanh

Knowledge base này gồm **27 markdown chunks** được trích xuất từ:
- SOP vận hành ERP (Wecha nhân viên)
- Hướng dẫn kỹ thuật ERP + LMS (Passion Link / Vua An Toàn)
- Mô hình kinh doanh F&B Ecosystem
- Schema công thức + database

**Mục đích:** Làm context cho 2 chatbot Sprint 4:
1. **Chatbot nội bộ nhân viên Wecha** — hỏi cách dùng ERP, báo lỗi
2. **Chatbot alumni F&B** — hỏi công thức, kinh doanh, khóa học

---

## Bước Ingest (C3 thực hiện)

### Option A: pgvector (khuyến nghị — đã có PostgreSQL)

```bash
# 1. Cài extension (nếu chưa có)
psql -U postgres -d erp_db -c "CREATE EXTENSION IF NOT EXISTS vector;"

# 2. Chạy migration tạo bảng
psql -U postgres -d erp_db -f /path/to/create_knowledge_chunks.sql
```

```python
# 3. Ingest script
import os
import frontmatter
from pathlib import Path
from openai import OpenAI

client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
KB_ROOT = Path("/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/knowledge-base")

def ingest_all():
    subdirs = ["sop", "erp-howto", "business-model", "recipes"]
    for subdir in subdirs:
        for md_file in (KB_ROOT / subdir).glob("*.md"):
            post = frontmatter.load(md_file)
            content = post.content.strip()
            
            embedding = client.embeddings.create(
                input=content,
                model="text-embedding-3-small",
                dimensions=512
            ).data[0].embedding
            
            # Upsert vào PostgreSQL
            upsert_chunk(
                chunk_id=post["id"],
                title=post["title"],
                content=content,
                category=post.get("category", ""),
                tags=post.get("tags", []),
                source_file=post.get("source", ""),
                related_chunks=post.get("related", []),
                confidentiality=post.get("confidentiality", "internal"),
                embedding=embedding
            )
            print(f"✓ Ingested {post['id']}: {post['title']}")

ingest_all()
```

### Option B: Qdrant (nếu muốn hybrid search)

```python
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct

client = QdrantClient(host="localhost", port=6333)

# Tạo collection
client.create_collection(
    collection_name="wecha_kb",
    vectors_config=VectorParams(size=512, distance=Distance.COSINE)
)

# Upsert points
points = [
    PointStruct(
        id=hash(chunk["id"]),
        vector=chunk["embedding"],
        payload={
            "chunk_id": chunk["id"],
            "title": chunk["title"],
            "content": chunk["content"],
            "category": chunk["category"],
            "tags": chunk["tags"]
        }
    )
    for chunk in chunks
]
client.upsert(collection_name="wecha_kb", points=points)
```

---

## Tích Hợp Vào Chatbot (n8n)

```
[User message từ ERP chatbot]
    ↓
[n8n: Extract câu hỏi]
    ↓
[n8n HTTP: POST /api/v1/ai/rag-query]
    ↓ (ERP backend gọi pgvector)
[pgvector: SELECT top-5 chunks by cosine similarity]
    ↓
[n8n: Build prompt với context chunks]
    ↓
[Claude API: claude-sonnet-4-6 generate answer]
    ↓
[ERP chatbot: Hiển thị trả lời + citation [SOP-001]]
```

**API endpoint cần C1 tạo (Sprint 4):**
```
POST /api/v1/ai/rag-query
{
  "question": "Làm sao xuất kho?",
  "category_filter": ["operations", "erp-howto"],
  "top_k": 5
}
→ Response: { "chunks": [...], "answer": "..." }
```

---

## Cấu Trúc Response Chatbot

```json
{
  "answer": "Để xuất kho, bạn vào tab Xuất kho...",
  "sources": [
    { "id": "SOP-003", "title": "Kho — Nhập/Xuất/Chuyển Kho", "similarity": 0.91 },
    { "id": "ERP-004", "title": "Kho Warehouse Design", "similarity": 0.78 }
  ],
  "confidence": "high"
}
```

---

## Lưu Ý Quan Trọng

1. **Confidentiality:** Tất cả chunks `confidentiality: internal` — KHÔNG expose qua public API
2. **Auth filter:** Luôn filter `WHERE user_role IN (...)` trước khi trả chunk cho user
3. **Stale detection:** Re-embed khi source file thay đổi (dùng file `updated_at`)
4. **Tiếng Việt:** Dùng BGE-M3 nếu cần semantic search tốt hơn với tiếng Việt không dấu
5. **Xlsx pending:** `giao-an-day-hoc.xlsx` và `course_price_info.xlsx` chưa được parse — cần thêm Sprint 4

---

## Files Chưa Được Ingest (Backlog)

| File | Lý do chưa xử lý | Kế hoạch |
|------|-----------------|---------|
| `giao-an-day-hoc.xlsx` | Cần xlsx parser | C7 Sprint 4 |
| `slide-lop-hoc-mo-quan-2026-pb3.pptx` | Cần pptx parser | C7 Sprint 4 |
| `course_price_info.xlsx` | Cần xlsx parser | C7 Sprint 4 |
| SOP vận hành thực tế | Letri chưa provide file | Chờ Letri |

---

## Liên Hệ

- **C7 Knowledge** — thêm/sửa chunks, update INDEX
- **C3 AI** — embedding pipeline, vector DB, RAG API
- **C1 Backend** — tạo `/api/v1/ai/rag-query` endpoint
- **C9 UX** — chatbot UI citation display

---

*README maintained by C7 CEO Knowledge — Sprint 4 ingest target: 2026-04-28*
