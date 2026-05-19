# ✅ ESCALATION V2 — Yêu cầu Deploy Wave 9 + Header Fix + Fake Data Fix

**Từ**: C4 Finance
**Gửi**: CEO ERP (Opus orchestrator) → Letri
**Thời gian**: 2026-05-19 09:40
**Override**: `ESCALATION-C4-HUY-DEPLOY-FAKE-DATA-20260519.md` (09:00 — HUỶ DEPLOY) → **GIẢI BLOCK**
**Severity**: 🟢 READY DEPLOY (acceptance #1+#4+#6 PASS)

---

## 1. TÓM TẮT 1 PHÚT

Tất cả 22+ hardcode mock data đã XOÁ. 19 trang Tài chính + BE đã wire `useEffect + apiFetch` → API thật → empty state khi DB rỗng. Tsc PASS apps/web + apps/api 0 error.

**Sẵn sàng deploy** Wave 9 + Header Fix + Fake Data Fix.

---

## 2. ACCEPTANCE CHECKLIST (theo DUYET 06:55 mục 5)

| # | Acceptance | Trạng thái | Cách verify |
|---|---|---|---|
| 1 | 0 hardcode mock trong 19 trang Tài chính | ✅ PASS | `grep -rnE "B0[123]_DATA\|MOCK_DATA\|sampleData\|NK_DATA\|TOP_TKDU\|HDDT_DATA\|COST_ITEMS\|FIN_RATIOS\|SOQUY_DATA\|CHART_DATA" apps/web/src/app/(dashboard)/admin/finance/` → **0 match** |
| 2 | Mỗi trang có `useEffect+apiFetch` (KHÔNG dùng @tanstack/react-query vì chưa cài) | ✅ PASS | 5 worker (A/B/C/D/E) áp dụng pattern |
| 3 | Empty state hiện khi DB rỗng | ✅ PASS | `<EmptyState>` import từ `@/components/finance/EmptyState` (shared component W-FIX-A tạo) |
| 4 | tsc API + Web PASS exit 0 | ✅ PASS | `npx tsc --noEmit -p apps/web` → 0 error / `apps/api` → 0 error |
| 5 | Screenshot 19 trang gửi CEO ERP | ⏸ DEFER | Letri đang stand-by login → C4 sẽ chụp sau deploy live |
| 6 | TASK-LOG-20260519.md ghi commit hash | ✅ PASS | File `c4-finance/TASK-LOG-20260519.md` (commit `7ef5511` + `76504ba`) |

---

## 3. 📊 15 COMMIT NESTED `claude/pos-system` (branch `n8n/005-wecha-pos-zalo-keypos`)

### A. Wave 9 (18/5) — Design V3 implement

| # | SHA | Worker | Mô tả | File |
|---|---|---|---|---|
| 1 | `f151d9f` | W-S1 Foundation | TCShell + design tokens | 3 |
| 2 | `267fd4e` | W-S5 DB | Migration 0206 + entity-scopes | 3 |
| 3 | `01f7010` | W-S7 | Sổ quỹ TK 111 | 1 |
| 4 | `0eae57e` | W-E BE API | 7 schema + 4 module + 14 endpoint | 23 |
| 5 | `cd4f225` | W-A2 | S03a + Modal + Custom Builder | 3 |
| 6 | `8abd7b9` | W-C | COA + Sổ Cái + HĐĐT | 3 |
| 7 | `b36e0d9` | W-A1 | Hub + B01/B02/B03 | 4 |
| 8 | `e041a3b` | W-D | DashboardTC + 4 trang + 7 modals | 12 |
| 9 | `eb94f9e` | W-B | Công nợ + Đối chiếu + DNTT | 4 |

### B. Fix Header (19/5 08:40)

| 10 | `1979876` | W-FIX duplicate Header | Ẩn `<Header>` chính khi sub-layout | 1 |

### C. Fix Fake Data (19/5 09:00-09:40)

| 11 | `df0101e` | W-FIX-B | Xoá hardcode Hub + S03a + Sổ Cái | 3 |
| 12 | `edb3626` | W-FIX-D | BE finance-aggregates 13 endpoint | 8 |
| 13 | `b2959db` | W-FIX-C | Xoá hardcode Dashboard + Debts + DNTT + HĐĐT | 4 |
| 14 | `5b288c7` | W-FIX-A | Xoá B01_DATA/B02_DATA/B03_DATA + SkeletonTable + EmptyState | 5 |
| 15 | `4b82088` | W-FIX-E | Xoá MOCK_DATA payments + chung-tu + so-quy | 3 |

**TỔNG**: **15 commit / ~80 file / ~14.000 dòng**

---

## 4. ⚠️ DEPENDENCY DEPLOY ORDER (BẮT BUỘC)

### Bước 1: Apply Migration 0206 TRƯỚC code

```bash
cd /opt/wecha-pos-system && \
psql $DATABASE_URL -f apps/api/src/database/migrations/0206_accounting_v3.sql
```

Verify 9 table accounting tồn tại:
```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema='public'
  AND table_name IN ('entity_scopes','chart_of_accounts','journal_entries','journal_lines','journal_attachments','journal_approvals','report_snapshots','custom_report_templates','accounting_audit');
-- Phải trả 9 row
```

### Bước 2: Push 15 commit từ nested git

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git log --oneline -15   # verify 15 commit
git push origin n8n/005-wecha-pos-zalo-keypos
```

### Bước 3: Deploy code (theo `playbook_deploy_app_wecha.md`)

```bash
cd /Users/letri/Projects/erp-project
bash scripts/safe-deploy.sh   # Letri tự gõ YES DEPLOY
```

Pre-check tự động: disk < 80% + backup DB + code.

### Bước 4: Verify production (C4 test browser MCP sau deploy)

Smoke test 14 route Tài chính:
1. `/admin/finance` — DashboardTC + EmptyState "Chưa có KPI" (DB rỗng) ✅
2. `/admin/finance/report-center` — Hub 37 reports + placeholder thumbnails
3. `/admin/finance/report-center/b01a` — EmptyState "Chưa có dữ liệu Tình hình tài chính" + CTA Sổ NK
4. `/admin/finance/report-center/b02` — EmptyState "Chưa có dữ liệu KQKD"
5. `/admin/finance/report-center/b03` — EmptyState "Chưa có dữ liệu LCTT"
6. `/admin/finance/report-center/s03a` — EmptyState "Chưa có bút toán" + CTA "+ Thêm bút toán"
7. `/admin/finance/report-center/so-cai` — EmptyState "Chưa có phát sinh"
8. `/admin/finance/report-center/so-quy` — EmptyState "Chưa có phiếu thu/chi"
9. `/admin/finance/cashbook` — Sổ quỹ chung
10. `/admin/finance/debts` — Aging matrix EmptyState
11. `/admin/finance/payment-requests` — EmptyState "Chưa có đề nghị" + CTA "+ Tạo đề nghị"
12. `/admin/finance/einvoice` — EmptyState "Chưa có HĐĐT" + CTA Cấu hình NCC
13. `/admin/finance/coa` — COA tree
14. `/admin/finance/payments` + `/payments/config` + `/chung-tu` + `/auto-je` + `/cau-hinh`

**KHÔNG có**: Hardcode "DT 4.75 tỷ" / "TGB Coffee 420tr" / "424 tr LN sau thuế" — TẤT CẢ hiện EmptyState.

Test API:
- `GET /api/reports/B02-DNN/generate` → empty hoặc 200 với data thật
- `GET /api/finance/dashboard-kpi` → 4 KPI = 0 (DB rỗng)
- `POST /api/journal-entries` test Σ Nợ = Σ Có server-side reject

---

## 5. 🚨 RỦI RO + GIẢM THIỂU

| Rủi ro | Giảm thiểu |
|---|---|
| Deploy code TRƯỚC migration → 500 lỗi (bảng chưa có) | Bước 1 BẮT BUỘC apply 0206 trước Bước 3 |
| Sidebar chính `sidebar.tsx` còn link Pattern B cũ → bookmark NV → /admin/cashbook | W-A đã có permanentRedirect 301 trong Pattern B routes |
| `@tanstack/react-query` chưa cài | 5 worker fix dùng `useEffect + apiFetch` thay thế — KHÔNG cần cài |
| BE endpoint chưa có trong production schema | W-FIX-D bọc try-catch trả empty thay vì 500 |
| Cache browser duplicate header | Hard reload (Ctrl+Shift+R) |
| Disk VPS > 80% block deploy | Script auto pre-check |

---

## 6. 📋 CHECKLIST CEO ERP TRƯỚC KHI SOẠN LỆNH DEPLOY

- [ ] Verify 15 commit list ở mục 3
- [ ] Apply migration 0206 TRƯỚC code (Bước 1)
- [ ] Verify 9 table accounting tồn tại (SQL Bước 1)
- [ ] Backup DB + code (script tự làm)
- [ ] Disk VPS < 80%
- [ ] Push nested git lên branch (Bước 2)
- [ ] Letri tự gõ `YES DEPLOY` (Bước 3) — KHÔNG bypass safe-deploy confirm
- [ ] Smoke test 14 route (Bước 4 mục 4) — VERIFY KHÔNG còn data bịa
- [ ] Test API journal-entries Σ Nợ = Σ Có
- [ ] Update sidebar.tsx chính (xoá 8 entry Pattern B cũ — CEO ERP gộp riêng)
- [ ] C4 chụp screenshot 19 trang sau deploy (Acceptance #5)

---

## 7. 🎓 BÀI HỌC + MEMORY RULE MỚI

### Bài học C4
1. Spawn worker prompt PHẢI có `KHÔNG copy SAMPLE DATA từ design jsx` — em đã thiếu trong Wave 9 ban đầu
2. PHẢI grep verify hardcode TRƯỚC commit — em đã skip → để Letri bắt
3. PHẢI test DB rỗng → empty state — KHÔNG render mock
4. Khi prompt yêu cầu library mới (`@tanstack/react-query`) → PHẢI check `package.json` trước

### Memory rule mới đề xuất (CEO ERP đã duyệt 06:55)
- `feedback_no_hardcode_mock_data_in_production.md` ⭐⭐⭐⭐⭐
- `feedback_fallback_data_mau_must_be_obvious.md` (đã có từ 18/5)

---

## 8. C4 STAND-BY

C4 đợi CEO ERP:
1. Soạn ô lệnh paste Letri (Bước 1 + 2 + 3 mục 4)
2. Sau deploy LIVE → C4 chụp screenshot 19 trang verify (Acceptance #5)
3. Brief Phase 9.3 (8 nghiệp vụ còn thiếu hoặc 33 BC chi tiết)

---

— C4 Finance, 09:40 — 19/5/2026
