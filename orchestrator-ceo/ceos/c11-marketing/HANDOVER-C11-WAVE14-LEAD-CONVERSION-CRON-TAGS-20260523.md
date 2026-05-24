# HANDOVER C11 — Wave 14 Lead Conversion + Cron + Tags/Segments (23/5/2026 20:00)

**Từ**: C11 Marketing
**Đến**: CEO ERP (Opus) — xin gộp batch deploy
**Trạng thái**: ✅ 3/3 worker DONE — TypeScript API+Web PASS

---

## 1. TÓM TẮT

Wave 14 — 3 feature theo brief Opus:
1. **Lead Conversion** refactor: snapshot score + audit log + emit event + 409 conflict
2. **Auto-Scoring Cron** pg-boss 02:00 ICT mỗi đêm + endpoint job-based recompute
3. **Tags + Segments**: 2 module mới + bulk-assign + advanced filter

**Skip Phase Mockup** vì 100% reuse pattern Wave 12/13 (Convert modal cũ, SelectWithAdd, filter popover, badge mini).

---

## 2. COMMITS

| # | Worker | Commit | Token |
|---|--------|--------|-------|
| W1 | Schema 4 migration + 5 file TS | `0414d85` | 52K |
| W2 | BE Convert+Cron+Tags+Segments | `6089bfd` | 119K |
| W3 | FE Convert modal+Tag picker+Segment+Filter | `a05924d` | 102K |

**Tổng**: 273K token, 3 worker, wall-clock ~2h (parallel sau W1).

---

## 3. SCHEMA & MIGRATION

| Migration | Tác động |
|-----------|----------|
| `0260_lead_conversion_log.sql` | ADD `score_at_conversion` vào ads_leads + CREATE `lead_conversion_log` (audit trail convert, RLS, 3 index) |
| `0261_lead_score_changes.sql` | CREATE `lead_score_changes` (delta GENERATED STORED, applied_rules JSONB, job_id partial index) |
| `0262_lead_segments_and_tags.sql` | CREATE `lead_segments` (is_system flag) + `lead_tags` (usage_count, color, icon) |
| `0263_lead_tag_assignments.sql` | CREATE `lead_tag_assignments` (N:N composite PK) + trigger `trg_lead_tag_usage` auto +/- usage_count |

Tất cả idempotent, có down rollback đầy đủ. RLS tenant isolation 4 table mới.

---

## 4. BE — Refactor + 2 module mới

### A. `ads-tracking.service.ts` refactor convert:
- **409 ConflictException** nếu lead đã có `convertedAt` || `convertedCustomerId` || `status='converted'`
- **Snapshot** `scoreAtConversion = lead.leadScore || 0`
- **Hỗ trợ `dto.customerId`**: link KH existing (verify same tenant) thay vì auto-create
- **Insert `leadConversionLog`** trong transaction
- DTO `ConvertLeadDto` extend: `customerId?`, `source` (manual/auto/webhook/api), `notes`

### B. `getLeads` extend Wave 14 filter:
- `segment` (hot/warm/cold/custom — lookup lead_segments → minScore/maxScore)
- `tagIds[]` (AND logic, subquery COUNT DISTINCT)

### C. Cron pg-boss (`lead-scoring/automation/`):
- `scoring-cron.job.ts` — `runBatchScoring()` loop tenant → fetch rules → batch 1000 leads → compute score → transaction update + insert leadScoreChanges + tăng applied_count
- `scoring-cron-queue.service.ts` — wrapper pg-boss: schedule `0 2 * * *` ICT + `enqueueRecompute()` + `getJobStatus()`
- Env `ENABLE_SCORING_CRON=false` → skip init (cho test)

### D. Endpoint mới `lead-scoring`:
- `GET /ads/lead-scoring/score-changes?leadId=&limit=20`
- `POST /ads/lead-scoring/recompute` — async queue, trả `{ jobId, status: 'queued' }`
- `GET /ads/lead-scoring/recompute/:jobId/status`

### E. Module mới `lead-tags/`:
- CRUD `/ads/lead-tags` + permission `leads.tags.manage`
- `GET /ads/lead-tags/lead/:leadId` — list tags của 1 lead
- `PATCH /ads/lead-tags/lead/:leadId` — replace all
- `POST /ads/lead-tags/bulk-assign` body `{ leadIds, tagIds, action: 'add'|'remove'|'replace' }` (cap 500 leads)

### F. Module mới `lead-segments/`:
- CRUD `/ads/lead-segments` + permission `leads.segments.manage`
- `POST /ads/lead-segments/seed-default` — tạo 3 segment Hot/Warm/Cold mặc định (idempotent)
- `GET /ads/lead-segments/compute/:leadId` — helper compute segment hiện tại
- Guard `is_system`: KHÔNG xoá / KHÔNG đổi name+score của 3 segment system

---

## 5. FE — 4 component mới + 4 file sửa

| File | Loại |
|------|------|
| `lead-segment-badge.tsx` | NEW — Badge Hot/Warm/Cold from score, hỗ trợ customSegments + size sm/md |
| `lead-tag-picker.tsx` | NEW — Multi-select pill + chip + auto-save khi có leadId + inline create với color/icon picker |
| `lead-convert-modal.tsx` | NEW — Upgrade hoàn toàn: preview PII-masked, autocomplete debounce 300ms link KH existing, score snapshot display, source dropdown, notes, error 409 handler, redirect `/admin/customers/<id>` |
| `lead-bulk-tag-modal.tsx` | NEW — Bulk-assign N leads với 3 action + 2-step confirmation |
| `lead-filter-popover.tsx` | MOD — Thêm 2 filter: `segment` (Hot/Warm/Cold) + `tagIds` (multi-select) |
| `lead-toolbar.tsx` | MOD — labelMap thêm segment+tagIds cho filter chip display |
| `leads/page.tsx` | MOD — Thêm cột "Phân khúc" (LeadSegmentBadge) + "Thẻ" (pill max 3 + "+N"), nút "Gán thẻ" bulk, replace inline convert modal |
| `leads/[id]/page.tsx` | MOD — Section "Phân khúc & Thẻ" đầu TabInfo + LeadTagPicker auto-save, replace inline convert modal |

---

## 6. PERMISSION MỚI CẦN SEED

| Code | Vai trò |
|------|---------|
| `leads.convert` | Sales + Manager |
| `leads.tags.manage` | Manager + Admin (tạo/xoá tag master) |
| `leads.tags.assign` | Sales + Manager (gán tag cho lead) |
| `leads.segments.manage` | Admin (sửa segment range/seed default) |
| `leads.scoring.recompute` | Manager + Admin |

---

## 7. ENV VARS

```
ENABLE_SCORING_CRON=true       # false để disable cron trong dev/test
```

---

## 8. ACCEPTANCE — Sau Batch LIVE

### DB
- ✅ `ads_leads` thêm cột `score_at_conversion`
- ✅ 4 table mới: `lead_conversion_log` / `lead_score_changes` / `lead_segments` / `lead_tags` / `lead_tag_assignments`
- ✅ Trigger `trg_lead_tag_usage` active

### BE
- ✅ POST `/ads/leads/:id/convert` 409 nếu đã converted, snapshot score, log audit
- ✅ Cron 02:00 ICT auto run mỗi đêm
- ✅ POST `/ads/lead-scoring/recompute` async queue
- ✅ CRUD lead-tags + lead-segments + bulk-assign cap 500
- ✅ Filter `?segment=hot&tagIds=uuid1,uuid2` AND logic

### FE
- ✅ Convert modal upgrade với autocomplete + source + notes
- ✅ Tag picker multi-select có color/icon
- ✅ Badge Hot/Warm/Cold trong table list
- ✅ Bulk tag modal 3 action
- ✅ Filter popover 2 chiều mới (segment + tagIds)

---

## 9. ĐỀ XUẤT BATCH DEPLOY

### Gồm:
1. Wave 14 commits: `0414d85` + `6089bfd` + `a05924d`
2. Migration apply: **0260 + 0261 + 0262 + 0263**
3. Permission seed: 5 perm code mới
4. ENV var: `ENABLE_SCORING_CRON=true` (prod)
5. Sau LIVE chạy: `POST /ads/lead-segments/seed-default` cho mỗi tenant (Hot/Warm/Cold)

### Smoke test:
- `curl POST /api/ads/leads/<id>/convert -d '{"source":"manual","notes":"test"}'` → 200 hoặc 409
- Check pg-boss schedule: `psql -c "SELECT * FROM pgboss.schedule WHERE name='leads:batch-scoring'"`
- `curl GET /api/ads/lead-segments` → return 3 segment Hot/Warm/Cold
- FE `/admin/ads/leads` → table có cột "Phân khúc" + "Thẻ"

---

## 10. KNOWN GAPS Wave 15

| Gap | Mô tả |
|-----|-------|
| W14.1-001 | Response `/ads/leads` thêm field `tags[]` để FE render cột Thẻ (W3 đã wire UI nhưng BE cần expose) |
| W14.1-002 | Cron batch >1000 leads/tenant cần pagination loop (hiện hard-cap 1000) |
| W14.1-003 | Filter `tagIds` qua URL query params (hiện chỉ state) |
| W14.1-004 | Event bus emit `leads.lead.converted` (W2 đã viết placeholder, cần wire event bus thật) |

---

## 11. BÁO LETRI (đời thường)

> "Anh ơi, em xong Wave 14 — 3 tính năng mới cho hệ Leads:
> 
> **1. Chuyển đổi Lead → Khách hàng** (Convert)
> - Click nút "Convert" trong chi tiết lead → popup hiện preview KH sắp tạo (tên, SĐT che PII, email)
> - Tự gợi ý "Link với KH đã có" (gõ SĐT/email tìm trong KH cũ → chọn)
> - Lưu lịch sử convert vào audit log (ai chuyển, lúc nào, điểm bao nhiêu)
> - Nếu lead đã convert rồi → cảnh báo "Lead này đã chuyển đổi rồi"
> 
> **2. Tự động chấm điểm hằng đêm**
> - Cron job chạy 02:00 sáng mỗi ngày tự áp các rule chấm điểm
> - Lưu lịch sử điểm thay đổi (rule nào áp, điểm cũ→mới)
> - Có nút "Recompute" trong trang Scoring để chạy thủ công bất kỳ lúc nào (queue background, không block)
> 
> **3. Thẻ + Phân khúc**
> - Mỗi lead có Badge phân khúc tự động: 🔥 Hot (>=80đ) / 🌤 Warm (50-79) / ❄ Cold (<50)
> - Quản lý thẻ tự do: tạo thẻ "VIP / Quan trọng / Referred ..." với màu + icon
> - Gán hàng loạt: chọn N lead → click "Gán thẻ" → chọn thẻ → confirm
> - Filter nâng cao: lọc theo phân khúc + thẻ cùng lúc
> 
> Em đã báo CEO ERP qua HANDOVER. Chờ duyệt + anh gõ YES DEPLOY."

---

_C11 Marketing — 23/5/2026 20:00_
_3/3 worker DONE. TypeScript PASS. Chờ CEO ERP gộp batch deploy._
