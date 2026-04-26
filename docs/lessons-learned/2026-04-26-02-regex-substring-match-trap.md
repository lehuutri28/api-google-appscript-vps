---
date: 2026-04-26
who: Opus orchestrator (Python script trong session)
severity: medium
tags: [regex, classification, brand-detection]
---

# Regex substring match → gom nhầm brand "Royaltea" vào "Royal's"

## Bối cảnh
Phân loại 831 dòng SP từ Excel `20260417 Danh_sach_hang_hoa_dich_vu Bo Sung_CLEAN.xlsx` theo brand. Dùng Python script với list brands `["Royal", "Wecha", ...]` rồi `if brand.lower() in name.lower()`.

## Sai gì
- "Royaltea" chứa substring "Royal" → 4 SP Royaltea (Olong Bốn Mùa/Than/Vải/Sakura) bị gom vào brand owned **Royal's** thay vì brand thương mại **Royaltea**
- Tương tự nguy cơ: "Bickford's" có thể trùng "Bickford", "SafeKing" vs "Safe King", ...

## Hậu quả
- Letri phát hiện ngay (4 dòng Royaltea) — tránh được leak data
- Số liệu phân loại sai → user trust giảm
- Phải rerun script với regex word boundary

## Nguyên nhân gốc
1. Dùng `substring in string` → không có word boundary
2. Không sort brands theo length DESC trước khi loop
3. Không có test case cho cặp dễ nhầm (Royal vs Royaltea, Safe King vs SafeKing)

## Fix
- Đổi sang `re.search(r"\bRoyaltea\b|...", name)` với `\b` word boundary
- Sort patterns: brand TRADE (dài hơn) match trước brand OWNED (ngắn hơn)
- Tách riêng `brand_trade_patterns` + `brand_owned_patterns`, loop trade trước

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc:**
1. Khi viết regex/match brand/category/SKU → BẮT BUỘC dùng word boundary `\b`
2. List patterns phải sort: dài hơn / specific hơn match TRƯỚC, ngắn / generic match SAU
3. Trước khi run trên full data → test với 5 cặp dễ nhầm:
   - Royal vs Royal's vs Royaltea vs Royal Tea
   - Safe King vs SafeKing
   - Cafehè vs Cafe vs Cafê
   - Hướng Đi vs Huong Di
4. Output script PHẢI in `len(matches)` và verify == expected count

**Hook đề xuất:**
- Khi commit script Python phân loại → CI run mini test case (regex_test.py) trước

## Reference
- Memory: `~/.claude/.../memory/project_mjolly_packaging.md` (cùng pattern lỗi với M'jolly)
- Folder: `orchestrator-ceo/erp_code_rules/excel-17-04-by-brand/` (output sau fix)
