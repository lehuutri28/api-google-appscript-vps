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
