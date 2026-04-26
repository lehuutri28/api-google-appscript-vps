---
date: 2026-04-25 NIGHT (chuyển 26/4 sáng)
status: PAUSED — Letri đi ngủ
---

# HANDOVER OPUS — đêm 25/4 → sáng 26/4

## ✅ Đã làm tối nay
- Verify production: pm2 (pos-api + pos-web online), `/api/health` 200, branch `feat/c9-crystal-glass-batch-2`, BUILD `0LP1-zDdjntAq70vDKqLN`
- Sửa `/tmp/import-tp-final.sql`: xoá `BEGIN;` đầu file + `COMMIT;` cuối file. Còn 129 dòng (124 INSERT + 2 SELECT verify + 1 comment). Backup: `/tmp/import-tp-final.sql.bak`
- Chuẩn bị scp lên VPS → bị chặn (production write cần Letri OK)

## ⏸ Chờ Letri sáng mai gật đầu
**Câu cần Letri trả lời**: "OK import 124 TP"

Sau khi OK, Opus chạy:
```bash
scp /tmp/import-tp-final.sql root@157.10.199.124:/tmp/
ssh root@157.10.199.124 "sudo -u postgres psql pos_db -f /tmp/import-tp-final.sql 2>&1 | tail -30"
# count + brand snapshot ở 2 dòng SELECT cuối file
```
*(Mỗi INSERT độc lập, không transaction → 1 dòng lỗi không rollback toàn bộ)*

## 📋 Việc tiếp theo sau import
1. Verify catalog: 181 SX + 138 thương mại (so với trước import)
2. Letri tiếp tục liệt brand thương mại để reclassify ~1700 SP NULL brand
3. Quyết logic POS_DRINK=0 → ẩn `/pos/drinks` hay fallback menu
4. Branches `deleted_at` filter BE retry (UI vẫn hiện 2 chi nhánh đã xoá DB)

## 🔑 Rule áp dụng đêm nay
- **Security + stability ask first** → đúng, đã dừng chờ Letri
- **Letri plain Vietnamese** → đã báo 1 câu xin xác nhận, không jargon
- Không đụng trang cũ Wave A/B.1/B.2

## 📦 File quan trọng
- `/tmp/import-tp-final.sql` (local máy Letri) — 129 dòng, sẵn sàng
- `/tmp/import-tp-final.sql.bak` — bản gốc có BEGIN/COMMIT để rollback nếu cần
- Handover gốc: `HANDOVER-OPUS-20260425-EOD.md`
