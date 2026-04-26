---
id: ERP-001
title: Tổng Quan Hệ Thống ERP - 4 Môi Trường & 24 Phân Hệ
category: erp-howto
tags: [tong-quan, kien-truc, CSDL, moi-truong, phan-he, NestJS, NextJS, PostgreSQL]
source: KIEM-KE-ERP-TOAN-BO.md
related: [ERP-002, ERP-003, ERP-004, SOP-001]
embedding_ready: true
confidentiality: internal
---

# Tổng Quan Hệ Thống ERP - 4 Môi Trường & 24 Phân Hệ

Hệ thống ERP Vua An Toàn / Passion Link là SaaS nội bộ tích hợp HRM + CRM + LMS + FnB Management.

## Thông Tin Hạ Tầng

| Dịch vụ | Port | Trạng thái |
|---------|------|------------|
| POS System (Next.js Web) | 3000 | RUNNING |
| POS API (NestJS) | 4000 | RUNNING |
| n8n Automation | 5678 | RUNNING |
| PostgreSQL 16 | 5432 | RUNNING |
| Qdrant Vector DB | 6333 | RUNNING |
| Nginx SSL | 80/443 | RUNNING |

**Domain:** `erp.vuaantoan.com` (production)

## 4 Môi Trường CSDL

| CSDL | Mục đích | Người dùng |
|------|----------|------------|
| **TCT** | Văn phòng, B2B, Marketing | Nhân viên VP, sale sỉ |
| **NMSX** | Nhà máy sản xuất | Trưởng ca, thợ xưởng |
| **HTTM** | Chuỗi cửa hàng bán lẻ | Thu ngân, nhân viên quầy |
| **TTDT** | Trung tâm đào tạo | Giảng viên, tư vấn LMS |

## Thống Kê Hệ Thống

| Metric | Số lượng |
|--------|----------|
| Bảng Database | 102 |
| API Modules (NestJS) | 47 |
| API Endpoints | 512+ |
| Frontend Pages (Next.js) | 89 |
| Sản phẩm đã import | 1,143 |
| Danh mục | 43 |
| Nhân viên | 27 |
| Khóa học | 31 |
| Quyền phân quyền | 126 (25 modules) |

## 24 Phân Hệ & Tiến Độ Tổng Thể (~88%)

**Nhóm A - Core System:** Auth & RBAC (95%), CSDL & Kho MISA (90%)

**Nhóm B - Bán Hàng:** Sản phẩm (95%), POS 3 mode (90%), Kho Enterprise (90%), Bán hàng Online (70%), Đơn hàng (85%)

**Nhóm C - Khách Hàng:** CRM Enterprise (90%)

**Nhóm D - Tài Chính:** Tài chính (85%), Hóa đơn điện tử (80%), Bảng giá (90%)

**Nhóm E - Nhân Sự (8 phân hệ):** HR Core (90%), Chấm công (90%), KPI (95%), Lương (90%), Khen thưởng (90%), Năng lực 360 (90%), OKR (90%), Giao việc (90%)

**Nhóm F - Sản Xuất & Phân Phối:** Sản xuất BOM (85%), DMS (85%), Tài sản cố định (85%)

**Nhóm G - Đào Tạo & Bảo Hành:** Khóa học (85%), Bảo hành (85%)

## Công Nghệ

- **Backend:** NestJS + TypeScript, Drizzle ORM, PostgreSQL 16
- **Frontend:** Next.js 14, TypeScript
- **Auth:** JWT + Refresh Token, RBAC 3 cấp
- **Automation:** n8n workflow
- **AI:** Qdrant vector DB + RAG chatbot
- **Deploy:** VPS 157.10.199.124, PM2, Nginx SSL
