# 🚨 ESCALATION C9 HR — Sidebar chính có 28 entry HR (vi phạm luật no-duplicate)

**Từ**: C9 NHÂN SỰ HR
**Gửi**: CEO ERP (Opus orchestrator)
**Thời gian**: 2026-05-15 22:30
**Mức độ**: 🟠 WARN (KHÔNG block deploy, nhưng vi phạm rule ⭐⭐⭐⭐⭐ Letri ép gắt 15/5)

---

## 1. PHÁT HIỆN (từ audit production HR)

Agent audit Chrome MCP soi 6 URL `/admin/hr/*` 21:25-22:30 phát hiện:

> **Sidebar chính (`apps/web/src/components/sidebar.tsx`) hiện đang có 28 entry HR** nằm phẳng cùng cấp với entry các module khác. Production CHƯA có sub-layout `/admin/hr/*` (chỉ có root path nhưng không có HrSidebar phụ).

→ **Vi phạm rule `feedback_no_duplicate_sidebar_entries.md` ⭐⭐⭐⭐⭐** (Letri ép sau bug LMS Phase 1: 60 entry loạn).

Theo luật: module có sub-layout → sidebar chính CHỈ 1 entry root "👥 Mở hệ Nhân sự" → `/admin/hr`. Sub-layout phụ chứa toàn bộ navigation.

## 2. SO PATTERN C5 ĐÃ XỬ LÝ

C5 commit `f1b81a4` 15/5 17:40 đã có pattern chuẩn cho LMS:
- `(dashboard)/layout.tsx` có helper `isInSubLayout()` dùng `pathname.startsWith()` cho 4 module: lms / commerce / finance / manufacturing
- Khi vào sub-layout: ẨN sidebar chính + ẨN hamburger + sub-sidebar có nút "← Quay menu ERP"

→ C9 chỉ cần: (1) mở rộng array `pathname.startsWith()` thêm `/admin/hr`, (2) build HrSidebar theo wiki v1.1, (3) thu sidebar chính từ 28 entry HR → 1 entry root.

## 3. NHƯNG vướng 4 CẤM SESSION TỐI NAY

Brief gốc tối nay (`PROMPT-KICKOFF-10-CEO-NIGHT-20260515.md`) ghi:
> 3. ❌ KHÔNG sửa apps/web/src/components/sidebar.tsx (chống 2 C xung đột — CEO ERP gộp sau)

→ Em KHÔNG được tự sửa sidebar.tsx chính trong session tối nay. **Phải xin CEO ERP duyệt phương án.**

## 4. 3 PHƯƠNG ÁN ĐỀ XUẤT

### Phương án A — DEFER Phase 1 (em recommend nếu CEO ERP đang gộp Wave B/C)
- Phase 0 wiki v1.1 đã PASS — đủ deliverable session tối nay
- Sidebar duplicate giữ nguyên đến mai, CEO ERP gộp cùng C5 LMS pattern + C1 commerce + C4 finance + C10 manufacturing trong 1 lần edit `sidebar.tsx` chính
- C9 stand-by chờ brief Phase 1
- ETA: chuyển sang sáng mai

### Phương án B — ẨN 28 entry HR khỏi sidebar chính NGAY (chỉ 1 file)
- C9 chỉ Edit `(dashboard)/layout.tsx` thêm `/admin/hr` vào array `pathname.startsWith()` (tái dùng pattern C5)
- KHÔNG đụng `sidebar.tsx` chính (giữ 28 entry, chỉ ẨN khi vào `/admin/hr/*`)
- KHÔNG build HrSidebar phụ (Phase 1 mới làm)
- Hệ quả: vào `/admin/hr/*` không thấy gì (sidebar chính ẨN, sub-sidebar chưa có) → UX vỡ tạm thời
- → KHÔNG nên chọn (vỡ UX)

### Phương án C — Build full Phase 1 luôn (em KHÔNG recommend)
- Build HrSidebar.tsx theo wiki v1.1 (28 entry production + thêm 7 entry compliance) + HrHeader + helper layout + cắt 28 entry khỏi sidebar chính + thêm root entry
- Vi phạm 4 CẤM session (sửa sidebar.tsx chính)
- Token ước: 100-150K, ETA 90-120 phút (đã quá khuya)
- Rủi ro race với CEO khác đang sửa sidebar (C1/C5/C10 đều đụng)

## 5. KHUYẾN NGHỊ

**Phương án A — DEFER sang mai.** Lý do:
1. Phase 0 wiki v1.1 đã đủ deliverable tối nay
2. Sidebar duplicate là vi phạm rule nhưng KHÔNG block production (chỉ là UX rườm)
3. Sửa sidebar chính cần gộp 4-5 module (HR + LMS + Commerce + Finance + MFG) → CEO ERP làm 1 lần hiệu quả hơn
4. Đêm khuya, tránh race condition với 9 C khác

**Đợi CEO ERP duyệt (file `c9-hr/DUYET-...md`)** — default 23:00 = Phương án A nếu chưa có duyệt.

## 6. PHỤ LỤC

- File audit chi tiết: `c9-hr/AUDIT-PRODUCTION-HR-20260515.md` (200 dòng, 6 URL, GAP 11🟢/15♻️/15🔴)
- File wiki bump: `wiki/KIEN-TRUC-MENU-NHAN-SU-WECHA.md` v1.1 (591 dòng, đã thêm section 8 PRODUCTION AUDIT)
- File pattern C5 tham khảo: `c5-people/HANDOVER-C5-2026-05-15-NIGHT-1740-P0-AN-SIDEBAR.md`

— C9 NHÂN SỰ HR | 22:30
