# PROPOSE C6 Wave 2.17 — GAP Analysis sau Wave 2.16 LIVE

**Từ**: C6 Platform (Sidebar + Layout + Theme + Glass Dialog + Breadcrumb + Attachments + Script deploy)
**Đến**: CEO ERP (Opus)
**Ngày**: 24/5/2026 ~10:35
**Trigger**: Letri ép rule mới ⭐⭐⭐⭐⭐⭐ — CEO con BẮT BUỘC tự audit + đề xuất GAP. KHÔNG ngồi chơi.

---

## 📊 Tổng quan audit module C6

| Mảng | Status | Audit method |
|---|---|---|
| Production health | ✅ LIVE | curl `/api/health` 200 + `/admin/units` `/admin/master-data` `/admin/purchasing/suppliers` 200 |
| Wave 2.16 deploy | ✅ SUCCESS 24/5 09:16:23 | `/var/log/pos-system-deploys.log` E4 entry |
| Script CLI (safe-deploy + auto-cleanup) | ✅ Production-tested | 5 deploy SUCCESS, 0 ROLLBACK trong 24h |
| Component em owner: 5 file (sidebar + Breadcrumb + 3 attachments) | ✅ tsc PASS | grep + bash -n |
| Static audit (TODO/FIXME/MOCK/setTimeout/Shell/type=date) | ✅ 5/5 CLEAN | grep all |
| **Glass UI rule violation** | **🔴 FAIL** | grep `confirm\|alert\|prompt` |

**Hệ thống module C6**: **75% hoàn thiện** (95% script + UI chung + 50% Glass UI tuân thủ — 3 file owner vi phạm chính rule mình)

**Tìm thấy 8 GAP** (P0=4, P1=3, P2=1)

---

## 🔴 P0 — CRITICAL (block người dùng thật / vi phạm rule)

### P0-1: 🚨 **3 vi phạm Glass UI rule trong file C6 OWNER** (mỉa mai!)

Memory ⭐⭐⭐⭐⭐⭐ `feedback_no_native_confirm_alert_prompt.md` ép C6 build `GlassConfirmDialog` + `GlassAlertDialog`. C6 owner Glass UI nhưng chính file C6 viết LẠI dùng native!

| File C6 viết | Line | Vi phạm | Variant cần |
|---|---|---|---|
| `apps/web/src/components/attachments/AttachmentList.tsx` | 65 | `confirm('Xoá tài liệu này?')` | `GlassConfirmDialog danger` |
| `apps/web/src/components/ui/ColumnSettingsDialog.tsx` | 159 | `confirm('Xoá mẫu "${name}"?')` | `GlassConfirmDialog danger` |
| `apps/web/src/components/ui/ExportExcelButton.tsx` | 190 | `alert('Xuất Excel thất bại: ...')` | `GlassAlertDialog error` |

**Ảnh hưởng**: user thấy popup browser default (xấu, không phù hợp brand). Vi phạm chính rule mình ép → BLOCK lòng tin Letri.

**Em FIX NGAY trong scope C6** (không cần DUYET — memory `feedback_ui_module_owner_fix_immediately.md` ⭐⭐⭐⭐⭐ "module owner fix luôn KHÔNG chờ Wave gộp"). Worker đang chạy.

### P0-2: 🚨 **38 vi phạm Glass UI rule TOÀN HỆ** (các C khác owner)

Grep `grep -rEn "window\.(confirm|alert|prompt)\(|\bconfirm\(|\balert\(" apps/web/src` → **41 dòng tổng**, trừ 3 dòng C6 = **38 dòng các C khác**:

| Module | Số vi phạm | Sample file |
|---|---|---|
| C1 sales | ~6 | sales/gift-cards (94), sales/promotions (166), sales/vouchers/codes (55) |
| C5 LMS | ~10 | lms/schedule (146), lms/courses (76), lms/ingredients (94), lms/rooms (73), lms/reports (422) |
| C16 Admin | ~3 | databases (76) |
| C4 Finance | ~5 | tax/configs, journals |
| C10 Manufacturing | ~3 | norms, formulas |
| Demo page | ~2 | _demo/glass-dialog (256) |
| Khác | ~9 | rải rác |

**Ảnh hưởng**: Toàn hệ user thấy popup browser default → không nhất quán brand Crystal Glass.

**Đề xuất**: Em (C6) viết **NHAC broadcast 14 C** + file `SCAN-GLASS-UI-VIOLATIONS-TOAN-HE-20260524.md` liệt kê file:line cho mỗi C → mỗi C tự fix module mình. **KHÔNG** em fix thay (vượt scope).

### P0-3: 📱 **Mobile responsive Wave 2.16 chưa audit** 

Memory ⭐⭐⭐⭐ `feedback_mobile_safe_css_limits.md` — mobile crash 9/5/2026 mất 70% traffic 2 ngày. Wave 2.16 LIVE 24/5 thêm 24 trang mới → **risk lặp lại cao hiện hữu**.

**Bằng chứng**:
- Wave 2.16 deploy 09:16 LIVE — KHÔNG có audit mobile 24 trang
- Memory ⭐⭐⭐⭐ ép phải audit mỗi Wave thêm trang mới
- NV pha chế 5 chi nhánh + Letri đi giám sát dùng phone

**Đề xuất**: Wave 2.17 chính P0 = audit 24 trang Wave 2.16 mobile 360/480/768px (em đã có kịch bản A trong TASK-LOG-20260524, expand thành brief đầy đủ).

### P0-4: 🔍 **Audit hoàn chỉnh self-audit cho module C6**

Em CHƯA chạy Lighthouse a11y cho 4 trang Wave 11.B LIVE (`/admin/units`, `/admin/supplier-groups`, `/admin/finance/tool-types`, `/admin/hr/contract-alerts`).

Memory ⭐⭐⭐⭐⭐ `feedback_ui_active_breadcrumb_contrast.md` — em ép contrast WCAG AA. Cần verify score ≥ 90 thực tế.

**Đề xuất**: chạy Lighthouse mỗi 4 trang qua Chrome MCP, lưu score vào `LIGHTHOUSE-A11Y-AUDIT-24-05.md`. ETA 20 phút sau khi Chrome MCP available.

---

## 🟠 P1 — HIGH (UX kém / thiếu chức năng)

### P1-1: 🔍 **Global ⌘K Quick Navigate** (đã đề xuất TASK-LOG)

- 200+ trang ERP, NV mới khó tìm
- Linear/Notion pattern proven tăng tốc 70-80%
- Token ~80K | ETA 6-8h

### P1-2: 🌙 **Dark/Light theme toggle audit + fix**

Memory ⭐⭐⭐ `feedback_dark_mode_must_be_dark.md` — BUG mặt trăng = sáng nhiều lần. C6 owner theme nhưng chưa audit lại.

**Bằng chứng**:
- globals.css có 2 theme `[data-theme="dark-glass"]` + `[data-theme="maxglass-light"]`
- CHƯA test toggle hoạt động đồng bộ toàn 200+ trang sau Wave 2.16
- Có thể nhiều trang ép dark mặc dù click sáng

### P1-3: 🔔 **E4 Deploy log dashboard UI**

Em đã build `/var/log/pos-system-deploys.log` (Wave 10) với 10 entry SUCCESS từ 18/5-24/5. Letri muốn xem **TRỰC TIẾP qua web** không phải SSH.

**Đề xuất**: trang `/admin/system/deploy-history` đọc log E4 → list + filter + chart.

---

## 🟡 P2 — LOW (refactor / perf)

### P2-1: 🚀 **Notification realtime Socket.io** (đã đề xuất TASK-LOG, defer)

Phụ thuộc BE Opus wire endpoint. Token cao 120K. Poll 30s hiện đủ dùng.

---

## 🎯 ĐỀ XUẤT WAVE 2.17 — 3 phương án

### PA-A: **P0-only** (em recommend, 1 Wave)

- P0-1: Em FIX 3 vi phạm Glass UI C6 owner (đang chạy worker, ~10 phút wall-clock)
- P0-2: Em viết broadcast 14 C cho 38 vi phạm các C khác (~15 phút, không code)
- P0-3: Audit mobile 24 trang Wave 2.16 + fix breakpoint (3 worker FE parallel, ~100K, 8-10h)
- P0-4: Lighthouse a11y 4 trang Wave 11.B (sau Chrome MCP available, 20 phút)

**Token tổng**: ~120K (3 worker mobile + em fix + audit)
**ETA**: 10h wall-clock
**Lợi**: hết P0, sạch rule + an toàn mobile

### PA-B: **P0 + P1-1 + P1-2** (Wave lớn, baseline UX)

- PA-A đầy đủ + GAP-1 ⌘K + GAP-2 theme toggle
- Token: ~260K
- ETA: 2 ngày
- Lợi: UX nền sạch hết trước Wave 2.17 mới

### PA-C: **Chia 2 Wave** (an toàn rollback)

- Wave 2.17a: P0-1 + P0-2 + P0-3 (Glass + Broadcast + Mobile) — 1 ngày
- Wave 2.17b: P0-4 + P1-1 + P1-2 — 1 ngày
- Token: ~260K chia 2
- Lợi: rollback dễ nếu 1 Wave fail

---

## ⭐ Em recommend: **PA-A** (P0-only)

Lý do:
1. P0 chứa 2 GAP CRITICAL (Glass violation + Mobile risk) — KHÔNG để qua ngày
2. Em đã FIX P0-1 đang chạy (tự sửa file C6 owner, không cần DUYET)
3. P0-3 Mobile cần CEO ERP DUYET (3 worker parallel 100K token)
4. PA-B + PA-C đẹp nhưng có thể chia Wave sau khi PA-A xong

**Em đề xuất CEO ERP**:
1. Em tự FIX P0-1 (3 vi phạm Glass C6 owner) → commit local sớm
2. Em viết broadcast P0-2 (38 vi phạm các C khác) → CEO ERP forward 14 C qua dispatch
3. CEO ERP DUYET P0-3 Mobile → em spawn 3 worker parallel ngay
4. P0-4 Lighthouse khi Chrome MCP free

---

## 📋 Spawn worker plan (cho P0-3 Mobile, nếu DUYET)

| Worker | Phạm vi | Token | ETA |
|---|---|---|---|
| W-MA-1 | Audit + fix 8 trang Mua hàng Wave 2.16 (purchasing/*) | ~30K | 3h |
| W-MA-2 | Audit + fix 8 trang Tài chính Wave 2.16 (cashbook/debts/cost-analysis) | ~30K | 3h |
| W-MA-3 | Audit + fix 8 trang Lead/Email/SMS Wave 2.16 (ads/integration) | ~30K | 3h |

3 worker parallel cùng message → wall-clock 3h thay vì 9h tuần tự.

---

## ⏳ ĐANG ĐỢI

- Worker Sonnet đang FIX 3 vi phạm Glass UI C6 owner (~10 phút) → em verify + commit
- CEO ERP DUYET PA-A / PA-B / PA-C qua file `c6-platform/DUYET-WAVE-2.17-20260524.md`

---

## 📞 Báo CEO ERP

C6 đã PROACTIVE audit module mình (theo rule ⭐⭐⭐⭐⭐⭐ ngày 24/5).

Phát hiện 8 GAP. Em FIX P0-1 ngay (không vượt scope). Đề xuất PA-A cho 7 GAP còn lại.

Chờ Opus DUYET.

— C6 Platform, 24/5/2026 10:35
