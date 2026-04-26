# GAP ANALYSIS — Hệ Sản Xuất F&B Nguyên Liệu (Wave B.3 Bước 3)

**Owner**: C10 MANUFACTURING (Opus orchestrate)
**Ngày**: 2026-04-24
**Input**: SYSTEM-UNDERSTANDING-20260424.md + BRIEF Wave B.3
**Scope quyết**: Auto mode — Letri ra lệnh làm tiếp, 6 assumption cố định.

---

## 1. Mapping 13 mục tiêu ↔ hệ hiện tại + cần thêm

| # | Mục tiêu Letri | Module/Menu phủ | Gap cần thêm | Mức |
|---|---------------|-----------------|--------------|-----|
| 1 | Sản xuất đúng quy trình, NVL kịp thời | MRP ❌ + BOM ✅ + SOP ❌ | `/mrp` + `/sop` | 🔴 P0 |
| 2 | Giao hàng đúng hạn | Orders ✅ + **Delivery ❌** | `/delivery-schedule` + OTD rate | 🔴 P1 |
| 3 | Tồn kho đúng mức | inventory ✅ + inventory-rules ✅ | — | ✅ |
| 4 | Tận dụng khấu hao tài sản | Equipment ✅ nhưng **thiếu OEE** | OEE widget + utilization report | 🟡 P2 |
| 5 | Quản lý hao hụt | Waste ✅ | — | ✅ |
| 6 | Bảo mật kho NVL + NCC | Warehouse Raw ✅ (Wave B.1) | — | ✅ |
| 7 | Tiến độ đơn hàng đang ở đâu | Orders pipeline ✅ (Wave B.2) | — | ✅ |
| 8 | NCC đánh giá + giá + số lượng | Suppliers schema ✅ nhưng **chưa có scorecard** | `/suppliers/scorecard` + price history | 🔴 P1 |
| 9 | Phân loại khách nội bộ/đại lý/OEM | ❌ chưa có | **`/customers-b2b`** (module mới) | 🔴 P1 |
| 10 | Nhận đơn từ 3 kênh | ❌ Production Order ≠ Sales Order | **`/sales-orders`** (MFG-SO riêng) | 🔴 P0 |
| 11 | Lịch giao hàng + OTD | ❌ | **`/delivery-schedule`** + OTD rate dashboard | 🔴 P1 |
| 12 | Đánh giá sai sót hư hỏng | QC ✅ + Waste ✅ nhưng **thiếu return/defect** | `/returns` hoặc tab trong QC | 🟡 P2 |
| 13 | Sản lượng tuần/tháng/quý/năm | Reports ✅ | verify có đủ breakdown timeline | ⚠️ verify |

**Kết luận**: 
- **6/13 đã đủ** (3, 5, 6, 7, 13 verify)
- **5/13 cần làm mới** (1, 8, 9, 10, 11 — là Wave B.3 + B.4 B2B)
- **2/13 cần upgrade** (4 OEE, 12 return/defect)

---

## 2. Sidebar 22 items ↔ Route mapping (đã có vs cần mới)

| # | Sidebar item | Route | Status | Wave |
|---|--------------|-------|--------|------|
| 1 | Dashboard SX | `/admin/manufacturing` | 🟡 stub 233 dòng | **B.3 UPGRADE** |
| 2 | Lệnh sản xuất | `/orders` + `/orders/[id]` | ✅ 1449 dòng | Wave B.2 |
| 3 | Kế hoạch SX | `/planning` | ✅ 368 dòng | Wave A (OK) |
| 4 | Lịch trình máy/ca | `/schedule` | ❌ | **B.3 MỚI** |
| 5 | Công thức (BOM) | `/boms` + `/boms/[id]` | ✅ 837 dòng | Wave A + B.2 |
| 6 | Định mức tiêu hao | `/consumption` | ❌ | **B.3 MỚI** |
| 7 | SOP & Video | `/sop` | ❌ | **B.3 MỚI** |
| 8 | R&D công thức | `/rnd` | ❌ | **B.3 MỚI** |
| 9 | Kho NVL 🔒 | `/warehouse/raw` | ✅ 278 dòng | Wave B.1 |
| 10 | Tồn WIP | `/warehouse/wip` | ❌ | **B.3 MỚI** |
| 11 | MRP | `/mrp` | ❌ | **B.3 MỚI** ⭐ P0 |
| 12 | Phiếu nhập/xuất SX | `/stock-movements` | ❌ | **B.3 MỚI** |
| 13 | QC — Chất lượng | `/qc` | ✅ 445 dòng | Wave A (OK) |
| 14 | HACCP | `/haccp` | ✅ 403 dòng | Wave B.1 |
| 15 | Hồ sơ chứng nhận | `/certificates` + `/qc-documents` | ✅ 980 dòng | Wave B.1 |
| 16 | Truy xuất lô | `/batches` | ✅ 364 dòng | Wave A |
| 17 | Máy móc thiết bị | `/equipment` | ✅ 338 dòng | Wave A |
| 18 | Bảo trì CMMS | `/maintenance` | ❌ | **B.3 MỚI** |
| 19 | Ca / tổ SX | `/shifts` | ❌ | **B.3 MỚI** |
| 20 | Hao hụt | `/waste` | ✅ 285 dòng | Wave A |
| 21 | Giá thành SX | `/cost` | ❌ | **B.3 MỚI** ⭐ P0 |
| 22 | Báo cáo SX | `/reports` | ✅ 361 dòng | Wave A (verify breakdown) |

**Tổng Wave B.3**: 1 upgrade (Dashboard) + 10 route mới.

---

## 3. Đề xuất THÊM ngoài 22 items (cho mục tiêu 9, 10, 11 B2B)

### Lý do phải thêm
Hệ hiện tại xử "Production Order" (lệnh nội bộ triển khai sản xuất) nhưng **không có "Sales Order Manufacturing"** (đơn khách đặt hàng nhà máy). Chuỗi flow F&B nguyên liệu đầy đủ phải là:

```
Customer B2B đặt đơn (SO-MFG) 
  → MRP tính NVL cần 
  → Production Order (MO) 
  → SX 
  → QC 
  → Nhập TP 
  → Delivery Schedule 
  → Giao hàng 
  → Đánh giá OTD
```

Hệ hiện thiếu **SO-MFG** + **Delivery Schedule** + **Customer B2B segmentation** + **Supplier Scorecard**.

### 4 menu đề xuất thêm (Wave B.3 mở rộng hoặc Wave B.4)

| # | Menu mới | Route | Mục đích | Mục tiêu Letri |
|---|----------|-------|---------|----------------|
| 23 | Khách hàng B2B | `/admin/manufacturing/customers` | Chi nhánh nội bộ / Đại lý / OEM — phân loại, giá riêng | #9 |
| 24 | Đơn hàng nhà máy (SO-MFG) | `/admin/manufacturing/sales-orders` | Đơn khách đặt nhà máy (khác lệnh SX nội bộ) | #10 |
| 25 | Lịch giao hàng | `/admin/manufacturing/delivery-schedule` | Lịch giao + OTD rate + tracking | #2, #11 |
| 26 | Đánh giá NCC (scorecard) | `/admin/manufacturing/suppliers` | Scorecard NCC + price history + delivery OTD NCC | #8 |

**Gộp vào Wave B.3 hay tách Wave B.4?**
- Gộp B.3 → 14 trang tổng (+3 + 1 dashboard upgrade) — mất ~2-3 tuần
- Tách B.4 → B.3 ship nhanh 11 trang, B.4 sau ~1-2 tuần

**Quyết (auto)**: **Tách**. B.3 ship 11 trang trước (đã có wireframe + migration plan rõ). B.4 làm sau cho 4 menu B2B — kèm wireframe riêng từ Claude Design.

---

## 4. Đặc thù F&B còn thiếu (ngoài sidebar + 4 menu trên)

| Đặc thù F&B | Hiện có? | Cần thêm | Wave |
|-------------|----------|---------|------|
| Hạn sử dụng lô (HSD) | ✅ batches + haccp | — | |
| Nhật ký nhiệt độ/ẩm kho | ⚠️ haccp_measurements | có thể mở rộng | B.3 (trong HACCP) |
| Cảnh báo cận date | ❌ | thêm widget Dashboard + cronjob | B.3 Dashboard upgrade |
| Công bố an toàn thực phẩm theo lô | ✅ certificates | — | |
| Truy xuất nguồn gốc NCC → TP | ⚠️ batches có nhưng **chưa 2 chiều** | upgrade Batch Cockpit 2-way | B.4 |
| QR tem truy xuất lô | ✅ (Wave B.2.b Release step) | — | |
| Kiểm soát allergen (đậu nành, sữa, gluten) | ❌ | field trong product + warning BOM | B.4 |
| HACCP temperature log real-time | ✅ (Wave B.1) | — | |

Hầu hết **đã có** hoặc **sẽ có** trong Wave B.3. Allergen + 2-way traceability để B.4.

---

## 5. Thứ tự ưu tiên P0/P1/P2 cho Wave B.3 (11 trang)

### P0 — 3 trang (giá trị cao nhất, làm trước)
1. **Dashboard SX upgrade** — 6 KPI + dây chuyền + HACCP alert + MRP widget + giá thành chart. **Letri mở hệ thống là thấy ngay.**
2. **MRP `/mrp`** — tính nhu cầu NVL dựa trên Lệnh SX + BOM + tồn. **Mục tiêu #1 + #10 cốt lõi.**
3. **Giá thành SX `/cost`** — breakdown 4 thành phần theo MO. **Mục tiêu #13, decision-making.**

### P1 — 4 trang (hỗ trợ vận hành hàng ngày)
4. **Lịch trình máy/ca `/schedule`** — Gantt line × tổ × tuần.
5. **Phiếu nhập/xuất SX `/stock-movements`** — chứng từ in A4 mẫu 01/02-VT.
6. **Tồn WIP `/warehouse/wip`** — BTP trong dây chuyền.
7. **Bảo trì CMMS `/maintenance`** — lịch bảo trì + work order.

### P2 — 4 trang (bổ sung, làm cuối)
8. **Định mức tiêu hao `/consumption`** — actual vs định mức + variance.
9. **SOP & Video `/sop`** — standard operating procedure + embed video.
10. **R&D công thức `/rnd`** — sandbox BOM DRAFT/TESTING/APPROVED.
11. **Ca / tổ SX `/shifts`** — quản lý tổ A/B/C/R&D + chấm công nội bộ.

---

## 6. Risk + Mitigation

| Risk | Mitigation |
|------|-----------|
| Sửa nhầm 15 trang live | Code THÊM route mới, không chạm. Check `.old.tsx` backup nếu buộc |
| Migration conflict 0043 với CEO khác | Ghi TASK_LOG trước khi tạo, check số latest |
| MRP tính sai NVL cho F&B multi-level | Test 3 BOM mẫu (trà khô, bột sữa, syrup) kiểm soát |
| Security zone bị miss trên route mới | Template check role ở layout + permission gate mỗi endpoint |
| Token Sonnet worker vỡ 15k cho trang phức (Dashboard upgrade) | Chia Dashboard ra 3 commit: skeleton + widget KPI + chart bottom |
| V3 Tea Garden tokens không consistent | Dùng `tokens-v3-tea-garden.css` + 6 primitive `ui/tea-garden/` |
| Wireframe 10 trang mới chưa có | C10 tạo ASCII/markdown wireframe Bước 5 — Claude Design polish sau |

---

## 7. Output cho Bước 4

File PLAN-WAVE-B3-20260424.md sẽ chi tiết hoá:
- 11 trang × (path, mục đích, data model, API, migration #, permission, user role, ETA)
- Breakdown 3 Sonnet worker song song
- Schema + migration mapping (0043, 0044, 0045...)
- Backup .old.tsx strategy
- Testing checklist

---

*C10 Gap Analysis — Opus 4.7 — 2026-04-24 auto mode*
