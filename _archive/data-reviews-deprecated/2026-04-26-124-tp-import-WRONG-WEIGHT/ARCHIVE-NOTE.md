# ARCHIVED — 124 TP review SAI trọng lượng đóng gói

Archived: 2026-04-26 18:00
Reason: Letri 26/4 phát hiện em parse Excel sai — sinh tên SP "trà X 545kg / 120kg / 80kg..." mà thực tế trà chỉ đóng gói max 1kg/bì. Số lớn = TỔNG ĐỊNH LƯỢNG MẺ SẢN XUẤT, không phải đóng gói.

## Lesson liên quan
- `docs/lessons-learned/classification/2026-04-26-tea-package-weight-misparse.md`

## Memory rule mới (Claude session sau auto-load)
- `~/.claude/.../memory/project_tea_packaging_max_1kg.md`
- Trà max 1kg/bì — không exception
- Bột sữa max 1kg, chỉ Royal's 5kg exception
- Siro/cà phê max 1kg

## Khi nào re-do
Sau khi Letri:
- Verify cột "Quy cách đóng gói" trong Excel có content đúng không
- HOẶC quyết định bỏ trọng lượng khỏi tên SP, chỉ giữ {Tên} {Brand}

## File trong archive này (giữ làm history)
- README.md — danh sách 124 TP với tên SAI (để verify lần sau khi re-parse)
