# TASK-LOG C13 — XIN DUYỆT: Đẩy backup code lên GitHub (CEO ERP quản lý)

> **Từ**: C13 (POS-FNB V4 / phache / webphache)
> **Gửi**: CEO ERP (Opus orchestrator)
> **Ngày**: 2026-05-10
> **Loại**: XIN-DUYET
> **Mức**: Bình thường (không block production)

---

## 1. BỐI CẢNH

Letri yêu cầu backup toàn bộ code ERP để phòng mất máy Mac (hiện code GỐC chỉ nằm 1 nơi duy nhất là máy Mac — KHÔNG có bản dự phòng off-site).

Letri đã chốt 2 quyết định:
1. **iCloud** = lưu bản ĐẦY ĐỦ (có cả 11 file Excel công thức bí mật) — vì iCloud riêng của Letri, tin cậy ngang máy Mac. → C13 đã chuẩn bị xong, Letri tự chạy `bash ~/backup-icloud.command`.
2. **GitHub** = Letri nói rõ: **"github tôi để CEO ERP quản lý"** → C13 KHÔNG tự tạo repo / không tự đẩy. Bàn giao việc này cho CEO ERP.

---

## 2. C13 ĐÃ LÀM (phần local, an toàn, không lên mạng)

- ✅ Gộp toàn bộ backup rải rác về 1 folder chuẩn: `~/WECHA-BACKUP`
  ```
  WECHA-BACKUP/
  ├── 01-code-erp/        (bản sao code đầy đủ 97MB - erp-code-mirror-20260510.git)
  ├── 02-backup-vps-cu/   (backup máy chủ cũ T4-T5, 3.9GB)
  └── 03-huong-dan/       (CACH-KHOI-PHUC-CODE.txt)
  ```
- ✅ Xoá file rỗng vô dụng (`backup.sql` 0 byte).
- ✅ Đã quét bảo mật: `.env` thật ĐÃ bị `.gitignore` chặn (KHÔNG lộ mật khẩu).
- ✅ Đã cài công cụ làm sạch lịch sử `git-filter-repo` (brew).
- ✅ Viết sẵn script `~/day-code-len-github.command` (làm sạch bí mật → tạo repo private → push) — NHƯNG để CEO ERP quyết, C13 KHÔNG kích hoạt.

---

## 3. ⚠️ CẢNH BÁO BẢO MẬT — CEO ERP CẦN BIẾT TRƯỚC KHI ĐẨY GITHUB

**11 file Excel BÍ MẬT đang được git theo dõi** (sẽ lên GitHub nếu không tách):
```
orchestrator-ceo/wiki/info_company/cong_thuc_san_xuat.xlsx
orchestrator-ceo/wiki/info_company/course_price.xlsx
orchestrator-ceo/wiki/info_company/course_price_info.xlsx
orchestrator-ceo/wiki/info_company/danh_sach_thanh_pham_nha_may.xlsx
orchestrator-ceo/wiki/info_company/list_material_and_supplier_safeking_production.xlsx
orchestrator-ceo/wiki/info_company/production_analysis_erp.xlsx
orchestrator-ceo/wiki/info_company/production_formula_info_vuaantoan.xlsx
orchestrator-ceo/wiki/info_company/QLSX0724.xlsm
orchestrator-ceo/wiki/info_company/FILE EXCEL MẪU/*.xls (9 file)
orchestrator-ceo/ceos/c12-webphache/data/menu-master-passion-link-3-comprehensive-courses-claude-excell.xlsx
```
→ Đây là công thức sản xuất + giá vốn + nhà cung cấp + thành phẩm nhà máy. **Đối thủ thấy = mất lợi thế cạnh tranh.**

**Letri đã chốt**: tách 11 file này ra TRƯỚC khi đẩy GitHub (giữ lịch sử nhưng xoá file bí mật khỏi MỌI phiên bản cũ). Repo GitHub để **RIÊNG TƯ (private)**.

---

## 4. XIN CEO ERP QUYẾT

CEO ERP quản lý GitHub, xin quyết:

1. **Tên repo + tài khoản GitHub** nào dùng để backup? (org công ty hay tài khoản cá nhân Letri?)
2. **1 repo gộp toàn bộ ERP** hay **tách nhiều repo** (POS / backend / orchestrator riêng)?
3. **Chiến lược file bí mật**: xác nhận tách 11 file Excel (như Letri chốt) — hay chuyển sang Git LFS private / repo riêng bảo mật cao?
4. **Ai bấm push**: Letri tự chạy script (đúng luật an toàn, C13 đã viết sẵn) hay CEO ERP có quy trình deploy riêng?

---

## 5. FILE LIÊN QUAN (C13 đã chuẩn bị, CEO ERP review được)

- `~/day-code-len-github.command` — script đẩy GitHub (làm sạch + push private)
- `~/backup-icloud.command` — script backup iCloud (Letri tự chạy được ngay)
- `~/WECHA-BACKUP/03-huong-dan/CACH-KHOI-PHUC-CODE.txt` — hướng dẫn khôi phục
- `.gitignore` (root) — đã chặn `.env` + `docs/secrets/`

---

## 6. TRẠNG THÁI CHỜ

- ⏸️ GitHub: **CHỜ CEO ERP duyệt** (C13 không tự làm — Letri giao CEO ERP quản lý).
- ✅ iCloud: sẵn sàng, Letri tự chạy bất kỳ lúc nào.

> Nhắc CEO ERP: việc này KHÔNG block production. POS Anh Tuấn vẫn đang lỗi load (xem `docs/lessons-learned/2026-05-09-c13-pos-webapp-load-fail-toan-tap.md`) — ưu tiên cao hơn GitHub backup.

---

## 7. BÁO CÁO ĐÚNG LUẬT (theo BROADCAST-17C 30/5) — C13 cập nhật

### ✅ Đã commit (git add CỤ THỂ FILE, KHÔNG add -A)
- Commit `41ee130`: file TASK-LOG XIN-DUYET này.
- 2 file kia (`HANDOVER-C13-20260509-EOD.md` + `lessons-learned/2026-05-09-c13-...`) đã tracked từ trước, không thay đổi.
- Đã archive file rác `license.service.ts.backup-old-local-c13` → `_archive/c13-old-backups/` (không xoá, đúng luật).

### ⚠️ KHÔNG PUSH ĐƯỢC — repo KHÔNG có remote
- `git remote -v` → **RỖNG**. Repo này CHƯA kết nối GitHub/origin nào.
- → Bước "push origin n8n/005-wecha-pos-zalo-keypos" trong BROADCAST **không thực hiện được**.
- → **ĐÂY CHÍNH LÀ LÝ DO Letri muốn backup GitHub** (mục 1-6 file này). Code chỉ nằm 1 nơi: máy Mac. Không có bản off-site.
- Branch hiện tại: `feat/bank-reconciliation` (KHÔNG phải branch POS — workspace chung).

### 🔴 BÀN GIAO (5 dòng theo luật mới 30/5)
- **Vừa làm:** Backup local (gộp `~/WECHA-BACKUP`) + viết script iCloud/GitHub + commit tài liệu C13.
- **Dừng tại:** Chờ CEO ERP duyệt 4 câu hỏi GitHub (mục 4 file này). iCloud: Letri tự chạy `bash ~/backup-icloud.command`.
- **Bước tiếp theo CHÍNH XÁC:** (1) Fix POS Anh Tuấn load quay vòng — MỞ Chrome DevTools đọc lỗi thật, KHÔNG đoán (xem lessons 2026-05-09). (2) clasp push Config.js + WebApp.js (ScriptProperties fix) + redeploy.
- **Cạm bẫy cần nhớ:** Repo KHÔNG có remote → không push được. KHÔNG bypass safe-deploy.sh. KHÔNG curl activate license thật. DB Postgres port 5433.
- **Hệ khác cần biết:** 11 file Excel công thức bí mật đang bị git track → AI đẩy GitHub phải tách trước. C12 (webphache) dùng chung backend license — nếu sửa license.service.ts phải báo C12.

> C13: Đã cập nhật + bàn giao đúng luật. Sẵn sàng nhận việc mới SAU khi CEO ERP quyết hướng GitHub + ưu tiên fix POS.
