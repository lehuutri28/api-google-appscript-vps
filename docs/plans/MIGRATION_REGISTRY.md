# Migration Registry — Drizzle migrations

> Tracking 90 migration file (69 số unique, có up/down pairs và special suffix).
> Khi tạo migration MỚI: claim số tiếp theo trong bảng này TRƯỚC khi viết SQL.
> **Số mới nhất: 0069. Tiếp theo phải là 0070.**

---

## Conventions

- **Số**: 4 digit, sequential, không skip (xem gaps bên dưới)
- **Slug**: snake_case mô tả ngắn (vd: `create_audit_logs`, `add_tenant_id_to_orders`)
- **Date**: YYYY-MM-DD ngày commit migration vào git
- **Owner**: CEO con / dev tạo (TBD = không xác định được từ commit history)
- **Risk**: `low` / `medium` / `high`
  - `drop_*`, `truncate_*`, `delete_*` → high
  - `add_index_*`, `create_index_*` → low
  - Còn lại → medium (default)
- **Rollback**: ước tính thời gian rollback nếu có sự cố
- **Status**: `applied` / `pending` / `rolled-back`

---

## Ghi chú đặc biệt về file naming

Từ migration 0033-0053, nhiều migration có **pair up/down riêng biệt**:
- `0033_lms_menus_up.sql` + `0033_lms_menus_down.sql`
- `0036_knowledge_categories_up.sql` + `0036_knowledge_categories_down.sql`
- Từ 0042 trở đi: `NNNN_slug.sql` (apply) + `NNNN_slug_down.sql` (rollback)

`0035b_n8n_readonly_user.sql` — suffix `b` = hotfix cùng slot 0035, không phải số riêng.

---

## Active migrations

| # | Slug | Date | Owner | Risk | Rollback | Status |
|---|------|------|-------|------|----------|--------|
| 0000 | initial_schema (absurd_gargoyle) | 2026-04-20 | TBD | high | N/A | applied |
| 0001 | pretty_zodiak | 2026-04-20 | TBD | medium | TBD | applied |
| 0002 | icy_cannonball | 2026-04-20 | TBD | medium | TBD | applied |
| 0003 | broad_nocturne | 2026-04-20 | TBD | medium | TBD | applied |
| 0004 | shallow_dexter_bennett | 2026-04-20 | TBD | medium | TBD | applied |
| 0005 | next_scorpion | 2026-04-20 | TBD | medium | TBD | applied |
| 0006 | daffy_mach_iv | 2026-04-20 | TBD | medium | TBD | applied |
| 0007 | lyrical_the_hand | 2026-04-20 | TBD | medium | TBD | applied |
| 0008 | salty_boom_boom | 2026-04-20 | TBD | medium | TBD | applied |
| 0009 | omniscient_brother_voodoo | 2026-04-20 | TBD | medium | TBD | applied |
| 0010 | wealthy_ser_duncan | 2026-04-20 | TBD | medium | TBD | applied |
| 0011 | happy_shatterstar | 2026-04-20 | TBD | medium | TBD | applied |
| 0012 | cool_xorn | 2026-04-20 | TBD | medium | TBD | applied |
| 0013 | true_pride | 2026-04-20 | TBD | medium | TBD | applied |
| 0014 | ambitious_mordo | 2026-04-20 | TBD | medium | TBD | applied |
| 0015 | worthless_rawhide_kid | 2026-04-20 | TBD | medium | TBD | applied |
| 0016 | fixed_jack_murdock | 2026-04-20 | TBD | medium | TBD | applied |
| 0017 | lms_w28_tables | 2026-04-20 | TBD | medium | TBD | applied |
| 0018 | hierarchy_columns | 2026-04-20 | TBD | medium | TBD | applied |
| 0019 | fix_users_is_active_not_null | 2026-04-20 | TBD | low | 5 phút | applied |
| 0020 | daily_reports_n8n | 2026-04-20 | TBD | medium | 10 phút | applied |
| 0021 | improvement_requests_chatbot_intent | 2026-04-20 | TBD | medium | 10 phút | applied |
| **0022** | **GAP — số bị skip** | — | — | — | — | — |
| 0023 | manufacturing_scrap | 2026-04-20 | TBD | medium | 10 phút | applied |
| 0024 | products_internal_code | 2026-04-20 | TBD | low | 5 phút | applied |
| 0025 | chatbot_fulltext_search | 2026-04-20 | TBD | medium | 10 phút | applied |
| 0026 | knowledge_second_brain | 2026-04-20 | TBD | medium | 15 phút | applied |
| 0027 | lms_training_bom | 2026-04-20 | TBD | medium | 10 phút | applied |
| 0028 | course_ads_content | 2026-04-20 | TBD | medium | 10 phút | applied |
| 0029 | add_knowledge_embedding | 2026-04-20 | TBD | medium | 10 phút | applied |
| **0030** | **GAP — số bị skip** | — | — | — | — | — |
| **0031** | **GAP — số bị skip** | — | — | — | — | — |
| **0032** | **GAP — số bị skip** | — | — | — | — | — |
| 0033 | lms_menus (up+down pair) | TBD | TBD | medium | 10 phút | applied |
| 0034 | knowledge_permissions | TBD | TBD | medium | 10 phút | applied |
| 0035 | fb_ads_war_room_p1 | TBD | TBD | medium | 15 phút | applied |
| 0035b | n8n_readonly_user (hotfix suffix) | TBD | TBD | low | 5 phút | applied |
| 0036 | knowledge_categories (up+down pair) | 2026-04-22 | TBD | medium | 10 phút | applied |
| 0037 | fix_password_hash_column_length | 2026-04-23 | TBD | low | 5 phút | applied |
| 0038 | media_library | 2026-04-23 | TBD | medium | 15 phút | applied |
| **0039** | **GAP — số bị skip** | — | — | — | — | — |
| **0040** | **GAP — số bị skip** | — | — | — | — | — |
| **0041** | **GAP — số bị skip** | — | — | — | — | — |
| 0042 | manufacturing_warehouse_types | 2026-04-24 | TBD | medium | 15 phút | applied |
| 0043 | warehouse_list_crud | 2026-04-24 | TBD | medium | 15 phút | applied |
| 0044 | c10_consumption_variance | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0045 | c10_sops | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0046 | c10_rnd_formulas | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0047 | c10_wip_inventory | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0048 | c10_mrp_plans | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0049 | c10_manufacturing_stock_movements | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0050 | c10_cmms_maintenance | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0051 | c10_shifts_crew | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0052 | c10_production_cost | 2026-04-24 | C10 | medium | 15 phút | applied |
| 0053 | c10_production_schedules | 2026-04-24 | C10 | medium | 15 phút | applied |
| **0054** | **GAP — số bị skip** | — | — | — | — | — |
| **0055** | **GAP — số bị skip** | — | — | — | — | — |
| 0056 | catalog_lifecycle_columns | 2026-04-25 | TBD | low | 5 phút | applied |
| 0057 | product_allowed_suppliers | 2026-04-25 | TBD | medium | 10 phút | applied |
| 0058 | product_allowed_warehouses | 2026-04-25 | TBD | medium | 10 phút | applied |
| 0059 | catalog_seed_categories | 2026-04-25 | TBD | medium | 15 phút | applied |
| 0060 | c4_misa_cashbook_expand | 2026-04-25 | C4 | medium | 15 phút | applied |
| 0061 | c4_misa_orders_expand | 2026-04-25 | C4 | medium | 15 phút | applied |
| 0062 | c4_misa_order_items_expand | 2026-04-25 | C4 | medium | 15 phút | applied |
| 0063 | c4_misa_customers_expand | 2026-04-25 | C4 | medium | 15 phút | applied |
| 0064 | c4_misa_purchase_expand | 2026-04-25 | C4 | medium | 15 phút | applied |
| 0065 | c4_misa_products_expand | 2026-04-25 | C4 | medium | 15 phút | applied |
| 0066 | c4_misa_stock_documents_expand | 2026-04-25 | C4 | medium | 15 phút | applied |
| 0067 | c4_misa_einvoice_and_accounting_tables | 2026-04-25 | C4 | high | 30 phút | applied |
| 0068 | catalog_migration_assign_categories | 2026-04-25 | C10 | medium | 15 phút | applied |
| 0069 | clear_product_branch_links | 2026-04-25 | C10 | medium | 10 phút | applied |

---

## Gaps + duplicates noted

| Gap/Issue | Mô tả | Hành động |
|-----------|-------|-----------|
| **Gap 0022** | Số bị skip sau 0021 | Giữ nguyên — đừng dùng số này để tránh nhầm lẫn |
| **Gap 0030-0032** | 3 số bị skip sau 0029 | Giữ nguyên — đừng dùng |
| **Gap 0039-0041** | 3 số bị skip sau 0038 | Giữ nguyên — đây là khoảng đã từng conflict WAVE 2 |
| **Gap 0054-0055** | 2 số bị skip sau 0053 | Giữ nguyên |
| **Duplicate 0033 up/down** | `0033_lms_menus_up.sql` + `0033_lms_menus_down.sql` riêng biệt | OK — pattern cũ. Từ 0042+ dùng `_down.sql` suffix |
| **Duplicate 0036 up/down** | `0036_knowledge_categories_up.sql` + `0036_knowledge_categories_down.sql` | OK — pattern cũ |
| **Special 0035b** | Hotfix dùng suffix `b` thay vì số mới | Không khuyến nghị — dùng số riêng thay thế |

**CRITICAL**: Incident WAVE 2 — 4 branch đã từng claim trùng số 0036-0039. Gaps 0039-0041 là hệ quả.

---

## Worker mới claim số tiếp theo

Số tiếp theo: **0070**

Quy trình:
1. Đọc bảng trên → xác nhận số tiếp theo
2. Edit file này: thêm row `| 0070 | <slug> | YYYY-MM-DD | <CEO> | <risk> | <time> | pending |`
3. Tạo file `0070_<slug>.sql` + `0070_<slug>.down.sql`
4. PR review → merge → chạy `pnpm db:migrate`
5. Update registry: đổi `pending` → `applied`
6. Ghi bài học nếu có vấn đề trong `docs/lessons-learned/database/`

---

## Process tạo migration mới

```
1. Đọc registry → biết số tiếp theo (hiện tại: 0070)
2. Edit registry: thêm row với Status = "pending"
3. Tạo file <NNNN>_<slug>.sql (apply)
4. Tạo file <NNNN>_<slug>.down.sql (rollback) — BẮT BUỘC
5. Test trên staging ≥ 24h
6. Backup production < 1h trước deploy
7. PR review → merge → pnpm db:migrate
8. Verify schema với psql \d <table>
9. Update registry: Status = "applied"
10. Lessons-learned nếu có sự cố
```

---

## Phân loại theo domain

| Domain | Số migrations | Số range |
|--------|--------------|----------|
| Core schema (Drizzle generated) | 17 | 0000-0016 |
| LMS / Training | 3 | 0017, 0027, 0033 |
| Hierarchy / Org | 2 | 0018, 0043 |
| Improvement / Chatbot | 3 | 0019, 0021, 0025 |
| Reporting / N8N | 2 | 0020, 0035b |
| Manufacturing / C10 | 11 | 0023, 0042-0053 |
| Knowledge / RAG | 4 | 0026, 0029, 0034, 0036 |
| Commerce / Ads | 2 | 0028, 0035 |
| Auth / Security | 1 | 0037 |
| Media | 1 | 0038 |
| Catalog | 4 | 0056-0059, 0068 |
| C4 / MISA | 8 | 0060-0067 |
| Product branch cleanup | 1 | 0069 |

---

> File này được tạo bởi worker-sonnet-4-6 ngày 2026-04-25.
> Dates cho 0000-0029 đều là 2026-04-20 (initial commit batch).
> Dates cho 0033-0035b là TBD (commit cũ không track riêng từng file).
> Cần Letri hoặc CEO verify Owner cho migrations cũ nếu cần audit.
