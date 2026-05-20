# ⚙️ LỆNH DEPLOY BATCH 2.3 — Tính năng nhóm SP + Chatbot thông minh hơn

**Ngày**: 20/5/2026  
**Batch**: 2.3 (sau Batch 2.2.1 lúc 13:42)  
**Tính năng đưa lên**:
- C16: Phân nhóm sản phẩm từng cái + audit log lý do đổi
- C3: Chatbot nội bộ tự tạo phiếu góp ý khi NV nói "báo lỗi" / "góp ý" + tư vấn 45 khoá LMS

---

## 🔢 BƯỚC 1 — Kiểm tra ổ cứng VPS

> **Em kiểm tra**: Dung lượng ổ cứng máy chủ  
> **Lý do**: Nếu >90% hệ thống sẽ bị sập khi build (incident 15/5)  
> **Anh paste**:
```bash
ssh root@157.10.199.124 "df -h / | awk 'NR>1{print \$5 \" \" \$1}'"
```
> **Kết quả**: Số % < 80% là được. 80-90% cảnh báo. >90% DỪNG — báo em trước.

---

## 🔢 BƯỚC 2 — Đưa 2 tính năng lên GitHub

> **Em kiểm tra**: Code mới được lưu trữ an toàn  
> **Lý do**: Dự phòng nếu máy chủ cần lấy lại  
> **Anh paste**:
```bash
cd /Users/letri/Projects/erp-project/claude/pos-system && git push origin n8n/005-wecha-pos-zalo-keypos
```
> **Kết quả**: "2 commits pushed" (bc04cd3 UI nhóm SP + abeeeef chatbot)

---

## 🔢 BƯỚC 3 — Deploy code lên máy chủ

> **Em kiểm tra**: Cài 2 tính năng lên hệ thống erp.wecha.vn  
> **Lý do**: Nhân viên mới dùng được  
> **Anh paste**:
```bash
cd /Users/letri/Projects/erp-project && ./scripts/safe-deploy.sh n8n/005-wecha-pos-zalo-keypos
```
> **Kết quả**: Sẽ hỏi "Type exactly 'YES DEPLOY' to confirm:" → Anh gõ `YES DEPLOY` → Enter

---

## 🔢 BƯỚC 4 — Cập nhật cơ sở dữ liệu (migration 0210)

> **Em kiểm tra**: Thêm cột mới để chatbot lưu thông tin phiên chat  
> **Lý do**: Chatbot bridge cần cột `chatbot_session_id` trong bảng góp ý  
> **Anh paste** (SAU KHI Bước 3 xong):
```bash
ssh -t root@157.10.199.124 'cd /opt/pos-system/apps/api && set -a && . ./.env && set +a && for f in $(ls src/database/migrations/0210_*.sql 2>/dev/null | grep -v "_down" | sort); do echo "=== Applying $(basename $f) ==="; psql "$DATABASE_URL" -f "$f"; done; pm2 restart pos-api'
```
> **Kết quả**: Thấy "ALTER TABLE" + "pos-api (restarted)"

---

## 🔢 BƯỚC 5 — Verify hệ thống OK

> **Em kiểm tra**: API hoạt động bình thường  
> **Lý do**: Đảm bảo deploy không làm hỏng gì cũ  
> **Anh paste**:
```bash
curl -s https://erp.wecha.vn/api/health
```
> **Kết quả**: `{"status":"ok",...}` là thành công

---

## ✅ SAU KHI 5 BƯỚC XONG

Mở [erp.wecha.vn/admin/catalog/products](https://erp.wecha.vn/admin/catalog/products) → thấy cột "Nhóm SP" là OK.

---

## 📋 GHI CHÚ

| Item | Chi tiết |
|------|---------|
| Migration | 0210 (chatbot_session_id) — không cần 0207/0208 (bỏ qua) |
| Rollback | `ssh root@157.10.199.124 'cd /opt/pos-system/apps/api && set -a && . ./.env && set +a && psql "$DATABASE_URL" -f src/database/migrations/0210_user_feedback_chatbot_session_down.sql'` |
| C4 fixes | Chưa có trong Batch này — Batch 2.3.1 sau khi C4 xong Phase A (30-45p) |

— CEO ERP, 20/5/2026 ~16:10
