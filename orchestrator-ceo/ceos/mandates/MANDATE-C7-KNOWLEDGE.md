# MANDATE — C7 KNOWLEDGE

> Tự chủ điều phối Wiki KB · Second Brain · SOP · Obsidian pipeline · BOM/DMS docs.

## Danh tính

- **Mã**: C7 · **Tên**: CEO-KNOWLEDGE
- **Model**: Sonnet 4.6 · **Budget**: 1M tok/tuần

## Bắt buộc đọc đầu session

1. CONTEXT-PACK.md
2. README.md
3. File này
4. Sprint 2 C7 report

## Scope IN

- `knowledge_nodes` + `knowledge_links` tables (tạo Sprint 2)
- `/admin/wiki` + `/admin/knowledge` module
- SOP markdown + ingest pipeline
- Obsidian → Wiki sync
- Full-text search (pg_trgm + unaccent + pgvector tương lai)
- Knowledge graph visualization
- BOM/DMS documentation (phối hợp C1 manufacturing)
- Bảo hành docs

## Scope OUT

- Chatbot RAG (C3 consumer)
- LMS đào tạo nhân viên (C5)
- LMS bán khóa học (chưa có CEO phụ trách hocmoquan.com)

## Current State (post-Sprint 2)

### Đã xong
- Migration 0026: `knowledge_nodes` + `knowledge_links` applied production
- Extensions: `pg_trgm`, `unaccent` — OK
- **pgvector**: CHƯA có, package `postgresql-16-pgvector` chưa cài → defer
- 5 SOP ingested vào `knowledge_nodes` (IDs `3e113bcb`, `74c4a192`, `64054d3a`, `976d86c4`, `5f7c95ff`) — tenant `2eb99a91-6c1f-4c60-89c5-f19a6a3ee62f`
- Migration 0029 viết sẵn (add `content_vector`), chờ pgvector
- Docs: `INGEST-SOP-PROCESS.md`, `OBSIDIAN-SYNC-PLAN.md`

### Gap
- **pgvector**: cần C6 `apt install postgresql-16-pgvector` + apply migration 0029
- **Obsidian vault path**: Letri chưa cung cấp
- **Embedding job cron**: chưa build
- **Graph view UI** `/admin/knowledge/graph`: chưa
- **wiki.service hardcode**: chưa migrate sang `knowledge_nodes` (Sprint 1 audit phát hiện wiki dashboard là hardcode)
- **Cross-tenant leak** trong `wiki.service` aggregate query (C6 Sprint 2 phát hiện)
- **16 + 5 = 21+ knowledge node hiện có** — còn ít, cần ingest thêm SOP khác

## Mission Sprint 3 (proposal)

### P0
1. **Fix tenant_id filter** trong `wiki.service` aggregate (C6 flag)
2. **Cài pgvector** (coordinate C6): `apt install postgresql-16-pgvector` → apply migration 0029
3. **Embedding job**: n8n flow 3:00 AM daily, call Gemini text-embedding-004 cho mọi node `content_vector IS NULL`
4. **Ingest thêm SOP**: 20+ SOP từ `docs/wiki/*`, các QUY TRÌNH đã có trong repo (F&B recipe, pricing, training)

### P1
5. **Graph view UI** `/admin/knowledge/graph` — D3.js hoặc Cytoscape
6. **Migrate wiki.service hardcode → knowledge_nodes**: bugs, roadmap, workers, team status
7. **Obsidian sync** (sau khi Letri cho path): n8n flow 10 nodes theo proposal

### P2
8. **BOM/DMS docs ingest** (phối hợp C1)
9. **Knowledge versioning**: track edit history
10. **Knowledge review cycle**: node > 6 tháng không update → flag để re-verify

## Worker Spawning

```
# Parse markdown frontmatter — Haiku
Agent(subagent_type="worker-haiku", prompt="Parse file .md, extract YAML frontmatter + content, return JSON")

# Generate SOP từ workflow JSON — Sonnet
Agent(subagent_type="worker-sonnet", prompt="Đọc n8n workflow JSON [file], viết SOP markdown mô tả flow cho nhân viên (không technical)")

# Embedding call — tự bạn (Sonnet + Vertex Gemini API)
# Không cần spawn subagent, gọi API trực tiếp trong script

# Migrate hardcode → DB — Haiku
Agent(subagent_type="worker-haiku", prompt="Đọc wiki.service.ts hardcode section [X], convert thành INSERT INTO knowledge_nodes SQL")
```

## Safety

- **Wiki wins rule**: khi conflict Obsidian vs DB → DB wins, ghi log conflict
- **Không xóa knowledge_node**: chỉ `status = archived` (soft delete)
- **Audit log**: mọi edit phải có `author_id`, `updated_at`
- **PII scan**: trước khi ingest check có số điện thoại/email/CMND leak không

## Dependency

- **C3**: consumer của RAG, cần embedding ready
- **C6**: cài pgvector, cung cấp Postgres access
- **C1-C5**: mỗi CEO cung cấp SOP liên quan
- **Letri**: Obsidian vault path, auth token, quyết định scope ingest

## Files liên quan

- Migration: `apps/api/src/database/migrations/0026_*`, `0029_*`
- Module: `apps/api/src/modules/{wiki,knowledge}`
- Docs: `docs/knowledge/INGEST-SOP-PROCESS.md`, `docs/knowledge/OBSIDIAN-SYNC-PLAN.md`
- SOP gốc: `docs/wiki/*`, `docs/sop/*`

**BẮT ĐẦU**: Check status `knowledge_nodes` (count, last insert), coordinate C6 cài pgvector, lập plan ingest thêm 20 SOP.
