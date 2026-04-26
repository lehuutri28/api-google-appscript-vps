# C9 UX AUDIT — Reports

> C9 = CEO UX AUDITOR (read-only, không code).
> Click test UI 3 viewport → ghi bug → giao CEO sở hữu module sửa.

---

## Cấu trúc thư mục

```
ux-audit/
├── README.md                     (file này)
├── REGISTRY.md                   (index tất cả audit — status + owner)
├── design-tokens-proposal.md     (token table đề xuất cho Letri duyệt)
├── <module>-audit-YYYYMMDD.md    (mỗi module 1 file audit)
└── screenshots/
    ├── baseline-letri/           (6 hình mẫu Letri đưa)
    ├── <module>/desktop-1920.png
    ├── <module>/ipad-768.png
    └── <module>/mobile-390.png
```

---

## Naming convention

**Audit ID**: `AUDIT-XX` (tuần tự)
**File audit**: `<module-slug>-audit-YYYYMMDD.md`

Ví dụ:
- `admin-users-audit-20260420.md`
- `admin-platforms-audit-20260420.md`

---

## Template audit (copy dùng cho mỗi module)

```markdown
# UX Audit: <module> — YYYY-MM-DD

**Audit ID**: AUDIT-XX
**Auditor**: C9 UX
**CEO owner**: C1/C2/C3/C4/C5/C7
**URL tested**: https://erp.wecha.vn/<path>
**Pages trong module**: N

---

## Viewport tested

| Viewport | Screenshot | Status |
|---|---|---|
| Desktop 1920×1080 | `screenshots/<mod>/desktop-1920.png` | ✅/❌ |
| iPad 768×1024 | `screenshots/<mod>/ipad-768.png` | ✅/❌ |
| Mobile 390×844 | `screenshots/<mod>/mobile-390.png` | ✅/❌ |

---

## Design consistency (vs hình mẫu Letri)

| Tiêu chí | Khớp | Ghi chú |
|---|---|---|
| Colors (glass gold/green) | ✅/❌ | |
| Typography (Be Vietnam Pro + Lexend) | ✅/❌ | |
| Spacing 4/8/12/16/24 | ✅/❌ | |
| Glassmorphism opacity 0.08-0.10 | ✅/❌ | |
| Backdrop-filter blur 24-28px | ✅/❌ | |
| Border rgba(255,255,255,0.22) | ✅/❌ | |

---

## Responsive

| Breakpoint | Không vỡ | Text đọc được | Modal full-screen | Table→Card |
|---|---|---|---|---|
| 1920 | ✅/❌ | ✅/❌ | N/A | N/A |
| 1440 | ✅/❌ | ✅/❌ | N/A | N/A |
| 1024 | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| 768 (iPad) | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |
| 390 (mobile) | ✅/❌ | ✅/❌ | ✅/❌ | ✅/❌ |

---

## A11y

| Tiêu chí | Kết quả |
|---|---|
| Contrast WCAG AA ≥ 4.5:1 | ✅/❌ |
| Keyboard navigation | ✅/❌ |
| Aria-label đủ | ✅/❌ |
| Focus indicator visible | ✅/❌ |
| Lighthouse a11y score | XX/100 |

---

## Bug UX tìm được

| # | Severity | Page | Bug mô tả | Screenshot | Giao CEO | Breakpoint |
|---|---|---|---|---|---|---|
| 1 | 🔴 Critical / 🟡 Medium / 🟢 Low | `/path` | Mô tả | `screenshots/bug-1.png` | C1/C2/... | 390 |

---

## Pass rate

- Design consistency: X/Y
- Responsive: X/Y
- A11y: X/Y
- **Overall**: ✅ PASS / ❌ FAIL

---

## Handoff

- [ ] Gửi bug list cho CEO owner
- [ ] CEO owner fix trong Y ngày
- [ ] C9 re-audit vòng 2

## Escalate

(Ghi nếu bug conflict, CEO không đồng ý sửa, hoặc cần Letri duyệt)
```

---

## Quy tắc C9 enforce

1. **Mỗi audit = 1 file .md + folder screenshots**
2. **Chrome MCP device emulation** để screenshot — không dùng tay
3. **KHÔNG sửa code** — chỉ ghi bug, giao CEO owner
4. **Tối đa 2 vòng re-audit** → escalate Letri nếu còn fail
5. **Update REGISTRY.md** sau mỗi audit

---

## Viewport chuẩn (locked)

| Device | Width | Height | User agent |
|---|---|---|---|
| Desktop | 1920 | 1080 | default |
| Desktop mid | 1440 | 900 | default |
| Laptop | 1024 | 768 | default |
| iPad | 768 | 1024 | iPad Pro |
| Mobile | 390 | 844 | iPhone 14 Pro |

---

> Khởi tạo: 2026-04-20 bởi C9 UX AUDITOR
