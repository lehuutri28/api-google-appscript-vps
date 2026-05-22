# 📢 BROADCAST 14C — TEST LIVE BATCH 2.5 trên erp.wecha.vn

**Ngày**: 22/5/2026 ~07:00
**Trigger**: Batch 2.5 LIVE 06:58 với 30 commit + 4 migration (0220 + 0221 + 0223 + 0225)
**Letri yêu cầu**: Mỗi C mở browser kiểm tra phần mình vừa deploy có đủ tính năng chưa

---

## ⚠️ TUÂN 3 LUẬT BẮT BUỘC khi test

1. **HỎI Letri "màn nào"** TRƯỚC khi attach Chrome MCP/extension (rule `feedback_letri_no_code_jargon_strict.md`)
2. **Click TỪNG NÚT** 10 checklist (rule `feedback_test_each_button_before_deploy.md`)
3. **CRUD thật** (rule `feedback_test_full_user_journey.md`) — tạo record `TEST-C<N>-` thật + reload verify + xoá sau

## 📋 10 CHECKLIST mỗi trang

```
☐ 1. Chrome DevTools Console → click MỌI button → 0 error
☐ 2. Mỗi button có response visible (toast/modal/navigate/loading)
☐ 3. Mỗi dropdown ▾ có ≥ 2 option
☐ 4. Modal/Popup z-index ≥ 50 (trên card bảng)
☐ 5. Excel/PDF export DOWNLOAD file thật (KHÔNG tab trắng)
☐ 6. Form submit validate FE
☐ 7. Loading có Skeleton (KHÔNG màn trắng)
☐ 8. Empty state có CTA rõ
☐ 9. Nút Lưu disable khi đang submit
☐ 10. Responsive 375/768/1920
```

→ Mỗi C paste output 10 checklist vào TASK-LOG sau test.

---

# 🎯 SCOPE TEST TỪNG C

═════════════════════════════════════════════════

## 🅒 C2 Integration — 9 trang sàn TMĐT

**Trang test** (FIX URL singular sau C2 escalation):
- [/admin/integration](https://erp.wecha.vn/admin/integration) (Dashboard chính — singular)
- [/admin/platform-shopee](https://erp.wecha.vn/admin/platform-shopee)
- [/admin/platform-lazada](https://erp.wecha.vn/admin/platform-lazada)
- [/admin/platform-tiki](https://erp.wecha.vn/admin/platform-tiki)
- [/admin/platform-tiktok-shop](https://erp.wecha.vn/admin/platform-tiktok-shop)
- [/admin/integration/zalo-oa](https://erp.wecha.vn/admin/integration/zalo-oa)
- [/admin/integration/sms](https://erp.wecha.vn/admin/integration/sms)
- [/admin/integration/email-templates](https://erp.wecha.vn/admin/integration/email-templates)
- [/admin/shipments/ghn](https://erp.wecha.vn/admin/shipments/ghn) + ghtk + viettel-post + jt

**Verify**:
- 9 trang xoá hết setTimeout giả + MOCK → wire BE thật endpoint config CRUD
- KPI 6 cards có số liệu thật (KHÔNG còn "—")
- Bấm "Thêm Provider" → modal mở → submit → reload thấy còn
- Bấm "Lưu config" → toast success
- Test webhook log: bấm 1 webhook log → UPDATE status → verify CHỈ row đó update (KHÔNG TOÀN bảng) — fix bug CRITICAL

**DB verify**:
```sql
SELECT COUNT(*) FROM integration_configs;  -- bảng mới mig 0225
```

═════════════════════════════════════════════════

## 🅒 C3 AI — Chatbot bridge IR + RAG 45 khoá

**Test BE bằng curl** (KHÔNG cần browser):
```bash
# 1. Chat "báo lỗi" → tạo IR
curl -X POST https://erp.wecha.vn/api/chatbot/messages \
  -H "Authorization: Bearer <token>" \
  -d '{"message":"báo lỗi: máy in quán Cần Thơ hỏng","sessionId":"test-c3"}'

# Verify DB tạo IR
psql -c "SELECT id, title, source_type FROM improvement_requests WHERE source_type='chatbot' ORDER BY created_at DESC LIMIT 5;"
```

**Test RAG**:
```bash
curl -X POST https://erp.wecha.vn/api/ai/rag/search -d '{"query":"khoá pha cà phê","topK":5}'
# → trả 5 khoá relevant Passion Link
```

═════════════════════════════════════════════════

## 🅒 C4 Finance — 6 trang fix mock + 13 type=date

**Trang test**:
- [/admin/finance/coa](https://erp.wecha.vn/admin/finance/coa) — EmptyState (KHÔNG còn 40+ TK bịa 2.24 tỷ)
- [/admin/finance/auto-je](https://erp.wecha.vn/admin/finance/auto-je) — EmptyState (KHÔNG còn 298 lần bịa)
- [/admin/finance/cau-hinh](https://erp.wecha.vn/admin/finance/cau-hinh) — KHÔNG còn STK demo VCB
- [/admin/finance/report-center/b01a](https://erp.wecha.vn/admin/finance/report-center/b01a) — "Đang xây dựng" (KHÔNG setTimeout giả)
- [/admin/finance/report-center/b02](https://erp.wecha.vn/admin/finance/report-center/b02) — tương tự
- [/admin/finance/misa-import](https://erp.wecha.vn/admin/finance/misa-import) — upload Excel test → preview file THẬT
- [/admin/finance/tax-summary](https://erp.wecha.vn/admin/finance/tax-summary) — date input → shadcn Calendar
- [/admin/finance/cashbook](https://erp.wecha.vn/admin/finance/cashbook) — date filter → shadcn Calendar
- [/admin/finance/payment-requests/new](https://erp.wecha.vn/admin/finance/payment-requests/new) — neededDate calendar
- [/admin/finance/misa-export](https://erp.wecha.vn/admin/finance/misa-export) — 4 date input
- [/admin/finance/report-center/s03a](https://erp.wecha.vn/admin/finance/report-center/s03a) — date range
- [/admin/finance/assets](https://erp.wecha.vn/admin/finance/assets) — purchase + warranty date

═════════════════════════════════════════════════

## 🅒 C5 People — LMS Wave 11

**Trang test**:
- [/admin/lms/students/enroll](https://erp.wecha.vn/admin/lms/students/enroll) — Wizard 5 bước
- [/admin/customer-lms/deposits](https://erp.wecha.vn/admin/customer-lms/deposits) — DateRangePicker mới
- [/admin/lms/students](https://erp.wecha.vn/admin/lms/students) — server pagination 20/trang
- [/admin/lms/roles](https://erp.wecha.vn/admin/lms/roles) — EmptyState (KHÔNG ROLES_MOCK)

**CRUD thật J1**:
1. Tạo HV `TEST-C5-22-05` SĐT `0900000005`
2. Cọc 100k tiền mặt
3. Verify Sổ quỹ `/admin/cashbook` có entry mới
4. Bấm "Huỷ ghi danh" → reason 10+ ký tự → submit → verify
5. Verify cashbook có entry âm (refund)

═════════════════════════════════════════════════

## 🅒 C6 Platform — Attachments + Wave 15 UI

**Test Attachments**:
- Mở [/admin/manufacturing/certificates](https://erp.wecha.vn/admin/manufacturing/certificates)
- Bấm "+ Thêm" → khu kéo thả file
- Kéo 1 PDF + 1 PNG vào → progress bar → upload thành công
- Click 👁 Xem → modal full-screen render PDF
- Click 🖨 In → trình duyệt mở print dialog
- Click ⬇ Tải → download file thật

**Test Wave 15**:
- Mở 5 trang random (`/admin/units`, `/admin/master-data`, `/admin/customers`, `/admin/lms/students`, `/admin/manufacturing`)
- Verify sidebar nổi khối + breadcrumb đầy đủ + chữ rõ đọc (KHÔNG chìm)
- Chrome Lighthouse → Accessibility ≥ 90

═════════════════════════════════════════════════

## 🅒 C7 Knowledge — Bảng nhận việc

**Trang test**:
- [/admin/improvement-requests](https://erp.wecha.vn/admin/improvement-requests)

**CRUD**:
1. Tạo phiếu TEST → bấm "Nhận việc" → claim
2. Verify status='in_progress' + claimed_by NV mình
3. Bấm "Trả việc" (release) → verify status='open'
4. Bấm "Hoàn thành" (resolve) với PR link + commit hash → verify status='fixed'
5. Audit log: SQL verify mỗi action có ghi log

═════════════════════════════════════════════════

## 🅒 C8 QA — Cycle 11 audit pre-Letri test

**KHÔNG có code commit** — audit verify sau:
1. Grep mock data toàn hệ (verify Batch 2.5 sạch chưa):
```bash
grep -rEn "const [A-Z_]+_(DATA|MOCK|SAMPLE|FAKE|DUMMY|DEMO)\s*=\s*\[" apps/web/src/app/\(dashboard\)/admin/ --include="*.tsx" --exclude="*.bak"
```
2. Grep type=date còn sót:
```bash
grep -rEn 'type="date"' apps/web/src/app/\(dashboard\)/admin/ --include="*.tsx" --exclude="*.bak"
```
3. Test 5 trang Wave 11.B + master-data + customers — Lighthouse a11y ≥ 90
4. Tạo file `AUDIT-CYCLE-11-BATCH-2.5-LIVE-20260522.md`

═════════════════════════════════════════════════

## 🅒 C9 HR — Cảnh báo HĐLĐ + 5 type=date

**Trang test**:
- [/admin/hr/contract-alerts](https://erp.wecha.vn/admin/hr/contract-alerts) (trang mới)
- Sidebar HR có badge đỏ số nếu có cảnh báo
- [/admin/hr/attendance](https://erp.wecha.vn/admin/hr/attendance) — date input shadcn
- [/admin/hr/competency/reviews](https://erp.wecha.vn/admin/hr/competency/reviews) — date input shadcn

**Verify cron**:
```bash
ssh root@157.10.199.124 'pm2 logs pos-api --lines 50 | grep "contract-alert\|cron"'
# Verify cron 08:00 sáng đã đăng ký
```

═════════════════════════════════════════════════

## 🅒 C10 Manufacturing — 7 P0 + Wave 14 mock + 10 type=date

**Trang test cốt lõi**:
- [/admin/manufacturing](https://erp.wecha.vn/admin/manufacturing) — Dashboard SX (KHÔNG còn 1.842/2.420 + Syrup đào Piura bịa)
- [/admin/manufacturing/orders](https://erp.wecha.vn/admin/manufacturing/orders) — phát hành Lệnh SX, verify chặn shortage NVL
- [/admin/manufacturing/boms](https://erp.wecha.vn/admin/manufacturing/boms) — tạo BOM với SP không phải finished_goods → BE chặn
- [/admin/manufacturing/norms](https://erp.wecha.vn/admin/manufacturing/norms) — duyệt 2 lần cùng lúc → KHÔNG race
- [/admin/manufacturing/mrp](https://erp.wecha.vn/admin/manufacturing/mrp) — EmptyState (KHÔNG MOCK_RUNS giả)
- [/admin/manufacturing/cost](https://erp.wecha.vn/admin/manufacturing/cost) — EmptyState
- [/admin/manufacturing/wip](https://erp.wecha.vn/admin/manufacturing/warehouse/wip) — EmptyState
- [/admin/manufacturing/schedule](https://erp.wecha.vn/admin/manufacturing/schedule) — wire BE
- 10 trang còn lại: planning + batches + equipment + stock-movements + waste + planning-remaining + maintenance + reports + qc + qc-documents

**CRUD thật**:
1. Tạo Lệnh SX TEST với SP A
2. Phát hành → KHÔNG thiếu NVL → status='released'
3. Phát hành với SP B thiếu NVL → toast lỗi liệt kê NVL thiếu

═════════════════════════════════════════════════

## 🅒 C11 Marketing — Customers MISA + 3 BUG nút fix

**Trang test**:
- [/admin/customers](https://erp.wecha.vn/admin/customers) — giao diện MISA 36 cột + Excel template 4 tuỳ chọn

**Verify 3 BUG fix**:
1. **Excel**: Bấm Excel → DOWNLOAD file `.xlsx` THẬT (KHÔNG tab trắng)
2. **Tiện ích ▾**: dropdown ≥ 5 option (Tuỳ chỉnh cột / In / PDF / CSV / Copy / Hướng dẫn)
3. **+ Thêm KH**: Modal full-screen z-50 mở CHÍNH GIỮA màn hình (KHÔNG ẩn dưới Toolbar)

**CRUD**:
1. Bấm "+ Thêm KH" → form 4 tab (Cơ bản/Liên hệ/Thuế/Công nợ)
2. Điền 36 trường MISA → Lưu → reload thấy còn
3. Convert Lead → KH: chỉ status='qualified' mới convert được

═════════════════════════════════════════════════

## 🅒 C12 WebPhache — Audit phache.com.vn

**KHÔNG có code Batch 2.5** — verify audit:
1. https://phache.com.vn enrollment form push về ERP
2. Verify `ads_leads` table có record mới khi user submit form
```sql
SELECT * FROM ads_leads WHERE source='phache.com.vn' ORDER BY created_at DESC LIMIT 5;
```
3. Báo TASK-LOG audit status

═════════════════════════════════════════════════

## 🅒 C13 POS-V4 — KHÔNG trong Batch 2.5

POS-V4 repo riêng. C13 tự test trên Apps Script web app URL.

═════════════════════════════════════════════════

## 🅒 C15 Nguyenlieuantoan — KHÔNG trong Batch 2.5

C15 audit WordPress sync riêng — báo TASK-LOG status.

═════════════════════════════════════════════════

## 🅒 C16 Administration — 3 trang Danh mục + Migration 0223 seed

**Trang test**:
- [/admin/units](https://erp.wecha.vn/admin/units) — **VERIFY 14 đơn vị seed** (KG/G/LIT/ML/THUNG/HOP/GOI/BICH/CAI/CHIEC/CHAI/TUI/TẠ/TẤN)
- [/admin/supplier-groups](https://erp.wecha.vn/admin/supplier-groups) — CRUD nhóm NCC
- [/admin/finance/tool-types](https://erp.wecha.vn/admin/finance/tool-types) — **VERIFY 5 mẫu CCDC** (Máy pha cafe / Máy xay đá / Cốc thuỷ tinh / Bếp gas / Tủ lạnh)
- [/admin/master-data](https://erp.wecha.vn/admin/master-data) — grid 4 cột × 10 nhóm responsive
- Nút header "📋 Danh mục" → mở trang tổng

**CRUD**:
1. Thêm đơn vị mới `TEST-KG-22-05` → verify bảng
2. Sửa nhóm SP → verify audit log (commit bc04cd3)

═════════════════════════════════════════════════

# ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| 07:00 (NGAY) | Letri paste BROADCAST này cho 14 C |
| 07:05-08:30 | 14 C parallel HỎI Letri "màn nào" → test theo scope |
| 08:30 | Mỗi C tạo file `TEST-LIVE-BATCH-2.5-C<N>-20260522.md` báo PASS/FAIL |
| 09:00 | CEO ERP tổng hợp → soạn Wave 17 fix nếu phát hiện BUG |

---

# 📞 BÁO CEO ERP

Mỗi C tạo file `c<N>/TEST-LIVE-BATCH-2.5-C<N>-20260522.md`:
```markdown
# TEST LIVE Batch 2.5 — C<N> — 22/5/2026

## 10 Checklist per trang
| Trang | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Tổng |
|---|---|---|---|---|---|---|---|---|---|---|---|

## BUG phát hiện
- BUG-X: ...

## CRUD thật
- J1 tạo TEST-C<N>-... → ✅/❌

## Plan fix nếu có
```

---

— CEO ERP, 22/5/2026 07:00 sau Letri ép test live Batch 2.5
