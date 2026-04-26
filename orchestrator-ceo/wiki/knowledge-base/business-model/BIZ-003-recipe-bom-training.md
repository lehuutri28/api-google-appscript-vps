---
id: BIZ-003
title: Recipe BOM Training - Multi-level BOM cho Đào Tạo F&B
category: business-model
tags: [BOM, recipe, training, FIFO, cost-rollup, version-control, nguyen-lieu, ban-thanh-pham]
source: C5-TRAINING-RECIPE-BOM-SPEC.md
related: [SOP-004, SOP-009, ERP-005, BIZ-002]
embedding_ready: true
confidentiality: internal
---

# Recipe BOM Training - Multi-level BOM cho Đào Tạo F&B

Hệ thống BOM 3 cấp cho kho đào tạo, tách biệt hoàn toàn với COGS thương mại.

## Tại Sao Cần Multi-level BOM?

BOM 1 cấp cũ (GAS): Món → danh sách NL/BTP phẳng. Vấn đề:
- BTP (Vanilla Syrup, Caramel) lặp lại nhiều công thức → không tái sử dụng.
- Không track shelf life BTP riêng.
- Cost rollup sai — tính thủ công.

## 3 Level BOM

| Level | Loại | SKU Prefix | Vai trò |
|-------|------|------------|---------|
| Level 2 | Nguyên liệu thô | `TRN-*` | Mua từ NCC, có batch + shelf life |
| Level 1 | Bán thành phẩm training | `TRN-SF-*` | Sản xuất nội bộ, stock riêng |
| Level 0 | Món dạy học / Recipe | `RCP-*` | Công thức hoàn chỉnh cho buổi học |

## Sơ Đồ BOM

```
TRN-001 Espresso + TRN-002 Milk + TRN-003 Sugar + TRN-004 Vanilla
    ↓                                                  ↓
                                          TRN-SF-001 Vanilla Syrup (7 ngày)
                                                  ↓
                              RCP-001 Vanilla Latte
                              (TRN-001 + TRN-002 + TRN-SF-001)
```

## 8 Business Rules Quan Trọng

| Rule | Mô tả |
|------|-------|
| BR-001 | Session chỉ CONFIRM được nếu pre-check đã passed (không có alert OPEN) |
| BR-002 | Thay đổi BOM chỉ hiệu lực với sessions TẠO SAU ngày approve |
| BR-003 | BTP phải có shelf_life xác định trước khi dùng trong recipe |
| BR-004 | FIFO bắt buộc — không chọn batch thủ công |
| BR-005 | Training cost hạch toán riêng, KHÔNG ảnh hưởng COGS thương mại |
| BR-006 | Variance > 15% bắt buộc nhập variance_reason |
| BR-007 | Recipe DRAFT không được dùng tạo session |
| BR-008 | Nested BTP tối đa 5 cấp (tránh vòng lặp, performance) |

## Luồng Pre-Check Trước Buổi Học

Khi session chuyển PLANNED → CONFIRMED:
1. **Explode BOM** top-down theo số học viên.
2. **Kiểm tra BTP** — nếu thiếu: thử tạo production batch nếu đủ NL thô.
3. **Kiểm tra NL thô** — nếu thiếu: tạo alert `PURCHASE_PO`.
4. Lưu alerts + update `pre_check_done_at`.

## Cost Rollup Tự Động

```
BTP standard_cost = Σ(NL.unit_cost × qty × waste_factor)
                  + labor_cost / output_qty

Recipe cost_per_serving = Σ(NL.unit_cost × qty × waste_factor)
                        + Σ(BTP.standard_cost × qty × waste_factor)

Session total = recipe.cost_per_serving × actual_student_count
```

## FIFO Deduction Logic

Khi thực hiện buổi học:
- Lấy batch còn hàng → ORDER BY `expires_at ASC` (batch sắp hết hạn trước).
- Trừ dần từng batch cho đến đủ số lượng.
- Ghi `batch_codes_used` JSON vào consumption record.

## Version Control Recipe

```
Chef tạo version mới (status=DRAFT)
    ↓
Submit → Training Manager review
    ↓
APPROVE → old version archived, new version ACTIVE
         (sessions cũ giữ nguyên recipe_version snapshot)
```

## Reporting

- **Session Cost Report:** cost/student theo ngày, lớp, recipe.
- **BOM Accuracy:** planned vs actual → mục tiêu variance < 5%.
- **Shelf Life Alert:** BTP sắp hết hạn trong 3 ngày chưa có session dùng.
