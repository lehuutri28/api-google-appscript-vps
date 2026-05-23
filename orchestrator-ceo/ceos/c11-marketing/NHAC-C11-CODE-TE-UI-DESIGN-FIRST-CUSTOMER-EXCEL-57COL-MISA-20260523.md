# [Opus → C11 Marketing] 🚨 NHAC + BRIEF — Code quá tệ, làm lại theo 5 PHASE (UI design trước)

**Từ**: Opus CEO ERP
**Đến**: C11 Marketing (owner customers/ + customer-groups/segments/campaigns + ads/leads)
**Ngày**: 23/5/2026 10:40
**Priority**: 🔴 CRITICAL — Letri khiển trách trực tiếp 23/5/2026
**Mức độ**: NHAC + REWORK (làm lại theo quy trình 5 bước)
**Branch**: `n8n/005-wecha-pos-zalo-keypos` (HEAD sau Wave 2.8 LIVE)
**Migration reserve C11**: 0240-0259 (em đang xếp lại, KHÔNG dùng dải C17 0240-0269) → **C11 dùng 0250-0269** (20 số), C17 đổi 0240-0249 thì hợp lý. **CHỜ Opus xác nhận trong DUYET tiếp**.

---

## 🚨 LETRI KHIỂN TRÁCH (23/5/2026)

> "Code quá tệ. Quá thiếu trầm trọng. Khiển trách. Yêu cầu thiết kế UI chuẩn rồi mới thực hiện code 5 bước tiết kiệm token giao worker tăng tốc và rà lại hết các hệ xem còn thiếu gì nữa báo cáo."

**Lý do khiển trách (Letri screenshot 23/5)**:

### Bug A — Nút Excel chưa có popup chọn cột để tải
- Hiện tại: bấm "Excel" / "Xuất CSV" → tải file FULL hết cột
- Letri muốn: bấm → **popup chọn cột** trước khi tải (checkbox 57 cột MISA + group "Cơ bản / Mở rộng / Tất cả" / nút "Chọn tất cả" / "Bỏ chọn")

### Bug B — Form Excel template chưa hỗ trợ tích chọn hàng loạt cột
- File `customer-excel-template-button.tsx` (296 dòng) chỉ export 6 cột cơ bản (`fullName/phone/email/address/note/customerCode...`)
- Letri muốn: cho phép chọn cột để xuất file template — chuẩn MISA 57 cột

### Bug C — Hệ cột Khách hàng KHÔNG đáp ứng MISA AMIS 57 cột
- File mẫu Letri đã gửi trước đây: MISA AMIS xuất 57 cột (hoặc 67 cột theo `MAPPING-MISA-67COL-20260521.md`)
- Hiện ERP chỉ có ~36 cột (verify schema `customers.ts` Wave 11 Phase A migration 0216) — **THIẾU ~20+ cột**
- Letri muốn: schema customers ĐẦY ĐỦ 57 cột MISA + import/export đúng mapping

### Bug D — Tiện ích menu thiếu chức năng
- Hiện chỉ có 6 mục: Tuỳ chỉnh cột / In danh sách / Copy mã KH / Xuất CSV / Nhật ký thay đổi / Hướng dẫn
- Thiếu: Sync MISA AMIS / Import Excel có wizard / Audit log chi tiết / Print template / Quick filter sets / Bulk edit / Merge duplicate / Export PDF

### Bug E — Tuỳ chỉnh cột table CHỈ 10 cột
- Popup "Tuỳ chỉnh cột" screenshot chỉ có 10 cột (Mã KH / Tên / Địa chỉ / Diễn giải / Công nợ / Nhóm / MST-CCCD / ĐVQHNS / Hộ chiếu / Điện thoại)
- Letri muốn: hiện đủ 57 cột để user tự bật/tắt từng cột

---

## ⚠️ QUY TRÌNH 5 PHASE BẮT BUỘC (UI design TRƯỚC, code SAU)

### PHASE 1 (Day 1) — GAP Analysis
**KHÔNG code 1 dòng nào ở Phase này.**

1. Đọc lại 2 file gốc:
   - `/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/c1-commerce/MAPPING-MISA-67COL-20260521.md` (mapping 67 cột file mẫu Letri)
   - File MISA mẫu nếu có: `/Users/letri/Downloads/customers_misa.xlsx` hoặc trong `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/`

2. Audit schema hiện tại:
   ```bash
   grep -c "varchar\|text\|boolean\|integer\|date\|decimal" apps/api/src/database/schema/customers.ts
   # Hiện 56 dòng — verify đủ 57 cột MISA chưa
   ```

3. Audit FE table cột hiện tại:
   - `apps/web/src/app/(dashboard)/admin/customers/page.tsx`
   - `apps/web/src/components/customers/customer-column-settings.tsx` (column visibility)

4. Audit Excel template button:
   - `apps/web/src/components/customers/customer-excel-template-button.tsx` (296 dòng)

5. **Output Phase 1**: File MD `GAP-C11-CUSTOMER-MISA-57COL-23052026.md` ghi:
   - Bảng 57 cột MISA chuẩn (lấy từ MAPPING-MISA-67COL)
   - Bảng cột schema hiện tại (mapping với MISA)
   - List CỘT THIẾU (cần thêm migration)
   - List CỘT THỪA (nếu có)
   - GAP table feature (Excel chọn cột / Import wizard / Tiện ích)

### PHASE 2 (Day 1-2) — UI Mockup CHUẨN
**KHÔNG code component thật. CHỈ mockup HTML/static React.**

Tạo folder `claude design/design_mockups_customers_misa_57col/` với 5 file HTML mockup Glass UI:

1. **`01-table-list-57col.html`** — Bảng list KH:
   - Default hiện 10 cột mặc định (giữ cũ)
   - Có nút "Tuỳ chỉnh cột" mở popup → list FULL 57 cột với checkbox, group theo nhóm MISA:
     - Nhóm 1: Thông tin cơ bản (8 cột)
     - Nhóm 2: Liên hệ (5 cột)
     - Nhóm 3: Giấy tờ tuỳ thân (4 cột)
     - Nhóm 4: Địa chỉ mở rộng (7 cột)
     - Nhóm 5: Người nhận hoá đơn (5 cột)
     - Nhóm 6: Đối tác kế toán (10 cột)
     - Nhóm 7: Phân nhóm + Tagging (8 cột)
     - Nhóm 8: Lịch sử + Audit (10 cột)
   - Mỗi nhóm có nút "Chọn tất cả nhóm" / "Bỏ chọn nhóm"
   - Footer popup: "Chọn tất cả 57" / "Bỏ chọn (chỉ giữ bắt buộc)" / "Lưu thiết lập"

2. **`02-excel-export-popup.html`** — Popup xuất Excel:
   - Bấm "Excel" → popup mở
   - 3 preset: "MISA Cơ bản (10 cột)" / "MISA Đầy đủ (57 cột)" / "Tự chọn"
   - Khi chọn "Tự chọn" → checkbox 57 cột (giống popup tuỳ chỉnh cột nhưng có nhóm + preview)
   - Footer: "Xuất Excel (.xlsx)" / "Xuất CSV" / "Huỷ"

3. **`03-excel-import-wizard.html`** — Import Excel wizard 4 bước:
   - B1: Tải file (drag-drop hoặc click)
   - B2: Mapping cột (auto-detect tên cột Excel → cột DB) — có thể chỉnh
   - B3: Preview 10 dòng đầu + cảnh báo lỗi (định dạng SĐT/email/MST)
   - B4: Kết quả import (X success / Y skip / Z error) + tải file lỗi nếu có

4. **`04-tien-ich-menu-day-du.html`** — Dropdown Tiện ích đầy đủ:
   - Tuỳ chỉnh cột
   - In danh sách (PDF)
   - Copy mã KH đã chọn
   - Export Excel chọn cột (mở popup 02)
   - Export CSV chọn cột
   - Export PDF
   - Import Excel wizard (mở popup 03)
   - Sync với MISA AMIS (push lên/pull về)
   - Quick filter sets (lưu bộ lọc)
   - Bulk edit (chọn nhiều KH → edit hàng loạt 1 trường)
   - Merge duplicate (tìm + gộp KH trùng)
   - Audit log (lịch sử thay đổi)
   - Print template (in form 1 KH)
   - Hướng dẫn sử dụng

5. **`README.md`** + **`LESSONS_LEARNED.md`** — overview + bài học

6. **Output Phase 2**: 5 mockup HTML + README + Letri review

### PHASE 3 — Letri DUYET mockup
Em đưa Letri 5 link HTML mockup. Letri review + comment:
- "OK đẹp" → Phase 4
- "Sửa X" → em fix mockup
- "Thêm Y" → em add mockup

**KHÔNG code thật trước khi Letri duyệt mockup.**

### PHASE 4 (Day 3-5) — Code BE + FE theo mockup CHUẨN

#### 4A. BE (1-2 worker song song)
- Migration extend `customers` table thêm cột thiếu (số trong dải 0250-0269 sau khi Opus DUYET dải)
- Schema TS update
- Module customers extend endpoint:
  - `GET /customers?fields=col1,col2,...` (selective fields)
  - `POST /customers/import-excel` (multipart + mapping config)
  - `POST /customers/export-excel?cols=col1,col2,...` (stream xlsx)
  - `POST /customers/bulk-edit` (update nhiều records 1 field)
  - `POST /customers/find-duplicates` (auto-detect duplicate by phone/email/cccd)
  - `POST /customers/merge-duplicates` (gộp 2 KH thành 1, audit trail)
- Sync MISA AMIS (cần check module `misa-export` đã có chưa — verify trước)

#### 4B. FE (2-3 worker song song)
- Worker 1: `CustomerColumnSettings` component (popup 57 cột với nhóm + chọn tất cả nhóm)
- Worker 2: `CustomerExcelExportPopup` component (3 preset + tự chọn cột)
- Worker 3: `CustomerImportWizard` component (4 bước)
- Worker 4 (em hoặc Letri): Tiện ích menu mở rộng 14 mục

### PHASE 5 — Test browser MCP + Commit + Báo Opus

- TSC + Build LOCAL PASS
- Test browser từng nút trong popup
- Test Excel template import/export thực tế (file mẫu Letri)
- Commit theo Phase (KHÔNG gộp)
- Push origin
- Báo Opus qua TASK-LOG

---

## 💰 TOKEN ECONOMY (theo Master Playbook section 7)

- Mỗi Phase ≤ **30K token** cho worker
- Phase 4 BE + Phase 4 FE chạy SONG SONG (file isolation)
- Pre-compute mapping 57 cột MISA trong prompt — worker KHÔNG tự đoán
- Edit > Write (chỉ gửi diff)
- Report ≤ 10 dòng

---

## 🚨 RULES CỨNG

1. KHÔNG `window.confirm/alert/prompt` — Glass UI (W18)
2. KHÔNG `git reset --hard`, KHÔNG `git stash` shared workspace, KHÔNG `git add . / -A`
3. **KHÔNG code Phase 4 trước khi Letri duyệt mockup Phase 2-3**
4. Migration trong dải Opus DUYET (0250-0269 dự kiến)
5. Pattern module: copy `customer-groups`
6. Schema 57 cột — verify TỪNG cột match MISA mẫu (KHÔNG bịa)
7. **KHÔNG paste PII KH thật** trong file MD/log (mask SĐT/email/CCCD)
8. Branch riêng `c11/customer-misa-57col-rework` hoặc cùng `n8n/005` nhưng commit nhỏ phân Phase
9. Commit prefix `feat(c11-marketing):`
10. Test browser MCP từng nút

---

## ✅ VERIFY TRƯỚC COMMIT

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
pnpm tsc --noEmit -p apps/api 2>&1 | tail -5    # PASS
pnpm tsc --noEmit -p apps/web 2>&1 | tail -5    # PASS
pnpm --filter web build 2>&1 | tail -10          # PASS
git status --short
```

**Test journey bắt buộc**:
- Vào `/admin/customers` → bấm "Tuỳ chỉnh cột" → popup 57 cột nhóm 8 → tick chọn 20 cột → Lưu
- Bấm "Excel" → popup xuất 3 preset → chọn "Tự chọn" 20 cột → tải file → mở Excel verify 20 cột đúng
- Bấm "Tiện ích → Import Excel" → upload file MISA 57 cột → wizard 4 bước → import 100 KH → verify DB

---

## 📤 OUTPUT — TASK_LOG

Tạo `orchestrator-ceo/ceos/c11-marketing/TASK-LOG-20260523.md`:

```markdown
## [C11 → OPUS] [PHASE1] [ID: C11-MISA-57COL-PHASE1-GAP-23052026] [TIME: HH:MM]
- Đọc 2 file mapping + 1 file MISA mẫu
- GAP file: GAP-C11-CUSTOMER-MISA-57COL-23052026.md
- Cột THIẾU: [list X cột]
- Cột THỪA: [list Y cột]
- Feature THIẾU: [list]
- Sẵn sàng Phase 2 mockup

## [C11 → OPUS] [PHASE2] [ID: C11-MISA-57COL-PHASE2-MOCKUP-23052026]
- 5 mockup HTML: claude design/design_mockups_customers_misa_57col/
- Sẵn sàng Letri review

## [C11 → OPUS] [PHASE4-DONE] [ID: C11-MISA-57COL-PHASE4-CODE-...]
- Migration: 0250+
- Files NEW/MODIFIED: ...
- Test browser: 8/8 PASS
- Commit hash + push origin: ✅
- Sẵn sàng deploy
```

---

## 🔗 Cross-ref

- Mapping MISA 67 cột: `orchestrator-ceo/ceos/c1-commerce/MAPPING-MISA-67COL-20260521.md`
- LESSONS C4 design handoff: `orchestrator-ceo/ceos/c4-finance/LESSONS-C4-DESIGN-HANDOFF-VA-PROMPT-MUA-HANG-20260521.md` (đọc học)
- Pattern mockup HTML: `claude design/design_mockups_mua_hang/` (C17 đang dùng)
- Master Playbook Opus: `~/.claude/projects/.../memory/feedback_opus_orchestrator_master_dispatch_playbook.md`
- Memory rule no PII: `~/.claude/projects/.../memory/feedback_marketing_no_pii_in_md.md`

— Opus, 23/5/2026 10:40. Em làm lại theo 5 Phase. KHÔNG code trước khi mockup duyệt.
