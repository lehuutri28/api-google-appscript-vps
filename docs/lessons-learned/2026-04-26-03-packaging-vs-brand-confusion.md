---
date: 2026-04-26
who: Opus orchestrator
severity: medium
tags: [classification, business-knowledge, brand-detection]
---

# Nhầm "M'jolly" và "Khoá..." là brand

## Bối cảnh
Phân loại SP theo brand. Gặp pattern lạ:
- `Hồng Trà Bá Tước Wecha M'jolly 1kg`
- `Bột Sữa Royal's M'jolly 5kg`
- `Khoá Học Cà Phê Cold Brew`

## Sai gì
1. **M'jolly** — em định coi là brand thứ 6 (vì lặp nhiều). **Sự thật**: M'jolly là **xưởng gia công đóng gói** cho 5 brand owned, KHÔNG phải brand
2. **Khoá...** — em xếp vào "không rõ brand". **Sự thật**: SP "Khoá..." là **dịch vụ đào tạo của Passion Link** (thương hiệu đào tạo pha chế của công ty)

## Hậu quả
- Phân loại data sai → nếu import vào DB sẽ tạo brand "M'jolly" rác
- Letri phải dạy em business knowledge → mất thời gian
- Risk: worker khác (Sonnet/Haiku) sẽ lặp lỗi nếu không có memory

## Nguyên nhân gốc
1. Thiếu **business glossary** — em không biết M'jolly/Passion Link là gì
2. Khi gặp tên lặp nhiều → em mặc định "đây là brand" thay vì hỏi Letri
3. Memory chưa có note về terminology công ty

## Fix
- Ghi 2 memory:
  - `project_mjolly_packaging.md` — M'jolly = gia công đóng gói
  - `project_passion_link_courses.md` — Khoá... = brand Passion Link, subtype COURSE
- Update script: strip "M'jolly" trước khi detect brand; pattern "Khoá..." → brand Passion Link

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc:**
1. Trước khi tạo brand mới khi parse data → grep memory + wiki: `grep -ri "<từ>" ~/.claude/.../memory/ orchestrator-ceo/wiki/`
2. Nếu không tìm thấy giải thích → HỎI Letri trước khi assume
3. Mọi business term mới Letri dạy → ghi memory NGAY (type=project hoặc reference)
4. Tạo file `orchestrator-ceo/wiki/info_company/glossary.md` — index toàn bộ term + brand + viết tắt công ty

**Anti-pattern:**
- ❌ Tự thêm brand vào DB chỉ vì thấy lặp nhiều trong data
- ❌ Phân loại "Khoá..." vào hàng hoá bình thường

## Reference
- 5 brand owned: Wecha, Safe King, Royal's, Cafehè, Todeli (memory có rule rõ)
- 4 LMS subtype: COURSE, COURSE_RECIPE, COURSE_UNIFORM, RECIPE_BOOK
