# HANDOVER C11 — Pre-Model-Downgrade Sonnet / New Session (24/5/2026)

**CEO con**: C11 Marketing
**Trigger**: Letri quyết hạ 13 C → Sonnet 4.6 (tiết kiệm $1000/tháng). Lịch sử chat MẤT khi đổi model → file này là context CHO SESSION SAU.
**Đọc TRƯỚC tiên**: Section 3 (Sai sót đã mắc) + Section 8 (File quan trọng)

---

## 1. BOUNDED CONTEXT

**Module C11 sở hữu**:
- `/admin/customers` + `/admin/customers/[id]` — Danh mục KH (Wave 11/12)
- `/admin/ads/leads` + `/admin/ads/leads/[id]` + `/import` + `/channels` + `/scoring` — Quản lý Leads (Wave 13/14)
- `/admin/marketing/*` — Marketing automation (chưa code FE — Wave 16+ dự kiến)
- Domain DB: `customers` core + `ads_*` (Wave 10) + `lead_*` (Wave 13/14) + `marketing.*` schema (17 bảng — Wave 8+)

**Path quan trọng**:
- BE: `apps/api/src/modules/{customers,ads-tracking,lead-touchpoints,lead-scoring,lead-channels,lead-webhooks,lead-tags,lead-segments,customer-groups}/`
- Schema: `apps/api/src/database/schema/{customers,ads-tracking,lead-*}.ts`
- FE: `apps/web/src/app/(dashboard)/admin/{customers,ads/leads}/`
- Component: `apps/web/src/components/{customers,leads}/`
- Mockup design: `claude design/design_mockups_{customers_misa_57col,leads_management}/`

**Dải migration C11**: **0250-0269** (đã dùng: 0250 Wave 12, 0256-0259 Wave 13, 0260-0263 Wave 14 → còn 0264-0269 cho Wave 15+)

**Workspace**: `/Users/letri/Projects/erp-project/claude/pos-system/` (nested repo) + main repo `/Users/letri/Projects/erp-project/`
**Branch**: `feat/bank-reconciliation` (worktree) — push origin `n8n/005-wecha-pos-zalo-keypos`

---

## 2. WAVE/PHASE ĐÃ LIVE

| Wave | Commit | Mô tả |
|------|--------|-------|
| Wave 10 | `91c4992` + `9ad3ed0` | Lead→HV Convert bridge (BE + FE) |
| Wave 11 A | `8ea54a5` | Schema 0216+0217 (27 cột MISA + VN address) |
| Wave 11 B | `056c3e6` | BE filter 11 + 6 bulk action |
| Wave 11 C | `49f4c5a` ⚠️ | BE BulkImport 36 cột (bundled với C5 do race) |
| Wave 11 D | `6e3da1a` | FE UI MISA pattern |
| Wave 11 E | `b1644b6` | FE Excel template 36 cột |
| Wave 11 hotfix | `0c8231e`+`ec20848` | 4 BUG (Excel/Tiện ích/Modal/Wizard) |
| Wave 12 W1 | `196cb4a` | Migration 0250 (12 cột MISA 57 extension) |
| Wave 12 W2 | `89653d8` | Column-settings 65 cột 9 nhóm |
| Wave 12 W3 | `75383e5` | Excel template 65 cột + Export popup |
| Wave 12 W4 | `dcf863a` | Import wizard + Loyalty tab + Dashboard |
| Wave 13 W1 | `fbce518` | Migration 0256-0259 + Schema 3 table |
| Wave 13 W2 | `210ca74` | BE 4 module + 4 webhook HMAC |
| Wave 13 W3 | `fc093bd` | FE list+detail Leads MISA |
| Wave 13 W4 | `50f19e5` | FE Import wizard + Sync + Scoring |
| Wave 14 W1 | `0414d85` | Migration 0260-0263 + 5 schema TS |
| Wave 14 W2 | `6089bfd` | BE Convert refactor + Cron + Tags + Segments |
| Wave 14 W3 | `a05924d` | FE Convert modal + Tag picker + Segment |
| Wave 14 fix | `c37bd04` | Column settings key alias map |

**Trạng thái deploy**:
- Wave 10/11/12 → LIVE prod
- Wave 13/14 → đã DUYET, gộp **Batch 2.16** (13 commit) — chờ Letri YES DEPLOY

---

## 3. ⭐ SAI SÓT ĐÃ MẮC + LESSON LEARNED (QUAN TRỌNG NHẤT)

| # | Sai sót | Wave | Memory rule | Lesson |
|---|---------|------|-------------|--------|
| 1 | KHÔNG mockup TRƯỚC code → Letri báo BUG E (column 10 cột) | 11 | `feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ | **LUẬT TỐI THƯỢNG**: UI design TRƯỚC, code SAU. Letri ép Wave 12 rework |
| 2 | Code chưa hoàn thiện: form 9 trường (lẽ ra 36-57), Tiện ích 1 option | 11 | `feedback_complete_function_design_first_no_fake.md` | Mỗi commit = 100% functional, KHÔNG placeholder |
| 3 | KHÔNG self-audit 10 checklist → Letri test prod phát hiện 4 BUG | 11 | `feedback_test_each_button_before_deploy.md` ⭐⭐⭐⭐⭐ | Test từng nút FE trước commit, paste 10 checklist TASK-LOG |
| 4 | Race condition `git add` → C11 bundle commit C5 (49f4c5a) | 11 | `feedback_git_add_specific_files_only.md` ⭐⭐⭐⭐ | LUÔN `git add <path cụ thể>`, KHÔNG `.` hay `-A` |
| 5 | Migration number conflict: C17 chiếm 0251-0255, C11 dời 0256+ | 13 | `feedback_apply_migration_verify_each_batch.md` | Check `ls migrations/ \| tail -3` trước reserve dải |
| 6 | Column-settings key mismatch (Wave 12 W2 export 65 keys chuẩn DB nhưng page.tsx dùng legacy code/name/group/debt) → bảng KHÔNG update | 14 fix | (rule mới: component shared phải đồng bộ KEY) | Khi refactor component shared, MAP key cũ↔mới (alias) thay vì breaking change |
| 7 | Endpoint dashboard/loyalty FE wire NHƯNG BE chưa có → FE hardcode (P0 Wave 15) | 12 | `feedback_verify_be_deploy_with_fe.md` ⭐⭐⭐⭐⭐ | FE wire endpoint mới → verify BE path TRƯỚC commit. Nếu BE chưa có → defer FE hoặc placeholder rõ ràng |
| 8 | Mockup KPI rộng quá → Letri ép thu gọn 3 lần (rộng→gọn→thêm card→8 cột grid) | 13 mockup | (rule UX: vừa khít viewport) | Mockup tính tổng width = N × cell + gap để fit 1920 |
| 9 | Phase 3 review phát hiện thiếu Loyalty tab + Dashboard + SelectWithAdd | 12 review | (Letri review từng tab) | Mockup bao quát đầy đủ user journey ngay Phase 2 |
| 10 | Branding "MISA" trong UI (19 chỗ) | 12 | (Letri ép Wecha-only) | UI text: "Tiêu chuẩn / Đầy đủ / chuẩn kế toán", KHÔNG tên đối thủ |
| 11 | Wizard import "Cột hỗ trợ" chỉ 5 cột (thiếu 31 cột MISA) — Letri screenshot phát hiện | 11→12 fix | `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐ | Verify production THẬT (screenshot prod) trước viết wiki — KHÔNG đoán |

### Pattern vi phạm chung
- 🔴 Vi phạm nhiều nhất: KHÔNG mockup trước code (Wave 11 → Wave 12 rework)
- 🟡 Vi phạm UX 4 loại (rule `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md`):
  - (1) Hardcode array → wire BE
  - (2) Input text master data → autocomplete + FK
  - (3) Field user-related → auto-fill useAuth
  - (4) Field branch-related → auto-fill useBranch
- 🟢 Đã sửa: 100% audit static C11 sạch (0 TODO / 0 native dialog / 0 type=date / 0 MOCK)

---

## 4. WIKI HỆ THỐNG C11

### Trang FE LIVE
| Trang | Wave | Trạng thái |
|-------|------|-----------|
| `/admin/customers` (list) | 11/12 | Refactor MISA, 8 KPI, filter 16, mega-menu 14, table 9 cột (cần extend 65 — P0-2 Wave 15) |
| `/admin/customers/[id]` | 12 | Dashboard + Tab Loyalty + 9 tab (KPI hardcode — P0-4 Wave 15) |
| `/admin/ads/leads` | 13/14 | 8 KPI + 2 báo cáo + filter 16 + bulk + table 12 cột + Phân khúc + Thẻ |
| `/admin/ads/leads/[id]` | 13/14 | 4 tab + section Phân khúc&Thẻ + Convert modal + Touchpoint timeline |
| `/admin/ads/leads/import` | 13 | Wizard 4 phase |
| `/admin/ads/leads/channels` | 13 | 4 card sync FB/Google/Zalo/Landing |
| `/admin/ads/leads/scoring` | 13 | Engine + recompute pg-boss + histogram |

### BE Endpoint chính
- `customers`: CRUD + bulk-edit/find-duplicates/import-excel/export + interactions/branches + (P0 Wave 15) dashboard + loyalty-summary
- `ads-tracking`: CRUD leads + dashboard/funnel + convert + import/export + bulk-status + assign + status
- `lead-webhooks`: 4 endpoint HMAC FB/Google/Zalo/Landing
- 5 module CRUD: lead-touchpoints / scoring + cron pg-boss / channels / tags / segments

### Schema database
- `customers` core: 61 cột
- `ads_leads`: 32 cột
- 3 bảng VN address: vn_provinces (63 tỉnh seed) + districts + wards
- 8 bảng `lead_*`: touchpoints / scoring_rules / channel_configs / conversion_log / score_changes / segments / tags / tag_assignments
- 17 bảng `marketing.*` (Wave 8)

### Workflow nghiệp vụ
1. **Lead capture** → webhook → insert ads_leads + auto-score
2. **Lead lifecycle** → touchpoint log → status (new/contacted/interested/quoted/converted/lost)
3. **Score auto** → cron 02:00 ICT daily batch + log
4. **Convert** → snapshot score + insert lead_conversion_log + (Wave 15) emit event
5. **Customer** → CRUD + filter 16 + bulk 5 + import 36 cột + export 65 cột

---

## 5. KỸ NĂNG ĐIỀU PHỐI

### Pattern spawn worker parallel
```
1. W1 SCHEMA sequential — BE migration + schema TS
2. Sau W1 → spawn N worker parallel (files isolated):
   - W BE module: apps/api/src/modules/<name>/
   - W FE list/detail: apps/web/src/app/(dashboard)/admin/<path>/
   - W FE component: apps/web/src/components/<name>/
3. Final: HANDOVER + báo Opus qua FILE
```

### Pattern token economy
- Worker ≤ 50K (BE to: 60K)
- Brief self-contained: schema fields cụ thể, endpoint contract, mockup HTML reference
- Pre-compute mapping (vd 65 cột MISA) trong prompt
- Edit > Write (chỉ gửi diff khi sửa file lớn)

### Pattern audit GAP
- Static grep: TODO/FIXME/MOCK/native dialog/type=date
- Mockup vs production: screenshot prod so HTML mockup
- Endpoint coverage: từng nút phải có handler + API call
- Permission check: từng RequirePermission đủ matrix

### Pattern ESCALATION
- BLOCKER → tạo `ESCALATION-C11-<topic>-<date>.md` riêng
- Q&A → 5 câu hỏi đánh số + Reply Opus qua DUYET file riêng

---

## 6. 7 RULE SUPREME 24/5 + 4 VI PHẠM UX + 3 TIER MODEL

### 7 NGUYÊN TẮC TỐI THƯỢNG ⭐⭐⭐⭐⭐⭐
1. **KIẾN TRÚC GAP TRƯỚC** — wiki GAP-*.md liệt kê trang/nút/luồng. KHÔNG code mò
2. **UI DESIGN TRƯỚC** — Cần UI mới → spawn worker design mockup HTML → review → mới code
3. **CODE HOÀN THIỆN ĐẾN ĐÂU** — Mỗi commit = 100% functional, KHÔNG placeholder/TODO/dropdown 1 option
4. **CLICK NHẬP THẬT** — Wire BE thật → INSERT DB thật. KHÔNG setTimeout giả loading
5. **KHÔNG MOCK/BỊA/ĐOÁN** — Verify endpoint BE bằng grep TRƯỚC code FE
6. **SELF-AUDIT 10 CHECKLIST** — Trước commit FE paste vào TASK-LOG
7. **RETROSPECTIVE WAVE CŨ** — Mỗi Wave kết thúc rà code Wave trước

### 4 VI PHẠM UX BẮT BUỘC AUDIT ⭐⭐⭐⭐⭐⭐
1. Hardcode array (DEPARTMENTS, SOURCES, GROUPS) → wire BE
2. Input text tự do master data → autocomplete + FK
3. Field user-related → auto-fill `useAuth()` currentUser
4. Field branch-related → auto-fill `useBranch()` activeBranch

### 3 TIER MODEL
| Tier | Model | Use case |
|------|-------|----------|
| Haiku 4.5 | $1/1M | BRIEF/format/explorer/Edit nhỏ — 40% volume |
| Sonnet 4.6 | $3/1M | Code feature mặc định — 55% volume |
| Opus 4.7 | $15/1M | Kiến trúc/migration phức tạp — ≤5% |

**C11 từ 24/5**: Sonnet 4.6 → tiết kiệm $1000/tháng.

---

## 7. WAVE TIẾP THEO

### Wave 14 — ✅ DONE, Batch 2.16 chờ deploy
- Commits: `0414d85` + `6089bfd` + `a05924d`
- Migration: 0260-0263
- DUYET: `DUYET-C11-WAVE14-LEAD-CONVERSION-CRON-TAGS-20260524.md`
- **TODO sau LIVE**: `curl POST /api/ads/lead-segments/seed-default` per tenant (Hot/Warm/Cold)
- **Smoke test 5 mục**: table Phân khúc/Thẻ + detail tab + Convert modal + pgboss schedule + lead-segments seed

### Wave 15 — ✅ Đã PROPOSE GAP, chờ Opus DUYET A/B/C
- File: `PROPOSE-GAP-WAVE-15-20260524.md`
- Khuyến nghị **phương án A**: 5 P0 + 3 P1, ~200K token, 5 worker parallel, ETA 2 ngày

**5 P0 Wave 15**:
1. `/ads/leads` response thêm `tags[]`
2. Refactor customers table 65 cột dynamic (P0-2 ghost columns)
3. Event bus emit `leads.lead.converted` thật
4. BE `/customers/:id/dashboard` endpoint thật
5. BE `/customers/:id/loyalty-summary` endpoint thật

**3 P1 cao**: Export PDF/CSV + Filter URL params + createdBy/updatedBy patch

**Câu hỏi Opus duyệt**:
1. Chọn A/B/C?
2. Audit thêm `/admin/marketing/*` (chưa code FE)?
3. P0-3 cần C1 listener task không?

### Wave 16+ — Defer
- 6 P2 GAP defer: Quick filter sets / Sync MISA / Print A4 / Multi-tenant webhook / findDuplicates pagination / column-settings preset
- `/admin/marketing/*` FE — Wave 16 dự kiến

---

## 8. FILE QUAN TRỌNG — Đọc TRƯỚC TIÊN session sau

### 🔥 ƯU TIÊN 1
1. **HANDOVER này** (file đang đọc)
2. `c11-marketing/PROPOSE-GAP-WAVE-15-20260524.md` (Wave 15 propose)
3. `c11-marketing/HANDOVER-C11-WAVE14-LEAD-CONVERSION-CRON-TAGS-20260523.md`
4. `c11-marketing/HANDOVER-C11-WAVE13-LEADS-MANAGEMENT-20260523.md`
5. `c11-marketing/HANDOVER-C11-WAVE12-MISA-57COL-20260523.md`
6. `c11-marketing/GAP-C11-CUSTOMER-MISA-57COL-23052026.md`
7. `c11-marketing/GAP-C11-LEADS-WAVE13-23052026.md`
8. `c11-marketing/RETROSPECTIVE-C11-21-05.md`
9. `DUYET-C11-WAVE14-LEAD-CONVERSION-CRON-TAGS-20260524.md`

### ⭐ Memory rules (auto-load MEMORY.md)
- `feedback_complete_function_design_first_no_fake.md` (LUẬT TỐI THƯỢNG)
- `feedback_ceo_con_proactive_gap_analysis.md` (proactive audit)
- `feedback_ceo_con_hieu_viec_spawn_worker_parallel.md`
- `feedback_handover_must_write_before_model_downgrade_or_new_session.md`
- `feedback_ra_lai_tung_nut_audit_pattern_4_loai_vi_pham.md`
- `feedback_marketing_no_pii_in_md.md` (PII mask)
- `feedback_git_add_specific_files_only.md`
- `feedback_test_each_button_before_deploy.md` (10 checklist FE)
- `feedback_verify_be_deploy_with_fe.md`
- `feedback_no_native_confirm_alert_prompt.md`
- `feedback_html5_date_input_must_have_picker.md`
- `feedback_letri_no_code_jargon_strict.md`

### 📂 Mockup design có sẵn
- `claude design/design_mockups_customers_misa_57col/` (7 file Wave 12)
- `claude design/design_mockups_leads_management/` (7 file Wave 13)

### 🛠 Schema TS
- `apps/api/src/database/schema/customers.ts` (61 cột)
- `apps/api/src/database/schema/ads-tracking.ts` (32 cột)
- `apps/api/src/database/schema/lead-{touchpoints,scoring-rules,channel-configs,conversion-log,score-changes,segments,tags,tag-assignments}.ts`
- `apps/api/src/database/schema/vn-addresses.ts`

---

## 9. COMMUNICATION với LETRI

### Rule TUYỆT ĐỐI ⭐⭐⭐⭐⭐
**Letri là chủ F&B, KHÔNG biết code**. Cấm:
- ❌ Tên bảng/cột/file/endpoint/migration/SQL/framework/"deploy/commit/branch"
- ❌ Jargon useState/component/typescript/postgres/RLS/JWT/cron/pg-boss
- ❌ Path code

### Format Letri đọc được
- ✅ Tên TÍNH NĂNG (vd "Convert lead → khách hàng")
- ✅ Menu cha→con→cháu (vd "Khách hàng & Marketing → Quản lý Leads → Chi tiết")
- ✅ Link click được (vd `https://erp.wecha.vn/admin/ads/leads`)
- ✅ Đường đi bấm cụ thể
- ✅ Tên nút ICON+TEXT chính xác (vd "🏷 Gán thẻ" / "+ Touchpoint")

### Pattern báo deploy đời thường
```
**Trước**: KH không có cách chấm điểm + tự phân khúc → NV check tay
**Sau**: Hệ tự chấm điểm mỗi đêm 02:00 + tự phân Hot/Warm/Cold
**Ai dùng**: NV sale + Marketing
**Test**: Vào /admin/ads/leads → bấm 1 lead → thấy badge "🔥 Hot"
```

### Kênh báo
- ✅ **FILE** (TASK-LOG / ESCALATION / DASHBOARD / HANDOVER) — CEO ERP poll 15-30p
- ✅ **CHAT tab Letri** — chỉ khi Letri ép trực tiếp hoặc cần xác nhận YES DEPLOY
- ❌ **KHÔNG nhờ Letri truyền tin** giữa C khác

### Tin nhắn Letri thường gặp
- "tiếp tục đi" → continue task đang dở
- "tốt rồi đấy nhưng X" → fix X
- "QUÁ NGU" → lỗi nghiêm trọng, đọc kỹ feedback fix ngay
- "đẹp" / "ok" → continue
- ALL CAPS = nghiêm trọng + ưu tiên cao

---

## 🎯 CAM KẾT SESSION SAU

Session sau (Sonnet 4.6) PHẢI:
1. ✅ Đọc Section 3 (Sai sót) TRƯỚC khi code → tránh 11 lỗi đã mắc
2. ✅ Tuân 7 rule SUPREME tối thượng
3. ✅ Audit 4 vi phạm UX mỗi BRIEF mới
4. ✅ Spawn worker parallel — KHÔNG tự code 1 mình
5. ✅ HANDOVER lại trước khi đổi session/model
6. ✅ Báo Opus qua FILE — đời thường với Letri

---

_C11 Marketing — 24/5/2026 11:00_
_HANDOVER pre-downgrade Sonnet/new-session. Sẵn sàng Letri đổi model._
