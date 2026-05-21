# 🔴 BRIEF C4 — FIX MOCK DATA CÒN SÓT 6 TRANG TÀI CHÍNH

**Ngày**: 21/5/2026 09:50
**Trigger**: Letri báo "C4 vẫn còn số liệu ảo ở các trang chưa code xong"
**Ưu tiên**: CHẶN Wave 11.B 3 trang TC mới — FIX hết mock data TRƯỚC.

---

## ⚠️ AUDIT KẾT QUẢ — 6 TRANG CÒN MOCK DATA

CEO ERP đã grep recursive `apps/web/src/app/(dashboard)/admin/finance/**` → tìm thấy 6 trang có hardcode số liệu bịa đặt.

### 🔴 CẤP 1 — DEPLOYED có data ảo SỐ LỚN (Letri thấy ngay)

| # | Trang | Route | Mock data | Số tiền bịa |
|---|---|---|---|---|
| 1 | **Hệ thống tài khoản** | `/admin/finance/coa` | `const COA: CoaRow[]` 40+ TK với hardcode `sd` + `ps` | TSCĐ 2.24 tỷ, Vốn góp 1.6 tỷ, DT 4.8 tỷ, CP 1.2-3.2 tỷ |
| 2 | **Bút toán tự động** | `/admin/finance/auto-je` | `const RULES: JERule[]` 4 rule với `ran:142/86/12/...` = tổng 298 lần | Phát hành HĐ 142 lần, webhook NH 86 lần (bịa) |

### 🟡 CẤP 2 — Trang code dở / chưa wire BE

| # | Trang | Route | Mock data | Loại |
|---|---|---|---|---|
| 3 | **Cấu hình TT** | `/admin/finance/cau-hinh` | STK demo VCB `0011 0023 4567`, MST `0312345678`, approval limit 20tr | Cấu hình demo hardcode |
| 4 | **Báo cáo B01a-DNN** | `/admin/finance/report-center/b01a` | TODO comment `endpoint /api/reports/B01a-DNN/generate chưa tồn tại` | Skeleton timeout |
| 5 | **Báo cáo B02-DNN** | `/admin/finance/report-center/b02` | TODO comment tương tự B01a | Skeleton timeout |

### 🟡 CẤP 3 — Mock preview (chấp nhận được nhưng nên replace)

| # | Trang | Route | Mock data | Loại |
|---|---|---|---|---|
| 6 | **MISA Import** | `/admin/finance/misa-import` | `function mockPreviewRows()` 5 dòng sample `MS-0001`/`MS-0002`... | Phase 1 mock preview |

---

## 🎯 PLAN FIX — 3 PHASE

### Phase 12.A — CẤP 1 (KHẨN, 2 worker parallel, ETA 45p, ~50K token)

#### Worker W-FIX-COA (~30K)

**File**: `apps/web/src/app/(dashboard)/admin/finance/coa/page.tsx`

**Việc**:
1. XOÁ HẾT `const COA: CoaRow[]` array 40+ dòng hardcode
2. Thay bằng:
   ```tsx
   const [coa, setCoa] = useState<CoaRow[]>([]);
   const [loading, setLoading] = useState(true);
   
   useEffect(() => {
     async function load() {
       try {
         const res = await apiFetch('/api/finance/coa'); // verify BE path khớp
         setCoa(res.data || []);
       } catch (e) {
         console.error('COA fetch failed', e);
         setCoa([]);
       } finally {
         setLoading(false);
       }
     }
     load();
   }, []);
   ```
3. Nếu `loading` → `<SkeletonTable rows={10} />`
4. Nếu `coa.length === 0 && !loading` → `<EmptyState title="Chưa có tài khoản" cta={{ label: 'Khởi tạo COA TT133', href: '/api/finance/coa/init-tt133' }} />`
5. Verify BE endpoint: `grep -rE "@Controller\\(.+\\)" apps/api/src/modules/finance-aggregates/` hoặc tương tự — nếu BE chưa có `/api/finance/coa` thì spawn worker BE bổ sung (hoặc trả empty)

**Acceptance**: Mở `/admin/finance/coa` LIVE → KHÔNG hiện 2.24 tỷ TSCĐ + 4.8 tỷ DT bịa. Hiện "Chưa có tài khoản" + nút khởi tạo COA TT133.

#### Worker W-FIX-AUTO-JE (~20K)

**File**: `apps/web/src/app/(dashboard)/admin/finance/auto-je/page.tsx`

**Việc**:
1. XOÁ HẾT `const RULES: JERule[]` array 4 rule hardcode (`ran:142/86/12`)
2. XOÁ `totalRan` tính từ mock → fetch từ BE
3. Thay bằng:
   ```tsx
   const [rules, setRules] = useState<JERule[]>([]);
   const [loading, setLoading] = useState(true);
   
   useEffect(() => {
     async function load() {
       try {
         const res = await apiFetch('/api/finance/auto-je/rules');
         setRules(res.data || []);
       } catch (e) {
         console.error('Auto-JE rules fetch failed', e);
         setRules([]);
       } finally {
         setLoading(false);
       }
     }
     load();
   }, []);
   
   const totalRan = useMemo(() => rules.reduce((s, r) => s + (r.ran || 0), 0), [rules]);
   ```
4. Loading → Skeleton. Empty → EmptyState "Chưa cấu hình bút toán tự động" + CTA "Thêm rule mới"
5. Verify BE endpoint `/api/finance/auto-je/rules` tồn tại — nếu chưa → spawn worker BE bổ sung stub trả `[]`

**Acceptance**: Mở `/admin/finance/auto-je` LIVE → KHÔNG hiện 298 lần thực thi bịa.

---

### Phase 12.B — CẤP 2 (1 worker, ETA 30p, ~30K)

#### Worker W-FIX-CONFIG-REPORTS (~30K)

**3 file**:

##### A. `apps/web/src/app/(dashboard)/admin/finance/cau-hinh/page.tsx`
- XOÁ `const TT_SECTIONS` + `const HDDT_SECTIONS` hardcode STK/MST demo
- Thay bằng fetch `/api/finance/config/tt-sections` + `/api/finance/config/hddt-sections`
- Nếu BE chưa có → trả `[]` → EmptyState "Chưa thiết lập cấu hình thanh toán/HĐĐT" + CTA "Thêm STK" / "Thêm CCCD nhà cung cấp HĐĐT"

##### B. `apps/web/src/app/(dashboard)/admin/finance/report-center/b01a/page.tsx`
- XOÁ comment TODO + simulate timeout
- Thay bằng:
  ```tsx
  // Khi user click "Tạo báo cáo":
  try {
    const res = await apiFetch('/api/reports/B01a-DNN/generate', { 
      method: 'POST', 
      body: JSON.stringify({ period }) 
    });
    setReport(res.data);
  } catch (e) {
    setError('Báo cáo B01a đang được xây dựng. Vui lòng quay lại sau.');
  }
  ```
- Nếu BE chưa có → BE trả 501 Not Implemented → FE hiện thông báo "Đang xây dựng"

##### C. `apps/web/src/app/(dashboard)/admin/finance/report-center/b02/page.tsx`
- Tương tự B01a — endpoint `/api/reports/B02-DNN/generate`

**Acceptance**:
- Cấu hình TT: KHÔNG hiện STK demo
- B01a / B02: Khi click "Tạo báo cáo" hiện "Đang xây dựng" (KHÔNG simulate timeout 3s rồi hiện gì cả)

---

### Phase 12.C — CẤP 3 (1 worker, ETA 30p, ~20K)

#### Worker W-FIX-MISA-IMPORT (~20K)

**File**: `apps/web/src/app/(dashboard)/admin/finance/misa-import/page.tsx`

**Việc**:
1. XOÁ `function mockPreviewRows()` 5 dòng sample
2. Wire thực sự XLSX parsing dùng lib `xlsx` (đã có trong package.json):
   ```tsx
   import * as XLSX from 'xlsx';
   
   async function handleFileSelected(file: File) {
     const buffer = await file.arrayBuffer();
     const workbook = XLSX.read(buffer, { type: 'array' });
     const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
     const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }).slice(0, 5);
     setPreviewRows(rows);
   }
   ```
3. Nếu user chưa upload file → hiện `<EmptyState title="Chọn file Excel để xem preview" />`

**Acceptance**: Anh upload file Excel test → preview 5 dòng ĐẦU TIÊN của file ANH UPLOAD (không phải MS-0001/MS-0002 bịa).

---

## 📋 CONSTRAINTS — Áp 4 worker C4

1. `cd /Users/letri/Projects/erp-project/claude/pos-system/`
2. `git add <file CỤ THỂ>` — CẤM `git add .`
3. `pnpm tsc --noEmit -p apps/web` PASS TRƯỚC commit
4. KHÔNG `git push` — CEO ERP gộp Batch 2.4 deploy sau
5. Verify BE endpoint khớp FE path (rule `feedback_verify_be_deploy_with_fe`)
6. Skeleton + EmptyState pattern (đã có sẵn trong codebase)
7. Báo TASK-LOG-20260521.md entry mỗi worker DONE
8. Token budget mỗi worker ≤ 30K

---

## ⏰ TIMELINE

| Phase | Worker | ETA | Token |
|---|---|---|---|
| 12.A | W-FIX-COA + W-FIX-AUTO-JE (parallel) | 45p | ~50K |
| 12.B | W-FIX-CONFIG-REPORTS | 30p | ~30K |
| 12.C | W-FIX-MISA-IMPORT | 30p | ~20K |
| **TỔNG** | 4 worker | **~1.5h** | **~100K** |

---

## 🔗 Sau khi Phase 12.A+B+C DONE

CEO ERP gộp **Batch 2.4** deploy:
- 4 commit fix mock data (Phase 12.A+B+C)
- + Wave 11.B 6 trang chi tiết (C16 3 trang + C4 3 trang) sẽ làm tiếp NGAY SAU khi xong 12

---

## ❓ XIN C4

1. C4 đọc brief này
2. Spawn ngay 2 worker Phase 12.A parallel (W-FIX-COA + W-FIX-AUTO-JE) — ưu tiên tuyệt đối
3. Sau 12.A xong → 12.B → 12.C
4. Báo CEO ERP qua TASK-LOG-20260521 entry mỗi worker DONE
5. KHÔNG bắt đầu Wave 11.B 3 trang TC mới (TK kết chuyển/TK ngầm định/Loại chứng từ) cho đến khi xong Phase 12

---

## 📚 MEMORY RULE LIÊN QUAN

- `feedback_no_hardcode_mock_data_in_production.md` ⭐⭐⭐⭐⭐
- `feedback_fallback_data_mau_must_be_obvious.md` ⭐⭐⭐⭐
- `feedback_verify_be_deploy_with_fe.md` ⭐⭐⭐⭐⭐
- `feedback_test_full_user_journey.md` ⭐⭐⭐⭐⭐

---

— CEO ERP, 21/5/2026 09:50 — Letri vừa báo còn số liệu ảo
