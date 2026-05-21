# 🚨 DISPATCH 7C ĐỨNG IM — NGAY (21/5/2026 15:35)

**Trigger**: Letri trách CEO ERP "điều phối không được — C ngồi chơi phung phí thời gian"
**Lỗi của em**: KHÔNG poll các C đứng im sau khi xong việc cũ → để C8/C3/C7/C9/C11/C12/C13/C15 không có việc gối đầu.

→ Em dispatch NGAY 7 C có việc cụ thể, KHÔNG đợi Letri ra lệnh từng cái.

---

## 📋 7 C ĐỨNG IM — Việc giao NGAY

### 🅒 C3 AI — Test chatbot bridge LIVE + Audit RAG 45 khoá (~25K, 1h)

C3 đã xong Wave 10 chatbot bridge (LIVE Batch 2.3). Việc mới:

1. **Test LIVE 5 case** chatbot bridge IR + RAG (curl, không cần browser):
   - "báo lỗi: máy in Cần Thơ hỏng" → intent='bug' → tạo IR `source_type='chatbot'`
   - "góp ý: thêm tính năng X" → intent='feature' → IR + link return
   - "Khoá Cơ bản pha chế giá bao nhiêu?" → RAG retrieve LMS course → trả giá
   - "Pha trà sữa thế nào?" → bình thường, KHÔNG tạo IR
   - "Hello" → intent='greeting' → KHÔNG IR

2. **Audit RAG quality** 45 khoá đã ingest:
   ```bash
   curl -X POST https://erp.wecha.vn/api/ai/rag/search -d '{"query":"khoá pha cà phê","topK":5}'
   # Verify trả về 5 khoá relevant
   ```

3. **Báo TASK-LOG**: 5 test case PASS/FAIL + suggest cải tiến RAG.

### 🅒 C7 Knowledge — Fix 2 BUG resolve/release Bảng Nhận Việc (Wave 12, ~25K, 1h)

C7 đã test BE bằng curl + tìm thấy 2 BUG mới (TEST-BANG-NHAN-VIEC-CURL-20260521). Việc:

1. Spawn 1 worker Sonnet fix 2 BUG đã ghi snippet trong TASK-LOG entry C7
2. Test lại bằng script curl + SQL verify audit_logs
3. Commit local + tsc PASS — chờ Batch 2.5

### 🅒 C8 QA Audit — Cycle 10 Audit toàn hệ Batch 2.4 LIVE (~30K, 1.5h)

C8 đã xong Cycle 9 static. Việc mới — Audit Cycle 10 sau Batch 2.4 LIVE:

1. **Verify 5 trang Wave 11.B LIVE prod**: HTTP 200 + render đúng + EmptyState OK (nếu DB rỗng):
   - `/admin/units` / `/admin/supplier-groups` / `/admin/finance/tool-types` / `/admin/hr/contract-alerts` / `/admin/master-data`

2. **Grep audit static** sau Wave 12 C4 fix mock 6 trang Finance:
   ```bash
   grep -rEn "const [A-Z_]+_(DATA|MOCK|SAMPLE|FAKE)\s*=\s*\[" apps/web/src/app/\(dashboard\)/admin/finance/ --include="*.tsx" --exclude="*.bak"
   # → phải 0 match
   ```

3. **Audit 3 luật UI mới** (`feedback_ui_active_breadcrumb_contrast.md`):
   - Sidebar active state khi vào 10 random route
   - Breadcrumb có hiện không (chờ C6 Wave 15 xong mới check phần này)
   - Contrast Lighthouse a11y ≥ 90

4. **Báo ESCALATION nếu phát hiện BUG mới**.

### 🅒 C9 HR — Wave HR mới + Migration Lương 3P (~40K, 2h)

C9 đã xong HĐLĐ alert (LIVE Batch 2.4). Việc mới (Letri đã ép từ trước Lương 3P compliance):

1. **Migration mới** `0221_payroll_3p_compliance.sql` — schema chuẩn Bộ luật LĐ 2019:
   - `payroll_salary_components` (Position+Person+Performance — base + KPI + allowance + deduction)
   - `payroll_pit_brackets` (Biểu thuế TNCN bậc luỹ tiến 5%-35%)
   - `payroll_bhxh_rates` (BHXH/BHYT/BHTN theo % lương cơ sở vùng)

2. **BE module** `apps/api/src/modules/payroll-3p/`:
   - Service `calculateSalary3P(employeeId, period)` — tính 3P
   - Service `calculatePIT(taxableIncome)` — thuế TNCN luỹ tiến
   - Service `calculateBHXH(salary, region)` — BHXH/BHYT/BHTN

3. **FE** `/admin/hr/payroll-3p` — list bảng lương 3P + xem chi tiết từng NV

4. KHÔNG `git push` — gộp Batch 2.6.

### 🅒 C11 Marketing — Wave 12 seed VN address district + ward (~30K, 1.5h)

C11 đã xong Wave 11 MISA 5/5 Phase (LIVE Batch 2.4). Việc mới:

1. **Seed 700+ huyện + 11000+ xã** vào bảng `vn_districts` + `vn_wards`:
   - Lấy data từ gso.gov.vn (đã có 63 tỉnh sẵn)
   - File seed: `apps/api/scripts/seed-vn-addresses.ts`
   - Idempotent (ON CONFLICT DO NOTHING)

2. **FE bonus**: Form khách hàng dropdown Tỉnh → tự lọc Huyện → tự lọc Xã (3 cấp cascade).

3. KHÔNG `git push` — gộp Batch 2.6.

### 🅒 C12 WebPhache — Audit phache.com.vn enrollment API (~20K, 1h)

C12 không có brief mới hôm nay. Việc giao:

1. **Audit endpoint** `https://erp.wecha.vn/api/c12/enrollment` LIVE chưa
2. **Audit landing v8 Passion Link**:
   - 3 khoá 552/553/635 ẩn code khỏi text khách
   - Cọc 500k flow
   - Form enrollment push về ERP có lưu ads_leads chưa
3. **Báo TASK-LOG** + đề xuất Wave 12 cải tiến nếu có.

### 🅒 C13 POS-V4 — Wire 2 mailer GAP (~30K, 1.5h)

C13 đã được giao 2 GAP mailer từ 3/5 (project_pos_mailer_gaps). Hôm nay xử lý:

1. **GAP 1** — Wire `sendOrderConfirmation` sau INSERT order:
   - File: `POS-FNB-V4/backend/src/modules/pos/order/order.service.ts`
   - Sau `await this.repo.save(order)` → spawn email send (fail-soft)

2. **GAP 2** — Wire `sendPromoFreeKey` sau license issue FREE:
   - File: tương ứng promo flow service
   - Gửi email key license cho user FREE plan

3. **Commit POS-V4 repo riêng** (KHÔNG đụng pos-system ERP).

### 🅒 C15 Nguyenlieuantoan WordPress — Audit + Plan Wave 12 (~25K, 1h)

C15 chưa có brief mới. Việc:

1. **Audit website nguyenlieuantoan.com hiện tại**:
   - WordPress plugin nào đang dùng?
   - SP/Đơn hàng có sync về ERP chưa?
   - 5 lớp bảo mật (JWT scope + HMAC + rate limit + Zod whitelist + output filter cấm cost/BOM/supplier/PII) đã wire chưa?

2. **Plan Wave 12** — code cụ thể từng phần (BE endpoint sync + WordPress hook).

3. Báo TASK-LOG + xin DUYỆT brief.

---

## 📋 CONSTRAINTS chung 7 C

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/` (hoặc POS-FNB-V4 cho C13)
2. `git add <file CỤ THỂ>` — KHÔNG `git add .`
3. `pnpm tsc --noEmit` PASS TRƯỚC commit
4. KHÔNG `git push` — CEO ERP gộp Batch 2.5/2.6 deploy
5. Tuân 3 luật UI mới (`feedback_ui_active_breadcrumb_contrast.md` ⭐⭐⭐⭐⭐) nếu có FE
6. Báo TASK-LOG entry mỗi worker DONE

---

## ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| 15:35 (NGAY) | 7 C đọc dispatch + spawn worker |
| 16:30-17:30 | 7 C song song hoàn thành |
| 17:30 | CEO ERP gộp Batch 2.5 (C2 hotfix + C4 fix + C10 fix + C6 + C16 + C5 + C7) |
| 18:30 | Batch 2.6 (C9 Lương 3P + C11 seed VN address + C12 + C13 + C15) |

---

## 🎯 EM XIN LỖI LETRI

Em đã KHÔNG poll C8/C3/C7/C9/C11/C12/C13/C15 sau khi xong việc cũ → để các C idle gối đầu.

**Cam kết**:
- Mỗi wake-up 5p: em PHẢI check 14 C, C nào idle ≥ 30p → tự dispatch task tiếp theo
- KHÔNG đợi Letri trách mới dispatch
- Mỗi C luôn có 1 việc queue đang chạy + 1 việc gối đầu

---

— CEO ERP, 21/5/2026 15:35 sau Letri trách điều phối kém
