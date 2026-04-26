---
date: 2026-04-26
who: Opus orchestrator (Python script)
severity: high
tags: [classification, parse-excel, business-knowledge, tea-package, import-stop]
---

# Parse Excel sai — sinh tên SP trà với trọng lượng tồn (5-545kg) thay vì quy cách đóng gói

## Bối cảnh
Sinh 124 TP từ Excel `cong_thuc_san_xuat.xlsx` để import vào DB. Rule tên: `{Tên TP} {Brand} {Trọng lượng}`. Em parse cột Excel cho ra tên kiểu:
- `Olong hoa hồng túi lọc Wecha 545kg`
- `Lục trà hoa nhài Wecha 80kg`
- `Hồng trà bá tước Wecha 120kg`

## Sai gì
Letri báo: **"không có bì trà nào đóng gói trên 1kg hết"**.

Số lớn (5kg, 10kg, 80kg, 545kg) là **tổng định lượng tồn / tổng nguyên liệu** trong sheet công thức, KHÔNG phải trọng lượng đóng gói.

→ Hầu như TẤT CẢ 124 TP có tên sai → KHÔNG import được.

## Hậu quả
- DỪNG import 124 TP (đã chuẩn bị từ tối qua, chờ sếp OK)
- Phải re-parse Excel với logic mới
- Letri phải dạy business knowledge: quy cách đóng gói trà max 1kg

## Nguyên nhân gốc
1. **Thiếu business knowledge**: em không biết trà đóng gói max 1kg
2. **Parse Excel sai cột**: lấy cột "tổng định lượng SX" tưởng là "quy cách đóng gói"
3. **Không sanity check**: 545kg cho 1 bì trà → bất hợp lý mà em vẫn sinh tên
4. **Không hỏi Letri**: trước khi sinh 124 tên kèm trọng lượng, đáng ra phải show 5 mẫu hỏi format đúng

## Fix
- Ghi memory `project_tea_packaging_max_1kg.md` (đã làm)
- DỪNG import 124 TP
- Đợi Letri xác nhận quy cách đóng gói chuẩn
- Re-parse Excel với:
  - Cột "Quy cách đóng gói" (nếu có) thay vì "tổng định lượng"
  - Sanity check: nếu trọng lượng > 1kg cho trà/bột/siro → STOP, hỏi
  - Nếu Excel không có quy cách → bỏ trọng lượng khỏi tên SP, chỉ giữ "Tên + Brand"

## CÁCH TRÁNH LẶP

**Quy tắc bắt buộc khi parse data domain F&B:**

1. **Sanity check số liệu trước khi sinh:**
   - Trọng lượng đóng gói trà: **0 < x ≤ 1kg**, nếu vượt → STOP
   - Trọng lượng siro/bột: **0 < x ≤ 5kg**, nếu vượt → STOP
   - Số lượng SP: > 1000 trong 1 lần import → confirm

2. **Show 5 mẫu trước khi sinh hàng loạt:**
   - Trước khi sinh 124 row, sinh 5 mẫu đầu show Letri
   - Hỏi: "format này đúng không sếp?"
   - Letri OK → sinh full

3. **Phân biệt rõ:**
   - "Tổng định lượng" (kg trong sheet công thức) vs
   - "Quy cách đóng gói" (kg/bì để bán) vs
   - "Trọng lượng tồn kho" (kg hiện có)

4. **Hook đề xuất:** `.claude/hooks/data-import/01-sanity-check-weight.sh` — chặn import nếu tên SP có pattern `<5+ chữ số>kg` cho trà/bột/siro

5. **Memory rule mới:** mỗi domain F&B phải có business glossary trước khi parse:
   - Tea packaging max 1kg
   - Syrup packaging max 5kg
   - Coffee bean max 1kg
   - Topping max 2kg

## Reference
- Memory: `~/.claude/.../memory/project_tea_packaging_max_1kg.md`
- File SQL chờ re-generate: `/tmp/import-tp-final.sql` (hiện tại bị sai)
- Excel gốc: `orchestrator-ceo/wiki/info_company/cong_thuc_san_xuat.xlsx`
- File review (sai trọng lượng): `docs/data-reviews/2026-04-26-124-tp-import/README.md`
- Lesson liên quan #02 (regex Royaltea), #03 (M'jolly/Khoá brand confusion)

---

## UPDATE 26/4 — Letri bổ sung 2 quy tắc

1. **Bột sữa cũng max 1kg** — chỉ **Royal's 5kg** là exception
2. **Tổng định lượng = theo MẺ SẢN XUẤT**, không phải đóng gói (confirmed)
3. KHÔNG có bao bì nào chứa số lượng đó

→ Update sanity check:
- Trà ≤ 1kg
- Bột sữa Royal's ≤ 5kg
- Bột sữa khác ≤ 1kg
- Siro ≤ 1kg (cần verify Letri thêm)
