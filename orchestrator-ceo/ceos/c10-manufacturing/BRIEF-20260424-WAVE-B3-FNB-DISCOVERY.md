# BRIEF C10 — Wave B.3 Sản Xuất F&B Nguyên Liệu (Discovery-first)

**From**: Opus CEO
**To**: C10 Manufacturing
**Ngày**: 2026-04-24
**ID**: C10-WAVE-B3-DISCOVERY-20260424
**Loại**: DISCOVERY → PLAN → UI-MOCK → CODE (KHÔNG code ngay)

---

## 0. BỐI CẢNH KINH DOANH (BẮT BUỘC ĐỌC KỸ)

**Vua An Toàn = nhà máy sản xuất nguyên liệu pha chế F&B**, phục vụ:
- Chuỗi quán flagship nội bộ (Passion Link + các chi nhánh Vua An Toàn)
- Đại lý bán buôn
- OEM / gia công theo đơn đặt từ thương hiệu khác

**Danh mục sản phẩm sản xuất chính**:
1. Trà khô (ô long, đen, xanh, hoa quả)
2. Cà phê rang xay
3. Syrup (siro pha chế)
4. Sinh tố / mứt
5. Bột pha chế (matcha, trà sữa, các loại đá xay)
6. Bột sữa
7. Bột làm bánh
8. Bột làm kem
9. Trà túi lọc kim tự tháp

→ Đặc thù F&B: **hạn sử dụng, lô sản xuất, HACCP, độ ẩm/nhiệt độ, truy xuất nguồn gốc NCC** là cốt lõi.

---

## 1. MỤC TIÊU QUẢN LÝ LETRI ĐẶT RA (13 yêu cầu)

Nhà máy phải quản lý được:

| # | Mục tiêu | Mapping hệ thống |
|---|----------|------------------|
| 1 | Sản xuất đúng quy trình, NVL kịp thời | MRP + BOM + SOP |
| 2 | Giao hàng đúng hạn | Production Orders + Delivery schedule |
| 3 | Tồn kho đúng mức (không thừa/thiếu) | Inventory min/max/safety stock |
| 4 | Tận dụng hết cỡ khấu hao tài sản phòng SX | OEE + Equipment utilization |
| 5 | Quản lý hao hụt tốt | Waste tracking + variance analysis |
| 6 | Bảo mật kho NVL + NCC (chỉ 4 quản lý thấy NCC) | Kho NVL 🔒 (ĐÃ có Wave B.1) |
| 7 | Biết tiến độ đơn hàng đang ở đâu | Order status pipeline |
| 8 | NCC là ai — đánh giá hiệu quả, giá, số lượng | Supplier scorecard + price history |
| 9 | Khách nhà máy: chi nhánh nội bộ / đại lý / OEM | Customer segmentation B2B |
| 10 | Nhận đơn từ 3 kênh (chi nhánh / đại lý / OEM) | Sales Order manufacturing |
| 11 | Lịch giao hàng dự kiến + đánh giá đúng hạn | Delivery schedule + OTD rate |
| 12 | Đánh giá sai sót hư hỏng | QC fail rate + return/defect |
| 13 | Sản lượng tuần/tháng/quý/năm | Production analytics dashboard |

---

## 2. NHIỆM VỤ C10 (FLOW BẮT BUỘC 6 BƯỚC — KHÔNG SKIP)

### Bước 1 — ĐỌC HỆ THỐNG HIỆN TẠI (1-2h, không code)

Đọc và liệt kê:

```
[ ] apps/api/src/modules/manufacturing/*       → list module + entity + endpoint
[ ] apps/api/src/database/schema/manufacturing*.ts  → schema tables
[ ] apps/api/src/database/migrations/0036*0042*  → migrations đã apply
[ ] apps/web/src/app/admin/manufacturing/**    → trang FE đã có
[ ] apps/web/src/components/manufacturing/**   → components
[ ] orchestrator-ceo/ceos/c10-manufacturing/*  → docs C10 hiện có
[ ] orchestrator-ceo/wiki/UI_INFO/design_handoff_manufacturing/SIDEBAR-SANXUAT-STRUCTURE.md
[ ] orchestrator-ceo/wiki/UI_INFO/design_handoff_sx/*  → 7 HTML + 8 JSX wireframe V3
[ ] orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260424-EOD.md
[ ] orchestrator-ceo/ceos/c7-knowledge/docs/deploy-history/WAVE-MANUFACTURING-20260424.md
```

**Output bước 1**: Ghi vào `ceos/c10-manufacturing/docs/SYSTEM-UNDERSTANDING-20260424.md`:
- Module/entity/API đã có
- Trang FE đã có + link
- Migration đã apply (0036–0042)
- Liên kết với module khác (Products, Inventory, BOM, Branches, QC, HACCP, Certificates, Suppliers, Media Library)
- Hiểu đúng/sai các flow hiện tại

### Bước 2 — CHỜ OPUS REVIEW (không làm tiếp khi chưa duyệt)

Ghi TASK_LOG entry:
```
### [YYYY-MM-DD HH:MM] [C10→OPUS] [KẾT_QUẢ] [ID: C10-WAVE-B3-STEP1]
Đã đọc xong hệ thống. File: ceos/c10-manufacturing/docs/SYSTEM-UNDERSTANDING-20260424.md
Tóm tắt: <5-10 dòng>
Chờ Opus review hiểu biết đúng/sai trước khi sang bước 3.
```

### Bước 3 — GAP ANALYSIS cho F&B NGUYÊN LIỆU

Đối chiếu **13 mục tiêu quản lý** (section 1) với **menu 21 items hiện tại** (screenshot Letri):

```
Menu hiện tại (từ screenshot sidebar):
1. Dashboard SX
2. Lệnh sản xuất
3. Kế hoạch SX
4. Lịch trình máy/ca
5. Công thức (BOM)
6. Định mức tiêu hao
7. SOP & Video quy trình
8. R&D công thức mới
9. Kho NVL (bảo mật) 🔒
10. Tồn bán thành phẩm (WIP)
11. MRP — nhu cầu NVL
12. Phiếu nhập/xuất SX
13. QC — Chất lượng
14. HACCP checkpoints
15. Hồ sơ chứng nhận
16. Truy xuất lô
17. Máy móc thiết bị
18. Bảo trì (CMMS)
19. Ca / tổ SX
20. Hao hụt
21. Giá thành SX
22. Báo cáo SX
```

**Đề xuất C10 cần trả lời**:
- [ ] Menu hiện tại phủ đủ 13 mục tiêu chưa?
- [ ] Cần THÊM menu nào? (Gợi ý: Nhà cung cấp + đánh giá NCC, Đơn hàng sản xuất — B2B từ chi nhánh/đại lý/OEM, Lịch giao hàng, Đánh giá giao hàng OTD, Hợp đồng OEM)
- [ ] Cần TÁCH menu nào? (VD: Đơn đặt hàng SX riêng với Lệnh SX — một cái là từ khách, một cái là lệnh nội bộ triển khai)
- [ ] Menu nào phục vụ đặc thù F&B còn thiếu? (VD: Kiểm soát hạn dùng lô, Nhật ký nhiệt độ ẩm kho, Cảnh báo cận date, Công bố an toàn thực phẩm theo lô…)

**Output bước 3**: File `ceos/c10-manufacturing/docs/GAP-ANALYSIS-FNB-20260424.md` chứa:
- Bảng mapping 13 mục tiêu ↔ menu hiện tại ↔ menu cần thêm
- Đề xuất danh sách menu bổ sung (có tên, mục đích, user target, data model sơ bộ)
- Đề xuất gộp/tách menu
- Đặc biệt cho **đơn hàng B2B từ 3 kênh khách** (chi nhánh / đại lý / OEM): có cần module "Sales Orders Manufacturing" riêng?

### Bước 4 — LẬP KẾ HOẠCH Wave B.3 (gửi Opus duyệt TRƯỚC khi code)

File `ceos/c10-manufacturing/docs/PLAN-WAVE-B3-20260424.md` gồm:

1. **Danh sách trang cần làm** (MỚI hoặc nâng cấp):
   - Tên trang, path URL, mục đích, user role thấy
   - API mới cần build
   - Schema/migration mới cần tạo (migration # ≥ 0043)
   - Liên kết với module nào (Products, BOM, Inventory, Suppliers, Customers, Media, QC, HACCP, Certificates, Branches)
2. **Thứ tự ưu tiên** (P0/P1/P2): cái nào làm trước để ra value nhanh
3. **Breakdown work**: mỗi trang chia bao nhiêu commit, ETA giờ, token budget
4. **Phần nào cần UI mẫu Claude Design** (section 5)
5. **Rủi ro ảnh hưởng hệ thống** (impact): trang nào đụng module đang live → biện pháp mitigate (backup, feature flag, additive only)

**C10 GHI TASK_LOG** `[C10→OPUS] [ĐỀ_XUẤT] [ID: C10-WAVE-B3-PLAN]` → CHỜ Opus duyệt → KHÔNG code trước khi có approval.

### Bước 5 — UI MẪU (nếu plan cần)

Với mỗi trang mới chưa có wireframe trong `design_handoff_sx/`:
- Vẽ wireframe HTML/JSX đơn giản TỪ C10 (hoặc outline spec)
- Lưu `ceos/c10-manufacturing/wireframes/<page-name>.html` (hoặc .md nếu chỉ spec)
- Gửi Claude Design qua Opus → Claude Design polish V3 Tea Garden
- **SAU KHI UI được duyệt** → mới code FE

### Bước 6 — CODE (additive only)

**Tuyệt đối tuân thủ 10 rule bất biến**:
- Migration số ≥ 0043 (check `ls apps/api/src/database/migrations/ | sort | tail -5`)
- Schema mới → update `schema/index.ts` export
- Package mới → `pnpm add`
- CHỈ code THÊM trang mới, KHÔNG sửa trang/component cũ đang live (trừ bug Letri báo)
- Nếu bắt buộc ghi đè file → tạo `*.old.tsx` backup trước
- Branch mới: `feat/c10-wave-b3-<feature>` từ `feat/c1-v3-pos-landing`
- Commit nhỏ (≤300 dòng / commit)
- PR/merge chờ Opus duyệt — KHÔNG tự push main

**Sau mỗi commit**: ghi `[C10→OPUS] [KẾT_QUẢ]` TASK_LOG + chờ Opus deploy batch.

---

## 3. NGUYÊN TẮC BẤT BIẾN (nhắc lại)

1. ✅ **CHỈ HỎI OPUS** qua TASK_LOG, **KHÔNG ping Letri**
2. ✅ **CHỈ CODE THÊM**, không sửa trang cũ đang live
3. ✅ **Ổn định > tốc độ** — thà chậm + vững còn hơn nhanh + vỡ hệ thống
4. ✅ **Discovery + Plan TRƯỚC khi code** (nghiêm cấm code ngay)
5. ✅ **Backup folder VPS + DB + .env trước deploy** (Opus lo deploy, C10 không SSH)
6. ✅ **Security zone**: Kho NVL + NCC mask cho role không có permission
7. ✅ **Migration coordination**: số ≥ 0043, tracking trong TASK_LOG

---

## 4. GIỚI HẠN TOKEN / ETA

- **Bước 1 (đọc)**: ≤15k token Sonnet, ETA 1-2h
- **Bước 3 (gap)**: ≤10k token Sonnet, ETA 1h
- **Bước 4 (plan)**: ≤15k token Sonnet, ETA 1-2h
- **Bước 5 (wireframe)**: tuỳ scope, ≤20k token Sonnet
- **Bước 6 (code)**: chia nhỏ từng trang, mỗi trang ≤20k token

Tổng discovery + plan: **3-5h trước khi được chạm code**.

---

## 5. OUTPUT EXPECTED (checkpoint)

Sau khi C10 xong sẽ có trong repo:
1. `ceos/c10-manufacturing/docs/SYSTEM-UNDERSTANDING-20260424.md`
2. `ceos/c10-manufacturing/docs/GAP-ANALYSIS-FNB-20260424.md`
3. `ceos/c10-manufacturing/docs/PLAN-WAVE-B3-20260424.md`
4. `ceos/c10-manufacturing/wireframes/*.html` (nếu cần)
5. TASK_LOG entries đầy đủ mỗi bước

---

## 6. REFERENCE PATH NHANH

- Handover Opus: `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260424-EOD.md`
- Mandate giao tiếp: `orchestrator-ceo/MANDATE-ALL-CEO-COMMUNICATE-LETRI.md`
- Sidebar structure: `orchestrator-ceo/wiki/UI_INFO/design_handoff_manufacturing/SIDEBAR-SANXUAT-STRUCTURE.md`
- Wireframe V3 có sẵn: `orchestrator-ceo/wiki/UI_INFO/design_handoff_sx/` (7 HTML + 8 JSX)
- Repo code: `/Users/letri/Projects/erp-project/claude/pos-system/`
- Migration dir: `apps/api/src/database/migrations/` (latest 0042)
- Schema index: `apps/api/src/database/schema/index.ts`

---

**Chốt**: Đây là DISCOVERY brief — C10 KHÔNG được code ngay. Làm đúng 6 bước, chờ Opus duyệt 3 checkpoint (sau bước 1, sau bước 4, sau bước 5). Mục tiêu: hiểu đúng → đề xuất đầy đủ cho F&B nguyên liệu → plan chắc → UI duyệt → code không vỡ hệ thống.
