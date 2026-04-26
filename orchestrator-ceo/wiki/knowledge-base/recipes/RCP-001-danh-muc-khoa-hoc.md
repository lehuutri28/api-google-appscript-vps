---
id: RCP-001
title: Danh Mục Khóa Học F&B Passion Link
category: recipes
tags: [khoa-hoc, phache, dao-tao, menu, lms]
source: C5-TRAINING-INVENTORY-SPEC.md, works-sheet-google-apps-script-lms.md
related: [SOP-008, SOP-009, BIZ-002]
embedding_ready: true
confidentiality: internal
---

## 1. Tổng Quan

Danh mục khóa học F&B Wecha Passion Link gồm các chương trình đào tạo ngắn hạn và vừa phải, tập trung vào kỹ năng kinh doanh quán cà phê, trà, bakery cho học viên từ beginner đến advanced.

## 2. Cấu Trúc Dữ Liệu Khóa Học

| Trường | Kiểu | Mô tả |
|--------|------|-------|
| `ma_khoa_hoc` | VARCHAR(50) | Mã khóa (e.g., K001, K002) |
| `ten_khoa_hoc` | VARCHAR(255) | Tên khóa học |
| `category` | VARCHAR(100) | Danh mục: Cà Phê / Trà / Bakery / F&B Management |
| `so_tiet` | INTEGER | Số buổi học (16, 24, 40 tùy loại) |
| `hoc_phi` | NUMERIC(15,2) | Học phí (VND) |
| `muc_tieu` | TEXT | Mục tiêu khóa học |
| `yeu_cau_tien` | TEXT | Yêu cầu tiên quyết (nếu có) |
| `trang_thai` | VARCHAR(20) | active / archived / draft |

## 3. Phân Loại Khóa Học

### 3.1 Foundation Courses (Beginner)

- **Coffee Master** (K001): Từ lý thuyết cà phê đến latte art cơ bản (16 buổi)
- **Tea Brewing Essentials** (K002): Pha trà, nhận biết loại trà, phục vụ (12 buổi)
- **Bakery Basics** (K003): Nướng bánh cơ bản, công thức (20 buổi)

### 3.2 Intermediate Courses

- **Advanced Latte Art** (K101): Cấp cao, design phức tạp (8 buổi, yêu cầu: Coffee Master)
- **Specialty Coffee** (K102): Espresso machine, grinding, cupping (16 buổi)
- **Tea Business Management** (K201): Quản lý quán trà, menu costing (12 buổi)

### 3.3 Professional / Franchise Bootcamp

- **F&B Business Comprehensive** (K501): Khóa 40 buổi toàn diện từ production đến bán hàng
- **Shop Opening Blueprint** (K502): Hướng dẫn mở quán sau tốt nghiệp

## 4. Liên Kết BOM / Công Thức

Mỗi khóa học có liên kết với:
- **Lesson Recipes** (RCP-*): Công thức dạy học trong từng buổi
- **Training Materials**: Nguyên liệu thô cần chuẩn bị (kho TRAINING)
- **Training Semi-finished**: Bán thành phẩm dạy học (TRN-SF-*)

Ví dụ: Coffee Master (K001) → 16 buổi → mỗi buổi 2-3 recipe (RCP-CF-001 đến RCP-CF-048)

## 5. Integrasi với Sistema

- **LMS Module**: Khóa học được quản lý trong `courses` table
- **Finance**: Học phí được tracking trong `tuition_payments`, linked với course_id
- **Alumni**: Khi tốt nghiệp khóa học → `customers.lifecycle_state = GRADUATE`
- **Supply Chain**: BOM từ khóa học trigger deduction nguyên liệu kho TRAINING

## 6. Batch / Cohort Reference

Khóa học được tổ chức thành **Đợt học (Cohorts)** để tránh nhầm lẫn với HocKy (semester truyền thống):

- **DotHoc** (Cohort) = một lớp học bắt đầu trong khoảng thời gian nhất định
- Ví dụ: "Coffee Master — Batch 2026-Q2" = K001 chạy từ 01/04 đến 31/05/2026

---

*Note: Danh mục này tương ứng với GAS sheet KhoaHoc. Migration sang PostgreSQL → `courses` table. SKU không sử dụng prefix (không phải MATERIAL hay SEMI_FINISHED).*
