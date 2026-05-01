# Module: Tax

## Mục đích
Tính thuế hộ kinh doanh theo NĐ 141/2026 + TT 40/2021.

## Sprint 1
Chỉ có entity skeleton + stub controller. Tất cả trả 501.

## Sprint 2 (sẽ implement)
- Engine tính thuế Cách 1 (% DT) + Cách 2 (% LN)
- 5 nhóm ngành với tỷ lệ riêng
- 4 mốc cảnh báo NĐ 141
- Cảnh báo sớm khi DT đạt 80% ngưỡng
- Multi-industry: tách DT nhiều nhóm

## Entities
- `apipos_tax_industry_groups` — 5 nhóm TT 40 (seed)
- `apipos_tax_config` — Key-value cấu hình mốc thuế (seed)
- `apipos_tax_thresholds` — 4 mốc cảnh báo (seed)
- `apipos_tax_calc_history` — Lịch sử tính thuế
- `apipos_tax_alerts` — Cảnh báo gửi đến khách

## Business rule
- Mốc 1: DT < 1 tỷ → miễn hoàn toàn
- Mốc 2: 1-3 tỷ → GTGT 3% + TNCN 1.5% (phần vượt 1 tỷ)
- Mốc 3: 3-50 tỷ → bắt buộc Cách 2 (LN × 20%)
- Mốc 4: > 50 tỷ → tạm nộp theo tháng
- DT 3 tỷ tròn → vẫn Mốc 2 (max=3.000.000.000)
