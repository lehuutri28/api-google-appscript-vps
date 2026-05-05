# BRIEF: MISA AMIS Excel Export Validator

> Date: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0010-MISA-VALIDATOR-20260504)
> Audience: C14 Opus Max QA + Opus Orchestrator + Letri
> Linked ADR: `docs/adr/0010-misa-amis-excel-export-validator.md`
> Status: Chờ Opus review + kế toán Nhi verify mapping

---

## Tóm tắt 1 dòng

Xây module validator + REST API để ERP export đúng cột sang MISA AMIS — tránh phạt thuế do sai sổ kế toán.

---

## Effort Estimate

| Phase | Task | Dev effort | Người |
|-------|------|-----------|-------|
| Phase 1 — Foundation | Migration 0116, bảng audit log, mapping file v1 | 3 ngày | C4 Finance |
| Phase 2 — Validator core | Validator service, error codes, 6 loại data | 5 ngày | C4 Finance |
| Phase 3 — REST API | 8 endpoint + auth guard + rate limit | 4 ngày | C4 Finance + C1 |
| Phase 4 — Excel generator | xlsxjs/exceljs, column map, style | 3 ngày | C4 Finance |
| Phase 5 — Diff-test | Upload parser, diff engine, report | 3 ngày | C4 Finance |
| Phase 6 — QA + Kế toán test | C14 QA test, kế toán Nhi verify MISA import | 5 ngày | C14 QA + Nhi |
| **Total** | | **23 ngày làm việc ~ 4.5 tuần** | |

**Buffer**: +1 tuần cho iteration sau khi kế toán Nhi test thực tế trên MISA AMIS production.

**Total estimate**: **3.5-4 tuần** (nếu mapping không cần nhiều iteration) hoặc **5-6 tuần** (nếu mapping MISA phức tạp hơn dự kiến).

---

## Migration Reserve

**Số migration: 0116**

Tên file: `0116_accounting_export_logs.sql`

Bảng cần tạo:
```sql
-- accounting_export_logs (append-only, retention 10 năm)
CREATE TABLE accounting_export_logs (
  id TEXT PRIMARY KEY,
  export_type TEXT NOT NULL,
  exported_by TEXT NOT NULL,
  exported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  date_from DATE NOT NULL,
  date_to DATE NOT NULL,
  branch_id TEXT,
  rows_exported INTEGER NOT NULL,
  validation_passed BOOLEAN NOT NULL,
  mode TEXT NOT NULL,           -- 'strict' | 'lenient'
  override_reason TEXT,
  mapping_version TEXT NOT NULL,
  validator_checksum TEXT NOT NULL,
  file_path TEXT,               -- S3/R2 path
  file_expires_at TIMESTAMPTZ
  -- KHÔNG có updated_at, deleted_at — append only (TT 99)
);
-- RLS: no UPDATE, no DELETE
```

**Không được dùng số 0116 cho migration khác.**

---

## Stakeholder cần confirm

### 1. Kế toán Nhi — verify mapping MISA (BẮT BUỘC trước go-live)

Kế toán Nhi cần mở MISA AMIS production và verify từng cột trong ADR-0010, phần "Mapping Tables":

- [ ] Section 1: Sales Orders — confirm tên cột MISA chính xác
- [ ] Section 2: Cashbook — confirm tên cột phiếu thu/chi
- [ ] Section 3: Purchase Invoices — confirm tên cột hóa đơn mua
- [ ] Section 4: Sales Invoices — confirm tên cột hóa đơn bán
- [ ] Section 5: Payroll — confirm tên cột bảng lương
- [ ] Section 6: Inventory Transfers — confirm tên cột nhập/xuất kho

**Cách test**: Export 5-10 row từ ERP → import thử vào MISA AMIS test environment → xem lỗi cột nào → feedback cho C4 fix mapping.

**Deadline đề xuất**: Tuần 2 sprint này.

### 2. Luật sư / Tuân thủ — compliance TT 99/2025 (Nên có, không bắt buộc)

Xác nhận:
- Mapping TK kế toán (111/112/131/331/511/33311...) đúng theo TT 99/2025
- Quy trình export-import có đảm bảo yêu cầu chứng từ điện tử không
- Payroll export: có vi phạm NĐ 13/2023 (PII lương) khi đưa vào file Excel không

---

## Test Scenario cho QA (C14)

### Scenario 1: Export 1 tháng cũ, diff với MISA actual

1. Chọn tháng đã có data trong MISA (vd tháng 2/2026)
2. Export từ ERP qua endpoint `/sales-orders` + `/cashbook`
3. Kế toán Nhi export cùng kỳ từ MISA AMIS → lưu file Excel
4. Upload MISA Excel lên `/diff-test`
5. So sánh kết quả — expected: chênh lệch = 0 nếu data đúng

### Scenario 2: Strict mode với row lỗi

1. Tạo test order với `tax_rate = 7%` (sai — không phải 0/5/8/10)
2. Gọi `/validate` → expected: `passed=false`, `errors[0].error_code = 'VAT_RATE_INVALID'`
3. Gọi `/sales-orders` → expected: HTTP 422, file không tạo

### Scenario 3: Lenient mode với override

1. Admin gọi `/sales-orders` với `mode='lenient'`, `override_reason='Kiểm tra số liệu tháng cũ — approved by Letri'`
2. Expected: HTTP 200, file Excel tạo kèm sheet "CẢNH BÁO"
3. Verify audit log ghi đủ: user, lý do, timestamp, rows

### Scenario 4: Bảo mật NL sản xuất

1. Gọi `/inventory-transfers` với khoảng thời gian có nhập NL sản xuất NMVAT
2. Expected: rows có `is_raw_material=TRUE` bị filter ra khỏi export bán hàng
3. Verify error code `RAW_MATERIAL_LEAK` không có trong response (silent filter, không phải error)

### Scenario 5: Payroll PII

1. User role STAFF gọi `/payroll` → expected: HTTP 403
2. User role ACCOUNTING gọi `/payroll` → expected: HTTP 403
3. User role HR_MANAGER + ADMIN gọi → expected: HTTP 200
4. Verify file không có password plaintext ở bất kỳ đâu trong response

### Scenario 6: Audit trail

1. Export 3 lần với 3 user khác nhau
2. Gọi `GET /history` → verify đủ 3 entry, đúng timestamp, mapping_version, rows_exported
3. Thử DELETE record từ DB → expected: RLS block

### Scenario 7: chiu_thue flag

1. Export cashbook có entries với `revenue_category='vốn_góp'` và `chiu_thue=FALSE`
2. Expected: các entries này KHÔNG có trong file export DT chịu thuế
3. Warning hoặc separate sheet nếu batch có mixed entries

---

## Dependencies

| Dependency | Status | Owner |
|-----------|--------|-------|
| Migrations 0060-0067 (MISA field expansion) | Chờ merge | C4 Finance |
| Migration 0116 (audit log) | Chưa tạo | C4 Finance |
| `chiu_thue` field trên các bảng | Cần verify tồn tại | C4 Finance |
| MISA AMIS test environment | Cần kế toán Nhi cấp | Letri/Nhi |
| ADR-0009 Lương 3P | Cần spec để align payroll mapping | C4 Finance |

---

## Rủi ro

| Rủi ro | Xác suất | Ảnh hưởng | Mitigation |
|--------|---------|----------|------------|
| Tên cột MISA khác với mapping hiện tại | CAO | CRITICAL | Kế toán Nhi verify ngay tuần 1 |
| MISA AMIS update version đổi format | TRUNG BÌNH | HIGH | Versioning mapping + alerting khi MISA có bản cập nhật |
| C4 migrations 0060-0067 bị block/conflict | CAO (đang pending) | HIGH | Unblock migrations trước khi bắt đầu Phase 1 |
| Payroll PII leak qua file Excel | THẤP | CRITICAL | Password-protect Excel + audit log + chỉ HR_MANAGER |
| Drift giữa ERP và MISA không phát hiện | TRUNG BÌNH | HIGH | Diff-test định kỳ hàng tháng |

---

## Timeline đề xuất

```
Tuần 1 (W1): Kế toán Nhi verify mapping + unblock C4 migrations
Tuần 2 (W2): C4 Phase 1-2 (migration + validator core)
Tuần 3 (W3): C4 Phase 3-4 (REST API + Excel generator)
Tuần 4 (W4): C4 Phase 5 + QA bắt đầu
Tuần 5 (W5): C14 QA full + kế toán Nhi test import MISA
Tuần 6 (W6): Fix bugs + go-live
```

---

## Câu hỏi cần Opus quyết trước khi bắt đầu

1. **Phiên bản MISA AMIS công ty đang dùng** là bao nhiêu? (ảnh hưởng tên cột)
2. **ADR-0009 Lương 3P** đã có spec chưa? Nếu chưa → payroll export có thể bắt đầu sau
3. **Migrations 0060-0067** khi nào merge? C4 cần merge xong trước khi bắt đầu Phase 1
4. **MISA test environment**: công ty có account MISA test riêng hay phải dùng production? (Quan trọng để QA không làm dirty MISA production)

---

**END BRIEF**
