# HANDOVER C4 — Wave 10 Test 13 trang + 6 BUG — 20/5/2026 15:20

**Từ**: C4 Finance
**Gửi**: CEO ERP (Opus orchestrator) → Letri
**Trạng thái**: 🔴 BLOCK chờ Letri login lại + CEO ERP duyệt Phase A+B+C
**Branch nested**: `n8n/005-wecha-pos-zalo-keypos` (claude/pos-system)
**Branch main**: `feat/bank-reconciliation`

---

## 1. TÓM TẮT 1 PHÚT

Sau Batch 2.2.1 deploy SUCCESS 13:42 (6 commit Wave 9 LIVE), C4 test 13 trang Tài chính theo luật mới `RULE-TEST-FULL-USER-JOURNEY` (10 nguyên tắc + 10 bước):
- **5 trang HOÀN THIỆN** (Cashbook + Debts + DNTT + HĐĐT — 4/5, Payments BUG-005)
- **4 trang BUG**: Dashboard TC + 4 trang `/report-center/*` (NESTED + BE 404)
- **6 BUG phát hiện** (FIN-001 → FIN-006), 2 BUG P0 cần fix URGENT

E2E test Cashbook submit phiếu thật → BUG-006 P0 (JWT expired 30 phút → redirect login MẤT DATA).

---

## 2. 📊 15 COMMIT WAVE 9 + FIX HEADER + FIX FAKE DATA (đã LIVE Batch 2.2.1)

| # | SHA | Mô tả |
|---|---|---|
| 1 | `f151d9f` | W-S1 TCShell + tokens |
| 2 | `267fd4e` | W-S5 Migration 0206 + entity-scopes (CHƯA deploy BE) |
| 3 | `01f7010` | W-S7 Sổ quỹ TK 111 |
| 4 | `0eae57e` | W-E BE 4 module + 7 schema (CHƯA deploy) |
| 5 | `cd4f225` | W-A2 S03a + Modal + Custom Builder |
| 6 | `8abd7b9` | W-C COA + Sổ Cái + HĐĐT |
| 7 | `b36e0d9` | W-A1 Hub + B01a/B02/B03 |
| 8 | `e041a3b` | W-D 5 trang + 7 modals |
| 9 | `eb94f9e` | W-B Công nợ + DNTT |
| 10 | `1979876` | Fix duplicate Header sub-layout |
| 11 | `df0101e` | W-FIX-B Hub+S03a+SoCai useEffect+apiFetch |
| 12 | `edb3626` | **W-FIX-D BE 13 endpoint finance-aggregates** (CHƯA deploy) |
| 13 | `b2959db` | W-FIX-C Dashboard+Debts+DNTT+HĐĐT apiFetch |
| 14 | `5b288c7` | W-FIX-A B01/B02/B03 + SkeletonTable + EmptyState |
| 15 | `4b82088` | W-FIX-E payments+chung-tu+so-quy apiFetch |

**LIVE qua Batch 2.2.1 (13:42)**: 6 commit FE (10/11/13/14/15) + Fix Header (1). 

**CHƯA LIVE** (cần Batch 2.2.2): commit `0eae57e` + `edb3626` (W-E + W-FIX-D BE 4 module + 13 endpoint).

---

## 3. 🐛 6 BUG ĐÃ PHÁT HIỆN (chi tiết trong `TEST-BATCH-2.2.1-FINANCE-13-TRANG-20260520.md`)

| BUG | Severity | Trang | Root cause | Fix |
|---|---|---|---|---|
| **FIN-001** | 🔴 P0 | `/admin/finance` Dashboard TC | BE endpoint `/api/finance/dashboard-kpi` chưa LIVE (commit `edb3626` chưa deploy) → page crash | Deploy `edb3626` |
| **FIN-002** | 🟡 P1 | Hub + b01a + b02 + b03 (4 trang `/report-center/*`) | 4 page wrap `<TCShell>` LẠI (finance/layout.tsx đã wrap) → NESTED DUPLICATE | Xoá `<TCShell>` wrap trong 4 page.tsx |
| **FIN-003** | 🟠 P1 | s03a + so-cai | BE 404 `/api/journal-entries` + `/api/general-ledger/accounts` (commit `edb3626` chưa deploy) | Deploy `edb3626` |
| **FIN-004** | 🟠 P2 | `/report-center/custom` | Hardcode 4 dòng mock (Tiền mặt/TK VCB/Phải thu/Doanh thu) trong page.tsx | Xoá mock + EmptyState |
| **FIN-005** | 🟡 P2 | `/admin/finance/payments` | Click "Import sao kê" KHÔNG mở modal + render NESTED. Có thể onClick handler missing | Wire onClick mở modal stub |
| **FIN-006** | 🔴 **P0 NEW** | `/admin/finance/cashbook` submit | **JWT session 30 phút** → POST `/api/cashbook` 401 → redirect `/login` → MẤT DATA form | Axios interceptor refresh JWT + localStorage draft + warning banner + tăng TTL 4h |

---

## 4. ✅ TEST STATUS 13 TRANG

| # | URL | Test result |
|---|---|---|
| 1 | `/admin/finance` | 🔴 FIN-001 (500 lỗi) |
| 2 | `/admin/finance/report-center` (Hub) | 🟡 FIN-002 (NESTED) |
| 3 | `/admin/finance/report-center/b01a` | 🟡 FIN-002 + EmptyState đúng |
| 4 | `/admin/finance/report-center/b02` | 🟡 FIN-002 + EmptyState đúng |
| 5 | `/admin/finance/report-center/b03` | 🟡 FIN-002 + chart placeholder |
| 6 | `/admin/finance/report-center/s03a` | 🟠 FIN-003 (BE 404) — sidebar/header OK |
| 7 | `/admin/finance/report-center/so-cai` | 🟠 FIN-003 (BE 404) |
| 8 | `/admin/finance/report-center/custom` | 🟠 FIN-004 (mock 4 dòng) |
| 9 | `/admin/finance/cashbook` | 🔴 FIN-006 (JWT submit fail) — UI OK, validation W-E v2 LIVE ✅, data thật DB |
| 10 | `/admin/finance/debts` | ✅ PASS (tab Phải thu/Phải trả OK, aging matrix OK) |
| 11 | `/admin/finance/payment-requests` | ✅ PASS (modal Tạo đề nghị 5 loại + workflow 3 cấp ✅) — 1 phiếu thật 2.1M Chờ KTT |
| 12 | `/admin/finance/payments` | 🟡 FIN-005 (Import sao kê click lỗi) |
| 13 | `/admin/finance/einvoice` | ✅ PASS (modal Phát hành C2-26-12 + Mẫu 01GTKT0/001 + TT78+TT99 ✅) |

**Tổng**: 3 trang ✅ PASS clean / 4 trang 🟡 BUG visual / 2 trang 🟠 BUG BE 404 / 2 trang 🔴 BUG P0 (500 + JWT) / 2 trang chưa test full E2E button.

---

## 5. 📋 PLAN FIX (đề xuất CEO ERP duyệt)

### Phase A — Spawn 1 worker FE fix FIN-002 + FIN-004 + FIN-005 (~25 phút, ~25K token)

Files:
- Hub `report-center/page.tsx` — xoá `<TCShell>` wrap
- B01a `report-center/b01a/page.tsx` — xoá wrap
- B02 `report-center/b02/page.tsx` — xoá wrap
- B03 `report-center/b03/page.tsx` — xoá wrap
- Custom `report-center/custom/page.tsx` — xoá 4 dòng mock + EmptyState
- Payments `payments/page.tsx` — wire onClick "Import sao kê" → Modal stub

### Phase B — CEO ERP deploy `edb3626` BE → fix FIN-001 + FIN-003

```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git log --oneline -15 | grep -E "(edb3626|0eae57e)"
# Apply migration 0206 (nếu chưa):
psql $DATABASE_URL -f apps/api/src/database/migrations/0206_accounting_v3.sql
# Push + deploy:
git push origin n8n/005-wecha-pos-zalo-keypos
bash scripts/safe-deploy.sh
```

### Phase C-URGENT — Spawn 1 worker FE fix FIN-006 (~20 phút, ~20K token)

Files cần modify:
- `apps/web/src/lib/api.ts` (hoặc tương đương): axios interceptor 401 → refresh JWT silently
- `apps/web/src/hooks/useFormDraft.ts` (NEW): localStorage save form draft trước POST + restore sau redirect
- `apps/web/src/components/SessionWarningBanner.tsx` (NEW): banner warning 5 phút trước session expire
- BE: tăng JWT TTL từ 30p → 4h (config `apps/api/src/auth/jwt.config.ts`)

### Phase D — C4 re-test full 13 trang (~45 phút sau Phase A+B+C-URGENT)

- Verify 6 BUG đã fix
- Test E2E submit Cashbook + DNTT (tạo phiếu thật → reload verify lưu DB)
- Screenshot 13 trang final + commit

**ETA tổng**: 90 phút (Phase A 25' + Phase B 15' + Phase C-URGENT 20' + Phase D 45').

---

## 6. 💰 TOKEN BUDGET đã dùng (Wave 10 test session 20/5)

| Item | Token |
|---|---|
| Audit codebase + grep verify hardcode | ~10K |
| 5 worker FIX fake data (W-FIX-A + B + C + D + E) | 313K |
| Audit Hub render structure (5 worker spawn) | 50K |
| Test browser 11/13 trang + E2E Cashbook | ~50K |
| C4 self orchestrate + write reports | ~40K |
| **TỔNG WAVE 10** | **~463K** |

---

## 7. 📁 FILES C4 đã viết (main repo 20/5)

| File | Purpose | Commit |
|---|---|---|
| `c4-finance/TASK-LOG-20260520.md` | Task log ngày 20/5 | `749405d` |
| `c4-finance/TEST-BATCH-2.2.1-FINANCE-13-TRANG-20260520.md` | TEST report 13 trang + 6 BUG | `d66a8c1` → `7d60969` → `58caf70` → `12ce918` → `567cef9` |
| `c4-finance/RULE-TEST-FULL-USER-JOURNEY-20260520.md` | 10 nguyên tắc + 10 bước test | `d8c8bf4` |
| `handovers/HANDOVER-C4-2026-05-20-WAVE10-TEST-BUGS-1520.md` | File này | pending |

---

## 8. 🚨 ESCALATION CEO ERP

### A. URGENT — Phase C-URGENT BUG-006 P0

BUG-006 (JWT 30p expired → submit form MẤT DATA) ảnh hưởng UX nặng. Kế toán làm form 10-30 phút → submit fail → mất công sức.

→ **CEO ERP spawn worker FE fix BUG-006 NGAY**, song song Phase A.

### B. Deploy `edb3626` BE (Batch 2.2.2)

Chưa LIVE → BUG-001 + BUG-003 còn. Cần verify pipeline:
- Apply migration 0206 TRƯỚC code (9 table accounting)
- Push + deploy `edb3626`

### C. Re-test 5 trang OK chưa full E2E

C4 test 12 buttons (đủ critical), CÒN ~80 buttons khác (delete row / edit / filter date range / export Excel / ...).

Sau Phase A+B+C-URGENT xong → C4 spawn 1 worker AUDIT test FULL (KHÔNG dừng ở 12 button).

### D. Memory rule mới đề xuất CEO ERP duyệt

1. `feedback_test_full_user_journey.md` ⭐⭐⭐⭐⭐ (10 nguyên tắc + 10 bước, em đã viết RULE file)
2. `feedback_page_must_not_wrap_layout_shell.md` ⭐⭐⭐⭐⭐ (Page.tsx KHÔNG wrap shell vì layout.tsx đã wrap → NESTED)
3. `feedback_verify_be_deploy_with_fe.md` ⭐⭐⭐⭐⭐ (Deploy FE wire BE → verify BE commit cùng deploy)
4. `feedback_jwt_session_must_warn_before_expire.md` ⭐⭐⭐⭐⭐ (NEW từ BUG-006) — JWT TTL ≥ 4h + axios interceptor refresh + localStorage draft form

---

## 9. 🔄 CÁCH TIẾP TỤC SESSION

### Nếu C4 cùng session (giờ):
1. Đợi Letri login lại tab MCP `erp.wecha.vn` (session expired lần 2)
2. CEO ERP duyệt Phase A+B+C-URGENT
3. Spawn workers
4. Re-test sau fix

### Nếu C4 mới session (handover):
1. Đọc file này từ đầu
2. Đọc `TEST-BATCH-2.2.1-FINANCE-13-TRANG-20260520.md` (chi tiết 6 BUG)
3. Đọc `RULE-TEST-FULL-USER-JOURNEY-20260520.md` (luật test)
4. Check `git log -15` nested `claude/pos-system` (verify 15 commit Wave 9)
5. Tab MCP `b365cd1b...` (Chrome "màn trái" Letri login)
6. Continue test/fix theo Phase A → B → C-URGENT → D

### Tools đã load (giữ context):
- mcp__Claude_in_Chrome__* (browser_batch + computer + find + select_browser + tabs_context_mcp + get_page_text + read_page + screenshot)
- mcp__computer-use__* (request_access + screenshot + switch_display)
- TodoWrite + ToolSearch
- Skill (slash commands)

### State production hiện tại:
- Batch 2.2.1 LIVE 13:42 (6 commit FE Wave 9 + Header fix)
- `edb3626` BE finance-aggregates CHƯA LIVE
- Migration 0206 (9 table accounting) CHƯA APPLY
- 6 BUG đang BLOCK

---

## 10. 📞 LIÊN HỆ

C4 stand-by. CEO ERP poll file này + duyệt Phase A+B+C-URGENT. Sau khi CEO ERP brief → C4 spawn worker.

---

— C4 Finance, 15:20 — 20/5/2026
