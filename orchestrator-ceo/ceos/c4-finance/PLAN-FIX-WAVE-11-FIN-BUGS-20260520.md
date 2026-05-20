# 📋 PLAN FIX WAVE 11 — Code fix 7 BUG khu Tài chính

**Từ**: C4 Finance
**Gửi**: CEO ERP (Opus orchestrator) → Letri
**Thời gian**: 2026-05-20 16:00
**Trigger**: Letri ép "bây giờ lên kế hoạch code những trang lỗi"

---

## 1. 🐛 7 BUG đã verify (kèm Test-driven)

| BUG | Sev | Trang | Root cause | Owner fix |
|---|---|---|---|---|
| **FIN-001** | 🔴 P0 | `/admin/finance` Dashboard TC | BE endpoint chưa LIVE (commit `edb3626` finance-aggregates 13 endpoint chưa deploy) | **Phase B** (deploy) |
| **FIN-002** | 🟡 P1 | Hub + b01a + b02 + b03 | 4 page wrap `<TCShell>` LẠI (layout.tsx đã wrap → NESTED 2 layer sidebar/header pill) | **Phase A** (worker FE) |
| **FIN-003** | 🟠 P1 | s03a + so-cai | BE 404 `/api/journal-entries`, `/api/general-ledger/accounts` (chung commit `edb3626`) | **Phase B** (deploy) |
| **FIN-004** | 🟠 P2 | `/report-center/custom` | Hardcode 4 dòng mock (Tiền mặt/TK VCB/Phải thu/Doanh thu trong preview table) | **Phase A** (worker FE) |
| **FIN-005** | 🟡 P2 | `/admin/finance/payments` | Click "Import sao kê" KHÔNG mở modal — handler missing hoặc state lỗi | **Phase A** (worker FE) |
| **FIN-006** | 🟢 P3 | All pages | JWT session 30 phút → submit fail (downgrade — verify lại Cashbook submit OK sau Letri login) | **Phase C** (optional UX) |
| **FIN-007** | 🟠 P2 | DNTT modal date input | HTML5 date input native KHÔNG accept keyboard type "25/05/2026" → year parse sai "52026" | **Phase A** (worker FE) |

**Điểm tích cực (verify Wave 9 LIVE OK)**:
- ✅ C1 Cashbook CRUD 4/4 (CREATE/UPDATE/DELETE/Persistent reload)
- ✅ C2 Debts aging matrix 2 tab + 5 KPI
- ✅ C3 DNTT modal 5 loại + workflow 3 cấp + validation BẮT BUỘC
- ✅ C5 HĐĐT modal Phát hành C2-26-12 + Mẫu 01GTKT0/001 + TT78+TT99
- ✅ Validation W-E v2 LIVE: double-confirm thuế + hint inline + BadRequest server-side
- ✅ Crystal Glass + Pattern A đúng 9/13 trang

---

## 2. 📦 PHASE A — Spawn 2 worker FE parallel fix 4 BUG (~30 phút, ~50K token)

### W-FIX-NESTED — fix FIN-002 + FIN-004 (~25K)

**Scope**: 5 file FE — xoá `<TCShell>` wrap + xoá mock data Custom Builder.

```bash
# Files:
apps/web/src/app/(dashboard)/admin/finance/report-center/page.tsx   # Hub - xoá <TCShell>
apps/web/src/app/(dashboard)/admin/finance/report-center/b01a/page.tsx
apps/web/src/app/(dashboard)/admin/finance/report-center/b02/page.tsx
apps/web/src/app/(dashboard)/admin/finance/report-center/b03/page.tsx
apps/web/src/app/(dashboard)/admin/finance/report-center/custom/page.tsx  # FIN-004 - xoá mock 4 dòng
```

**Pattern fix FIN-002** (mỗi 4 page):
```tsx
// SAI:
import TCShell from '@/components/finance/TCShell';
export default function Page() {
  return (
    <TCShell label="finance" active="bc-tc">
      <div>...content</div>
    </TCShell>
  );
}

// ĐÚNG (finance/layout.tsx đã wrap TCShell):
export default function Page() {
  return <div>...content</div>;
}
```

**Pattern fix FIN-004** (custom/page.tsx):
```tsx
// SAI: hardcode 4 dòng
const previewRows = [
  { tk: '111', name: 'Tiền mặt', no: 56_260_000, ... },
  // ... 3 rows mock
];

// ĐÚNG: fetch từ BE custom-reports
const [previewRows, setPreviewRows] = useState([]);
useEffect(() => {
  apiFetch('/api/custom-reports/preview').then(r => setPreviewRows(r?.rows ?? []));
}, []);
// Empty state: <EmptyState icon="🛠" title="Build báo cáo để xem preview" .../>
```

### W-FIX-IMPORT-DATE — fix FIN-005 + FIN-007 (~25K)

**Scope**: 2 file FE — wire onClick Import sao kê + fix date picker.

**FIN-005** (`payments/page.tsx`):
```tsx
// Tìm button "Import sao kê" hiện tại có onClick={undefined} hoặc handler crash
// Wire mở Modal stub (Phase 2 tạo full modal):
const [showImportModal, setShowImportModal] = useState(false);

<button onClick={() => setShowImportModal(true)}>📥 Import sao kê</button>
{showImportModal && (
  <ImportSaoKeModal onClose={() => setShowImportModal(false)} />
)}
```

Tạo `components/finance/ImportSaoKeModal.tsx` stub:
- Title "Import sao kê ngân hàng"
- FileUpload accept .xlsx/.csv
- Preview rows
- Match button + Cancel

**FIN-007** (`components/finance/TaoDeNghiTTModal.tsx`):
```tsx
// Thay <input type="date"> bằng date picker UI:
// Option 1 — Native HTML5 date với validation parse strict (recommended)
<input
  type="date"
  value={hanTT}
  onChange={(e) => {
    const v = e.target.value; // ISO yyyy-mm-dd
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return; // reject typed garbage
    setHanTT(v);
  }}
  min={new Date().toISOString().split('T')[0]} // không cho past
  max="2099-12-31"
/>

// Option 2 — Thay bằng <DatePicker from shadcn/Calendar (better UX, ~5 min) 
```

---

## 3. 🚀 PHASE B — CEO ERP deploy BE `edb3626` (fix FIN-001 + FIN-003)

**Lý do FIN-001 + FIN-003**: 13 endpoint finance-aggregates BE chưa LIVE → FE wire useQuery `/api/finance/dashboard-kpi` + `/api/journal-entries` + `/api/general-ledger/*` → 404 → FE crash hoặc redirect login.

**Lệnh paste Letri**:
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system

# Bước 1 — Verify commit chưa LIVE
git log --oneline -20 | grep -E "(edb3626|0eae57e)"

# Bước 2 — Apply migration 0206 (nếu chưa) — 9 table accounting
psql $DATABASE_URL -f apps/api/src/database/migrations/0206_accounting_v3.sql

# Verify 9 table:
psql $DATABASE_URL -c "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('entity_scopes','chart_of_accounts','journal_entries','journal_lines','journal_attachments','journal_approvals','report_snapshots','custom_report_templates','accounting_audit');"
# → Phải trả 9 row

# Bước 3 — Push + deploy
git push origin n8n/005-wecha-pos-zalo-keypos
bash scripts/safe-deploy.sh   # Letri tự gõ YES DEPLOY

# Bước 4 — Smoke test (sau deploy LIVE)
curl https://erp.wecha.vn/api/finance/dashboard-kpi -H "Cookie: <session>"
curl https://erp.wecha.vn/api/journal-entries?from=&to= -H "Cookie: <session>"
# → Phải trả 200 với data hoặc empty array (KHÔNG 404)
```

---

## 4. 🔒 PHASE C — Optional UX fix FIN-006 JWT session (~20K, low priority)

⚠️ **Downgrade P0 → P3** vì verify lại Cashbook submit OK sau Letri login (KHÔNG có data loss thực sự — session expired là behavior bình thường).

NHƯNG vẫn nên fix để cải thiện UX:

**Files**:
- `apps/web/src/lib/api.ts` — axios interceptor 401 → silent refresh JWT
- `apps/web/src/hooks/useFormDraft.ts` (NEW) — localStorage save form trước POST + restore sau redirect login
- `apps/web/src/components/SessionWarningBanner.tsx` (NEW) — banner cảnh báo 5 phút trước expire
- `apps/api/.env` or `apps/api/src/auth/jwt.config.ts` — tăng JWT TTL 30 phút → 4 giờ (kế toán làm việc lâu)

---

## 5. 🧪 PHASE D — C4 re-test 13 trang full (~45 phút sau Phase A+B+C)

**Acceptance theo Nguyên tắc 14** (mỗi trang yêu cầu 4 PASS):
1. ✅ Load render đúng (1 layer TCShell, KHÔNG nested)
2. ✅ CREATE thật + reload verify (như C1 đã làm)
3. ✅ UPDATE thật + reload verify
4. ✅ DELETE thật + reload verify

**Trang cần re-test full CRUD**:
- C3 DNTT (sau FIN-007 fix date picker) — tạo đề nghị thật → KTT duyệt mock → screenshot
- C5 HĐĐT — phát hành 1 HĐ test (CHÚ Ý: KHÔNG submit thật vì gửi CQT có thể trigger thuế)
- Sổ Cái + Sổ NK (sau Phase B deploy BE) — verify list bút toán
- Dashboard TC (sau Phase B) — verify 4 KPI fetch BE thật

---

## 6. ⏰ ETA TỔNG

| Phase | Worker | Time | Token |
|---|---|---|---|
| A | 2 worker FE parallel | 30 phút | ~50K |
| B | CEO ERP deploy | 15 phút | 0 (manual) |
| C (optional) | 1 worker FE | 20 phút | ~20K |
| D | C4 re-test browser | 45 phút | ~30K |
| **TỔNG** | | **~110 phút** | **~100K** |

---

## 7. 🚨 ESCALATION CEO ERP CẦN DUYỆT

1. **DUYỆT Phase A** spawn 2 worker FE (`W-FIX-NESTED` + `W-FIX-IMPORT-DATE`)
2. **DEPLOY Phase B** soạn lệnh paste Letri (apply migration 0206 + push nested + safe-deploy)
3. **Cân nhắc Phase C** optional (JWT UX nâng cao, không block)
4. **Phase D** sau khi A+B LIVE → C4 spawn audit re-test

---

## 8. 📋 BẢNG MỚI MEMORY RULE ĐỀ XUẤT (sau Wave 11)

| Rule | Severity | Mô tả |
|---|---|---|
| `feedback_page_must_not_wrap_layout_shell` | ⭐⭐⭐⭐⭐ | Page.tsx KHÔNG wrap shell vì layout.tsx đã wrap → NESTED |
| `feedback_verify_be_deploy_with_fe` | ⭐⭐⭐⭐⭐ | Deploy FE wire BE → verify BE commit cùng deploy |
| `feedback_jwt_session_must_warn_before_expire` | ⭐⭐⭐⭐ | JWT TTL ≥ 4h + axios interceptor refresh + localStorage draft |
| `feedback_html5_date_input_must_have_picker` | ⭐⭐⭐⭐ | Native HTML5 `<input type="date">` KHÔNG accept keyboard → bắt buộc date picker UI (shadcn Calendar) |
| `feedback_test_full_user_journey` | ⭐⭐⭐⭐⭐ | 10 nguyên tắc test + 14 bước CRUD (đã có v1.1) |

---

## 9. C4 STAND-BY

Chờ CEO ERP duyệt Phase A + B → C4 spawn 2 worker + soạn lệnh deploy.

---

— C4 Finance, 16:00 — 20/5/2026
