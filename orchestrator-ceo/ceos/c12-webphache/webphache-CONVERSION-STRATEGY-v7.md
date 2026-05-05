# Conversion Strategy v7 — Landing page khoá học phache.com.vn

**Date**: 2026-05-04
**Author**: CEO Phache (c12-webphache, dispatched by Opus)
**Áp dụng**: 45 khoá học, template chính là khoá Trà Sữa Trân Châu Trà Thái (ID 34, 8.88M tier Chuyên Nghiệp)
**Visual direction LOCKED**: Hướng 5 Hybrid (Quiet Luxury hero + Premium F&B Vietnam ảnh/testimonial + Modern Tech interaction)

---

## 1. Persona target chính

**"Anh Tùng" 30-40 tuổi**
- Văn phòng/chuyên viên, vốn tích lũy 100-200tr
- Muốn nghỉ làm mở quán riêng nhưng SỢ THẤT BẠI (70% quán đóng <1 năm)
- Lo: học xong có làm được không? thầy có thật không? lỡ học rồi không mở được mất 9tr?
- Quyết định: 60% social proof + 30% trust giảng viên + 10% giá

**Persona phụ**: Sinh viên/người trẻ vốn <30M (target khoá Mini 1.9M-3M), Chủ chuỗi vốn 200M+ (target Flagship 30M-69M).

---

## 2. Conversion Funnel — 7 phase (chuẩn)

| Phase | Time | Mục tiêu psy | Vũ khí | Section UI |
|---|---|---|---|---|
| **1. Hero** | 0-3s | Pattern Interrupt + Identity Mirror | Hook A: "Bạn đã sẵn sàng nghỉ làm văn phòng để mở quán?" + video full-bleed 100vh thầy + lớp + món | Hero cinematic 100vh |
| **2. Authority strip** | 3-10s | Trust signal nhanh | Marquee 8-12 logo brand alumni Royaltea/Gutea/Ilacha/Jolly Minh/Heekcaa/Tocotoco/Ding Tea... + dòng "3000+ quán đã mở" | Strip horizontal scroll dưới hero |
| **3. Curiosity** | 10-30s | FOMO + concrete numbers | Bento 115 trà / 96 trà sữa / 39 shake count-up + "Tại sao Passion Link?" 3 lý do | Bento 3 cột |
| **4. Authority sâu** | 30-60s | Trust giảng viên | Portrait cinematic Thầy Trí 16:9 + quote chữ ký SVG + 4 stat (14 năm / 3000+ quán / CEO Vua An Toàn / Top 1 Đài Loan) | Instructor section full-width |
| **5. Curriculum + Preview** | 1-2 phút | Show don't tell | Video preview buổi 1 FREE click play inline + 6 món signature thumbnail video | Curriculum vertical timeline |
| **6. Social proof sâu** | 2-3 phút | Reciprocity | 3 testimonial video carousel (Royaltea/Jolly/Kayla) + bảng "trước/sau" doanh thu | Testimonial carousel |
| **7. Decision** | 3-4 phút | Scarcity + Urgency + Risk Reversal | 4 gói pricing Stripe-style + countdown + refund banner "Hoàn 100% nếu không hài lòng" + cohort slot bar | Pricing comparison + sticky buy-box |

---

## 3. 10 Psychology Triggers — gài vào funnel

1. **Identity Mirror** — Hook A "Bạn cũng muốn nghỉ làm văn phòng..."
2. **Authority** — thầy 14 năm + CEO Vua An Toàn + tên thật + signature SVG
3. **Social Proof** — 3000+ quán + 3 testimonial video + marquee logo brand
4. **Scarcity** — Còn 3/12 chỗ đợt 15/05 (chip đỏ pulse)
5. **Urgency** — Countdown dd:hh:mm:ss đến khai giảng
6. **Risk Reversal** — Hoàn cọc 500k 100% nếu không hài lòng (banner gradient)
7. **Concrete Numbers** — 115 trà / 96 trà sữa / 39 shake / 26 món signature (KHÔNG generic "nhiều")
8. **Loss Aversion** — Banner mới: "Mỗi tháng chậm mở quán = mất 15-20tr lương văn phòng phí"
9. **Reciprocity** — Buổi 1 FREE preview video click xem ngay
10. **Endowment** — Section mới: "Sau khoá bạn sẽ là chủ quán có 26 món signature thương hiệu riêng"

---

## 4. Visual Direction — Hướng 5 Hybrid

### 4a. Hero — Quiet Luxury (Aesop / Apple Vision Pro)
- **Full-bleed 100vh** video YouTube lite-loader (KHÔNG split 2 cột)
- Background overlay: gradient từ trong suốt → cream-90% bottom 30%
- H1 typography: Lexend, clamp(56px, 9vw, 120px), font-weight 800, letter-spacing -0.04em, line-height 0.9
- KHÔNG glow / mesh gradient / glassmorphism
- Whitespace x2 (padding hero 120px → 240px)
- 1 chip badge floating top-left "🏆 14 NĂM · 3000+ QUÁN" minimal border 1px
- 1 CTA primary forest green + 1 CTA ghost outline trắng
- Floating micro: scroll indicator chấm trắng pulse bottom-center

### 4b. Ảnh & Testimonial — Premium F&B Vietnam (Highland Coffee / The Coffee House)
- Brush stroke handwriting font cho keyword "Passion Link" / "thầy Trí" / brand quán → dùng font Google "Caveat" hoặc "Dancing Script" weight 600
- Pattern lá trà SVG decorative góc section (opacity 0.06)
- Testimonial card có "stamp" vintage seal SVG góc trên phải (giả con dấu mộc đỏ "ĐÃ CHỨNG NHẬN")
- Texture giấy/cardboard background subtle SVG noise
- Avatar testimonial dùng ảnh portrait thật (anh sẽ cấp sau, em dùng gradient initials trước)

### 4c. Interaction & Micro — Modern Tech (Stripe / Linear) — GIỮ TỪ V6
- Sticky buy-box glass float right desktop
- Cohort cards với slot bar gradient progress
- Discount badge gold
- Countdown JS dd:hh:mm:ss
- Magnetic CTA hover
- Cursor follow blob
- Scroll progress bar top
- Marquee infinite scroll
- Testimonial carousel auto-rotate
- Sticky CTA bar bottom

### 4d. Color palette FINAL
```
LOCKED — KHÔNG đổi:
--bg-base: #F4F0E5      (cream warm)
--primary: #3D6B3D      (forest green muted)
--logo-green: #1FA84B   (xanh logo tươi accent)
--gold: #B8943F         (gold subtle)
--surface: #FFFFFF
--on-surface: #1F2419

THÊM cho v7 Hybrid:
--seal-red: #8B2E2E     (con dấu mộc vintage)
--paper-tint: #FAF6E8   (giấy nhẹ hơn cream)
--ink-black: #1A1F18    (đen mực — cho handwriting font)
```

### 4e. Typography FINAL
```
--font-main: 'Be Vietnam Pro' (body text)
--font-display: 'Lexend' (heading + số lớn)
--font-handwriting: 'Caveat' weight 600 (keyword brush stroke — THÊM cho v7)
```

---

## 5. Section order chuẩn theo 7-phase funnel

1. Hero cinematic 100vh + Hook A + 2 CTA
2. ⭐ Authority strip marquee logo brand (NEW v7)
3. Bento 115/96/39 + 3 lý do chọn Passion Link
4. ⭐ Loss aversion banner "Mỗi tháng chậm = mất 15-20tr" (NEW v7)
5. Instructor cinematic section (Thầy Trí portrait + quote chữ ký + 4 stat)
6. Curriculum vertical timeline (Phần 1 FREE preview video inline)
7. 6 món signature grid với video thumbnail
8. ⭐ Bảng "trước/sau" doanh thu học viên (NEW v7) — 3 case Royaltea / Gutea / Jolly
9. Testimonial carousel auto-rotate (3 testimonial)
10. ⭐ Endowment banner "Sau khoá bạn sẽ là chủ quán có 26 món signature riêng" (NEW v7)
11. Pricing 4 gói Stripe-style + chip discount gold
12. Cohort slot bar + countdown
13. Refund banner full-width
14. Q&A 5 FAQ
15. 26 món signature grid (full)
16. 4 chi nhánh
17. Khoá liên quan
18. Final CTA full-width gradient
19. Footer
20. Sticky buy-box + sticky CTA mobile + FAB chatbot

---

## 6. Copy text mới — gài trigger psychology

### Hero
- **Hook A (H1)**: "Bạn đã sẵn sàng nghỉ làm văn phòng để **mở quán trà sữa của riêng mình?**"
- **Sub**: "14 năm — 3000+ chủ quán đã chọn Passion Link. Khoá 8.88M dạy 26 món signature từ thầy Lê Hữu Trí — CEO Vua An Toàn."
- **CTA primary**: "Đăng ký giữ chỗ — Cọc 500k"
- **CTA ghost**: "Xem video lớp học 30s →"

### Authority strip dưới hero
- "Đã có **3000+ quán mở thành công** từ Passion Link" + marquee logo

### Loss aversion banner
- "💸 **Mỗi tháng chậm mở quán = thêm 15-20tr lương văn phòng phí.** Học 5 buổi giờ → mở quán trong 30 ngày."

### Instructor quote (Thầy Trí)
- "**14 năm tôi tin một điều: ai cũng có thể mở quán — nếu được dạy đúng cách.**" — Thầy Lê Hữu Trí, CEO Vua An Toàn

### Endowment banner
- "🏆 **Sau khoá này, bạn sẽ là chủ quán có 26 món signature thương hiệu riêng** — không sao chép ai, không phụ thuộc supplier nào."

### Final CTA
- "Đừng để 1 năm nữa rồi vẫn ngồi văn phòng tiếc nuối."
- "**Đợt 15/05 chỉ còn 3 chỗ.** Cọc 500k — cam kết hoàn 100% nếu không hài lòng."

---

## 7. Roadmap apply 45 khoá

1. **Khoá 8.88M Trà Sữa Trân Châu Trà Thái (ID 34)** — template v7 chính ⭐
2. Sau khi v7 OK → áp template cho 27 khoá còn lại đã có URL phache (custom phase 5+6 theo content khoá)
3. Wave E (17-23/6) build 19 khoá mới từ BIZ-002 + course_price.xlsx
4. Tổng 45 landing pages, mỗi cái dùng cùng template v7 nhưng:
   - Hook A đổi theo persona target từng khoá
   - Curriculum content riêng (crawl từ phache hoặc từ BIZ-002)
   - Số liệu 115/96/39 đổi theo khoá
   - Testimonial filter theo khoá nếu có

---

## 8. KPI track sau deploy

| Metric | v6 baseline | v7 target |
|---|---|---|
| Bounce rate | ~70% (web cũ) | < 30% |
| Time on page | ~45s | > 2 phút |
| Form submit rate | 5-10% | 25-40% |
| Submit → cọc 500k | 30-50% | 70-85% |
| Mobile Lighthouse | unknown | ≥ 95 |

---

## 9. TODO Letri cấp

- [ ] URL YouTube hero showreel 30-60s (có thể tận dụng video FB cũ Passion Link)
- [ ] URL YouTube preview buổi 1 (5-10 phút)
- [ ] 3 URL YouTube testimonial học viên Royaltea / Jolly / Gutea
- [ ] Ảnh portrait thật Thầy Trí (high-res, ngang 16:9)
- [ ] Số liệu thật doanh thu/chi nhánh từng brand alumni cho bảng trước/sau
- [ ] Logo SVG chính thức Passion Link (nếu có)

— c12-webphache | 2026-05-04 | Strategy v7 LOCKED Hướng 5 Hybrid
