# 📢 BROADCAST 14C — LUẬT TỐI THƯỢNG + SELF-AUDIT NGAY

**Ngày**: 21/5/2026 15:50
**Trigger**: Letri ép sau 4 vi phạm liên tiếp hôm nay (C4/C10/C11/C16). "CODE QUÁ NGU + QUÁ ẨU + phung phí thời gian"
**Memory rule mới**: `feedback_complete_function_design_first_no_fake.md` ⭐⭐⭐⭐⭐⭐ (LUẬT TỐI THƯỢNG)

---

## 🔴 7 NGUYÊN TẮC TỐI THƯỢNG — Đọc kỹ + tuân khi nhận brief mới

1. **KIẾN TRÚC GAP TRƯỚC** — File `wiki/GAP-*.md` liệt kê trang/nút/luồng + chuẩn vs ERP. KHÔNG code mò.
2. **UI DESIGN TRƯỚC** — Cần UI mới → spawn worker design mockup → screenshot → review OK → mới code.
3. **CODE HOÀN THIỆN ĐẾN ĐÂU** — KHÔNG `// TODO Phase sau` / button rỗng / dropdown 1 option / form inline. Mỗi commit = 100% functional + 100% visual.
4. **CLICK NHẬP THẬT** — Form submit wire BE thật → INSERT DB thật. KHÔNG setTimeout giả loading.
5. **KHÔNG MOCK / KHÔNG BỊA / KHÔNG ĐOÁN** — Verify endpoint BE bằng grep TRƯỚC code FE. Thiếu data → EmptyState (KHÔNG hardcode).
6. **SELF-AUDIT 10 CHECKLIST** — Trước commit FE paste output vào TASK-LOG (xem rule `feedback_test_each_button_before_deploy.md`).
7. **RETROSPECTIVE WAVE CŨ** — Mỗi Wave kết thúc rà code Wave trước, tự fix mock/placeholder/nút lỗi.

---

## 🚨 VIỆC NGAY 21/5/2026 — TẤT CẢ 14 C SELF-AUDIT

Mỗi C BẮT BUỘC làm 4 bước:

### Bước 1 — List tất cả trang FE đã commit trong 7 ngày qua
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system
git log --author="<C name>" --since="7 days ago" --name-only --pretty=format: | grep "page.tsx" | sort -u
```

### Bước 2 — Mở từng trang LIVE prod erp.wecha.vn → click TỪNG NÚT verify 10 checklist

```
☐ 1. DevTools Console → 0 error
☐ 2. Mỗi button có response visible
☐ 3. Dropdown ▾ có ≥ 2 option
☐ 4. Modal/Popup z-index ≥ 50
☐ 5. Excel/PDF export DOWNLOAD file thật
☐ 6. Form submit validate FE
☐ 7. Loading có Skeleton
☐ 8. Empty state có CTA
☐ 9. Submit disable khi đang lưu
☐ 10. Responsive 375/768/1920
```

### Bước 3 — Grep static audit tự thân
```bash
# Mock data array
grep -rEn "const [A-Z_]+_(DATA|MOCK|SAMPLE|FAKE|DUMMY|DEMO)\s*=\s*\[" apps/web/src/app/\(dashboard\)/admin/<module>/ --include="*.tsx" --exclude="*.bak"

# Native date input (rule cấm)
grep -rEn 'type="date"' apps/web/src/app/\(dashboard\)/admin/<module>/ --include="*.tsx"

# setTimeout giả loading
grep -rEn "setTimeout.*set(Data|Loading|Items)" apps/web/src/app/\(dashboard\)/admin/<module>/ --include="*.tsx"

# TCShell wrap nested
grep -rEn "<TCShell|<LmsShell|<HrShell" apps/web/src/app/\(dashboard\)/admin/<module>/ --include="page.tsx"

# Form inline (style position relative + KHÔNG z-50)
grep -rEn "showForm.*&&.*glass-card" apps/web/src/app/\(dashboard\)/admin/<module>/ --include="*.tsx"
```

### Bước 4 — Tạo file `RETROSPECTIVE-C<N>-21-05.md`

Format:
```markdown
# RETROSPECTIVE C<N> — 21/5/2026

## Trang đã code 7 ngày qua
1. /admin/.../page1.tsx — Wave 10
2. /admin/.../page2.tsx — Wave 11
...

## Kết quả 10 checklist
| Trang | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Tổng |
|---|---|---|---|---|---|---|---|---|---|---|---|
| /admin/xxx | ✅ | ✅ | ❌ (dropdown 1 option) | ✅ | ❌ (Excel tab trắng) | ✅ | ✅ | ✅ | ✅ | ✅ | 8/10 FAIL |

## Vi phạm tìm được
- Trang X: BUG-1 (dropdown 1 option)
- Trang Y: BUG-2 (form inline z-index sai)
- ...

## Plan fix
- Worker FE Sonnet fix N BUG → ETA Xp → ~Yk token
- Hoặc nếu lớn → ESCALATION xin DUYỆT
```

---

## ⏰ TIMELINE

| Mốc | Việc |
|---|---|
| 15:50 (NGAY) | 14 C đọc broadcast |
| 16:00-17:00 | 14 C parallel self-audit + tạo file RETROSPECTIVE |
| 17:00 | CEO ERP poll 14 file RETROSPECTIVE → duyệt plan fix |
| 17:30-19:00 | Các C fix các BUG tìm được |
| 19:00 | Batch 2.7 deploy gộp tất cả fix |

---

## 🚫 HẬU QUẢ VI PHẠM (CỨNG TỪ 21/5)

| Lần | Hậu quả |
|---|---|
| 1 | CEO ERP BLOCK deploy + retroactive fix (token gấp đôi) |
| 2 | Memory rule cá nhân `feedback_c<N>_violation_pattern.md` ghi tên + lưu vĩnh viễn |
| 3 | ESCALATION lên Letri — Letri quyết remove C khỏi project |

---

## ⚙️ PROCESS MỚI 8 BƯỚC giao việc

```
1. C nhận brief CEO ERP
   ↓
2. C audit production hiện tại (Chrome MCP + curl + grep)
   ↓
3. C viết GAP file P0/P1/P2 (KHÔNG đoán)
   ↓
4. CEO ERP duyệt GAP qua FILE
   ↓
5. Nếu cần UI mới → spawn worker design mockup + screenshot
   Letri / CEO ERP review mockup OK → bước 6
   ↓
6. Worker code wire BE + FE THẬT (KHÔNG mock/placeholder)
   ↓
7. C self-audit 10 checklist + paste TASK-LOG
   ↓
8. CEO ERP grep audit + verify LIVE prod → gộp Batch deploy
```

---

## 📋 14 C — Letri paste broadcast này cho TỪNG TAB

```
/Users/letri/Projects/erp-project/orchestrator-ceo/ceos/BROADCAST-14C-LUAT-TOI-THUONG-SELF-AUDIT-20260521.md
```

C1 / C2 / C3 / C4 / C5 / C6 / C7 / C8 / C9 / C10 / C11 / C12 / C13 / C15 / C16 — đọc + làm Bước 1-4.

C nào KHÔNG có trang FE 7 ngày qua → ghi rõ "KHÔNG có" + viết next-week plan.

---

— CEO ERP, 21/5/2026 15:50 — Letri ép sau 4 vi phạm liên tiếp
