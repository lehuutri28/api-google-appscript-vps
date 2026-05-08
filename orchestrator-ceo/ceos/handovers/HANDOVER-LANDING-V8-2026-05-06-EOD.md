# HANDOVER — Landing v8 Passion Link · EOD 2026-05-06

> **Session trước hết token sau Wave 76.** File này cho session Opus tiếp theo paste vào để continue.

---

## ✅ ĐÃ XONG (Wave 1 → 76)

3 file landing master ở `claude/phache-website/integration/ui/mockup/`:
- `v8-tong-hop-cao-cap-552.html` (Cao Cấp 6.880k)
- `v8-tong-hop-chuyen-nghiep-553.html` (Chuyên Nghiệp 8.880k)
- `v8-tong-hop-thuong-hieu-635.html` (Thương Hiệu 25.000k)

**Latest commit**: `f0474a0` (Wave 76) — fix urgency thumbnail mobile aspect 9/16, max 240-280px (anh phản ánh "nhỏ quá làm sao mà xem").

**Gói share đồng đội (vừa tạo)**:
- Folder: `~/Desktop/landing-pagesweb-2026-05-06-1837/`
- ZIP: `~/Desktop/landing-pagesweb-2026-05-06-1837.zip` (~11MB)

**3 folder sync** đều cập nhật Wave 76:
- `~/Desktop/landing-preview/` (Netlify drop)
- `~/Desktop/landing-preview-share/` (share)
- `~/Desktop/upload-mat-bao/` (production rename: cao-cap.html / chuyen-nghiep.html / thuong-hieu.html)

---

## 📋 PENDING (theo thứ tự ưu tiên)

### P1 — Content
1. **6 món signature unique cho 552 + 635** (553 đã xong wave 64 — 553 là template, copy pattern)
2. **Compare table fix cho 552 + 635** (553 wave 65 đã đúng giá: CC 6.880k / CN 8.880k / TH 25.000k)
3. **YouTube intro URL cho 552 + 553** (635 đã có `07pucUJVXP4`) — anh cần gửi URL

### P2 — Dynamic
4. **Apps Script đọc Sheets MENU MASTER** → render menu/giảng viên dynamic. Chờ anh share Sheets ID.
5. **Form đăng ký push ERP** `customer-lms/enrollments` với payload `{name, phone, email, course, deposit, preferred_month, preferred_week, preferred_time, note}`.
6. **Lịch khai giảng API** (3 phase) — plan: `orchestrator-ceo/wiki/info_company/COHORT-API-INTEGRATION-PLAN.md`.

### P3 — Production
7. **Upload Mat Bao** subfolder `/public_html/landing-v8/` từ `~/Desktop/upload-mat-bao/`. Đã rename file + đổi path `image-background/`.

### P4 — Designer
8. ~20 ảnh món signature mới còn thiếu (designer team).

---

## ⚠️ ĐIỀU LỆ TỐI THƯỢNG anh đã chỉ trong session

1. **ẨN mã 552/553/635** khỏi text customer-facing. Chỉ giữ filename/JS/comment. Trước commit `grep -n "552\|553\|635" file.html` kiểm tra.
2. **Tên giảng viên đã chuẩn** — KHÔNG trùng:
   - Cô Vy = Lê Thoại Vy (1 người, không tách)
   - Thầy Đức Anh = Nhữ Mai Đức (1 người, đã xoá duplicate)
   - Lư Nguyễn Tuấn Đạt
   - Trần Thị Kim Anh
3. **Content thật phache.com.vn** — KHÔNG bịa. Path ảnh `/upload/images/` (KHÔNG `/upload/news/` → 404).
4. **Brand origin chuẩn**: Đài Loan / Nhật / Sri Lanka / Trung Quốc / HongKong / Olong. Cold Brew = Colombia/Kenya/Brazil. KHÔNG Phổ Nhĩ. KHÔNG Coconut/Apple/Orange Cold Brew.
5. **CTA header**: 2 card kích thước **bằng nhau** — "Hỏi tư vấn" Zalo OA + "Đăng ký Cọc 500k" funnel modal. Tagline "Trà sữa - Cà phê since 2009" xuống dòng.
6. **Lịch KHÔNG hardcode đợt** — dropdown Tháng/Tuần/Khung giờ + cọc 500k → NV gọi xếp lịch.
7. **YouTube embed error 153** → fallback `window.open(URL, '_blank')`. Aspect 9/16 cho Shorts. Wave 76 chốt: urgency-thumb 240-280px / warning 100-140px mobile.
8. **Cảnh báo video "đừng học mạng"** (`75XllRMoLfg`) — KHÔNG attribute tên thầy cụ thể (anh đã yêu cầu bỏ "thầy Lê Hữu Trí").

---

## 🎬 Video YouTube đã wire

| Vị trí | Video ID |
|---|---|
| Brand intro 635 | 07pucUJVXP4 |
| Testimonials Shorts (3) | 3oRbzPrnAHo, Kmy8nFvOttQ, du0R53OU-1Y |
| Khai trương Shorts (4) | lflZLKN01ZM, IBQ4zi1aink, vqBcf5yaoEE, Zqcr37R2j9k |
| Bí quyết chuyên gia (6) | ISmHk607ZTE, LnRdgAUGbeE, pfGiz59jZaY, qW16I736JT8, ZIvkTcz2CEg, m8uDryE1Bf0 |
| Cảnh báo "đừng học mạng" | 75XllRMoLfg |
| Urgency "kín chỗ" | 8CrXYnwhnpQ |

---

## 🚨 P0 — Anh nhắc rotate password (chưa xong)

5 leaked passwords cần rotate ngay (Ahachat/FB + 4 IG). KHÔNG paste rõ trong chat (memory `feedback_no_password_in_chat.md`).

---

## 📂 Files quan trọng

- Master HTML: `claude/phache-website/integration/ui/mockup/v8-tong-hop-*.html`
- Wiki info: `orchestrator-ceo/wiki/info_company/THONG-TIN-CONG-TY-VUA-AN-TOAN.md`
- Sales compare: `orchestrator-ceo/wiki/info_company/SO-SANH-3-KHOA-TONG-HOP.md`
- Cohort plan: `orchestrator-ceo/wiki/info_company/COHORT-API-INTEGRATION-PLAN.md`
- Memory landing: `~/.claude/projects/-Users-letri-Projects-erp-project/memory/project_landing_v8_passion_link.md`

---

**Session sau Opus**: đọc 3 file memory mới (`project_landing_v8_passion_link`, `feedback_landing_no_course_code_visible`, `feedback_landing_lich_linh_dong_no_hardcode`) + file này → có đủ context resume.
