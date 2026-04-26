# C10 STATUS — BOM / MRP / Materials Sprint — 2026-04-24

**Owner**: C10 MANUFACTURING (Opus orchestrate)
**Brief trigger**: TASK_LOG entry `C10-BOM-MRP-MATERIALS-001` (2026-04-24)
**Token used**: ~2k audit + status (Opus) — Sonnet worker chưa dispatch

---

## 1. AUDIT PRE-CODE (10 bước)

| # | Kiểm tra | Kết quả |
|---|---------|---------|
| 1 | `MEMORY.md` index đọc xong | ✅ 22 pointer |
| 2 | Mandate C10 | ✅ có, 150 dòng |
| 3 | Rule #1 Opus orchestrate không code | ✅ áp dụng — Sonnet worker sẽ code |
| 4 | Rule #3 security/stability hỏi trước | ✅ migration sẽ xin approve |
| 5 | ADR-002 multi-level BOM | ✅ scope match brief |
| 6 | Benchmark wiki `C10-UI-REFERENCE-BENCHMARK.md` | ✅ v1.0 merged |
| 7 | Design spec `C10-DESIGN-SPEC-MANUFACTURING-v1.md` | ✅ 1558 dòng, Section 3 C1 BOMTreeViewer đã định nghĩa props |
| 8 | Schema hiện có `apps/api/src/database/schema/manufacturing.ts` | ⚠️ có stub 4 table cũ — không đụng |
| 9 | `bom_nodes` / `bom_edges` schema | ❌ chưa có — cần tạo mới |
| 10 | Worker A commit + branch | ❌ uncommitted WIP (xem Section 2) |

---

## 2. Worker A status — **UNCOMMITTED WIP** (không phải DONE/RUNNING/DEAD)

### File detected trong working tree (untracked, 2026-04-24 check)
```
?? apps/web/src/app/(dashboard)/admin/materials/page.tsx   — 455 dòng
?? apps/web/src/components/manufacturing/KanbanPipeline.tsx   — 230 dòng
?? apps/web/src/components/manufacturing/MaterialShortageAlert.tsx   — 193 dòng

Total: 878 lines uncommitted trên branch fix/mobile-regression-sprint3-v2
```

### Thiếu (so với brief `C10-003-WORKER-A-FE-phase1.md`)
- ❌ Dashboard `apps/web/src/app/(dashboard)/admin/manufacturing/page.tsx` — chưa xác nhận sửa
- ❌ Branch `feature/c10-phase1-worker-a-dashboard-materials` — chưa tạo
- ❌ Commit với conventional message — chưa commit
- ❌ TASK_LOG entry `[DONE] C10-003-A` — chưa append
- ❌ Mock JSON `apps/web/src/mocks/manufacturing/dashboard-kpis.json` etc — chưa rõ

### Verdict
Worker A session đã code 75% nhưng **không đóng task đúng quy trình**. Risk: code này bị nhầm lẫn với dirty working tree (cùng dir có hr-onboarding, lms-training, fb-ads-war-room untracked của CEO khác).

### Action đề xuất Letri
```
[A-COMMIT] — Letri vào Worker A session bảo commit gấp vào branch feature/c10-phase1-worker-a-dashboard-materials
[A-ADOPT]  — Opus tự commit 3 file trên thay Worker A (rủi ro: mất attribution + có thể sót Dashboard)
[A-DEAD]   — Bỏ, respawn Worker A session mới làm lại từ đầu
```

Khuyến nghị **[A-COMMIT]** — session Worker A có context, chỉ cần 5 phút commit clean.

---

## 3. BOM multi-level hiện ở bước nào

| Layer | Status | Ghi chú |
|-------|--------|---------|
| UI FE | ✅ DONE Worker B commit `dd9f9af` | BOMTreeViewer.tsx 383 dòng + AutoFillBOMForm 281 + mock `boms.ts` 145 dòng với 4 BOM 3 tầng sample |
| Design spec | ✅ Section 3 C1 props + Section 2 Page 3 flow | Wiki ref |
| DB schema | ❌ **chưa có `bom_nodes` + `bom_edges`** | Phải tạo mới (brief hôm nay) |
| Migration | ❌ chưa có | Sẽ là `0035_c10_bom_multilevel` |
| API endpoint | ❌ chưa có | `/api/manufacturing/boms/tree/:id` etc — sau schema |
| Seed | ❌ chưa | Map mock FE `boms.ts` → seed SQL |
| Service logic | ❌ chưa | Recursive CTE query / adjacency list / closure table |
| Test 3 tầng | ❌ chưa | Unit test vòng lặp, depth, cost rollup |

Kết luận: FE đã có Worker B xong. **BE hoàn toàn trống** cho BOM multi-level.

---

## 4. Materials + Equipment module — todo list

### Materials (P0 — block MRP)
- [ ] Schema `materials` (sku, name, type, unit, min_stock, cost, shelf_life_days, storage_condition)
- [ ] Schema `material_batches` (batch_no, material_id, qty, mfg_date, expiry_date, supplier_id, cost, status)
- [ ] Migration `0036_c10_materials_batches`
- [ ] Endpoint CRUD + batch FIFO query
- [ ] Seed từ spec Excel DSNL + TonNVL
- [ ] Integration test batch deduct FIFO

### Equipment (P4 — sau MRP)
- [ ] Schema `work_centers` (đã có stub? verify)
- [ ] Schema `equipment` + `maintenance_schedule`
- [ ] Migration `0037_c10_equipment`
- [ ] Endpoint + service
- [ ] Seed + test

### MRP Engine (P2 — sau BOM + Materials)
- [ ] Input: sales orders → demand
- [ ] Explode BOM multi-level (dùng recursive CTE)
- [ ] Check stock FIFO
- [ ] Suggest PO + production batch
- [ ] Performance < 10s cho 100 đơn

---

## 5. Pick P0 — Dispatch Sonnet Worker

**P0 hôm nay**: BOM multi-level recursive schema + service + test 3 tầng.

**Brief paste-ready**: `orchestrator-ceo/antigravity-queue/prompts/C10-004-WORKER-BE-bom-multilevel.md` (created below)

**Scope Sonnet worker**:
1. Branch `feat/c10-bom-multilevel-recursive`
2. Schema Drizzle `bom_nodes` + `bom_edges` (adjacency list pattern, hỗ trợ N cấp)
3. Migration `0035_c10_bom_multilevel`
4. Service: `getBOMTree(bom_id)` recursive CTE query
5. Seed 1 BOM 3 tầng mẫu (Bột sữa CAO-C 900g → Hỗn hợp bột → NVL leaf)
6. Unit test: depth, vòng lặp detect, cost rollup match Excel ±0.5%

**KHÔNG được**:
- ❌ Sửa schema `products` cũ
- ❌ Deploy production
- ❌ Đụng folder Worker A+B FE

**Token**: ≤15k Sonnet. **ETA**: 3h.

---

## 6. TASK_LOG entries cần append sau

1. `[STATUS] C10-BOM-MRP-MATERIALS-001 AUDIT done` (Opus — entry này)
2. `[DISPATCH] C10-004 Worker BE bom_nodes/edges` (sau khi Letri GO)
3. `[DONE] C10-004` (Sonnet worker sau 3h)

---

## 7. Chờ Letri action

```
[A-COMMIT]                  — Letri bảo Worker A commit 3 file WIP
[GO C10-004]                — Opus dispatch Sonnet worker BOM multi-level BE
[HOLD]                      — chờ thêm info
```

*Status file v1 — Opus C10 — 2026-04-24 sprint*
