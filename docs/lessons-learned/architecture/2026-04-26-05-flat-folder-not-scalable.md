---
date: 2026-04-26
who: Opus orchestrator
severity: high
tags: [architecture, scale, folder-structure, design]
---

# Đề xuất folder phẳng không nghĩ về scale

## Bối cảnh
C11 hỏi path để lưu file `feedback_n8n_node_pitfalls.md` (15 bug pattern n8n, 14 KB). Em đề xuất `docs/lessons-learned/2026-04-26-n8n-node-pitfalls.md` (folder phẳng).

## Sai gì
- Đề xuất 1 folder `docs/lessons-learned/` chứa MỌI loại lesson (n8n, security, deploy, classification, ui, db, ...) phẳng
- Không nghĩ: 1 năm sau có 100 file → README index dài 100 dòng → mỗi worker mở phí token
- Letri phát hiện ngay: "learn có nhiều thể loại lưu có một thể loại vậy đọc lại tốn token ko"

## Hậu quả
- Phải reorganize lại sau (em đang làm)
- Mất uy tín đề xuất kiến trúc
- Letri lo "ẩu vậy chết tao" — đúng

## Nguyên nhân gốc
- Tham nhanh, đề xuất folder mặc định không nghĩ tới năm sau
- Không tự hỏi "100 file thì sao"
- Không có rule "think about scale" trong checklist

## Fix
- Subfolder theo domain: `docs/lessons-learned/<n8n|security|deploy|...>/YYYY-MM-DD-NN-<slug>.md`
- README root rút gọn ≤ 10 dòng, chỉ link subfolder
- Mỗi subfolder có README riêng index file của domain
- Move 4 lesson hôm nay vào đúng subfolder

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc — TRƯỚC KHI ĐỀ XUẤT cấu trúc folder/file:**

1. "**Có bao nhiêu file trong 1 năm?**" >20 → cần subfolder
2. "**Worker AI mỗi lần đọc tốn bao nhiêu token?**" Index >30 dòng = phí
3. "**Khi project gấp 10 lần còn dùng được?**" Không → redesign NGAY

**Anti-pattern CẤM:**
- ❌ "Để 1 folder cho đơn giản, sau tính" — sau tính = không bao giờ tính
- ❌ README index >30 dòng
- ❌ File không có pattern naming (random) — grep không ra

**Pattern đúng:**
- ✅ Subfolder theo dimension chính (domain/date/team)
- ✅ Date prefix YYYY-MM-DD trong file
- ✅ README root chỉ link
- ✅ Pattern collection (>5 cùng domain) → `_PATTERNS-<domain>.md`

## Reference
- Memory: `feedback_think_about_scale_before_design.md`
- INFORMATION-ARCHITECTURE.md Section H sẽ update
- Letri quote: "ghi kỹ năng nghĩ này vào đi chứ mày làm ẩu vậy chết tao"
