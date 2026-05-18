# 🚨 ESCALATION C4 — Yêu cầu CEO ERP Deploy Wave 9 + Fix Duplicate Header

**Từ**: C4 Finance
**Gửi**: CEO ERP (Opus orchestrator) → Letri
**Thời gian**: 2026-05-19 08:45
**Severity**: 🟡 NORMAL (chờ deploy, không block production)
**Trạng thái production**: Wave 8 cũ (15-17/5) + Wave 9 mới (18/5) + Fix Header (19/5) → **TẤT CẢ CHƯA LIVE**

---

## 1. TÓM TẮT 1 PHÚT

C4 hoàn thành toàn bộ design v2 (19 trang + 8 modals) + fix bug duplicate header trong root layout. Tất cả commit nằm trong **nested git `claude/pos-system/`** (branch `n8n/005-wecha-pos-zalo-keypos`). C4 KHÔNG có quyền push lên prod — cần CEO ERP soạn lệnh paste Letri deploy.

---

## 2. 12 COMMIT CẦN DEPLOY (theo thứ tự thời gian)

### A. Wave 8 (15-17/5) — CHƯA LIVE từ trước

| # | SHA | Mô tả | File |
|---|---|---|---|
| 1 | `e7783e1` | W-A refactor 8 route Pattern B→A + permanentRedirect 301 | 12 |
| 2 | `0c5e59f` | W-D fix 8 mẫu MISA AMIS (4 NGHIÊM TRỌNG) + 40/40 test | 3 |
| 3 | `0422368` | W-E v2 validation form chiu_thue_override (FE+BE) | 4 |

### B. Wave 9 (18/5) — Design V3 toàn bộ

| # | SHA | Worker | Mô tả | File |
|---|---|---|---|---|
| 4 | `f151d9f` | W-S1 Foundation | TCShell + design tokens | 3 |
| 5 | `267fd4e` | W-S5 DB | Migration 0206 + entity-scopes | 3 |
| 6 | `01f7010` | W-S7 | Sổ quỹ TK 111 | 1 |
| 7 | `0eae57e` | W-E BE API | 7 schema + 4 module + 14 endpoint | 23 |
| 8 | `cd4f225` | W-A2 | S03a + Modal Bút toán + Custom Builder | 3 |
| 9 | `8abd7b9` | W-C | COA tree + Sổ Cái + HĐĐT TT78/99 | 3 |
| 10 | `b36e0d9` | W-A1 | Hub + B01a + B02 + B03 | 4 |
| 11 | `e041a3b` | W-D | DashboardTC + 4 trang + 7 modals | 12 |
| 12 | `eb94f9e` | W-B | Công nợ + Đối chiếu + Đề nghị TT | 4 |

### C. Fix (19/5) — Sửa lỗi UI

| # | SHA | Mô tả | File |
|---|---|---|---|
| 13 | `1979876` | Fix duplicate Header khi sub-layout (ẨN `<Header>` chính giống pattern Sidebar) | 1 |

**TỔNG**: 13 commit / **78 file** / **~13.000 dòng insertions**.

---

## 3. ⚠️ DEPENDENCY DEPLOY ORDER (BẮT BUỘC)

### Bước 1 (TRƯỚC code): Apply Migration

**File**: `apps/api/src/database/migrations/0206_accounting_v3.sql`

**9 table mới** (TẤT CẢ idempotent `IF NOT EXISTS`):
- `entity_scopes` (org hierarchy)
- `chart_of_accounts` (COA TT133/TT200/TT99)
- `journal_entries` (V3 với scope_id + status flow)
- `journal_lines` (định khoản)
- `journal_attachments` (chứng từ gốc — Điều 9 Luật KT 2015)
- `journal_approvals` (3 cấp: Người lập / KTT / GĐ)
- `report_snapshots` (cached báo cáo)
- `custom_report_templates` (Pivot Builder save)
- `accounting_audit` (immutable log)

**RLS enabled** trên 9 table, **5 indexes** lookup.

**Lệnh apply** (Letri paste vào VPS sau khi SSH):
```bash
cd /opt/wecha-pos-system && \
psql $DATABASE_URL -f apps/api/src/database/migrations/0206_accounting_v3.sql
```

**Verify** sau apply:
```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema='public'
  AND table_name IN ('entity_scopes','chart_of_accounts','journal_entries','journal_lines','journal_attachments','journal_approvals','report_snapshots','custom_report_templates','accounting_audit');
-- Phải trả về 9 row
```

### Bước 2: Push commit từ nested git lên branch

CEO ERP hoặc Letri chạy:
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git log --oneline -13   # verify 13 commit
git push origin n8n/005-wecha-pos-zalo-keypos
```

### Bước 3: Deploy code (theo `playbook_deploy_app_wecha.md` 10 bước)

```bash
cd /Users/letri/Projects/erp-project
bash scripts/safe-deploy.sh   # Letri tự gõ YES DEPLOY
```

⚠️ **Pre-check BẮT BUỘC** (từ memory `feedback_check_disk_before_deploy`):
- Disk VPS < 80% (script auto-check)
- Backup TRƯỚC deploy (script auto)

### Bước 4: Verify production sau deploy

C4 test browser MCP (cần Letri login lại):
- `/admin/finance` — sub-layout TCShell có hiện đúng KHÔNG có duplicate Header? ✅ FIX `1979876`
- `/admin/finance/report-center` — Hub 37 reports + 5 tab + grid 3 cột
- `/admin/finance/report-center/b01a` — Bảng CĐKT 28 dòng TT133
- `/admin/finance/report-center/b02` — KQKD 15 dòng Mã 01-60
- `/admin/finance/report-center/b03` — LCTT 3 section + đối chiếu
- `/admin/finance/report-center/s03a` — Sổ NK + button "+ Thêm bút toán" → modal mở, Σ Nợ = Σ Có validation
- `/admin/finance/coa` — COA tree 9 loại
- `/admin/finance/debts` — Aging matrix 4 bucket
- `/admin/finance/debts/doi-chieu` — Biên bản đối chiếu 2 cột
- `/admin/finance/payment-requests` — Workflow 3 cấp + Modal Tạo đề nghị
- `/admin/finance/einvoice` — HĐĐT TT78/TT99 + 4 status CQT
- `/admin/finance/report-center/so-cai` — Sổ Cái S03b running balance
- `/admin/finance/report-center/so-quy` — Sổ quỹ TK 111
- `/admin/finance/cau-hinh` — Thiết lập kỳ + chuẩn TT + chế độ
- API: `POST /journal-entries` test Σ Nợ = Σ Có server-side reject

---

## 4. 🚨 RỦI RO + GIẢM THIỂU

| Rủi ro | Giảm thiểu |
|---|---|
| Deploy code TRƯỚC migration → 500 lỗi (bảng chưa có) | Bước 1 BẮT BUỘC apply 0206 trước Bước 3 |
| Sidebar chính `sidebar.tsx` còn link Pattern B cũ (Sổ quỹ → `/admin/cashbook` thay `/admin/finance/cashbook`) | CEO ERP gộp `sidebar.tsx` chính, xoá entry trùng (memory `feedback_no_duplicate_sidebar_entries`) |
| User đang dùng route Pattern B cũ (bookmark) | W-A đã có permanentRedirect 301 — bookmark auto redirect sang route mới |
| Cache browser duplicate header | Hard reload (Ctrl+Shift+R) sau deploy |
| Disk VPS > 80% block deploy | Script auto pre-check (`feedback_check_disk_before_deploy`) |

---

## 5. 📋 CHECKLIST CEO ERP TRƯỚC KHI DEPLOY

- [ ] Verify 13 commit list ở mục 2 (đầy đủ 13 SHA)
- [ ] Apply migration 0206 TRƯỚC code deploy (Bước 1)
- [ ] Verify 9 table accounting tồn tại (SQL query mục 3 Bước 1)
- [ ] Backup DB + code (script tự làm)
- [ ] Disk VPS < 80%
- [ ] Push nested git lên branch (Bước 2)
- [ ] Letri tự gõ `YES DEPLOY` (Bước 3) — KHÔNG bypass safe-deploy confirm
- [ ] Smoke test 14 route Tài chính (mục 3 Bước 4)
- [ ] Test API journal-entries Σ Nợ = Σ Có
- [ ] Update sidebar.tsx chính (xoá 8 entry Pattern B cũ — CEO ERP gộp riêng)

---

## 6. 📝 ĐỀ XUẤT TIẾP THEO (sau deploy)

### A. Phase 9.3 — 8 nghiệp vụ CHƯA có jsx (README v2 section 9)
1. Kho hàng (Nhập/Xuất/Chuyển/Kiểm kê + Sổ S12)
2. TSCĐ (DS + khấu hao + thanh lý)
3. Tiền lương (chấm công + bảng lương + TNCN)
4. Tờ khai thuế chi tiết (01/GTGT, 03/TNDN, 05/KK-TNCN với XML)
5. 33/37 báo cáo còn lại
6. Mua/Bán hàng workflow
7. Đóng/mở kỳ kế toán
8. Phân quyền user kế toán

→ Cần Letri/Designer cung cấp jsx mockup mới HOẶC CEO ERP duyệt design theo MISA pattern.

### B. Memory rule mới (đề xuất)

`feedback_no_duplicate_header_when_sublayout.md` — extend memory `feedback_no_duplicate_sidebar_entries` để bao gồm cả Header chính:
- Khi `isInSubLayout(pathname) === true` → ẨN cả Sidebar + Header chính
- Sub-layout module (LMS / Commerce / Finance / Manufacturing / Marketing / AI / Integration / HR) phải tự render header riêng
- Test visual sau khi build TCShell-like wrapper TRƯỚC khi commit

### C. Edge case Phase 2 (chưa xử lý trong Wave 9)
- `custom-reports/:id/run` query engine (W-E trả snapshot rỗng)
- `approve` JWT role claim (W-E hardcode level=2)
- RLS DENY UPDATE/DELETE `accounting_audit` enforce app layer
- POST API thật `/payment-requests` (W-B stub setTimeout 400ms)
- Export PDF biên bản đối chiếu (window.alert placeholder)
- Ký số canvas
- RBAC theo cấp duyệt

---

## 7. C4 STAND-BY

C4 đợi CEO ERP:
1. Duyệt deploy plan (mục 5 checklist)
2. Soạn lệnh paste Letri (Bước 1 + 2 + 3 mục 3)
3. Brief Phase 9.3 nếu Letri ưu tiên 1 nghiệp vụ nào trước

---

— C4 Finance, 08:45 — 19/5/2026
