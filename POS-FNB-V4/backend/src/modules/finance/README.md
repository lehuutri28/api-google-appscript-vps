# Module: Finance

## Mục đích
Quản lý thu/chi, ví tiền, tài sản cố định cho hộ kinh doanh F&B.

## Sprint 1
Entity skeleton. Sprint 5 sẽ implement đầy đủ CRUD + báo cáo.

## Entities
- `apipos_finance_categories` — Danh mục thu/chi với cờ chịu thuế (31 categories seed)
- `apipos_finance_thuchi` — Phiếu thu/chi (FK category + wallet)
- `apipos_finance_wallets` — Ví tiền/tài khoản (7 wallets seed mặc định)
- `apipos_finance_assets` — Tài sản cố định, khấu hao TT 45/2013

## Business rule quan trọng
- Thu chịu thuế: EFFECTIVE = COALESCE(thuchi.chiu_thue_override, category.chiu_thue)
- Số dư ví = so_du_ban_dau + SUM(THU) - SUM(CHI) qua ví đó
- Chuyển tiền giữa ví: 2 phiếu CHI+THU cùng transfer_group_id
- Khấu hao TSCĐ: cron daily = (nguyen_gia - gia_tri_thanh_ly) / (so_nam × 365)

## Sprint 5 endpoints kế hoạch
- GET /v1/finance/wallets — list ví + số dư
- GET /v1/finance/income-summary — tóm tắt thu theo chịu thuế/không
- GET /v1/finance/expense-summary — tóm tắt chi theo nhóm
- POST /v1/finance/wallets/transfer — chuyển tiền giữa ví
