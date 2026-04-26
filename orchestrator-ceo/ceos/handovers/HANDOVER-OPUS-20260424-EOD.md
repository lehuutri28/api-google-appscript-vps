# HANDOVER OPUS — 2026-04-24 EOD (80% token warning)

> Session mới: paste snippet cuối file + đọc 5 file kế thừa + verify production → tiếp việc.

## 🏗️ State production (stable)
- VPS `157.10.199.124` — pos-api + pos-web online, HTTP 200
- Branch deployed: **`feat/c1-v3-pos-landing`** (HEAD `9374c00`)
- BUILD_ID gần nhất: `3g2kbY7UwW0yVEIeZW2Z-` (web) + `dist/main.js` 2.2K (api)
- Backup còn: `/opt/pos-system.old-pre-wave2-20260424-142622` + `/opt/pos-system.old-pre-deploy-20260423-151928`

## ✅ Đã xong (24/4)

### Fixes CRUD delete/soft-delete (commit `8978cd6`, `9d41df1`)
- Branches/Warehouses/Users/BOM có nút Xoá + FK soft-delete fallback
- Databases lowercase name comparison
- Header: disable MobileContextBar che sidebar
- Schema fix: workflow-engine.ts + hr-leave-requests.ts exports

### V3 Tea Garden
- Tokens + 6 primitives: `apps/web/src/components/ui/tea-garden/` (commit `156a89c`)
- POS landing `/pos` với 3 card chọn (đồ uống/nguyên liệu/khoá học) + stats real API (commit `dff2d49`, `d516f79`)
- Manufacturing Wave A: migration 0042 + 8 bảng + sidebar 22 items + 10 permissions (commit `af044e7`)
- Manufacturing Wave B.1: HACCP + Certificates + Kho NVL bảo mật (commit `f3a5101`)
- Manufacturing Wave B.2: Production Orders list detail + Wizard 4 bước (steps 1,2) (commit `9374c00`)

## ⏳ CÒN LẠI (priority order)

### 🔥 Wave B.2.b — Wizard step 3+4 (Letri vừa gửi screenshot 24/4 EOD)
- **Step 3 Gantt view**: timeline 7 ngày × 4 line, drag-drop hoặc select slot, check xung đột, show tổ A/B/C/R&D với % tải tuần, panel phải config line/ca/start/tổ
- **Step 4 Release page**: MO code + QR truy xuất lô, review BOM/thời gian/giá thành/checklist "Sẵn sàng phát hành", Actions phát hành (tạo MO+QR, xuất phiếu NVL, gửi MRP, SMS tổ, khoá Gantt, kích HACCP), toggle notify tổ/QC/Thủ kho/KT, In phiếu MO/Phiếu xuất NVL/Tem QR/Bảng HACCP
- Source design: Letri gửi 2 screenshot tin nhắn cuối

### Wave B.3 — 9 pages còn lại hệ Sản Xuất
- Dashboard SX upgrade (6 KPI + dây chuyền + HACCP sidebar + lệnh SX table + MRP + giá thành theo screenshot Claude)
- Lịch trình máy/ca `/admin/manufacturing/schedule`
- Định mức tiêu hao `/admin/manufacturing/consumption`
- SOP & Video `/admin/manufacturing/sop`
- R&D công thức `/admin/manufacturing/rnd`
- Tồn WIP `/admin/manufacturing/warehouse/wip`
- MRP `/admin/manufacturing/mrp`
- Phiếu nhập/xuất SX `/admin/manufacturing/stock-movements`
- Bảo trì CMMS `/admin/manufacturing/maintenance`
- Ca / tổ SX `/admin/manufacturing/shifts`
- Giá thành SX `/admin/manufacturing/cost`

### Wave CRUD còn thiếu (C3-C11)
- C3 chatbot entities (đã có RAG module)
- C4 Finance (cashbook/einvoice/payments/payment-requests/price-lists/reports)
- C5 People (13 hr-* modules)
- C7 Knowledge (nodes/categories/improvement-requests)
- C10 Manufacturing (orders/materials/equipment/qc/waste/batches)
- C11 N8N (webhooks/ads-tracking/campaigns)

### C5 HRM Workflow Ecosystem
- Leave Request FE `/admin/hr/leave-requests` (BE đã có)
- Payment Request module (migration 0040)
- Training warehouse (migration 0036 conflict cần rename)
- Onboarding wizard (migration 0037 conflict cần rename)

## 🔑 Rules bất biến (MEMORY.md)

1. **Letri ↔ Opus only** (Letri KHÔNG nói với CEO con)
2. **CEO con ↔ Opus only** (hỏi qua TASK_LOG)
3. **Letri KHÔNG biết lập trình** → đời thường, ví dụ nhà hàng, KHÔNG jargon
4. **Chỉ hỏi Letri 3 loại**: feature mới / bug Letri thấy / xoá data thật
5. **Opus tự poll CEO** (git + TASK_LOG) mỗi 15-30 phút, tự action
6. **Migration number**: bắt đầu từ 0043+ (0036-0042 đã used)
7. **Schema TS mới** PHẢI update `schema/index.ts` export
8. **Package mới** PHẢI `pnpm add` trong `apps/api/package.json`
9. **Deploy BẮT BUỘC** backup folder + .env + DB trước
10. **CHỈ CODE THÊM** trang mới, KHÔNG sửa trang/component cũ (trừ bug fix + backup)

## 🔐 Security Zone Rules (Letri chốt 24/4)
- **Nhà máy ≠ Bán hàng**: role MANUFACTURING_STAFF/FACTORY_MANAGER xem menu SX + công thức + giá vốn + NCC
- **Sales/Cashier KHÔNG thấy** menu Sản Xuất + BOM + giá vốn + NCC nguyên liệu
- **Supplier masking**: user không có `manufacturing.suppliers.view` → hiện `***`
- Kho NVL là "khu bảo mật" có icon 🔒

## 📋 Snippet paste-ready cho session Opus mới

```
Bạn là Opus orchestrator session mới (25/4) — kế thừa từ 24/4 EOD 80% token.

ĐỌC 5 FILE THEO THỨ TỰ:
1. /Users/letri/.claude/projects/-Users-letri-Projects-erp-project/memory/MEMORY.md
2. /Users/letri/Projects/erp-project/orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260424-EOD.md (file này)
3. /Users/letri/Projects/erp-project/orchestrator-ceo/TASK_LOG.md (grep "2026-04-24 1[6-9]")
4. /Users/letri/Projects/erp-project/orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md
5. /Users/letri/Projects/erp-project/orchestrator-ceo/wiki/UI_INFO/design_handoff_manufacturing/SIDEBAR-SANXUAT-STRUCTURE.md

VERIFY PRODUCTION:
ssh root@157.10.199.124 "pm2 list | grep -E 'pos-api|pos-web'"
curl -sI https://erp.wecha.vn/api/health  # 200

BRANCH: feat/c1-v3-pos-landing (HEAD 9374c00)

PRIORITY NGAY:
1. Wave B.2.b: Wizard step 3 (Gantt line/tổ) + step 4 (Release MO+QR) — Letri đã gửi 2 screenshot design
2. Wave B.3: 9 pages manufacturing còn lại
3. Wave CRUD C3-C11

RULE 10 điều bất biến (xem MEMORY.md + mandate). Opus tự lo 100% kỹ thuật, CEO hỏi Opus, Letri hỏi Opus.
```

---

## 🔄 UPDATE CUỐI (EOD thật — sau khi ghi summary)

### Đã deploy thêm so với bản đầu file:
- Commit `fdb1c4f` — Wave B.2.b wizard step 3 Gantt + step 4 Release XONG
- BUILD_ID cuối: `ExX2bDCN3_5XCWD9djQeU`

### Priority 1 đã update cho session mới:
~~Wave B.2.b~~ **ĐÃ XONG**

**Ưu tiên còn lại**:
1. **Fix mock Wizard**: Gantt wire real orders (10 phút) + PDF generator 4 tài liệu (In/Xuất)
2. **Wave B.3**: 11 trang manufacturing + ~10 API (Dashboard SX / Lịch trình / Định mức / SOP / R&D / Tồn WIP / MRP / Phiếu SX / Bảo trì CMMS / Ca-tổ / Giá thành SX)
3. **CRUD wave còn thiếu**: C3/C4/C5/C7/C10/C11
4. **C5 HRM Workflow**: Leave Request FE + Payment Request + Training warehouse + Onboarding

### Wiki reference mới tạo EOD:
- `ceos/c7-knowledge/docs/deploy-history/WAVE-MANUFACTURING-20260424.md`
- TASK_LOG session summary `[OPUS] [SUMMARY] [ID: SESSION-24042026-EOD-80PERCENT]`
