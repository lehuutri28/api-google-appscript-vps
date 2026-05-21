# 🚨 DISPATCH 11C — NHẮC VIỆC NGAY (21/5/2026 10:10)

**Trigger**: Letri báo "C16 đứng im — các C khác cũng vậy chỉ C1+C4 làm việc"
**Mục đích**: CEO ERP phân công việc CỤ THỂ cho 11 C còn lại — KHÔNG đợi Letri paste browser, KHÔNG hỏi xin chỉ thị, mỗi C nhận việc rồi START NGAY.

---

## 🔴 NGUYÊN TẮC ÉP

1. **KHÔNG đợi browser** — việc code, audit grep, viết schema, test code review = KHÔNG cần browser
2. **Browser test = Phase D** (cuối). Phase A/B/C code/audit trước
3. **C nào không có việc → spam CEO ERP qua TASK-LOG xin việc mới**, KHÔNG đứng im
4. **Báo qua FILE** (TASK-LOG-20260521.md) — KHÔNG qua chat (rule `feedback_ceo_communicate_via_file_not_chat`)

---

## 📋 VIỆC TỪNG C — Paste cho từng tab C

### 🅒 C3 — AI / Chatbot

**Việc mới**: **Test BE chatbot bridge IR + tạo Postman collection**

C3 đã commit `abeeeef` chatbot bridge + RAG 45 khoá LIVE prod Batch 2.3. Giờ:

1. Tạo file `c3-ai/TEST-CHATBOT-BRIDGE-IR-20260521.md` — list 5 test case:
   - "báo lỗi: máy in quán Cần Thơ hỏng" → intent='bug' → tạo IR `source_type='chatbot'`
   - "góp ý: thêm tính năng X" → intent='feature' → tạo IR + return phiếu link
   - "Em pha trà sữa thế nào?" → intent='question' → trả lời bình thường, KHÔNG tạo IR
   - "Hello" → intent='greeting' → KHÔNG tạo IR
   - "Khoá Cơ bản pha chế giá bao nhiêu?" → RAG retrieve LMS courses → trả lời có giá
2. Test bằng `curl` trực tiếp BE endpoint `/api/chatbot/messages` (không cần browser):
   ```bash
   curl -X POST https://erp.wecha.vn/api/chatbot/messages -H "Content-Type: application/json" -H "Authorization: Bearer <token>" -d '{"message":"báo lỗi: máy in hỏng","sessionId":"test-21-05"}'
   ```
3. Verify DB có IR mới: `psql ... -c "SELECT * FROM improvement_requests WHERE source_type='chatbot' ORDER BY created_at DESC LIMIT 5"`
4. Báo TASK-LOG entry `[HHMM] TEST CHATBOT BRIDGE — 5/5 PASS` hoặc liệt kê FAIL cụ thể

**Token ≤ 25K**, ETA 1 giờ.

---

### 🅒 C5 — LMS / People

**Việc mới**: **Code review LMS Wizard + chuẩn bị 4 journey test (chưa cần browser)**

1. Tạo file `c5-people/TEST-LMS-WIZARD-CODE-REVIEW-20260521.md`
2. Đọc 3 file LMS Wizard hiện tại:
   - `apps/web/src/app/(dashboard)/admin/lms/enrollment/page.tsx`
   - `apps/web/src/app/(dashboard)/admin/customer-lms/deposits/page.tsx`
   - `apps/web/src/app/(dashboard)/admin/lms/students/page.tsx`
3. Cho mỗi nút (Submit/Save/Cancel/Next/Back) trong Wizard, ghi rõ:
   - Endpoint BE được gọi
   - Validation FE trước submit
   - Side effect (insert DB, gửi email, tạo cashbook_entry...)
   - Edge case (cọc trùng, HV trùng SĐT, lớp đã đầy)
4. Pre-compute 4 journey test (chỉ dạng kế hoạch, chưa chạy browser):
   - J1: Tạo HV TEST-C5-001 → cọc 100k → verify Sổ quỹ có entry
   - J2: HV cùng SĐT → ghi danh khoá 2 → verify KHÔNG dup
   - J3: Hoàn cọc 100k → verify Sổ quỹ có entry âm
   - J4: HV không đủ điều kiện thi → block xếp lớp
5. Báo TASK-LOG entry `[HHMM] CODE REVIEW LMS WIZARD DONE — 4 journey test plan`

**Token ≤ 20K**, ETA 45p.

---

### 🅒 C7 — Knowledge / Bảng Nhận Việc

**Việc mới**: **Test BE Bảng Nhận Việc bằng curl + verify audit log**

C7 đã commit `18ad7d5` LIVE. Test endpoint mới `/claim`, `/release`, `/resolve`:

1. Tạo file `c7-knowledge/TEST-BANG-NHAN-VIEC-CURL-20260521.md`
2. Curl test 8 acceptance case (không cần browser):
   ```bash
   # Case 1: Tạo IR test
   curl -X POST .../api/improvement-requests -d '{"title":"TEST-C7-001"}'
   
   # Case 2: Admin claim
   curl -X PATCH .../api/improvement-requests/<id>/claim -d '{"workerName":"C7-test"}'
   
   # Case 3: 2 worker claim cùng lúc → 409 Conflict
   # Case 4: Release
   # Case 5: Resolve với pr_link + commit_hash
   # ...
   ```
3. Verify audit_logs ghi đúng (psql query)
4. Báo TASK-LOG entry kết quả

**Token ≤ 25K**, ETA 1 giờ.

---

### 🅒 C8 — QA / Audit

**Việc mới**: **Cycle 9 audit static — grep 14 trang Tài chính + Wave 11 KHUNG Danh mục**

Batch 2.3 vừa deploy lúc 09:38 → C8 audit ngay (KHÔNG cần browser):

1. Tạo file `c8-qa/AUDIT-CYCLE-9-BATCH-2.3-STATIC-20260521.md`
2. **Grep mock data còn sót** (đã có CEO ERP audit 6 trang — verify lại):
   ```bash
   cd /Users/letri/Projects/erp-project/claude/pos-system
   grep -rEn "const [A-Z_]*_DATA\s*=\s*\[" apps/web/src/app/\(dashboard\)/admin/finance/ --include="*.tsx"
   grep -rEn ":\s*[0-9]{8,}[^0-9]" apps/web/src/app/\(dashboard\)/admin/finance/ --include="*.tsx" | grep -v test
   ```
3. **Grep visual bugs**:
   - `<TCShell>` trong page.tsx (rule cấm — chỉ layout.tsx wrap)
   - `<input type="date"` (rule cấm — phải shadcn Calendar)
   - `setTimeout` trong useEffect (suspicious — fake loading)
4. **Audit Wave 11.A KHUNG Danh mục** — verify `apps/web/src/app/(dashboard)/admin/master-data/page.tsx` có đầy đủ 10 nhóm × các mục
5. Báo TASK-LOG entry + ESCALATION nếu phát hiện BUG mới

**Token ≤ 30K**, ETA 1 giờ.

---

### 🅒 C9 — HR

**Việc mới**: **Code feature mới — Cảnh báo hết HĐLĐ (cron 60/30/7 ngày trước)**

1. Tạo file `c9-hr/BRIEF-C9-CANH-BAO-HET-HDLD-20260521.md` (C9 tự viết)
2. Implement:
   - Migration **0212** (KHÔNG 0210 — đã C3 dùng; KHÔNG 0211 — C1 đang định dùng): bảng `hr_contract_alerts` (employee_id, alert_type 60/30/7, fired_at, dismissed)
   - Cron job daily 8h sáng: scan `hr_employees.contract_end_date` → tạo alert nếu sắp hết
   - FE: badge số đỏ trong sidebar HR + page `/admin/hr/contract-alerts` (list cảnh báo)
3. Test bằng curl + psql (không cần browser)
4. Báo TASK-LOG entry mỗi worker DONE

**Token ≤ 50K**, ETA 2 giờ.

---

### 🅒 C10 — Manufacturing

**Việc mới**: **Code review BOM Wizard + verify migration 0203 apply**

1. Tạo file `c10-manufacturing/TEST-BOM-WIZARD-CODE-REVIEW-20260521.md`
2. Verify migration `0203_consumption_norms_phase2.sql` đã apply prod (Wave 10 Batch 2.1):
   ```bash
   ssh root@157.10.199.124 "psql -c \"SELECT COUNT(*) FROM consumption_norms;\""
   ```
3. Code review 3 trang SX:
   - `/admin/manufacturing/orders` (Lệnh SX)
   - `/admin/manufacturing/boms` (BOM)
   - `/admin/manufacturing/norms` (Định mức)
4. Liệt kê edge case + UX gap (NV bấm nhầm gì? import sai gì?)
5. Báo TASK-LOG

**Token ≤ 25K**, ETA 1 giờ.

---

### 🅒 C11 — Marketing

**Việc mới**: **Code review Lead → HV convert + verify PII mask + curl test**

1. Tạo file `c11-marketing/TEST-LEAD-CONVERT-CURL-20260521.md`
2. Curl test (không cần browser):
   ```bash
   # Tạo lead TEST
   curl -X POST .../api/ads/leads -d '{"name":"TEST-C11-001","phone":"0901234567","email":"test@test.com"}'
   
   # Convert → customer
   curl -X POST .../api/ads/leads/<id>/convert -d '{"groupCode":"VIP"}'
   ```
3. Verify response có **PII mask**: `09•••567` + `t***@test.com` (rule `feedback_marketing_no_pii_in_md`)
4. Verify DB `customers` table có record mới, NV thường KHÔNG có quyền export PII
5. Báo TASK-LOG

**Token ≤ 25K**, ETA 1 giờ.

---

### 🅒 C16 — Quản trị hệ thống — **WAVE 11.B 3 TRANG (đã có brief)**

C16 KHÔNG đứng im — bắt đầu Wave 11.B NGAY:

**Brief đã có**: `orchestrator-ceo/ceos/BRIEF-WAVE11-DANH-MUC-MISA-PATTERN-20260520.md` (Phase 11.B section)

3 trang C16 owner:
1. **Đơn vị tính** `/admin/units` (mig **0212** — KHÔNG 0211 do C1 đang định dùng) — code/name/description CRUD
2. **Nhóm nhà cung cấp** `/admin/supplier-groups` (mig **0213**) — copy pattern customer-groups
3. **Loại công cụ dụng cụ** `/admin/finance/tool-types` (mig **0214**) — code/name/depreciation_method/useful_life_months

Lưu ý migration number conflict: C3=0210 (LIVE), C1=0211 (tenant_accounting_config), C9=0212 (contract_alerts) → **C16 phải dùng 0213-0215** thay vì 0211-0213. Em điều phối lại số migration:

| C | Migration | Mục đích |
|---|---|---|
| C3 | 0210 | user_feedback_chatbot_session (LIVE) |
| C1 | 0211 | tenant_accounting_config |
| C9 | 0212 | hr_contract_alerts |
| **C16** | **0213** | **units** |
| **C16** | **0214** | **supplier_groups** |
| **C16** | **0215** | **tool_types** |

Spawn 1 worker Sonnet làm 3 trang song song (ETA ~2h).

**Token ≤ 60K**.

---

## ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| 10:15 | Letri paste 8 đoạn việc cho 8 C (C3/C5/C7/C8/C9/C10/C11/C16) |
| 10:15-12:30 | 8 C parallel làm việc (audit + code review + code Wave 11.B + cron HĐLĐ + test curl) |
| 12:30 | C4 báo xong Wave 12 fix mock data |
| 12:45 | CEO ERP gộp **Batch 2.4** deploy: C4 fix mock + C1 export MISA (nếu xong) + C16 Wave 11.B (nếu xong) + C9 HĐLĐ alert |
| 13:00 | Batch 2.4 LIVE |

---

## 📞 BÁO CEO ERP

Mỗi C entry vào `ceos/<c-name>/TASK-LOG-20260521.md`:
```
## [HHMM] DISPATCH 21/5 — START
Đang làm: <việc>
Token est: <X>K
ETA: <Xp>
```
+ entry DONE khi xong.

Nếu BLOCK → tạo `ESCALATION-<c>-<topic>-20260521.md` riêng.

---

— CEO ERP, 21/5/2026 10:10
