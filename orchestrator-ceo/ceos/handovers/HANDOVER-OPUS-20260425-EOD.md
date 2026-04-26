# HANDOVER OPUS — 2026-04-25 EOD

> Session mới: paste snippet cuối + đọc 5 file kế thừa + verify production → tiếp việc.

## 🏗 Production state (live OK)
- VPS `157.10.199.124` — pos-api + pos-web online, HTTP 200
- Branch deployed: `feat/c9-crystal-glass-batch-2`
- BUILD_ID web: `0LP1-zDdjntAq70vDKqLN` (Crystal Glass MEGA deploy 19:17)
- 24/24 endpoint smoke 200
- 13/14 migrations apply (0056-0058, 0060-0067, 0068, 0069. 0059 skip enum mismatch)
- Backup 3 lớp: `/opt/pos-system.old-pre-crystal-glass-mega-20260425-191724` (1.5G) + env + DB

## ✅ ĐÃ XONG ngày 25/4
1. **25+ branch UI Crystal Glass polish** — tone Cổ Kính Hiện Đại đồng bộ toàn hệ
2. **Catalog Phase 1** (`/admin/catalog`) — 11 endpoint BE + 3 route FE + 5 module guard
3. **8 migration MISA schema** 0060-0067 (52 cột + 5 bảng kế toán mới: accounting_accounts, journal_entries, opening_balances, tax_declarations, supplier_debt_transactions)
4. **9 endpoint excel-export MISA AMIS** (orders/purchases/customers/suppliers/products/cashbook/einvoices/customer-debt/inventory-snapshot)
5. **7 POS routes mới**: bill / checkout / return / combo / data-management / devices / history
6. **2 FE finance**: misa-export + misa-import wizard
7. **Migration 0068+0069**: phân loại 2013 products + clear inventory zero-stock
8. **Import SafeKing**: 41 NCC + 156 NVL + 156 product↔supplier link
9. **Import BOM Excel**: 96/124 TP match → 66 BOM + 164 bom_items
10. **DB cleanup**: xoá 2 CSDL (HTTM, TTDT) + 2 chi nhánh ngừng
11. **Doc MISA AMIS spec**: `wiki/info_company/MISA-AMIS-EXCEL-SPEC.md`

## 🏷 Brand classification (FINAL strict per Letri)

### 🏭 5 brand TỰ SX — 181 SP (chỉ TP có công thức Excel `cong_thuc_san_xuat.xlsx`)
| Brand | Số | Loại |
|-------|----|------|
| Wecha | 86 | Trà có công thức |
| Safe King | 67 | Siro + set trà sữa |
| Royal's | 57 | Bột + brulee |
| Cafehè | 16 | Cà phê hạt + pha phin |
| Todeli | 12 | Sốt + đường mật mía/bí đao |

### 🛒 11 brand THƯƠNG MẠI — 138 SP
Torani 29 / GTP 26 / Hướng Đi 20 / BERRINO 13 / Maulin 11 / Osterberg 10 / 3Q 9 / Eurodeli 8 / Chuan Dai 7 / Anchor 3 / Bickford's 2

→ **319 SP có brand**, ~1700 SP còn NULL (chưa rõ brand thương mại)

## 🗂 12 product_subtype
- WHOLESALE_GOODS 156 (tự SX bán sỉ)
- COURSE_RECIPE 240 (món học)
- WHOLESALE_TRADING 101 (thương mại nhập)
- COURSE 73 (khoá học chính, all bắt đầu "Khoá")
- OFFICE_EQUIPMENT 43 (Apple/Samsung — không bán)
- TOPPING_TRADING 30 (Eurodeli/Chuan Dai/3Q)
- RECIPE_BOOK 4 (sách công thức)
- COURSE_UNIFORM 3 (áo thun đồng phục học viên)
- TOOL_TRADING 3 (dụng cụ pha chế nhập)
- PRODUCTION_SUPPLY 2 (băng keo/bao tải)
- RETAIL_TRADING 1
- POS_DRINK 0 (chưa bán quầy)

## ⏳ ĐANG DỞ (cần session mới làm tiếp)

### 1️⃣ Import 124 TP từ Excel `cong_thuc_san_xuat.xlsx` (BLOCKED transaction fail)
- **File SQL**: `/tmp/import-tp-final.sql` đã sinh 124 INSERT
- **Lỗi**: BEGIN…COMMIT block → 1 fail → rollback toàn bộ
- **Fix**: Bỏ BEGIN/COMMIT, mỗi INSERT độc lập (psql sẽ tiếp tục dù 1 row fail)
- **Rule tên SP**: `{Tên TP Excel} {Brand} {Trọng lượng}` — vd "Brulee chocolate Royal's 0.5kg"
- **Brand assignment** (đã code trong Python script):
  - Hoa atiso/đậu biếc/Lúa mạch/Nụ cúc → Hướng Đi (TRADING)
  - Đường malto → Hướng Đi
  - Đường mật mía/bí đao → Todeli
  - Siro/Sirô → Safe King
  - Set trà sữa → Safe King
  - Cà phê/Café/Espresso/Phin/Ceylon → Cafehè
  - Bột/Brulee/Sữa Royal → Royal's
  - Sốt → Todeli
  - Trà/Olong/Hồng trà/Lục trà/Sencha/Genmaicha/Matcha/Shan tuyết/Bá tước → Wecha
- **Trọng lượng** parse từ col 10 "Quy cách" (vd "2.5kg/can") hoặc tính từ tổng định lượng / số lượng TP

### 2️⃣ 11 TP Excel NGHI VẤN (cùng tên DB brand thương mại)
- Hoa atiso/đậu biếc/Lúa mạch/Nụ cúc — Excel có công thức nhưng DB toàn Hướng Đi → Letri đã chốt thương mại
- Siro Cam/Dâu/Mãng cầu/Vải/Đào/Ổi — Excel mình SX (Safe King) NHƯNG DB cũng có brand GTP/Maulin → 2 SP riêng cùng tên gốc

### 3️⃣ 32 TP Excel CHƯA có trong DB (cần insert sau khi fix transaction)
Brulee chocolate/matcha/taro, Bột kem phômai/sữa chua/phômai (+BL), Bột sữa Royal 1kg, Bột xathan gum, Bột đường đen, Café truyền thống R2, Ceylon bì bạc, Hồng trà Anh Minh/quán Wecha/túi bạc, Olong osmanthus, Set trà sữa GongCha/Thái xanh/đỏ, Siro mãng cầu (2F/355/05), Siro vải (BL/05), Trà D2/Olong Phú Quý WECHA/Olong sữa GC1/sữa đường đen Xinfutang/Trả Sả

### 4️⃣ Việc khác pending
- POS_DRINK = 0 → trang `/pos/drinks` empty. Cần endpoint logic clarify (có tiếp tục giữ menu hay ẩn)
- MISA AMIS browser audit — chờ Letri gửi ảnh module Sổ quỹ / Phiếu Thu / Phiếu Chi
- Verify visual 3 trang v7 (Equipment / Consumption / Waste)
- Branches `deleted_at` filter BE retry (DB đã xoá 2 chi nhánh nhưng BE chưa filter → UI vẫn hiện)
- 1700+ SP chưa brand — Letri cần liệt thêm brand thương mại

## 🔑 Rule bất biến (kế thừa từ memory)
1. **Letri ↔ Opus only** — Letri KHÔNG nói C1-C11 trực tiếp
2. **CEO con ↔ Opus only** — qua TASK_LOG
3. **Letri KHÔNG biết lập trình** → đời thường
4. **CHỈ hỏi Letri 3 loại**: feature mới / bug Letri báo / xoá data thật
5. **Migration coordination**: claim TASK_LOG trước khi tạo migration
6. **Schema TS mới** PHẢI update `index.ts` export
7. **Package mới** PHẢI `pnpm add`
8. **Deploy BẮT BUỘC backup** folder + .env + DB
9. **CHỈ CODE THÊM**, KHÔNG sửa trang cũ trừ bug
10. **Catalog brand owned chỉ 5**: Wecha / Safe King / Royal's / Cafehè / Todeli — còn lại đều thương mại
11. **Sản phẩm tự SX = chỉ những TP có công thức trong Excel `cong_thuc_san_xuat.xlsx`**

## 📋 Snippet paste session Opus mới

```
Bạn là Opus orchestrator session 26/4 — kế thừa từ 25/4 EOD.

ĐỌC 5 FILE THEO THỨ TỰ:
1. /Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260425-EOD.md (file này)
3. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
4. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/PROMPT-HANDOVER-NEW-OPUS-CEO.md (refresh 10 rule + 7 nhóm lỗi deploy)
5. /Users/letri/Projects/erp-project/orchestrator-ceo/wiki/info_company/MISA-AMIS-EXCEL-SPEC.md

VERIFY production:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health  # 200

BRANCH: feat/c9-crystal-glass-batch-2
BUILD_ID web: 0LP1-zDdjntAq70vDKqLN

PRIORITY ƯU TIÊN NGAY:
1. Fix `/tmp/import-tp-final.sql` bỏ BEGIN/COMMIT, mỗi INSERT độc lập → import 124 TP rule "tên = TP + Brand + Trọng lượng"
2. Verify migration 0068+0069 + brand classification ĐÃ ÁP DỤNG (181 tự SX + 138 thương mại)
3. Letri sẽ tiếp tục liệt brand thương mại + reclassify SP còn NULL brand
4. POS_DRINK=0 → có thể cần endpoint /drinks/menu fallback hoặc UI ẩn menu

KHÔNG đụng:
- Trang cũ Wave A/B.1/B.2 đã live (trừ bug Letri báo)
- Brand 5 owned (chỉ Wecha/Safe King/Royal's/Cafehè/Todeli)

RULE 11 bất biến (xem MEMORY.md + mandate). Opus tự lo 100% kỹ thuật, CEO hỏi Opus, Letri hỏi Opus.
```

## 💰 Token đã dùng session 25/4
~Toàn bộ context (đã giao 30+ worker Sonnet/Haiku/Opus trong ngày). Hiện đang gần limit → kế thừa qua session mới.
