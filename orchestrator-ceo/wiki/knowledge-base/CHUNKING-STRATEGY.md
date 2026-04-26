# Chunking Strategy — RAG Knowledge Base

**Ngày:** 2026-04-21  
**Scope:** Wecha ERP + Passion Link LMS + Vua An Toàn F&B  
**Vector DB target:** pgvector (PostgreSQL) cho KB SOP/wiki nội bộ; Qdrant (đã cài VPS 157.10.199.124:6333) cho chatbot product catalog (SOP-011)  
**Embedding model:** text-embedding-3-small (OpenAI) hoặc BGE-M3 (multilingual, tốt cho tiếng Việt)

---

## 1. Chunk Size

| Loại nội dung | Chunk size | Overlap | Lý do |
|--------------|-----------|---------|-------|
| SOP (quy trình từng bước) | 300–400 tokens | 50 tokens | Mỗi bước = 1 đơn vị hành động |
| ERP Howto (mô tả tính năng) | 400–500 tokens | 75 tokens | Cần đủ context để trả lời |
| Business model (chiến lược) | 450–500 tokens | 100 tokens | Khái niệm liên kết nhau |
| Recipes/Schema (kỹ thuật) | 200–350 tokens | 30 tokens | Cấu trúc ngắn, chính xác |
| FAQ (Q&A pairs) | 150–250 tokens/cặp | 0 | Mỗi cặp là 1 chunk độc lập |

**Quy tắc chung:** 1 file = 1 chunk (đã thiết kế ≤ 500 tokens/file). Không split thêm trừ khi file vượt 600 tokens.

---

## 2. Metadata Schema cho Vector DB

Mỗi vector cần lưu metadata sau (dùng cho pre-filtering):

```json
{
  "chunk_id": "SOP-001",
  "title": "Đăng Nhập & Chọn Môi Trường Làm Việc",
  "category": "operations",
  "tags": ["dang-nhap", "CSDL", "chi-nhanh"],
  "source_file": "USER-GUIDE-VN.md",
  "related_chunks": ["SOP-002", "ERP-001"],
  "embedding_ready": true,
  "confidentiality": "internal",
  "language": "vi",
  "last_updated": "2026-04-21",
  "chatbot_target": ["nhan-vien-wecha", "alumni-fnb"]
}
```

---

## 3. Embedding Pipeline

### Bước 1: Parse markdown → extract content
```python
# Loại bỏ YAML frontmatter, giữ nội dung
import frontmatter

def parse_kb_file(filepath):
    post = frontmatter.load(filepath)
    return {
        "metadata": post.metadata,
        "content": post.content,
        "chunk_id": post["id"]
    }
```

### Bước 2: Tiền xử lý tiếng Việt
```python
# Không cần word segmentation cho embedding (model đã xử lý)
# Chỉ normalize whitespace + remove markdown artifacts
import re

def preprocess_vi(text):
    text = re.sub(r'#{1,6}\s', '', text)        # bỏ heading markers
    text = re.sub(r'\*\*|\*|`{1,3}', '', text)  # bỏ bold/italic/code
    text = re.sub(r'\n{3,}', '\n\n', text)       # normalize newlines
    return text.strip()
```

### Bước 3: Generate embedding
```python
# Option A: OpenAI (nhanh, tốn phí)
from openai import OpenAI
client = OpenAI()

def embed(text):
    response = client.embeddings.create(
        input=text,
        model="text-embedding-3-small",  # 1536 dims, rẻ
        dimensions=512  # giảm dims để tiết kiệm storage
    )
    return response.data[0].embedding

# Option B: BGE-M3 local (miễn phí, tốt cho tiếng Việt)
# from FlagEmbedding import BGEM3FlagModel
# model = BGEM3FlagModel('BAAI/bge-m3', use_fp16=True)
# embeddings = model.encode(texts)['dense_vecs']
```

### Bước 4: Upsert vào pgvector
```sql
-- Schema bảng
CREATE TABLE knowledge_chunks (
  id VARCHAR(20) PRIMARY KEY,          -- "SOP-001"
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(50),
  tags TEXT[],
  source_file VARCHAR(255),
  related_chunks TEXT[],
  confidentiality VARCHAR(20) DEFAULT 'internal',
  chatbot_target TEXT[],
  embedding vector(512),               -- hoặc 1536 nếu không giảm dims
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index cho ANN search
CREATE INDEX ON knowledge_chunks USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 10);  -- lists ≈ sqrt(n_chunks)

-- Index cho metadata filter
CREATE INDEX ON knowledge_chunks USING GIN (tags);
CREATE INDEX ON knowledge_chunks (category);
```

---

## 4. Retrieval Strategy

### 4.1 Semantic Search (dense retrieval)
```sql
-- Top-5 chunks gần nhất theo cosine similarity
SELECT id, title, content, category, tags,
       1 - (embedding <=> query_embedding) AS similarity
FROM knowledge_chunks
WHERE category = ANY(ARRAY['operations', 'erp-howto'])  -- pre-filter
  AND confidentiality = 'internal'
ORDER BY embedding <=> query_embedding
LIMIT 5;
```

### 4.2 Hybrid Search (nếu dùng Qdrant)
```python
# Dense + sparse (BM25) reranking
from qdrant_client import QdrantClient
from qdrant_client.models import SearchRequest, NamedVector

results = client.search(
    collection_name="wecha_kb",
    query_vector=NamedVector(name="dense", vector=query_embedding),
    limit=10,
    with_payload=True,
    score_threshold=0.65  # lọc kết quả kém chất lượng
)
```

### 4.3 Metadata Pre-filtering (quan trọng)
```python
# Phân loại câu hỏi trước khi search
def classify_query(question):
    keywords_sop = ["làm sao", "cách", "quy trình", "bước", "hướng dẫn"]
    keywords_erp = ["tính năng", "module", "hệ thống", "ERP", "màn hình"]
    keywords_recipe = ["công thức", "nguyên liệu", "pha chế", "BOM"]
    keywords_biz = ["kinh doanh", "doanh thu", "chiến lược", "khóa học"]
    
    # → return category filter để giảm search space
```

---

## 5. RAG Context Assembly

```python
# Lắp context vào prompt cho Claude
def build_rag_prompt(question, retrieved_chunks):
    context = "\n\n---\n\n".join([
        f"[{c['id']}] {c['title']}\n{c['content']}"
        for c in retrieved_chunks
    ])
    
    return f"""Bạn là trợ lý nội bộ Wecha. Trả lời bằng tiếng Việt dựa trên tài liệu sau.
Nếu không có thông tin trong tài liệu, nói "Tôi chưa có thông tin về vấn đề này".

## Tài liệu tham khảo:
{context}

## Câu hỏi:
{question}

## Trả lời:"""
```

---

## 6. Lịch Tái Embedding

| Trigger | Action |
|---------|--------|
| Thêm file mới vào KB | Embed file mới, upsert vector |
| Cập nhật nội dung file | Xóa vector cũ, embed lại |
| Thay đổi embedding model | Re-embed toàn bộ KB (~27 chunks, < 1 phút) |
| Sprint mới (Sprint 4+) | Review KB, thêm SOP mới, re-index |

---

## 7. Estimated Cost (OpenAI text-embedding-3-small)

- 27 chunks × 400 tokens avg = ~10,800 tokens
- Cost: ~$0.0002 (rất rẻ — embedding 1 lần)
- Re-embedding toàn bộ: < $0.001
- **Recommendation:** Embed lần đầu với OpenAI, nếu cần offline → switch BGE-M3 local

---

*CHUNKING-STRATEGY maintained by C7 — review trước mỗi sprint khi thêm chunk mới*
