# KICKOFF — SPRINT 2 (W2: 2026-04-27 → 2026-05-03)

**Active CEO:** C1-COMMERCE · **C2-INTEGRATION (mới)** · C6-PLATFORM · C7-KNOWLEDGE
**Idle:** C3-AI · C4-FINANCE · C5-PEOPLE
**Trạng thái:** CEO Letri đã duyệt toàn bộ plan Sprint 1 report.

## Safety Rule chung

1. **Fix code + SQL trong REPO LOCAL** `/Users/letri/Projects/erp-project/claude/pos-system/` — branch riêng
2. **KHÔNG push/deploy production** mà không có approve explicit từ Letri
3. **Production-destructive SSH ops** (xóa file, restart docker, apply migration): viết script + dry-run, chờ Letri approve từng command
4. **Low-risk ops** (chmod, tạo file backup script): OK thực thi
5. Mỗi CEO nộp **Danh sách "CẦN LETRI APPROVE"** cuối báo cáo — tách riêng action an toàn đã làm vs action chờ duyệt

## Default decisions (Letri chưa trả lời chi tiết, dùng default)

- **W17 Excel**: seed `inventory_stock = 0` cho 1126 SP còn thiếu (dry-run SQL, chưa apply)
- **Migration 0026**: C7 verify pgvector; apply 0026 an toàn; 0027 (vector) chờ Letri confirm pgvector có
- **Obsidian path**: DEFER setup sync, C7 chỉ ingest 5 SOP markdown hiện có
- **Backup cloud**: C6 viết script + test local; push B2/S3 chờ Letri cung cấp credential
- **Chatbot V2/V3 switch**: C3 idle tuần 2, không cần quyết

## C1-COMMERCE — Sprint 2

**Mission:** Fix 3 bugs + build dashboard + seed inventory script. All local.

### Deliverables
1. Branch `fix/event-emitter-sprint2` với 3 commit riêng:
   - Commit 1: Fix BUG-001 `orders.service.ts:116-126` — query qty trước/sau, emit đúng
   - Commit 2: Fix BUG-002 `inventory.service.ts` 3 hàm — pattern giống `createTransaction()`
   - Commit 3: Fix BUG-003 `payments.service.ts` — inject EventEmitter2 + emit `PAYMENT_COMPLETED`
2. Unit test cho 3 bug (nếu testing framework có sẵn)
3. Trang `/admin/revenue-dashboard` (replace stub 12-line redirect):
   - Cards: Doanh thu / Đơn hàng / TB đơn / Tăng trưởng
   - Line chart theo kênh
   - Top 10 SP lợi nhuận
   - Filter branch + date range + export Excel
   - Dùng API đã sẵn: `/api/reports/revenue-by-channel`, `/api/reports/profit-by-product`, `/api/reports/kpi-overview`
4. Script `scripts/seed-inventory-stock-1126.sql` + script rollback + dry-run report (COUNT before/after)

### Out of scope
- KHÔNG chạm payment integration (C2)
- KHÔNG chạm HĐĐT (C4)
- KHÔNG push production
- KHÔNG apply SQL seed production (chờ approve)

### Budget
- Sonnet: ~800k
- Haiku (boilerplate test, DTO): ~200k

## C2-INTEGRATION — Sprint 2 (Kickoff)

**Mission:** Build adapter VNPay + MoMo + n8n flow. Local test only.

### Deliverables
1. Module mới `/apps/api/src/modules/payment-gateway/`:
   - `vnpay.service.ts` — tạo URL thanh toán + verify IPN + refund
   - `momo.service.ts` — AIO payment + IPN verify + refund
   - `payment-gateway.controller.ts` — `POST /api/payment-gateway/vnpay/create`, `/vnpay/ipn`, `/momo/create`, `/momo/ipn`
   - `payment-gateway.module.ts`
2. Config env template `.env.example` thêm: `VNPAY_TMN_CODE`, `VNPAY_SECRET`, `VNPAY_RETURN_URL`, `VNPAY_IPN_URL`, `MOMO_PARTNER_CODE`, `MOMO_ACCESS_KEY`, `MOMO_SECRET_KEY`
3. n8n flow JSON `flows/15-payment-ipn-webhook.json`: nhận IPN → verify → call ERP `PaymentsService.markTransactionSuccess()` → emit `PAYMENT_COMPLETED` (đã fix BUG-003 nhờ C1)
4. Test case: sandbox credentials VNPay/MoMo (dùng public sandbox document) — chạy 1 transaction fake success
5. Document tích hợp: README đặt trong module

### Out of scope
- KHÔNG chạm `payments.service.ts` core (C1 đã fix BUG-003 ở đó)
- KHÔNG chạm Shopee/Lazada/Tiki (Sprint 3)
- KHÔNG chạm shipping (Sprint 3)
- KHÔNG deploy production — chỉ merge chờ Letri review

### Budget
- Sonnet: ~700k (service logic, n8n flow)
- Haiku (boilerplate DTO, validator): ~300k

### Dependency
- Đợi C1 commit BUG-003 fix trước khi n8n flow dùng `PAYMENT_COMPLETED` event — C1 ưu tiên commit này Day 1

## C6-PLATFORM — Sprint 2

**Mission:** Execute security fix LOW-RISK, viết script fix CRITICAL chờ approve, setup backup + monitoring stack.

### Deliverables

**A — Execute ngay (low risk):**
1. Fix S3: `chmod 600 /opt/pos-system/apps/api/.env` + `chown root:root` (đã duyệt) — test app còn read được sau

**B — Viết script + dry-run, CHỜ LETRI APPROVE trước khi execute:**
2. Fix S1: `scripts/fix-authorized-keys.sh`
   - Backup `/root/.ssh/authorized_keys` → `/root/.ssh/authorized_keys.backup-$(date)`
   - Verify dòng 51 là public key hợp lệ (parse + ssh-keygen -l)
   - Rewrite file chỉ chứa dòng 51
   - Verify SSH từ session khác (manual test)
3. Fix S2: `scripts/close-docker-ports.md` — document + `docker-compose.override.yml` bind về `127.0.0.1` cho Qdrant/n8n/postgres. Kèm test plan app còn connect được
4. Fix S4 (SSL expired): liệt kê cert config cần xóa + `certbot delete` command list. Không execute.

**C — Viết + test local:**
5. `scripts/backup-postgres-cron.sh` — `pg_dump pos_db | gzip → /opt/backup/daily/pos_db-$(date).sql.gz`. Retention 7 ngày local. Rclone push cloud chờ credentials.
6. `crontab-entry.txt` — cron line 02:00 daily.
7. `monitoring/docker-compose.yml` — Grafana + Loki + Prometheus + node_exporter + postgres_exporter + Uptime Kuma. Port không expose internet, chỉ 127.0.0.1 + Nginx proxy subdomain. Chưa deploy.

### Out of scope
- KHÔNG reboot VPS (210 updates defer Sprint 3)
- KHÔNG xoay secret hiện có
- KHÔNG chạm DB ghi
- KHÔNG execute S1/S2/S4 production không có approve

### Budget
- Sonnet: ~600k (scripts + docker-compose)
- Haiku (parse nginx configs, format docs): ~300k
- Opus (decision ngắn): ~100k

## C7-KNOWLEDGE — Sprint 2

**Mission:** Verify pgvector, apply migration 0026 an toàn, ingest 5 SOP, defer Obsidian sync.

### Deliverables
1. Verify pgvector: `ssh root@VPS 'sudo -u postgres psql pos_db -c "SELECT * FROM pg_extension WHERE extname=$$vector$$;"'` (read-only check)
2. Apply migration 0026 (tạo `knowledge_nodes`, `knowledge_links`) — chỉ CREATE TABLE, an toàn:
   - Backup DB trước: `pg_dump pos_db -t knowledge_nodes -t knowledge_links > pre-0026.sql`
   - Apply qua `drizzle-kit push` hoặc SQL trực tiếp
   - Verify table tồn tại + empty
3. Nếu pgvector có: apply migration 0027 (add embedding column). Nếu không: skip + note cài `apt install postgresql-16-pgvector` Sprint 3
4. Ingest 5 SOP từ báo cáo Sprint 1 (SOP 1-5) vào `knowledge_nodes` qua `POST /api/knowledge/nodes`
5. Test full-text search với `unaccent` extension — `CREATE EXTENSION IF NOT EXISTS unaccent;` + query "tra sua" tìm được "trà sữa"
6. Document `docs/knowledge/INGEST-SOP-PROCESS.md` — quy trình ingest SOP mới
7. Obsidian sync: **DEFER** — viết proposal `docs/knowledge/OBSIDIAN-SYNC-PLAN.md`, không execute

### Out of scope
- KHÔNG chạm chatbot RAG (C3)
- KHÔNG chạm LMS (C5)
- KHÔNG setup Obsidian sync

### Budget
- Sonnet: ~500k
- Haiku (format SOP, API calls): ~400k
- Opus: ~100k

## Tổng budget Sprint 2

- C1: ~1M tok
- C2: ~1M tok
- C6: ~1M tok
- C7: ~1M tok
- Opus orchestrator: ~500k
- **Total: ~4.5M tok/tuần ≈ 18M/tháng ≈ 7.5% quota Max 20x**

## Fri 2026-05-01 16:00 — Review meeting

Opus aggregate 4 CEO report → present Letri → approve Sprint 3 kickoff + các approve pending (S1/S2/S4, deploy cloud backup, deploy marketplace).
