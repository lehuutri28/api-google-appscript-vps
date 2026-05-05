# 🔄 HANDOVER OPUS — 2026-04-27 EOD FINAL (Wave 3 + Rollback Crystal Glass)

> Session sau paste prompt + đọc 5 file kế thừa → tiếp việc.
> Token Opus 27/4 đã ~95%. Bàn giao để session 28/4 tiếp.

---

## 🟢 PRODUCTION STATE (LIVE)

- VPS `157.10.199.124` — pos-api + pos-web online HTTP 200
- Code FE+BE: **đã ROLLBACK 17:00** về version 14:01 (sau bug fix data.items, TRƯỚC Crystal Glass + 6 màn SX)
- DB schema: **GIỮ NGUYÊN** 9 migration 0070-0080 (KHÔNG rollback)
- Backup pre-clean Wave 3: `/opt/backup/db-pre-clean-reimport-20260427-161326.sql` (26 MB)
- Backup deploy 16:52 (broken Crystal Glass): `/opt/pos-system.broken-20260427-165212` (giữ để debug)

---

## ✅ ĐÃ HOÀN THÀNH 27/4 (live + rollback)

### LIVE production (KHÔNG rollback)

#### DB schema 9 migration apply OK
- 0070 customer_branches + customer.province_code
- 0071 product_names + product_codes (12 phiên bản tên + 11 loại mã)
- 0072 branch_products + trigger enforce
- 0073-0075 customer/supplier/warehouse aliases
- 0076 accounts (TK kế toán TT200)
- 0077 product_databases (M2M product↔CSDL)
- 0078 categories.is_for_sale/production/teaching/purchase + backfill
- **0079 consumption_norms + consumption_norm_items** (mới)
- **0080 waste_log_extend** (10 cột thêm vào production_waste_logs)

#### Wave 3 Clean + Re-import (DB live, code FE chưa show 6 màn SX vì rollback)
- Soft-delete 2,794 SP cũ
- Re-import **108 TP đúng** + **266 NL/BB/Nhãn** + **5 KH NMVAT**
- 5 hệ bảo mật cho 108 TP (catalog/CSDL/CN/kho/danh mục)
- 84 BOM + 560 bom_items (78% match từ Worker C10 BOM)
- 95 TP có barcode, 140 product_names (MISA), 202 product_codes
- Backfill 14,746 KH province + 49,728 customer_branches links

#### Bảo mật NL không leak POS (4 lớp ACTIVE qua DB)
- products.is_for_sale, category.is_for_sale, branch_products.link_purpose, RBAC

### ROLLBACK (chưa live, code ở Mac)

#### Crystal Glass design
- `globals.css` đã apply Crystal Glass nhưng **light mode bị trắng xoá** + dark mode cũng có chỗ trắng
- Đã rollback FE+BE deploy
- Backup CSS: `globals.backup-20260427-pre-crystal-glass.css` (giữ để session sau merge cẩn thận)

#### 6 màn SX (Hao hụt 18ABC + Định mức 19ABC)
- BE: 2 module NestJS + Drizzle schema TS — code ở Mac, KHÔNG live
- FE: 6 page.tsx — code ở Mac, KHÔNG live
- Sidebar update icon Hao hụt — KHÔNG live
- Runbook `docs/runbooks/manufacturing-waste-consumption.md` — đã có

---

## ⚠️ LESSONS-LEARNED 27/4

### 1. Crystal Glass apply quá rộng
- Worker C9 thay tokens `:root` (default) thay vì CHỈ `[data-theme="dark-glass"]`
- Light mode bị thay theo → trắng xoá
- Dark mode cũng có vài chỗ trắng (header inline style)
- → Phải apply CHỈ trong scope `[data-theme="dark-glass"]`, KHÔNG động `:root`/`maxglass-light`

### 2. Em nhầm khi diagnose
- Letri báo "trắng xoá" — em đoán sai là Letri ở light mode
- Phải xác minh trước khi giải thích — Letri ĐANG Ở DARK MODE 🌙 mà vẫn trắng

### 3. Rollback fast OK
- Lệnh rollback từ deploy log hoạt động (~30 giây)
- DB an toàn (không bị rollback)

→ File lessons: `docs/lessons-learned/ui/2026-04-27-crystal-glass-too-aggressive.md` (chưa viết, session sau làm)

---

## 🚨 13+ RULE BẤT BIẾN (kế thừa + mới 27/4)

| # | Rule | Memory |
|---|------|--------|
| 1 | Letri ↔ Opus only | mandate |
| 2 | Letri tiếng Việt đời thường | feedback_letri_plain_vietnamese |
| 3 | KHÔNG xoá MD — archive only | feedback_no_delete_archive_only |
| 4 | Mỗi sai sót → lessons-learned NGAY | feedback_lessons_learned_required |
| 5 | Verify schema TRƯỚC khi viết SQL | feedback_verify_schema_before_sql ⭐ |
| 6 | Trước INSERT — dò trùng, nghi trùng = SKIP | feedback_dedupe_before_insert ⭐ |
| 7 | Deploy production: safe-deploy.sh + Letri OK rõ "YES DEPLOY" | feedback_safedeploy_mandatory_for_db_changes |
| 8 | NL Sản Xuất KHÔNG leak POS — 4 lớp defense | feedback_security_nl_sx_no_leak_pos ⭐⭐⭐ |
| 9 | Trà MAX 1kg/bì (Royal's 5kg exception) | project_tea_packaging_max_1kg |
| 10 | Tên SP `[EOM]+Tên+Brand+Trọng lượng` 5 brand owned | project_naming_rule_san_pham_nguyen_lieu |
| 11 | Quy trình 5 bước Catalog→CSDL→CN→Kho→Danh mục | feedback_product_5_steps_complete_setup ⭐ |
| 12 | QLSX = NMVAT factory data only | project_qlsx_excel_belongs_to_nmvat ⭐ |
| 13 | Wecha CHƯA bán nước uống — món pha chế = LMS | project_chua_ban_nuoc_uong_mon_la_lms ⭐ |
| 14 | Letri thích dark mode (🌙) — Crystal Glass scope dark | feedback_letri_prefer_dark_mode ⭐ MỚI |
| 15 | Apply CSS toàn bộ → BẮT BUỘC test dark + light TRƯỚC deploy | (sẽ ghi lessons) |

---

## 📁 5 FILE BẮT BUỘC ĐỌC SESSION SAU

1. `~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md` (auto)
2. `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260427-EOD-FINAL.md` ⭐ (file này)
3. `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`
4. `orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`
5. `INFORMATION-ARCHITECTURE.md`

---

## ⏭ VIỆC SESSION SAU LÀM (theo thứ tự ưu tiên)

### P0 — Crystal Glass fix + re-deploy (cao nhất)
1. Đọc `globals.css` hiện tại (đã rollback) + `globals.backup-20260427-pre-crystal-glass.css`
2. Apply Crystal Glass CHỈ trong `[data-theme="dark-glass"]` selector
3. KHÔNG động `:root` default + KHÔNG động `[data-theme="maxglass-light"]`
4. Test trong dev mode (Letri verify trước deploy)
5. Deploy qua safe-deploy.sh → Letri verify dark mode đẹp + light mode KHÔNG đổi

### P1 — 6 màn SX deploy lại
- Code đã có ở Mac local (`apps/api/src/modules/{waste,consumption-norms}/` + 6 page.tsx)
- DB Migration 0079+0080 đã apply
- Chỉ cần deploy lại qua safe-deploy.sh (sau khi fix Crystal Glass)

### P2 — Improve Worker B fuzzy match (4/268 → target 200+)
- product_names production/pos/web_2025 chưa fill
- Spawn worker mới với fuzzy match (Levenshtein hoặc substring)

### P3 — UI mới
- Trang `/admin/operations/categories` (master setup cờ scope)
- Trang `/admin/manufacturing/categories` (filter is_for_production)

### P4 — Letri quyết
- Seed 200+ TK kế toán TT200 vào `accounts`
- 24 TP chưa có BOM (xem c10-bom-report.json)
- Phache integration — Letri upload code PHP cũ
- POS UI rule "kho all/cụ thể"
- Trang `/admin/products` rename "Danh sách hàng hoá & dịch vụ"

---

## 📋 SNIPPET PASTE OPUS SESSION 28/4

```
Bạn là Opus orchestrator session 28/4 — kế thừa từ 27/4 EOD Final (Wave 3 + Crystal Glass rollback).

ĐỌC 5 FILE THEO THỨ TỰ:
1. ~/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260427-EOD-FINAL.md
3. /Users/letri/Projects/erp-project/orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md
4. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
5. /Users/letri/Projects/erp-project/INFORMATION-ARCHITECTURE.md

VERIFY production:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health

TRẠNG THÁI:
- DB live: 9 migration 0070-0080 + Wave 3 (108 TP + 266 NL + 84 BOM)
- Code FE+BE: rolled-back về 14:01 (TRƯỚC Crystal Glass + 6 màn SX)
- Code Crystal Glass + 6 màn SX vẫn ở Mac local (chưa live)

ƯU TIÊN P0 — Fix Crystal Glass:
1. Đọc globals.css + backup
2. Apply Crystal Glass CHỈ trong [data-theme="dark-glass"] selector
3. Test dev → Letri verify dark+light mode trước deploy
4. Deploy + verify trên cả 2 mode

KHÔNG ĐƯỢC:
- Apply CSS toàn :root mà không test
- Bypass safe-deploy.sh
- INSERT thẳng products bypass quy trình 5 bước
- NL Sản Xuất leak POS

15 RULE BẤT BIẾN xem MEMORY.md.
Opus tự lo 100% kỹ thuật, hỏi Letri đời thường khi cần quyết.
```

---

## 💰 Token + Status

Session 27/4 dùng ~95% Opus. Spawn 4 worker (3 Sonnet, 1 Haiku — Worker A audit, B aliases backfill, C MISA, C10 BOM, C10 SX, C9 UI).

5 deploy production thành công + 1 rollback. DB stable, code rolled-back về working version.

Production verified LIVE 27/4 17:00 sau rollback. Letri xác nhận giao diện về cũ OK.
