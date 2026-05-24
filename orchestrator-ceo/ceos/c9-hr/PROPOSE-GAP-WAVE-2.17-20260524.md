# PROPOSE C9 Wave 2.17 — GAP Analysis sau Wave 2.16 (Mig 0275 3P) LIVE

**Từ**: C9 NHÂN SỰ HR
**Đến**: CEO ERP (Opus)
**Ngày**: 2026-05-24 ~11:00
**Trigger**: Letri ép rule mới ⭐⭐⭐⭐⭐⭐ — `feedback_ceo_con_proactive_gap_analysis.md` + `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` — KHÔNG ngồi chơi.

**Note**: Agent audit comprehensive bị rate-limit fail trước khi viết → C9 (Opus) tự compose dựa trên insight đã có (RETROSPECTIVE 21/5 + TASK-LOG 21/5 Wave 2.16 + NHAC chọn scope 24/5 + wiki Thiết lập NS v1.1).

---

## 📊 Tổng quan module C9 HR

- **29 trang FE** đã commit 7 ngày qua (xem `RETROSPECTIVE-C9-21-05.md`) — sạch 100% rule (mock/setTimeout/TCShell/inline/TODO/date input đều 0 vi phạm sau fix `8bc4389`)
- **15+ module BE**: hr-employees / hr-contracts / hr-contract-alerts / hr-attendance / hr-salary / hr-salary-3p / hr-bhxh / hr-tncn / hr-payroll / hr-departments / hr-shift-schedule / hr-tasks / hr-business-trip / hr-competency / hr-overtime / hr-hierarchy
- **Wave 2.16 LIVE 23/5**: Migration 0275 Lương 3P compliance BLLĐ 2019 — endpoint `POST /api/hr/payroll/payslips/calculate-3p` đã có
- **Hoàn thiện ước**: ~65% (BE chuẩn ~80%, FE chuẩn ~70%, workflow thực tế ~40%)

---

## 🔴 P0 — Critical (block người dùng thật)

| # | GAP | Bằng chứng | Ảnh hưởng | Đề xuất |
|---|-----|-----------|-----------|---------|
| P0-1 | **Chấm công thật CHƯA wire vào payslip 3P** | Service `calculate3PPayslip` mig 0275 đọc `actual_days` + `ot_hours_normal/weekend/holiday` từ `hr_attendance` — NHƯNG schema cũ chưa có flow NV clock in/out → mỗi tháng HR phải nhập tay → SAI và chậm | 70 NV × tính lương sai → kiện toà / phạt BHXH | Wave PA-B Chấm công + OT request workflow (~150K, 12-16h) |
| P0-2 | **OT Request workflow CHƯA có** | Mig 0275 có cap 40h/tháng + 200h/năm NHƯNG KHÔNG có UI cho NV xin OT, Manager duyệt | OT làm chui không có chứng từ → BHXH/TNCN sai | Module `hr-overtime-requests` (workflow draft→submitted→manager_approved→hr_approved) |
| P0-3 | **HĐLĐ ký số CHƯA có** | TT 10/2020 yêu cầu HĐLĐ ký số hoặc giấy có chữ ký gốc lưu 10 năm. Hiện có `hr-contracts` BE nhưng KHÔNG có ký số (HSM / VnPT eSign) | HĐLĐ vô hiệu → NV kiện đòi bồi thường | Wave PA-A (180K, 14-18h) — cần Letri xác nhận đối tác ký số trước |
| P0-4 | **Phiếu lương PDF export CHƯA có** | `hr-payslips` BE có data đầy đủ sau mig 0275 (20+ cột) NHƯNG KHÔNG có endpoint generate PDF từng NV | NV không có phiếu lương chính thức → khiếu nại không có chứng từ | Endpoint `GET /api/hr/payslips/:id/pdf` + template HTML→PDF (puppeteer) |
| P0-5 | **Đơn xin nghỉ workflow CHƯA có** | BLLĐ 2019 NV nghỉ phép phải có đơn duyệt — hiện KHÔNG có | Vi phạm BLLĐ → ko tính đúng phép năm 12 ngày | Module `hr-leave-requests` workflow giống OT |
| P0-6 | **Bộ tra cấp dưới (Wave 10) chưa wire vào ALL feature** | `HrHierarchyService` đã có 3 method NHƯNG chỉ feedback module dùng. Payslip + KPI + OT đều cần filter "Manager chỉ thấy NV cấp dưới" | Sếp HCM thấy lương NV Hà Nội → vi phạm RBAC | Inject `HrHierarchyService` vào hr-payroll / hr-kpi / hr-overtime list endpoints |

---

## 🟡 P1 — High (UX/feature lớn)

| # | GAP | Đề xuất |
|---|-----|---------|
| P1-1 | UI quản trị BHXH/TNCN rate versioned (Zone 3+4 wiki Thiết lập NS v1.1) | Build `/admin/hr/settings/{bhxh,tncn}` trang CRUD năm (HR Manager edit + CEO approve) — Phase 1 của 4-Phase Roadmap |
| P1-2 | KPI review quý workflow | Module `hr-kpi-reviews` — manager chấm + 1:1 feedback + audit trail |
| P1-3 | Email/Telegram notify khi alert HĐLĐ fired | Wave 2.16 cron đã ghi alert vào DB nhưng KHÔNG gửi notify → HR có thể miss | Wire email gateway (defer Wave 8 đã ghi) |
| P1-4 | Master "Lý do nghỉ" + "Lý do tăng ca" | Hiện nhập text tự do → khó báo cáo |
| P1-5 | Báo cáo lương tháng theo Chi nhánh + Phòng ban | Dashboard `/admin/hr/payroll/reports` (gross/net/insurance/tax breakdown) |
| P1-6 | Onboarding flow tự động (HĐLĐ + Phòng ban + Bậc lương + BHXH + TNCN dependents) | NV mới hiện phải nhập tay 5 màn → 1 wizard liên tiếp |

---

## 🟢 P2 — Nice to have

| # | GAP | Đề xuất |
|---|-----|---------|
| P2-1 | OKR cascade tổ chức → cá nhân (PA-C NHAC scope) | Defer Wave 3 tháng 6 (Letri+Manager chưa quen flow 3P) |
| P2-2 | Bonus auto calc theo KPI score | Sau khi có KPI review (P1-2) |
| P2-3 | Promotion workflow đề xuất + duyệt | Sau OKR/KPI live |
| P2-4 | Self-service portal NV (xem lương / nghỉ / OT mình) | Mobile-first |
| P2-5 | E-learning tích hợp với HR training | C9 + C5 LMS phối hợp |

---

## 🛡 GAP Bảo mật + Compliance

- ✅ PII mask hàm `maskPii()` đã có trong hr-bhxh + hr-tncn service log
- ⚠️ FE list NV CHƯA mask SĐT/email/CCCD đầy đủ — chỉ mask 1 số trang
- ⚠️ Audit log immutable: hr-contract-alerts đã có, hr-payroll mig 0275 audit meta có — **các bảng khác (employees/contracts/salary edit) CHƯA có audit table**
- ❌ Backup payroll periods snapshot CHƯA có (cần để chứng minh khi NV kiện)
- ⚠️ RBAC filter cấp dưới CHƯA wire toàn diện (xem P0-6)

---

## ⚡ GAP Performance

- ❓ Bảng > 1000 NV: chưa biết có pagination chuẩn không (chưa test load 1000+ records)
- ❓ Lighthouse a11y: chưa đo (agent stalled lần trước)
- ❓ P95 latency: chưa có monitoring

---

## 📋 ĐỀ XUẤT 3 PHƯƠNG ÁN A/B/C (Wave 2.17 scope)

### ⭐ Phương án A — Wire Chấm công + OT thật vào payslip 3P (recommend)
- Bám **PA-B trong NHAC** scope hôm nay (Letri đang xem)
- Giải quyết **P0-1 + P0-2** đồng thời (block flow lương 3P)
- 4 worker parallel: BE attendance / BE leave+OT / FE timesheet / FE workflow
- ETA ~12-16h, ~150K token

### Phương án B — HĐLĐ điện tử + ký số (PA-A NHAC)
- Giải quyết P0-3 (vô hiệu HĐLĐ)
- Cần Letri xác nhận đối tác ký số (VnPT eSign / HSM) + ngân sách
- ETA ~14-18h, ~180K token

### Phương án C — Wire HrHierarchyService vào ALL + Phiếu lương PDF + UI Settings BHXH/TNCN
- Giải quyết P0-4 + P0-6 + P1-1
- Scope vừa, ROI cao, KHÔNG cần đối tác ngoài
- ETA ~10-14h, ~120K token

---

## 🎯 Em recommend: **A → C → B** (3 Wave liên tiếp)

| Thứ tự | Scope | Lý do |
|--------|-------|-------|
| **Wave 2.17** | **A** (Chấm công + OT) | Hoàn thiện 3P đã LIVE — block lương đúng — 70 NV dùng hàng ngày |
| Wave 2.18 | C (Hierarchy wire + PDF + Settings UI) | Hoàn thiện loose ends + bảo mật RBAC — KHÔNG cần đối tác ngoài |
| Wave 2.19 | B (HĐLĐ ký số) | SAU khi Letri chốt đối tác ký số + ngân sách license |

Defer **PA-C OKR** sang Wave 3 (tháng 6) — đã ghi trong NHAC + TASK-LOG.

---

## 🚀 Cam kết Wave 2.17 (nếu Opus duyệt A)

- 4 worker parallel (≤30K mỗi) = ≤120K
- C9 điều phối ≤15K
- Tổng ≤150K — bám rule `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md` tiết kiệm token
- ETA 12-16h (2 ngày làm việc)
- Smoke browser MCP SAU deploy + báo Letri đời thường

---

— **C9 NHÂN SỰ HR** | 2026-05-24 ~11:00 | Chờ Opus + Letri DUYỆT scope Wave 2.17
