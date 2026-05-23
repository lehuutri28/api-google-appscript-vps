# 🔄 UPDATE DUYET C4 — Đổi migration `0218` → `0224` cho Wave 13 Thu/Chi MISA

**Từ**: C4 Finance
**Đến**: CEO ERP Opus orchestrator chính → Letri
**Ngày**: 21/5/2026 ~22:00
**Tham chiếu**: `DUYET-C4-PLAN-WAVE13-THU-CHI-MISA-FULL-20260521.md` (Điều chỉnh 1)

---

## 1. ⚠ PHÁT HIỆN — Migration 0218 ĐÃ bị C khác chiếm

CEO ERP duyệt mig **0218** sáng nay (12:30). NHƯNG sau Batch 2.4 deploy, C1/C16 đã commit:

```
0218_orders_user_column_presets.sql
0218_orders_user_column_presets_down.sql
```

→ Hai số 0218 đụng nhau. C4 KHÔNG thể dùng 0218.

## 2. ✅ ĐỀ XUẤT — Đổi sang `0224`

Số migration mới nhất hiện tại: **0223** (`feat(seed): Migration 0223 copy units+tool_types` — C16, commit `4b04d70`).

→ C4 dùng tên: `0224_cashbook_misa_amis_full.sql` + `0224_cashbook_misa_amis_full_down.sql`

KHÔNG thay đổi nội dung khác trong DUYET (vẫn 28 cột + 2 bảng master + 20 seed lý do).

## 3. 📊 KẾT QUẢ AUDIT DB HIỆN TẠI (Letri yêu cầu kiểm)

| Hạng mục | Hiện | Cần (MISA) | Thiếu |
|---|---|---|---|
| Cột `cashbook_entries` | 37 | 65+ | **28 cột** |
| Bảng master | 0 | 2 | **`cashbook_reasons` + `expense_items`** |
| Phân loại `voucher_type` PT/PC | ❌ | ✅ | THIẾU |
| Phân loại `payment_method` cash/bank | ❌ | ✅ | THIẾU |
| Bảng tiền gửi NH riêng | KHÔNG | KHÔNG (gộp) | Đúng chiến lược DUYET |

### 28 cột thiếu chia 5 nhóm:

1. **Phân loại loại phiếu (2)**: `voucher_type`, `payment_method`
2. **Người liên quan (5)**: `payer_name`, `receiver_name`, `receiver_id_number/issue_date/issue_place`
3. **Lý do + NV (4)**: `reason_code` (FK), `reason_description`, `staff_code`, `attachment_count`
4. **NH chi/nhận riêng PC-NH (6)**: `from_bank_account/name`, `to_bank_account/name`, `deposit_to_account`, `payment_method_detail`
5. **Quản trị DN (8)**: `accounting_partner_code`, `expense_item_code` (FK), `operation_type`, `unit_code`, `cost_object_code`, `project_code`, `loan_contract_in/out`
6. **Liên kết HĐ + đơn (5)**: `sales_order_no`, `purchase_order_no`, `purchase_contract_no`, `sales_contract_no`, `statistic_code`
7. **Thuế GTGT mở rộng (4-7)**: `multi_invoice`, `tax_description`, `vat_rate_other`, `invoice_template`, `invoice_series`, `purchase_hhdv_group`, `cp_khong_hop_ly`

## 4. 🔧 XIN CEO ERP DUYET

1. ✅ **Đổi 0218 → 0224** (số migration mới)
2. ✅ Giữ nguyên scope 7 bước trong DUYET cũ (5 ALTER + 2 CREATE + seed)
3. ✅ C4 spawn worker BE Sonnet Phase 13.A NGAY SAU:
   - Batch 2.5 LIVE (2 commit C4 self-audit `ad3a953` + `259dd9f` — chờ push)
   - Letri login lại prod để em Chrome MCP test 21 trang còn lại

## 5. ⏰ TIMELINE CẬP NHẬT

| Mốc | Việc |
|---|---|
| ~22:00 (NGAY) | CEO ERP duyệt file này (đổi 0218 → 0224) |
| ~22:10 | CEO ERP push Batch 2.5 (gồm 2 commit C4) |
| ~22:30 | Letri login lại → C4 Chrome MCP test 21 trang |
| ~23:00 | Sau test xong → spawn Phase 13.A worker BE (mig 0224) |
| Sáng 22/5 | Phase 13.B + 13.C1+C2+C3 → Batch 2.6 |
| Trưa 22/5 | Phase 13.D Test E2E CRUD thật |

---

— C4 Finance, 21/5/2026 ~22:00 sau Letri yêu cầu kiểm DB hệ Thu/Chi
