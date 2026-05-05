# BRIEF: ATVSTP Lab Testing + Self-Declaration — Implementation

> Tạo: 2026-05-04
> Author: Worker Sonnet 4.6
> ADR: [ADR-0017](../../../docs/adr/0017-atvstp-lab-testing-self-declaration.md)
> Scope: NMVAT chi nhánh SX — bắt buộc pháp lý (NĐ 15/2018/NĐ-CP)

---

## 1. Tổng quan

Xây dựng module quản lý kiểm nghiệm ATVSTP + tự công bố sản phẩm theo NĐ 15/2018 tích hợp trong ERP. Bắt buộc trước khi NMVAT đưa bất kỳ SP mới ra thị trường.

**Effort ước tính:** 5-7 tuần (phân tích + dev + QA + pháp lý verify)

```
Tuần 1-2:  Migration + Schema + Seed data QCVN indicators
Tuần 3:    BE service + endpoints (12-15 endpoints)
Tuần 4:    Puppeteer PDF template + Auto-evaluate logic
Tuần 5:    FE UI (dashboard + form nhập KQ + declaration flow)
Tuần 6:    Test + pháp lý verify + fix
Tuần 7:    Deploy production + seed lab data thật
```

---

## 2. Migration plan — 0132 đến 0139

> **Quan trọng:** CEO Opus phải verify số migration mới nhất trước khi allocate. Số 0132-0139 là RESERVED cho module này — kiểm tra `TASK_LOG.md` tracking migration numbers.

| Migration # | Nội dung |
|-------------|----------|
| 0132 | `atvstp_product_categories` + `atvstp_test_indicators` |
| 0133 | `atvstp_labs` |
| 0134 | `atvstp_test_orders` |
| 0135 | `atvstp_test_results` |
| 0136 | `atvstp_declarations` |
| 0137 | `atvstp_compliance_status` |
| 0138 | `atvstp_audit_logs` (partition by year) |
| 0139 | Seed data: 6 categories + ~80 indicators QCVN + indexes |

---

## 3. Phối hợp các bên

### CEO C10 Manufacturing (bắt buộc)
- Cấp `batch_no` từ bảng `manufacturing_orders` — link FK vào `atvstp_test_orders.batch_no`
- Verify flow: SX batch → gửi mẫu KN → kết quả → xuất kho bán được
- Kiểm tra: `manufacturing_orders` đã có `batch_no` chưa? Nếu chưa phải thêm column trước

### Letri (cần xác nhận manual)
- **Danh sách phòng KN đang hợp tác**: tên, số ISO/IEC 17025, phạm vi chứng nhận, contact
  → Dùng để seed `atvstp_labs` production data
- **Số VATCB hiện tại** (nếu đã tự công bố thủ công trước đây) → tránh trùng sequence
- **Thông tin DN**: tên đầy đủ, MST, địa chỉ NMVAT → inject vào PDF template

### Tư vấn pháp lý ATVSTP (khuyến nghị)
- Xác nhận danh sách chỉ tiêu QCVN seed data trước khi go-live
- Đặc biệt: giới hạn KPH cho E. coli, Salmonella theo lô hàng cụ thể
- Xác nhận mẫu biểu PDF tự công bố đúng TT 24/2019
- Xác nhận thẩm quyền nộp: BYT Trung ương hay SYT tỉnh/thành phố nơi NMVAT đăng ký

---

## 4. Security & Access Control

```
Role               | Quyền
-------------------|----------------------------------------------------------
NMVAT_MANAGER      | Full CRUD test_orders, results, declarations
LAB_TECH           | Read test_orders, WRITE results (chỉ nhập KQ, không xóa)
ADMIN              | Full + recall + override result
SALE / CUSTOMER    | KHÔNG CÓ ACCESS — kết quả kiểm là thông tin nội bộ
KH B2B (PLHCM...) | KHÔNG CÓ ACCESS — chỉ nhận declaration_no từ hồ sơ bán hàng
```

**RLS Wave 3**: Mỗi bảng ATVSTP phải có RLS policy `tenant_id = current_tenant_id()`.

**Secret data**: `result_certificate_url`, `declaration_pdf_url` phải dùng signed URL (S3/MinIO presigned — hết hạn 1h) — không expose public URL.

---

## 5. Dependencies kỹ thuật

| Dependency | Hiện trạng | Cần làm |
|------------|------------|---------|
| `puppeteer` hoặc `@sparticuz/chromium` | Chưa có | Thêm vào `apps/api/package.json` |
| `handlebars` (template engine PDF) | Chưa có | Thêm hoặc dùng EJS |
| `products.is_for_sale` column | Có sẵn Wave 1 | Verify không bị override |
| `manufacturing_orders.batch_no` | Cần verify | C10 confirm |
| Storage (S3/MinIO) | Cần verify | Cấu hình bucket `atvstp-docs` riêng |
| Email notification | C11 N8N | C11 cần thêm workflow alert ATVSTP |

---

## 6. 8 Test Scenarios (QA)

### TC-01: Tạo phiếu kiểm nghiệm hợp lệ
```
Input:  product_id có category_id=TRA_SUA_PHA_SAN, lab_id approved, batch_no hợp lệ
Expect: test_order tạo thành công, compliance_status = 'testing'
        Auto-tạo N rows atvstp_test_results (passed=NULL) cho tất cả required indicators
```

### TC-02: Nhập kết quả lab — tất cả PASS
```
Input:  POST /test-orders/:id/results với tất cả values trong giới hạn
        VS_ECOLI = "KPH", KL_AS = 0.05 (limit 0.1), VS_TONG_VSV = 50000 (limit 10^5)
Expect: Mỗi result.passed = TRUE
```

### TC-03: Nhập kết quả lab — có chỉ tiêu FAIL
```
Input:  KL_PB = 0.8 (limit 0.5) — vượt giới hạn Pb
Expect: result.passed = FALSE, reason_failed = 'Vượt giới hạn: 0.8 > 0.5 mg/kg'
```

### TC-04: Finalize test — FAILED → auto block sale
```
Input:  POST /test-orders/:id/finalize với ít nhất 1 indicator failed
Expect: test_order.status = 'failed'
        products.is_for_sale = FALSE
        Notification gửi NMVAT_MANAGER
        compliance_status.status = 'failed'
        Audit log action='FINALIZE_TEST' ghi before/after
```

### TC-05: Finalize test — ALL PASSED → enable declaration
```
Input:  POST /test-orders/:id/finalize với tất cả pass
Expect: test_order.status = 'passed'
        compliance_status.status = 'passed'
        POST /declarations enabled (không bị 403)
```

### TC-06: Tạo hồ sơ tự công bố + generate PDF
```
Input:  POST /declarations { product_id, test_orders_ref: [passed_order_id], product_info, label_image }
        POST /declarations/:id/generate-pdf
Expect: declaration_no format VATCB-2026-0001
        PDF generate thành công, có đủ: header + thông tin DN + bảng KQ + ảnh nhãn
        declaration.status = 'draft'
```

### TC-07: SALE role cố truy cập — bị từ chối
```
Input:  GET /admin/atvstp/test-orders với JWT role=SALE
Expect: 403 Forbidden
        Không leak bất kỳ kết quả KN nào
```

### TC-08: Recall sản phẩm đã công bố
```
Input:  POST /admin/atvstp/recall { product_id, reason: 'Phát hiện Pb vượt ngưỡng lô 2026-05' }
Expect: compliance_status.status = 'recalled'
        declarations.status = 'recalled'
        products.is_for_sale = FALSE
        Audit log action='RECALL_PRODUCT'
        Notification toàn bộ user ATVSTP role
```

---

## 7. Dashboard KPIs

Màn hình `/admin/atvstp/dashboard` cần hiển thị:

```
[Cards]
Total SP cần kiểm: 47     | Đang kiểm: 3        | Đã công bố: 31
Chưa kiểm: 8              | Không đạt: 2         | Sắp hết hạn (30 ngày): 1

[Bảng: SP sắp phải kiểm lại]
SP Name          | Batch   | Lần KN cuối | Next due    | Status
Trà Matcha Mix   | BL-0123 | 2025-05-01  | 2026-05-01  | DUE SOON

[Bảng: SP không đạt gần nhất]
SP Name       | Chỉ tiêu fail | Giá trị | Giới hạn | Ngày KN | Action
Syrup Dâu     | Pb            | 0.8     | ≤ 0.5    | 2026-04 | [Xem] [Re-test]
```

---

## 8. Edge Cases cần xử lý

1. **Lab không đạt ISO/IEC 17025 nhưng admin vẫn chọn**: Warn nhưng không block — tư vấn pháp lý confirm lab nào hợp lệ
2. **Kết quả dạng "< 0.005"**: Parse `< X` → value_numeric = X/2 (standard CODEX approach) hoặc treat as passed nếu limit > X
3. **Sản phẩm thay đổi công thức**: Phải re-declare từ đầu — UI cần check nếu product có formula_version thay đổi → warning
4. **Phòng KN cert hết hạn**: Warn khi chọn lab có `cert_expires_at < today` — admin vẫn có thể override
5. **Đổi batch number sau khi đã nộp phiếu**: Không cho phép — phải cancel và tạo phiếu mới
6. **Trùng declaration_no**: UNIQUE constraint + sequence atomic — không race condition
7. **Puppeteer timeout**: Wrap trong try-catch, fallback báo lỗi rõ ràng, không để server crash

---

## 9. Không xử lý trong scope này

- Tự động nộp điện tử lên cổng BYT (không có API public) — thủ công
- Kiểm nghiệm theo yêu cầu của KH B2B riêng (PLHCM test thêm) — scope riêng
- Tích hợp LIMS (Laboratory Information Management System) của lab — Phase 2
- Tự động renew declaration khi cert ISO/IEC 17025 lab hết hạn — monitor thủ công
- Nhập hồ sơ tự công bố lịch sử (trước khi có ERP) — backfill riêng

---

## 10. Checklist trước go-live

- [ ] Tư vấn pháp lý ATVSTP review toàn bộ seed data chỉ tiêu QCVN
- [ ] Letri cấp danh sách lab hiện hợp tác → seed `atvstp_labs`
- [ ] Test puppeteer PDF trên production server (cần Chromium)
- [ ] Verify RLS policy với `tenant_id` trên 8 bảng
- [ ] Test TC-07 (SALE role block) trên staging
- [ ] Backup DB trước migration 0132-0139
- [ ] Smoke test 8 TCs sau migration
- [ ] Letri ACK + ký tên xác nhận PDF mẫu đúng định dạng TT 24/2019
