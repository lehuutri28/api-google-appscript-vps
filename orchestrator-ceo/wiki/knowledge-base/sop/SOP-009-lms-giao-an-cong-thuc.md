---
id: SOP-009
title: LMS - Giáo Án, Trình Chiếu & Công Thức F&B
category: operations
tags: [giao-an, trinh-chieu, cong-thuc, BOM, recipe, FnB, giao-trinh, buoi-hoc]
source: 01-PROJECT-OVERVIEW.md
related: [SOP-008, SOP-004, ERP-005, BIZ-003]
embedding_ready: true
confidentiality: internal
---

# LMS - Giáo Án, Trình Chiếu & Công Thức F&B

Phân hệ giáo án liên kết chặt với công thức F&B. Giảng viên dạy tại lớp có thể trình chiếu slide kèm công thức nguyên liệu inline.

## Cấu Trúc Giáo Án 3 Cấp

```
Giáo trình (lms_curricula)
  ├── Buổi 1 (lms_lessons)
  │   ├── Slide 1: Giới thiệu
  │   ├── Slide 2: Lý thuyết
  │   ├── Slide 3: Demo công thức (link BOM)
  │   ├── Slide 4: Thực hành
  │   └── Slide 5: Bài tập về nhà
  └── Buổi N ...
```

## Tạo Giáo Trình

1. Vào `/admin/lms/curricula`.
2. Tạo giáo trình mới: chọn khóa học, đặt tên, số buổi.
3. Thêm từng buổi học (tiêu đề, thời lượng, môn học liên kết).
4. Trong mỗi buổi: thêm slides theo thứ tự (có thể kéo thả sắp xếp lại).

## Loại Slide

| Loại | Nội dung |
|------|---------|
| content | Lý thuyết Markdown thông thường |
| recipe | Công thức F&B inline (link BOM) |
| video | Nhúng video demo |
| quiz | Câu hỏi kiểm tra nhanh |
| practice | Hướng dẫn thực hành |

## Trình Chiếu Tại Lớp

1. Mở buổi học → bấm **"Trình chiếu"**.
2. Chuyển fullscreen `/admin/lms/present/:lessonId`.
3. Dùng phím mũi tên để chuyển slide.
4. **Mode GV:** hiện ghi chú kỹ thuật và lưu ý riêng cho giảng viên.
5. **Mode HV:** ẩn ghi chú, chỉ hiện nội dung chính.

## Công Thức F&B Trong Slide

Khi slide loại `recipe` được hiển thị:
- Nguyên liệu + số lượng + đơn vị hiện inline.
- Liên kết với BOM của POS → tự tính chi phí nguyên liệu buổi học.
- Quản lý biết cần chuẩn bị nguyên liệu gì trước buổi dạy.

## Format Giảng Dạy Thực Tế

Theo dữ liệu thực của Passion Link:
- 2 buổi/ngày: sáng + chiều, mỗi buổi 3 tiếng = **6h/ngày**.
- Cấu trúc mỗi hoạt động (10–40 phút): Giới thiệu → Lý thuyết → Demo → Thực hành → Đánh giá → Tổng kết.

## Liên Kết Công Thức - Kho

Giáo án kết nối với kho nguyên liệu:
- Trước buổi học: kiểm tra tồn kho NL cần thiết.
- Sau buổi học: ghi nhận tiêu hao thực tế → trừ kho tự động.
- Training cost hạch toán riêng, KHÔNG ảnh hưởng COGS thương mại.
