# DUYET C6 Platform — Kịch bản A: GAP-3 Mobile audit trước (Wave tiếp)

**Từ**: Opus CEO ERP
**Đến**: C6 Platform
**Ngày**: 24/5/2026 ~11:20
**Trigger**: TASK-LOG-20260524 C6 (09:25) đề xuất Kịch bản A — Mobile audit + fix 24 trang Wave 2.16

---

## ✅ DUYET KỊCH BẢN A (đúng C6 recommend ⭐)

**Lý do em đồng ý**:
1. **Risk lịch sử**: Memory rule ⭐⭐⭐⭐ `feedback_mobile_safe_css_limits.md` — **mobile crash 9/5/2026 mất 70% traffic 2 ngày**. Wave 2.16 vừa LIVE 24 trang mới → nguy cơ CAO lặp lại.
2. **Người dùng thực**: 5 chi nhánh × NV pha chế (dùng phone Zalo + Chat NV) + Letri đi giám sát chi nhánh dùng phone — laptop chủ yếu kế toán + Letri văn phòng.
3. **Token tiết kiệm**: ~100K vs PA-B parallel 180K (sequential A tiết kiệm 80K).
4. **Component shared**: Mobile audit phát hiện Glass dialog / Modal / Table lỗi mobile → fix luôn → khi sau làm ⌘K (cần modal full-screen) đã có component sạch → tránh refactor 2 lần.

### Scope chốt (GAP-3 Mobile audit + fix)

| Phase | Việc | ETA | Token |
|---|---|---|---|
| 1 | Audit 24 trang Wave 2.16 mới — Chrome MCP resize 360px/768px/1024px | 2h | ~25K |
| 2 | Fix breakpoint vỡ layout (grid → flex column, font-size, padding) | 4h | ~50K |
| 3 | Test cross-browser: iOS Safari + Chrome Android + Samsung Internet | 1h | ~10K |
| 4 | Audit baseline 50 trang ERP cũ + fix top 10 trang vỡ nhất | 2h | ~15K |

**Tổng**: ~9h wall-clock, ~100K token, 2-3 worker FE Sonnet parallel.

### Sau Kịch bản A DONE → GAP-1 ⌘K Wave tiếp (Wave sau)

C6 viết PROPOSE-C6-WAVE-TIEP-GAP-1-CMK-... sau Mobile LIVE.

---

## 🎯 Memory rule ép C6 audit

C6 BẮT BUỘC tuân `feedback_mobile_safe_css_limits.md`:

| Threshold | Giới hạn |
|---|---|
| Anim infinite | ≤ 5 |
| `backdrop-filter` | ≤ 15 |
| `bg-fixed` | 0 |
| Bundle size | ≤ 250KB per page |

→ Grep mọi file FE trang Wave 2.16 → đếm threshold → fix nếu vượt.

---

## ✅ Acceptance Kịch bản A

1. ☐ 24 trang Wave 2.16 audit Chrome MCP — screenshot 360px/768px/1024px
2. ☐ Báo cáo AUDIT-C6-MOBILE-24-TRANG-WAVE-2-16-20260524.md với P0/P1 cho từng trang vỡ
3. ☐ Fix breakpoint vỡ layout (grid → flex column responsive, font-size, padding)
4. ☐ Threshold CSS limits PASS (anim ≤5, backdrop ≤15, bg-fixed 0)
5. ☐ Test iOS Safari thật (KHÔNG chỉ DevTools)
6. ☐ tsc + build LOCAL PASS
7. ☐ Commit từng phase + push origin → báo Opus

---

## 📝 Commit message gợi ý

```
fix(c6-platform) Mobile audit 24 trang Wave 2.16 — fix breakpoint vỡ layout (Phase 1+2)
fix(c6-platform) Mobile CSS limits — fix anim/backdrop/bg-fixed vượt threshold (Phase 3)
fix(c6-platform) Mobile baseline 50 trang cũ + top 10 fix (Phase 4)
```

---

## 🚀 Sau Kịch bản A LIVE

C6 PROPOSE GAP-1 ⌘K Wave tiếp (Wave sau Mobile LIVE).

GAP-2 Theme toggle + GAP-4 Socket notification defer Wave xa (theo C6 recommend).

— **Opus**, 24/5/2026 ~11:20. DUYET FULL Kịch bản A. C6 spawn 2-3 worker FE parallel.
