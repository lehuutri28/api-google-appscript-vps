# KICKOFF — SPRINT 1 (W1: 2026-04-20 → 2026-04-26)

**Active CEO con**: C1-COMMERCE · C6-PLATFORM · C7-KNOWLEDGE
**Idle:** C2, C3, C4, C5 (bật tuần sau)
**Mục tiêu Sprint 1:** Chuẩn hóa nền tảng + unblock P0 revenue bugs + plan data migration.

---

## C1-COMMERCE — Tuần 1

**Mission:** Audit backlog W15/W16/W17 và chuẩn bị patch plan cụ thể (chưa execute fix toàn bộ).

### Deliverables (nộp EOW)
1. Báo cáo root cause 3 bug event emitter (BUG-001/002/003)
2. Wireframe + API contract cho 6 trang frontend thiếu (W16)
3. Kế hoạch import 1143 SP (W17): nguồn dữ liệu, schema mapping, rollback strategy
4. Risk matrix (DB migration, downtime estimate)

### Out of scope
- Không fix bug ngay tuần này (cần review plan với Letri)
- Không đụng thanh toán/marketplace (thuộc C2)
- Không đụng HĐĐT logic (thuộc C4)

### Budget
- Sonnet: ~600k token
- Haiku (explorer): ~300k token
- Opus (reviewer cuối): ~100k

### Success criteria
- Plan đủ chi tiết để dev junior có thể execute tuần 2
- Có test plan kèm
- Rollback < 15 phút nếu fail

---

## C6-PLATFORM — Tuần 1

**Mission:** Baseline audit VPS + security + backup + monitoring gap (chưa setup).

### Deliverables (nộp EOW)
1. VPS health report: RAM/disk/CPU, Docker container status, open port
2. Security audit baseline: SSH config, firewall, user/role, secrets management
3. Backup gap analysis: current backup có gì, thiếu gì (PITR? off-site?)
4. Monitoring gap: log/metric/trace hiện tại, đề xuất stack (Grafana/Loki/Prom vs alternatives)
5. Multi-tenant readiness assessment

### Out of scope
- Không cài tool mới tuần này (cần review stack với Letri)
- Không sửa nginx/docker config
- Không reset password / xoay secret

### Budget
- Sonnet: ~500k token
- Haiku (SSH + parse log): ~400k
- Opus (security reasoning): ~100k

### Success criteria
- Tìm được ≥ 3 CVE / misconfig có impact thực
- Đề xuất 1 stack monitoring cost-effective < $20/tháng
- Plan backup có RPO/RTO rõ

---

## C7-KNOWLEDGE — Tuần 1

**Mission:** Audit Wiki schema hiện tại + thiết kế knowledge_nodes/links + ingest 13 n8n flows thành SOP MVP.

### Deliverables (nộp EOW)
1. Current Wiki schema diff với target (knowledge_nodes, knowledge_links)
2. Migration SQL proposal + rollback
3. SOP template (markdown) cho 13 n8n workflows (ít nhất 5 flow quan trọng nhất)
4. Full-text search design (Postgres tsvector vs ElasticSearch vs Qdrant hybrid)
5. Obsidian → Wiki sync pipeline proposal

### Out of scope
- Không execute migration DB tuần này
- Không đụng chatbot RAG (C3)
- Không đụng LMS đào tạo (C5)

### Budget
- Sonnet: ~500k token
- Haiku (parse n8n JSON → SOP): ~400k
- Opus: ~100k

### Success criteria
- 5 SOP chất lượng cao, dùng được ngay
- Schema migration an toàn (có rollback, không mất data)
- Full-text search benchmark < 300ms median

---

## Tuần review (Fri 2026-04-25 16:00)

3 CEO nộp báo cáo → Opus aggregate → trình Letri duyệt trước khi Sprint 2 kickoff.

**Tổng budget Sprint 1:** ~3M token (3 CEO × ~1M).
**Tổng budget dự kiến tháng 4:** ~12M token (Sprint 1+2+3+4). Max 20x cover gấp ~5-8 lần.
