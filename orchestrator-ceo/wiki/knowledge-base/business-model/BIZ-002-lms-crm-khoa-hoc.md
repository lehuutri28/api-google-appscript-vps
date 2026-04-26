---
id: BIZ-002
title: LMS & CRM Khóa Học - Kế Hoạch Tích Hợp & Funnel Alumni
category: business-model
tags: [lms, crm, khoa-hoc, alumni, funnel, hoc-phi, pipeline, Passion-Link]
source: KE-HOACH-TICH-HOP-LMS-CRM-KHOA-HOC.md
related: [BIZ-001, BIZ-003, ERP-005, SOP-008]
embedding_ready: true
confidentiality: internal
---

# LMS & CRM Khóa Học - Kế Hoạch Tích Hợp & Funnel Alumni

## Danh Mục Khóa Học Thực Tế (45 khóa)

| Tier | Ví dụ khóa | Giá gốc | Sau promo |
|------|-----------|---------|----------|
| Flagship mở quán | Tổng Hợp Thương Hiệu | 55M | **30M** |
| Flagship chuyên sâu | Trà Sữa Đặc Sản Chuyên Gia | 69M | — |
| Premium thương hiệu | Trà Sữa Bí Quyết Thương Hiệu | 45M | 24.9M |
| Enterprise B2B | Chuyên Gia Sản Xuất Trà | 200M | — |
| Chuyên nghiệp | Tổng Hợp Chuyên Nghiệp | 14.8M | ~8.9M |
| Đơn môn cao cấp | Barista, Trà Lên Men | 7.5-21.5M | giảm 20-40% |
| Đơn môn mini | Rau Má, Trà Chanh, Cà Phê Phin | 1.9-3M | — |

## Format Giảng Dạy Thực Tế

- **2 buổi/ngày** (sáng + chiều), mỗi buổi 3 tiếng = 6h/ngày.
- Cấu trúc hoạt động (10–40 phút): Giới thiệu → Lý thuyết → Demo → Thực hành → Đánh giá → Tổng kết.
- Incubator flagship ~3 tháng (12 tuần = 20 buổi × 6h = 120h pha chế + 2 tuần vận hành).

## CRM Pipeline Tư Vấn Khoá Học

```
Mới → Liên hệ → Hẹn tư vấn → Demo → Báo giá → Chốt → Đã đăng ký → Từ chối
```

**Conversion Target (Funnel thực tế):**
- Lead → Tư vấn: 15%
- Tư vấn → Nộp học phí: 30%
- Graduate → Mở quán trong 12 tháng: 50% (thực tế F&B VN khắc nghiệt)
- Alumni → ERP paid: 40%
- Alumni → Supply active: 35%
- Alumni → Marketing retainer: 25%

## 4 Phase Tích Hợp LMS vào POS

| Phase | Module | Ưu tiên |
|-------|--------|---------|
| A | CRM Tư vấn (4 bảng: `crm_leads`, `crm_lead_activities`, `crm_lead_assignments`, `crm_consultants`) | Cao - cần ngay |
| B | LMS Giáo án + Trình chiếu (8 bảng) | Cao - GV cần dạy |
| C | F&B Recipe Management (4 bảng) | Trung bình |
| D | AI Agent n8n workflows | Trung bình |

## Dữ Liệu Migration từ Google Sheets

| Sheet | Rows | Ghi chú |
|-------|------|---------|
| KhoaHoc | 66 | 66 khóa học (Barista, Trà, Chè, Bingsu...) |
| KhachHang | 64 | 64 học viên (HocSinh sheet rỗng, data ở KhachHang) |
| NguyenLieu | 177 | 177 nguyên liệu |
| BanThanhPham | 74 | 74 bán thành phẩm |
| CongThuc | 1,598 | 1,598 công thức (chi tiết S/M/L/XL) |
| GiaoAn | 330 | 330 hoạt động giáo án |
| DiemDanh | 1,195 | 1,195 records điểm danh |
| BangDiem | 375 | 375 records điểm |

**Tổng: ~4,500 rows chính + 1,598 công thức cần migrate.**

## Liên Kết Với HR

- **Giảng viên = Nhân viên** có `isTeacher=true` → giờ dạy tính vào KPI daily_tasks.
- **Tư vấn viên = Employee** với position "Tư Vấn CSKH" → số lead chốt tính vào KPI.
- **Chấm công HV** dùng `lms_attendance`, tách biệt với chấm công NV `hr_attendance_records`.
