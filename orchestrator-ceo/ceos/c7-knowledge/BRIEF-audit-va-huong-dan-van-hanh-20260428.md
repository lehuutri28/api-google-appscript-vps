# BRIEF — C7 Knowledge: AUDIT + HƯỚNG DẪN VẬN HÀNH HỆ THỐNG

**Ngày**: 2026-04-28
**Owner**: C7 Knowledge
**Trigger**: Letri 28/4 — "tao vào không biết thao tác nào trước, không biết chỉ nhân viên dùng, code chẳng đi đâu vào đâu, tùm lum không hoạt động được mảng nào"
**Priority**: P0 — gấp
**ETA**: 4-6h Sonnet (Phần 1+2), Phần 3 defer

---

## Vấn đề Letri nêu

1. Vào hệ thống KHÔNG BIẾT thao tác nào trước
2. KHÔNG có hướng dẫn để chỉ nhân viên dùng
3. Code build ra UI nhưng "tùm lum" — không rõ tính năng nào dùng được
4. Không có flow rõ ràng theo role (admin / kế toán / thủ kho / POS / sale)

## Mục tiêu (3 phần)

### PHẦN 1 — AUDIT thực trạng (gấp, làm trước)

Audit TOÀN BỘ menu/page hiện có trong `apps/web/src/app/`:
- List ALL routes (admin/, pos/, dashboard/...)
- Mỗi route check: có hoạt động (HTTP 200 + render OK) / có data thực / có lỗi rõ
- Phân loại 3 mức:
  - 🟢 **CHẠY ĐƯỢC** — UI render OK, có data, dùng được luôn
  - 🟡 **PHẦN NÀO** — UI render OK nhưng thiếu data hoặc 1-2 nút lỗi
  - 🔴 **CHƯA DÙNG ĐƯỢC** — UI broken, blank, 500 error, hoặc chỉ có placeholder

Output: file `orchestrator-ceo/ceos/c7-knowledge/AUDIT-UI-STATUS-20260428.md` với bảng:

| Path | Tên hiển thị (UI) | Mức | Vấn đề | Ưu tiên fix |
|------|-------------------|-----|--------|-------------|
| `/admin/databases` | CSDL | 🟢 | OK | - |
| `/admin/branches` | Chi nhánh | 🟡 | Thiếu form Đơn vị | C6 đang làm |
| `/pos` | POS | 🔴 | Chưa filter theo branch | Cao |
| ... | ... | ... | ... | ... |

### PHẦN 2 — HƯỚNG DẪN VẬN HÀNH (tài liệu cho Letri + nhân viên)

Soạn 2 file:

**File A — Cho Letri (chủ DN, không code)**:
`orchestrator-ceo/wiki/onboarding/HUONG-DAN-LETRI-VAO-HE-THONG-LAN-DAU.md`
- Bước 1, 2, 3, ... gõ ngắn theo trình tự thật
- Ví dụ đời thường (nhà hàng / quán)
- Screenshot từng bước (nếu được)
- KHÔNG jargon

**File B — Cho nhân viên theo ROLE**:
`orchestrator-ceo/wiki/onboarding/HUONG-DAN-NHAN-VIEN-THEO-VAI-TRO.md`
- Section riêng cho từng role:
  - Quản lý cửa hàng
  - Thu ngân (POS)
  - Thủ kho
  - Kế toán
  - Bán hàng online
  - Đào tạo / LMS
- Mỗi role: 5-10 việc thường làm trong ngày, làm thế nào, ở đâu trong UI
- Kèm screenshot path hoặc ảnh chụp

### PHẦN 3 — IN-APP ONBOARDING (defer, làm sau Phần 1+2)

- Wizard `/welcome` cho user lần đầu login (skip-able)
- Tooltip trên menu sidebar (khi hover → giải thích ngắn)
- Trang `/help` với search + danh mục theo role

## Approach

### Phần 1 — Audit
1. Đọc `apps/web/src/app/(dashboard)/` recursively, list mọi `page.tsx`
2. Đọc sidebar.tsx để map menu → route
3. Mỗi route:
   - Đọc page.tsx xem có fetch API không, có render placeholder không
   - Note rõ trạng thái 🟢/🟡/🔴
4. Output bảng + tóm tắt: bao nhiêu page chạy / phần nào / chưa

### Phần 2 — Tài liệu
1. Dựa trên audit, viết 2 file MD theo template ở trên
2. Ưu tiên 5 việc đầu tiên Letri/nhân viên làm trong ngày
3. Tiếng Việt đời thường (theo MANDATE)
4. KHÔNG dài quá 200 dòng/file

## KHÔNG ĐƯỢC

- Sửa code (đây là CEO Knowledge, KHÔNG code)
- Giả định trạng thái mà KHÔNG đọc page.tsx hoặc curl test
- Viết tài liệu cho tính năng chưa tồn tại
- Phán "ưu tiên" mà không reference (ưu tiên Letri nói rõ qua handover/memory)

## REPORT

- File audit `AUDIT-UI-STATUS-20260428.md` (bảng đầy đủ)
- 2 file hướng dẫn (Letri + nhân viên theo role)
- Top 5 page CRITICAL cần fix (đề xuất Opus dispatch worker fix)
- Top 5 việc nhân viên làm thường xuyên nhất

## Reference

- Memory: `feedback_letri_plain_vietnamese.md` (ngôn ngữ đời thường)
- Memory: `project_pos_visibility_per_branch.md` (POS rule)
- Wiki: `orchestrator-ceo/wiki/info_company/QUY-TRINH-CHI-NHANH-KHO-HANG-POS.md`
- Handover Wave 3: `orchestrator-ceo/ceos/handovers/HANDOVER-OPUS-20260427-EOD-FINAL.md`
