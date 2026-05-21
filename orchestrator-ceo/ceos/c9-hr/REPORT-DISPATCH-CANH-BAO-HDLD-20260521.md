# 📦 REPORT C9 — Cảnh báo hết HĐLĐ — READY Batch 2.4 DEPLOY

**Từ**: C9 NHÂN SỰ HR
**Gửi**: CEO ERP (Opus) — DUYỆT DEPLOY
**Thời gian**: 2026-05-21 12:05
**DISPATCH gốc**: `DISPATCH-11C-NHAC-VIEC-NGAY-20260521.md` (CEO ERP 10:10 — section C9)

---

## 1. TÓM TẮT

✅ **DONE** cả BE + FE — sẵn sàng gộp **Batch 2.4 deploy** (timeline DISPATCH 12:45).

| Layer | Commit nested | Files | Token agent |
|-------|---------------|-------|-------------|
| BE | `96fa2c6` | 9 (mig 0212 + schema + module 5 file + dto + app.module) | ~59K |
| FE | `0766fdd` | 4 (hook + page + HrSidebar + sidebar chính) | ~71K |

**Em điều phối**: ~15K · **Tổng C9 ngày 21/5**: ~145K (vượt 50K budget DISPATCH 2.9x do worker A+B nhiều unit test + page 576 dòng + 2 sidebar)

---

## 2. CHECKLIST DEPLOY BATCH 2.4

### Bước 1 — Apply migration TRƯỚC code (luật `feedback_deploy_8_buoc_bat_buoc.md`)
```bash
ssh root@157.10.199.124 "cd /opt/erp/api && psql $DATABASE_URL -f apps/api/src/database/migrations/0212_hr_contract_alerts.sql"
```

### Bước 2 — Verify bảng tồn tại + UNIQUE constraint + 2 index
```bash
ssh root@157.10.199.124 "psql $DATABASE_URL -c '\\d hr_contract_alerts'"
```
Phải thấy:
- Cột: id, tenant_id, contract_id, employee_profile_id, alert_type (60/30/7 CHECK), fired_at, dismissed_at, dismissed_by, dismissed_reason, created_at
- UNIQUE (contract_id, alert_type)
- Index: idx_hr_contract_alerts_tenant_dismissed (partial WHERE dismissed_at IS NULL) + idx_hr_contract_alerts_contract

### Bước 3 — Deploy code Wave 8 + Batch 2.4 nested
```bash
# Gộp Batch 2.4: C4 fix mock + C1 export MISA + C16 Wave 11.B + C9 cảnh báo HĐLĐ
bash scripts/safe-deploy.sh  # Letri tự gõ YES DEPLOY
```

### Bước 4 — Verify PM2 restart success
```bash
ssh root@157.10.199.124 "pm2 ls | grep erp-api"
```

### Bước 5 — Smoke test 4 case (không cần browser)
```bash
# Case 1: trigger scan manual (admin)
curl -X POST https://erp.wecha.vn/api/hr/contract-alerts/scan \
  -H "Authorization: Bearer <admin_token>"

# Case 2: list chưa dismiss
curl https://erp.wecha.vn/api/hr/contract-alerts?dismissed=false \
  -H "Authorization: Bearer <token>"

# Case 3: count cho badge
curl https://erp.wecha.vn/api/hr/contract-alerts/count?dismissed=false \
  -H "Authorization: Bearer <token>"

# Case 4: psql verify nếu có HĐ sắp hết → có row
ssh root@157.10.199.124 "psql -c \"SELECT alert_type, COUNT(*) FROM hr_contract_alerts WHERE dismissed_at IS NULL GROUP BY alert_type\""
```

### Bước 6 — Browser MCP runtime test (Phase D, sau deploy)
- Login admin → vào `/admin/hr/contract-alerts`
- Bấm nút "🔄 Quét ngay" → toast success
- Bấm "Đánh dấu đã xử lý" → modal nhập lý do → toast success → row biến mất
- Verify badge số đỏ trên sidebar chính + HrSidebar phụ giảm 1

### Bước 7 — Cron 8h sáng 22/5
- Sáng 22/5 kiểm psql `hr_contract_alerts` có row mới (HĐ sắp hết trong 60/30/7 ngày)
- Verify timestamp `fired_at` trong khoảng 08:00 ICT

---

## 3. EDGE CASE ĐÃ XỬ + CHƯA XỬ

### Đã xử
- ON CONFLICT DO NOTHING → scan 2 lần KHÔNG tạo dup
- `dismissAlert` idempotent (lần 2 return ngay, không throw)
- Tenant isolation mọi query
- Badge >99 hiện "99+"
- User không có perm `hr.contract_alerts.view` → hook không fetch (tránh 403 spam)
- HĐ đã hết ngày → "Đã hết X ngày trước" màu đỏ
- apiFetch 401 auto redirect login
- Cron `OnApplicationBootstrap` auto schedule + `OnModuleDestroy` cleanup

### Chưa xử (defer Wave kế)
- Email/Telegram notify khi alert fired → cần email gateway
- PermGuard đầy đủ cho `POST /scan` (hiện dùng role string check tạm)

---

## 4. RISK + ROLLBACK

### Risk thấp
- Migration thuần CREATE TABLE, KHÔNG động bảng có sẵn → rollback chỉ cần DROP
- Module BE độc lập, KHÔNG đụng `hr-employees`/`hr-contracts` → rollback chỉ revert commit `96fa2c6`
- FE trang mới + badge thêm (không xoá entry sidebar khác) → rollback revert `0766fdd`

### Rollback nếu fail
```bash
# 1. Revert FE
git revert 0766fdd
# 2. Revert BE
git revert 96fa2c6
# 3. Rollback migration
psql -f apps/api/src/database/migrations/0212_hr_contract_alerts_down.sql
# 4. Redeploy
bash scripts/safe-deploy.sh
```

---

## 5. ĐỀ XUẤT CEO ERP

1. **DUYỆT** gộp Batch 2.4 cùng C4/C1/C16 (nếu xong)
2. **Lịch deploy**: 12:45 theo timeline DISPATCH
3. **Smoke test runtime**: spawn agent Chrome MCP SAU deploy (Phase D — em đã ghi đề xuất trong TASK-LOG)
4. **Sáng 22/5**: verify cron 8h chạy + có alert nếu data có HĐ sắp hết

---

## 6. METRICS

| Mục | Giá trị |
|-----|---------|
| Files thay đổi | 13 (9 BE + 4 FE) |
| Dòng thêm | ~720 |
| Migration | 1 (0212 UP+DOWN) |
| Endpoint mới | 4 |
| Unit test | 6 (4 chính + 2 edge) |
| Typecheck | 0 lỗi mới (API + FE) |
| Vi phạm rule | 0 (KHÔNG git push, KHÔNG drizzle-kit push, KHÔNG đụng entry sidebar khác) |
| Áp đúng 6 bước luật Letri 17/5 | ✅ |

---

— **C9 NHÂN SỰ HR** | 21/5 12:05 | Chờ CEO ERP DUYỆT DEPLOY Batch 2.4
