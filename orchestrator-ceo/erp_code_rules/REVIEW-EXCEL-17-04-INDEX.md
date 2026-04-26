# 📋 Index Excel 17/4 — phân theo brand (rev 3)

> Nguồn: `Data_product/name_product_erp/20260417 Danh_sach_hang_hoa_dich_vu Bo Sung_CLEAN.xlsx`
> Tổng dòng data: **831**
> Cập nhật: 2026-04-26

## 🐛 Bug đã fix qua các rev

- **Rev 2**: Royaltea bị gom nhầm vào Royal's → fix bằng word boundary + ưu tiên match Royaltea trước
- **Rev 3**: M'jolly bị coi là brand → fix bằng strip M'jolly trước khi detect brand (M'jolly là gia công đóng gói, không phải brand)

## 📊 Phân loại

- 🏭 Tự SX: **44** dòng / 4 brand
- 🛒 Thương mại: **43** dòng / 9 brand
- ❓ Chưa rõ brand: **744** dòng / 2 nhóm VTHH

## 🏭 Brand Tự SX

| Brand | Dòng | File |
|---|---|---|
| Wecha | 31 | [excel-17-04-by-brand/SX-Wecha.md](excel-17-04-by-brand/SX-Wecha.md) |
| Safe King | 9 | [excel-17-04-by-brand/SX-Safe-King.md](excel-17-04-by-brand/SX-Safe-King.md) |
| Todeli | 3 | [excel-17-04-by-brand/SX-Todeli.md](excel-17-04-by-brand/SX-Todeli.md) |
| Royal's | 1 | [excel-17-04-by-brand/SX-Royals.md](excel-17-04-by-brand/SX-Royals.md) |

## 🛒 Brand Thương mại

| Brand | Dòng | File |
|---|---|---|
| 3Q | 15 | [excel-17-04-by-brand/TM-3Q.md](excel-17-04-by-brand/TM-3Q.md) |
| GTP | 12 | [excel-17-04-by-brand/TM-GTP.md](excel-17-04-by-brand/TM-GTP.md) |
| Royaltea | 4 | [excel-17-04-by-brand/TM-Royaltea.md](excel-17-04-by-brand/TM-Royaltea.md) |
| Torani | 4 | [excel-17-04-by-brand/TM-Torani.md](excel-17-04-by-brand/TM-Torani.md) |
| Maulin | 3 | [excel-17-04-by-brand/TM-Maulin.md](excel-17-04-by-brand/TM-Maulin.md) |
| Anchor | 2 | [excel-17-04-by-brand/TM-Anchor.md](excel-17-04-by-brand/TM-Anchor.md) |
| Berrino | 1 | [excel-17-04-by-brand/TM-Berrino.md](excel-17-04-by-brand/TM-Berrino.md) |
| Osterberg | 1 | [excel-17-04-by-brand/TM-Osterberg.md](excel-17-04-by-brand/TM-Osterberg.md) |
| Bickford | 1 | [excel-17-04-by-brand/TM-Bickford.md](excel-17-04-by-brand/TM-Bickford.md) |

## ❓ Chưa rõ brand — chia theo Nhóm VTHH (2 nhóm)

> Letri review để bổ sung brand hoặc xác nhận "không brand" (nguyên liệu thô / dụng cụ)

| Nhóm VTHH | Dòng | File |
|---|---|---|
| TP | 386 | [excel-17-04-by-brand/UNK-by-nhom/TP.md](excel-17-04-by-brand/UNK-by-nhom/TP.md) |
| HH | 358 | [excel-17-04-by-brand/UNK-by-nhom/HH.md](excel-17-04-by-brand/UNK-by-nhom/HH.md) |
