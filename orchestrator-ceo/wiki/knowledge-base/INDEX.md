# Knowledge Base Index — Wecha / Passion Link / Vua An Toàn

**Ngày tạo:** 2026-04-21  
**Phiên bản:** 1.2  
**Tổng chunks:** 40 files active (+3 HRM workflow SOPs 2026-04-24, 4 incident, 2 SOP deploy, 1 deprecated)  
**Owner:** C7 CEO Knowledge  
**Status:** Pre-Sprint 4 — Sẵn sàng ingest vào vector DB

---

## Cấu trúc thư mục

```
knowledge-base/
├── INDEX.md                  ← File này (master index)
├── README.md                 ← Hướng dẫn C3 AI ingest
├── CHUNKING-STRATEGY.md      ← Chiến lược embedding
├── sop/                      ← Quy trình vận hành nội bộ (12 chunks = 10 + 2 SOP deploy)
├── erp-howto/                ← Hướng dẫn dùng ERP (8 chunks)
├── business-model/           ← Kinh doanh + chiến lược (6 chunks)
├── recipes/                  ← Công thức + schema kỹ thuật (4 chunks)
└── incidents/                ← Postmortem sự cố production (4 chunks, 2026-04-22/23)
    (physical path: orchestrator-ceo/wiki/incidents/)
```

---

## SOP — Quy Trình Vận Hành (`sop/`)

> Dùng cho: Chatbot nhân viên nội bộ hỏi cách làm việc trong ERP/LMS

| ID | File | Tiêu đề | Tags chính |
|----|------|---------|-----------|
| SOP-001 | [SOP-001-dang-nhap-he-thong.md](sop/SOP-001-dang-nhap-he-thong.md) | Đăng Nhập & Chọn Môi Trường | dang-nhap, CSDL, chi-nhanh |
| SOP-002 | [SOP-002-pos-ban-hang.md](sop/SOP-002-pos-ban-hang.md) | POS Bán Hàng & Thanh Toán | POS, ban-hang, thanh-toan, hoa-don |
| SOP-003 | [SOP-003-kho-nhap-xuat.md](sop/SOP-003-kho-nhap-xuat.md) | Kho — Nhập/Xuất/Chuyển Kho | kho, nhap-xuat, chuyen-kho |
| SOP-004 | [SOP-004-san-xuat-lenhsx.md](sop/SOP-004-san-xuat-lenhsx.md) | Lệnh Sản Xuất (Nhà Máy) | san-xuat, BOM, lenh-sx, kho-NL |
| SOP-005 | [SOP-005-crm-telesale.md](sop/SOP-005-crm-telesale.md) | CRM & Telesale Khách Hàng | CRM, telesale, pipeline, Zalo |
| SOP-006 | [SOP-006-hrm-cham-cong-luong.md](sop/SOP-006-hrm-cham-cong-luong.md) | HRM — Chấm Công & Lương 3P | HRM, cham-cong, luong, KPI |
| SOP-007 | [SOP-007-chatbot-su-dung.md](sop/SOP-007-chatbot-su-dung.md) | Chatbot AI — Cách Sử Dụng | chatbot, AI, bao-loi, huong-dan |
| SOP-LEAVE | [SOP-LEAVE-REQUEST.md](sop/SOP-LEAVE-REQUEST.md) | Quy Trình Xin Nghỉ Phép | hrm, sop, training-material, nghi-phep, leave-request |
| SOP-PAYMENT | [SOP-PAYMENT-REQUEST.md](sop/SOP-PAYMENT-REQUEST.md) | Quy Trình Đề Nghị Thanh Toán | hrm, sop, training-material, de-nghi-thanh-toan, ke-toan |
| SOP-KPI | [SOP-KPI-PAYROLL.md](sop/SOP-KPI-PAYROLL.md) | Quy Trình KPI Ảnh Hưởng Lương | hrm, sop, training-material, kpi, payroll, luong-3P |
| ~~SOP-008~~ | ~~SOP-008-lms-quan-ly-khoa-hoc.md~~ | ~~LMS Quản Lý~~ | DEPRECATED → 008a/008b |
| SOP-008a | [SOP-008a-lms-khach-hang-passion-link.md](sop/SOP-008a-lms-khach-hang-passion-link.md) | LMS Khách Hàng (Passion Link External) | lms, passion-link, khach-hang, customer_lms |
| SOP-008b | [SOP-008b-hr-training-nhan-vien.md](sop/SOP-008b-hr-training-nhan-vien.md) | HR Training (Nhân Viên Internal) | hr-training, nhan-vien, onboarding, hr_training |
| SOP-009 | [SOP-009-lms-giao-an-cong-thuc.md](sop/SOP-009-lms-giao-an-cong-thuc.md) | LMS — Giáo Án & Công Thức | giao-an, cong-thuc, pHache, F&B |
| SOP-010 | [SOP-010-kho-kiem-ke.md](sop/SOP-010-kho-kiem-ke.md) | Kiểm Kê Kho (Stock Audit) | kiem-ke, ton-kho, hao-hut |
| SOP-011 | [SOP-011-chatbot-rag-qdrant.md](sop/SOP-011-chatbot-rag-qdrant.md) | Chatbot RAG — Qdrant + Gemini Bán Hàng | chatbot, RAG, Qdrant, Gemini, external |

---

## ERP Howto — Hướng Dẫn Kỹ Thuật (`erp-howto/`)

> Dùng cho: Alumni hỏi cách dùng ERP, C3 AI context augmentation, C5 Ops Health Score

| ID | File | Tiêu đề | Tags chính |
|----|------|---------|-----------|
| ERP-001 | [ERP-001-tong-quan-he-thong.md](erp-howto/ERP-001-tong-quan-he-thong.md) | Tổng Quan ERP 4 Môi Trường | tong-quan, kien-truc, NestJS, NextJS |
| ERP-002 | [ERP-002-phan-quyen-roles.md](erp-howto/ERP-002-phan-quyen-roles.md) | Phân Quyền RBAC & Roles | RBAC, roles, phan-quyen, scope |
| ERP-003 | [ERP-003-pos-system-design.md](erp-howto/ERP-003-pos-system-design.md) | POS System Design | POS, thiet-ke, barcode, thanh-toan |
| ERP-004 | [ERP-004-kho-warehouse-design.md](erp-howto/ERP-004-kho-warehouse-design.md) | Kho Warehouse Design | warehouse, kho, kiem-ke, chuyen-kho |
| ERP-005 | [ERP-005-lms-erp-integration.md](erp-howto/ERP-005-lms-erp-integration.md) | LMS ↔ ERP Integration | LMS, tich-hop, khoa-hoc, TTDT |
| ERP-006 | [ERP-006-ai-chatbot-tech.md](erp-howto/ERP-006-ai-chatbot-tech.md) | AI Chatbot — Kiến Trúc Kỹ Thuật | chatbot, RAG, AI, n8n, Claude |
| ERP-007 | [ERP-007-faq-su-co-thuong-gap.md](erp-howto/ERP-007-faq-su-co-thuong-gap.md) | FAQ — Sự Cố Thường Gặp | FAQ, su-co, loi, debug |
| ERP-008 | [ERP-008-design-tokens-ui.md](erp-howto/ERP-008-design-tokens-ui.md) | Design System — Dark Glass Tokens | design, CSS, glass-morphism, tokens |

---

## Business Model — Kinh Doanh & Chiến Lược (`business-model/`)

> Dùng cho: Chatbot alumni F&B Ecosystem, C3 context, báo cáo chiến lược

| ID | File | Tiêu đề | Tags chính |
|----|------|---------|-----------|
| BIZ-001 | [BIZ-001-ecosystem-vision.md](business-model/BIZ-001-ecosystem-vision.md) | Ecosystem Vision 3 Thương Hiệu | ecosystem, LTV, alumni, doanh-thu |
| BIZ-002 | [BIZ-002-lms-crm-khoa-hoc.md](business-model/BIZ-002-lms-crm-khoa-hoc.md) | LMS-CRM Tích Hợp Khóa Học | LMS, CRM, khoa-hoc, ke-hoach |
| BIZ-003 | [BIZ-003-recipe-bom-training.md](business-model/BIZ-003-recipe-bom-training.md) | Recipe BOM — Đào Tạo F&B | BOM, dao-tao, nguyen-lieu, pHache |
| BIZ-004 | [BIZ-004-customer-360.md](business-model/BIZ-004-customer-360.md) | Customer 360 — Hồ Sơ Toàn Diện | customer-360, CRM, LTV, alumni |
| BIZ-005 | [BIZ-005-sprint-roadmap.md](business-model/BIZ-005-sprint-roadmap.md) | Roadmap Sprint Ecosystem | roadmap, sprint, phat-trien |
| BIZ-006 | [BIZ-006-marketing-funnel.md](business-model/BIZ-006-marketing-funnel.md) | Marketing Funnel Alumni F&B | marketing, funnel, alumni, disposal |

---

## Recipes — Công Thức & Schema Kỹ Thuật (`recipes/`)

> Dùng cho: Chatbot tra cứu công thức, C3 AI context về menu/BOM

| ID | File | Tiêu đề | Tags chính |
|----|------|---------|-----------|
| RCP-001 | [RCP-001-danh-muc-khoa-hoc.md](recipes/RCP-001-danh-muc-khoa-hoc.md) | Danh Mục Khóa Học F&B | khoa-hoc, pHache, dao-tao |
| RCP-002 | [RCP-002-cong-thuc-bom-schema.md](recipes/RCP-002-cong-thuc-bom-schema.md) | Schema Công Thức BOM | BOM, nguyen-lieu, ban-thanh-pham |
| RCP-003 | [RCP-003-lms-database-schema.md](recipes/RCP-003-lms-database-schema.md) | Database Schema LMS | database, schema, giao-an |
| RCP-004 | [RCP-004-migration-gas-vps.md](recipes/RCP-004-migration-gas-vps.md) | Migration GAS → VPS | migration, GAS, VPS, postgresql |

---

## Incidents — Postmortem Sự Cố Production (`incidents/`)

> Tags: `incident`, `deploy`, `rollback`, `postmortem` — Dùng cho: C8 QA, C6 Platform, training deploy safety

| ID | File | Tiêu đề | Tags chính |
|----|------|---------|-----------|
| INC-001 | [INCIDENT-OPUS-001-20260422.md](../../incidents/INCIDENT-OPUS-001-20260422.md) | Opus Rule 1 Violation — Admin Login Fail 38min | incident, rollback, rsync, admin, 2026-04-22 |
| INC-002 | [INCIDENT-ENV-EDIT-20260422.md](../../incidents/INCIDENT-ENV-EDIT-20260422.md) | DATABASE_URL Bị Ghi Đè DEV URL — Crash 2min | incident, env, production, database-url, 2026-04-22 |
| INC-003 | [INCIDENT-NEXTJS-RSYNC-20260422.md](../../incidents/INCIDENT-NEXTJS-RSYNC-20260422.md) | Next.js Rsync Cross-Machine — UI Dead 6min | incident, nextjs, rsync, standalone, 2026-04-22 |
| INC-004 | [INCIDENT-BUNDLE-FINAL-20260423.md](../../incidents/INCIDENT-BUNDLE-FINAL-20260423.md) | pnpm --filter Broke Workspace — 31798 TS Errors | incident, pnpm, workspace, typescript, 2026-04-23 |

---

## SOP Deploy — Quy Trình Triển Khai (`sop/`)

> **Mới thêm 2026-04-24** — Tags: `sop`, `deploy`, `rollback` — Dùng cho: Mọi deploy lên VPS production

| ID | File | Tiêu đề | Tags chính |
|----|------|---------|-----------|
| SOP-ROLLBACK | [SOP-ROLLBACK-DEPLOY.md](../../sop/SOP-ROLLBACK-DEPLOY.md) | Rollback 3 Kịch Bản: Folder/DB/.env | rollback, deploy, recovery, sop |
| SOP-PREDEPLOY | [SOP-PRE-DEPLOY-10-STEPS.md](../../sop/SOP-PRE-DEPLOY-10-STEPS.md) | Pre-Deploy 10-Step Checklist | deploy, checklist, backup, pnpm, sop |

---

## Pending — Cần bổ sung Sprint 4+

- `giao-an-day-hoc.xlsx` — Giáo án chi tiết 45 khóa (cần xlsx parser)
- `slide-lop-hoc-mo-quan-2026-pb3.pptx` — 120 slides mở quán (cần pptx parser)
- `course_price_info.xlsx` — 45 khóa + giá (cần xlsx parser)
- SOP nhân viên thực tế (Letri cần provide thêm file SOP văn bản)

---

*Index maintained by C7 CEO Knowledge — cập nhật mỗi khi thêm chunk mới*
