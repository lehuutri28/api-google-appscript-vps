---
date: 2026-04-26
who: Opus orchestrator
severity: low
tags: [reporting, format]
---

# Báo cáo % mà không có công thức tính

## Bối cảnh
File GAP_ANALYSIS rev 1 viết: "Hệ thống đang đạt **16% chuẩn**, lệch nặng **45%**".

## Sai gì
- Viết con số % nhưng không ghi: 16% = bao nhiêu / bao nhiêu, dựa trên gì
- Letri yêu cầu phải có công thức hoặc bỏ % đi, dùng từ "đa số khớp" / "lệch một số phần"

## Hậu quả
- Người đọc không kiểm tra được con số đúng/sai
- Letri phải hỏi lại + yêu cầu rev 2

## Nguyên nhân gốc
- Em làm ra % để báo cáo "có vẻ chuyên nghiệp" mà không dừng lại nghĩ: số này LÀM SAO RA?
- Lazy reporting

## Fix
- Rev 2: bỏ % toàn bộ, chỉ ghi định lượng cụ thể "7/38 hạng mục khớp" + định tính "đa số khớp ở X, lệch ở Y"

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc:**
1. Mọi % trong báo cáo PHẢI có công thức trong hoặc kế bên: vd "16/38 = 42%"
2. Nếu không thể tính được công thức rõ ràng → DÙNG TỪ ĐỊNH TÍNH thay %
3. Từ định tính chuẩn: "đa số khớp", "lệch một số phần", "phần lớn còn thiếu", "vài chỗ cần fix"

**Đã có trong CLAUDE.md v3:**
- Rule 16-claude-behavior section "Output format": "Báo cáo có % phải có công thức tính (vd: 16/38 = 42%)"

## Reference
- Letri feedback: 2026-04-26 chat session reorg
