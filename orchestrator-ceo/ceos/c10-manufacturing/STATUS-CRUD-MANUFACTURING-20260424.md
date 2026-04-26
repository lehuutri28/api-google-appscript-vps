# C10 STATUS — CRUD Manufacturing + Inventory Sprint — 2026-04-24

**Brief trigger**: `C10-CRUD-MANUFACTURING-001`
**Decision**: Auto mode — **THAY** brief BOM cũ (BOM dời sau) · **SPLIT 3 thợ Sonnet song song**

---

## Hiện trạng 6 module (audit 2026-04-24)

### BE Modules
| Module | Trạng thái | Dòng code | Ghi chú |
|--------|-----------|-----------|---------|
| manufacturing | ✅ có | 773 | boms fix rồi — cần check orders/qc/waste/batches/equipment/maintenance |
| inventory | ✅ có | 542 | cần verify CRUD đủ chưa |
| inventory-rules | ✅ có | 320 | có module nhưng schema file riêng chưa có |
| stock-documents | ✅ có | 894 | cần verify 7 endpoint đầy đủ |
| manufacturing-scrap | ❌ **CHƯA CÓ module** | 0 | chỉ có schema stub 15 dòng |
| stock-advanced | ❌ **CHƯA CÓ module** | 0 | có schema 97 dòng sẵn |

### BE Schema
- manufacturing 20 · manufacturing-qc 20 · manufacturing-maintenance 20 · manufacturing-scrap 15 → **tất cả stub**
- inventory 35 · stock-documents 64 · stock-advanced 97 ✅
- ❌ materials — chưa có schema file
- ❌ inventory-rules — chưa tách schema riêng
- ❌ bom_nodes/edges — chưa có (brief trước đó)

### FE Pages
| Route | Status |
|-------|--------|
| /admin/manufacturing (dashboard) | ✅ 233 dòng |
| /admin/manufacturing/orders | ✅ 260 |
| /admin/manufacturing/boms | ✅ 240 (Opus fix) |
| /admin/manufacturing/qc | ✅ 445 |
| /admin/manufacturing/waste | ✅ 285 |
| /admin/manufacturing/batches | ✅ 364 |
| /admin/manufacturing/equipment | ✅ 338 |
| /admin/materials | ❌ CHƯA CÓ (Worker A WIP dirty) |
| /admin/inventory | ✅ 299 |

### Migration
- ✅ 0023_manufacturing_scrap.sql (đã có schema cơ bản)
- ❌ Thiếu: manufacturing-core CRUD proper, materials, inventory-rules, stock-advanced, bom

---

## Phân chia 3 thợ Sonnet song song

### Thợ 1 (M1) — Manufacturing CORE
- **Manufacturing module** CRUD: verify orders + equipment + qc + maintenance 7 endpoint/mỗi submodule
- **Materials module** (TẠO MỚI): schema + 7 endpoint + seed 20 NVL mẫu Vua An Toàn
- Branch: `feat/c10-crud-m1-manufacturing-core-materials`
- Token ≤15k · ETA 2-3h
- Brief: `C10-CRUD-M1-WORKER.md`

### Thợ 2 (M2) — Manufacturing Scrap + Stock Advanced
- **manufacturing-scrap module** (TẠO MỚI): schema hoàn thiện + 7 endpoint + seed
- **stock-advanced module** (TẠO MỚI): module từ schema 97 dòng có sẵn + 7 endpoint + seed
- Branch: `feat/c10-crud-m2-scrap-stock-advanced`
- Token ≤15k · ETA 2-3h
- Brief: `C10-CRUD-M2-WORKER.md`

### Thợ 3 (M3) — Inventory Suite
- **inventory** verify 7 endpoint CRUD đủ
- **inventory-rules**: tạo schema file tách + verify/hoàn thiện 7 endpoint
- **stock-documents**: verify 7 endpoint đầy đủ (đã có 894 dòng)
- Branch: `feat/c10-crud-m3-inventory-suite`
- Token ≤15k · ETA 2-3h
- Brief: `C10-CRUD-M3-WORKER.md`

---

## RULE chung cho 3 thợ

- ❌ KHÔNG đụng schema `products` / `branches` / `warehouses` cũ
- ❌ KHÔNG push main
- ❌ KHÔNG apply migration production
- ✅ Soft-delete `deleted_at`
- ✅ Migration mới kèm rollback SQL
- ✅ Index hợp lý (không over-index)
- ✅ Permission gate (Admin + module-specific + Sales READ)
- ✅ Seed 5-20 row mẫu Vua An Toàn (F&B context)
- ✅ Test local trước commit

---

## Chờ Letri action

Tôi đã viết sẵn 3 giấy hướng dẫn cho 3 thợ. Letri:
- Gõ `GO` → mình ping lại 3 câu lệnh copy-paste mở 3 cửa sổ Claude Code
- Gõ `HOLD` → dừng, muốn đổi scope

*Status v1 — Opus C10 auto — 2026-04-24*
