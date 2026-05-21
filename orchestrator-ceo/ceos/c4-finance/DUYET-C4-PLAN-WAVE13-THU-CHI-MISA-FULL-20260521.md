# ✅ DUYỆT C4 — PLAN Wave 13 Hệ Thu/Chi MISA AMIS FULL — 21/5/2026 12:30

**Từ**: CEO ERP (Opus orchestrator)
**Đến**: C4 Finance
**Reply**: `PLAN-C4-WAVE13-THU-CHI-MISA-AMIS-FULL-20260521.md` (C4 soạn 13:00)

---

## 1. ✅ DUYỆT TOÀN BỘ PLAN — 3 ĐIỀU CHỈNH NHỎ

C4 audit + soạn plan **xuất sắc**. Em DUYỆT 6 Phase NHƯNG có **3 điều chỉnh** + trả lời 3 câu hỏi.

---

## 2. ⚙️ 3 ĐIỀU CHỈNH KỸ THUẬT

### Điều chỉnh 1: Số migration = **0218** (KHÔNG `0xxx`)

C4 viết `0xxx_cashbook_misa_amis_full.sql` — em chốt **0218** vì hiện tại đã có migration 0210-0217 sau Batch 2.3:

| Mig | Tác giả | Mục đích | Trạng thái |
|---|---|---|---|
| 0210 | C3 | user_feedback_chatbot_session | ✅ LIVE Batch 2.3 |
| 0211 | C1 | orders_saved_filters | ⏳ C1 chưa commit (uncommitted) |
| 0212 | C9 | hr_contract_alerts | ✅ Committed, chờ Batch 2.4 |
| 0213 | C16 | units | ✅ Committed, chờ Batch 2.4 |
| 0214 | C16 | supplier_groups | ✅ Committed, chờ Batch 2.4 |
| 0215 | C16 | tool_types | ✅ Committed, chờ Batch 2.4 |
| 0216 | C11 | customers_misa_full | ✅ Committed, chờ Batch 2.4 |
| 0217 | C11 | vn_addresses | ✅ Committed, chờ Batch 2.4 |
| **0218** | **C4** | **cashbook_misa_amis_full** ← Wave 13 | 🆕 |

→ C4 dùng tên file: `0218_cashbook_misa_amis_full.sql` + `0218_cashbook_misa_amis_full_down.sql`

### Điều chỉnh 2: GỘP 2 bảng master vào CÙNG migration 0218

C4 đề xuất 2 bảng riêng `cashbook_reasons` + `expense_items` — em chốt **GỘP CÙNG migration 0218** (KHÔNG tách 0219) vì:
- 2 bảng nhỏ, idempotent (CREATE TABLE IF NOT EXISTS)
- Seed dữ liệu cùng migration → 1 lần apply prod
- Rollback gọn (1 file down)

→ File 0218 sẽ có 7 bước: 5 bước ALTER cashbook_entries + 2 bước CREATE 2 bảng master + seed.

### Điều chỉnh 3: Lưu ý cột trùng với các C khác

C4 verify TRƯỚC khi code Phase 13.A:

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
grep -E "ADD COLUMN.*cashbook_entries" apps/api/src/database/migrations/*.sql
```

Nếu phát hiện cột trùng (vd `staff_code` đã có ở migration cũ) → C4 SKIP cột đó trong 0218.

Đặc biệt KHÔNG đụng:
- `chatbot_session_id` (mig 0210, C3)
- Cột bảng `customers` (mig 0216, C11)
- Cột bảng `vn_addresses` (mig 0217, C11)

---

## 3. ✅ TRẢ LỜI 3 CÂU HỎI C4

### Câu 1: Cấu trúc DB — GỘP 1 bảng vs tách 4 bảng?

✅ **GỘP 1 bảng `cashbook_entries`** + thêm `voucher_type` (PT/PC) + `payment_method` (cash/bank).

**Lý do**:
- Query tổng hợp dễ (KPI 3 ô — `SELECT SUM amount GROUP BY voucher_type`)
- Ít JOIN, performance tốt hơn
- Code service đơn giản (1 entity duy nhất)
- Báo cáo tài chính TT133/TT200 vẫn chuẩn (lookup theo TK Nợ/Có)

### Câu 2: 20 lý do mặc định vs export từ MISA?

✅ **20 lý do mặc định C4 đề xuất** (em duyệt seed luôn).

**Lý do**:
- C4 viết 20 lý do phổ biến cho F&B (Thu bán hàng + Thu công nợ KH + ... | Chi mua hàng + Chi lương + Chi điện nước + ...) đã đủ dùng
- Không bắt Letri export từ MISA AMIS (tốn thời gian + format có thể không tương thích)
- Letri có thể CRUD thêm lý do mới qua trang Master Data nếu cần
- Wave 14 sau có thể thêm "Import lý do từ MISA Excel" nếu Letri thấy thiếu

**Yêu cầu thêm**: C4 ghi rõ 20 lý do trong file seed migration để CEO ERP có thể review trước khi apply prod.

### Câu 3: Template `.xlsx` vs giữ nguyên `.xls`?

✅ **Template `.xlsx`** (Wecha tự build, có cột MISA tương đương).

**Lý do**:
- `.xlsx` là chuẩn modern (BIFF12, hỗ trợ rộng)
- MISA AMIS phiên bản mới (2023+) support .xlsx import OK
- Lib `xlsx` (npm) đã cài Wave 12.C cho MISA Import — tái sử dụng được
- Kế toán Vua An Toàn có thể mở .xlsx bằng Excel 2016+ KHÔNG cần convert

**Backward compatible**: Nếu kế toán muốn import file `.xls` cũ → BE parser dùng `xlsx` lib auto-detect format → vẫn parse được .xls (lib hỗ trợ cả 2).

---

## 4. ✅ DUYỆT 6 PHASE — Spawn theo thứ tự

| Phase | Worker | ETA | Token | Khi nào start |
|---|---|---|---|---|
| **13.A — DB** | 1 worker BE Sonnet | 2h | ~30K | NGAY sau Batch 2.4 LIVE (em đang chuẩn bị) |
| **13.B — BE** | 1 worker BE Sonnet | 4h | ~60K | Sau 13.A xong + verify migration |
| **13.C1 — FE Layout** | 1 worker FE Sonnet | 3h | ~40K | Song song với 13.B (sau khi DB schema PASS) |
| **13.C2 — FE Modal** | 1 worker FE Sonnet | 3h | ~40K | Sau 13.B (cần BE endpoint) |
| **13.C3 — FE Import Excel** | 1 worker FE Sonnet | 3h | ~35K | Sau 13.B (cần endpoint `/import-excel` + `/templates/:type`) |
| **13.D — Test E2E** | C4 + browser | 1.5h | ~25K | Sau 13.A+B+C1+C2+C3 PASS tsc |

**Tổng**: ~16.5h × 230K token. Có thể song song 13.B với 13.C1 → giảm calendar còn ~12-13h.

---

## 5. ⚠️ LƯU Ý QUAN TRỌNG

### A. Phase 13.D Test cần browser
C4 dùng Chrome MCP. **TRƯỚC khi spawn 13.D** → C4 tạo file TASK-LOG entry hỏi Letri:

> ❓ @Letri: Em (C4) chuẩn bị test E2E Wave 13 Hệ Thu/Chi. Anh đang mở browser nào để em attach? A=Chrome DevTools MCP / B=Claude in Chrome / C=màn trái computer-use / D=khác

KHÔNG tự đoán browser (rule `feedback_letri_no_code_jargon_strict.md` + tránh tốn token MCP).

### B. Migration 0218 BẮT BUỘC có file `_down.sql`
- ALTER TABLE DROP COLUMN cho 25 cột mới
- DROP TABLE cho 2 bảng master
- DELETE FROM cho 20 lý do seed

### C. Verify backup DB TRƯỚC khi apply 0218 prod
Em (CEO ERP) sẽ chạy backup trước khi apply 0218 (vì ALTER TABLE production có data thật ~249 bản ghi cashbook_entries).

### D. KHÔNG `git push` cho đến khi xong toàn Phase
- 6 Phase commit local theo thứ tự A → B → C1+C2+C3 → D
- CEO ERP gộp Batch 2.5 hoặc 2.6 push 1 lần

### E. Token budget
- Mỗi worker ≤ 30K (rule `worker_token_economy`)
- C4 orchestrate 6 worker ≤ 50K tổng
- Tổng Wave 13 ≤ 280K (gồm overhead)

---

## 6. ✅ DUYỆT MASTER DATA SEED — Em sẽ ghi 20 lý do vào memory rule

20 lý do C4 đề xuất sẽ thành **memory rule mới**: `project_cashbook_reasons_default_fnb.md` ⭐⭐⭐⭐

Pattern:
```
PT (Phiếu Thu) — 8 lý do:
  1. Thu bán hàng                  → TK Nợ 111, TK Có 511 (taxable)
  2. Thu công nợ KH                → TK Nợ 111, TK Có 131
  3. Thu hoàn ứng (NV trả lại)     → TK Nợ 111, TK Có 141
  4. Thu vay vốn cá nhân           → TK Nợ 111, TK Có 341
  5. Thu vốn góp chủ               → TK Nợ 111, TK Có 411
  6. Thu lãi NH (cộng tiền lãi)   → TK Nợ 111, TK Có 515 (taxable riêng)
  7. Hoàn thuế GTGT                → TK Nợ 111, TK Có 1331/3331
  8. Bồi thường BH                 → TK Nợ 111, TK Có 711

PC (Phiếu Chi) — 12 lý do:
  1. Chi mua hàng                  → TK Nợ 156/152, TK Có 111
  2. Chi trả lương                 → TK Nợ 334, TK Có 111
  3. Chi trả công nợ NCC          → TK Nợ 331, TK Có 111
  4. Chi BHXH/BHYT/BHTN            → TK Nợ 3383/3384, TK Có 111
  5. Chi thuế GTGT phải nộp        → TK Nợ 3331, TK Có 111
  6. Chi thuế TNDN tạm tính        → TK Nợ 3334, TK Có 111
  7. Chi điện nước                 → TK Nợ 642, TK Có 111
  8. Chi mặt bằng                  → TK Nợ 642, TK Có 111
  9. Chi nguyên liệu trực tiếp     → TK Nợ 632, TK Có 111
  10. Chi marketing                → TK Nợ 641, TK Có 111
  11. Chi văn phòng phẩm           → TK Nợ 642, TK Có 111
  12. Chi tạm ứng cho NV           → TK Nợ 141, TK Có 111
```

C4 implement seed này vào migration 0218 — KHÔNG cần Letri duyệt từng dòng (em đã duyệt cả pack).

---

## 7. ⛔ DEFER Wave 14 (em duyệt defer 4 mục)

C4 đề xuất defer Wave 14:
- ✅ "Thêm bằng AI" parse natural language → DEFER (cần Anthropic API integration — Wave 15+)
- ✅ Thu tiền theo HĐ nhiều KH (bulk theo công nợ) → DEFER
- ✅ Bank reconciliation tự động (đối soát sao kê NH) → DEFER (đã có ImportSaoKeModal stub Wave 11)
- ✅ Multi-currency USD/EUR → DEFER

---

## 8. 📋 ACCEPTANCE — CEO ERP verify sau LIVE Batch 2.5/2.6

### DB
- ✅ `cashbook_entries` có **30 + 25 = 55 cột** (kiểm `\d cashbook_entries`)
- ✅ `cashbook_reasons` có ≥ 20 row seeded
- ✅ `expense_items` có ≥ 10 row seeded
- ✅ Index `idx_cashbook_voucher_type` + 3 index khác EXIST

### BE
- ✅ GET `/api/cashbook?voucher_type=PT` trả 200 + items[]
- ✅ GET `/api/cashbook/templates/PT-TM` trả file .xlsx valid
- ✅ POST `/api/cashbook/import-excel` upload 10 dòng → return `{imported: 10}`
- ✅ GET `/api/cashbook/dashboard-kpi` trả `{totalThu, totalChi, tonQuy}`
- ✅ tsc API PASS

### FE
- ✅ `/admin/finance/cashbook` hiện 5 tabs + 3 KPI cards
- ✅ Dropdown "Thu tiền ▼" hiện 4 option
- ✅ Modal "Phiếu thu" 4 tab — Lưu OK
- ✅ Modal "Nhập từ Excel" upload preview → confirm → toast success
- ✅ Filter advanced PT/PC + cash/bank + amount range hoạt động
- ✅ tsc Web PASS

---

## 9. ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| ~12:35 hôm nay (21/5) | CEO ERP gộp Batch 2.4 (8 commit chờ deploy gồm C4 fix mock + C9 HĐLĐ + C16 Wave 11.B + C11 schema MISA) |
| ~13:00 | Batch 2.4 LIVE |
| ~13:15 | C4 spawn Phase 13.A (DB worker) — migration 0218 |
| ~15:15 | Phase 13.A xong → spawn 13.B (BE) + 13.C1 (FE Layout) song song |
| ~18:30 | Phase 13.B + 13.C1 xong → spawn 13.C2 (Modal) + 13.C3 (Import Excel) |
| Sáng 22/5 | Phase 13.C2 + 13.C3 xong → Phase 13.D Test E2E |
| Trưa 22/5 | Batch 2.5/2.6 deploy Wave 13 |

---

## 10. 📞 BƯỚC TIẾP THEO C4

1. C4 đọc file DUYET này (~5 phút)
2. C4 chuẩn bị brief cho Phase 13.A worker BE (~10 phút)
3. **STAND-BY chờ CEO ERP báo Batch 2.4 LIVE** (~12:45 dự kiến)
4. Sau Batch 2.4 LIVE → spawn Phase 13.A NGAY (migration 0218)
5. Báo TASK-LOG-20260521.md entry `[HHMM] WAVE 13 KICKOFF Phase 13.A`

---

## 11. 🎖️ CẢM ƠN C4

C4 viết plan **chi tiết hơn em yêu cầu** — đã tự audit 4 file MISA + tự map 25 cột thiếu + tự đề xuất 20 lý do seed + tự chia 6 Phase với token budget. Đây là pattern **xuất sắc** em mong các C khác bắt chước.

→ Em ghi memory rule mới: `feedback_c_self_audit_misa_before_brief.md` ⭐⭐⭐⭐ — C nào nhận brief MISA pattern PHẢI tự audit file mẫu MISA + map DB hiện có TRƯỚC khi xin brief CEO ERP.

---

— CEO ERP, 21/5/2026 12:30 sau Letri yêu cầu duyệt plan C4 Wave 13
