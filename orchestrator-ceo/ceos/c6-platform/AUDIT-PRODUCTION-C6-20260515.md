# 🔍 AUDIT PRODUCTION C6 PLATFORM — Hạ tầng + Hệ thống

**Người thực hiện**: C6 Platform | **Ngày**: 15/5/2026 21:42
**Phương pháp**: curl READ-only (Chrome MCP profile lock — ESCALATION-CHROME-MCP-PROFILE-LOCK-20260515.md)
**Production**: https://erp.wecha.vn (verified `/api/health` 200, service `pos-api`)
**Phạm vi C6** (theo memory `feedback_verify_production_before_wiki.md`): `/admin/settings + /admin/users + /admin/audit-logs` + sub-tree HỆ THỐNG

⚠️ **GIỚI HẠN AUDIT NÀY**: chỉ verify route HTTP 200/404 + HTML size. KHÔNG click button, KHÔNG verify UI bên trong, KHÔNG verify auth flow. Audit FULL UI từng nút cần Chrome MCP (đang block).

---

## 1. KẾT QUẢ CURL — Route status

### 1.1 LIVE (HTTP 200, có route)

| URL | HTML size | Đoán mục đích | Cần Chrome MCP verify |
|---|---|---|---|
| /admin | 7,885 | Dashboard chính | UI render + sidebar 10 nhóm |
| /admin/settings | 8,411 | Cấu hình chung | nội dung trang + nút Lưu |
| /admin/users | 8,394 | Tài khoản NV (HỆ THỐNG → Phân quyền) | list user + filter + Thêm/Xoá |
| /admin/audit-logs | 8,424 | Nhật ký bảo mật (HỆ THỐNG → Bảo mật) | filter + export PDF/CSV |
| /admin/branches | 8,464 | Chi nhánh (HỆ THỐNG → Tổ chức) | 5 chi nhánh CT/DN/HN/HCM/NMVAT có hiển thị đúng |
| /admin/companies | 8,470 | Đơn vị (HỆ THỐNG → Tổ chức) | Vua An Toàn MST 0313334177 |
| /admin/databases | 8,418 | CSDL/năm (HỆ THỐNG → Tổ chức) | dropdown năm + tách 5 chi nhánh |
| /admin/roles | 8,394 | Vai trò (HỆ THỐNG → Phân quyền) | 6 vai trò mẫu (đã memory) |
| /admin/system | 8,556 | Tổng quan HỆ THỐNG (root) | sidebar phụ + entry hạ tầng |

**Nhận xét**: 9 route LIVE đều có HTML render (size 7-8KB) → render server-side OK. Cần Chrome MCP click từng button verify hoạt động.

### 1.2 GAP — 5 route 404 (CHƯA CÓ)

| URL | Mức nguy | Lý do nên có | Ai phụ trách |
|---|---|---|---|
| /admin/permissions | 🟡 TB | Trang chi tiết quyền (sub của roles) — có thể đã merge vào /admin/roles | C9 UI hoặc C khác (chưa rõ) |
| **/admin/system/health** | 🔴 CAO | Hiển thị `/api/health` + uptime + pm2 list cho Letri xem live | **C6 (em)** |
| **/admin/system/disk** | 🔴 CAO | UI hiển thị disk usage VPS realtime (sau incident 15/5 đĩa 100%) | **C6 (em)** |
| **/admin/system/backup** | 🟡 TB | Liệt `.old-*` + `.tar.gz` + pg_dump backup list | **C6 (em)** |
| **/admin/system/cron** | 🟡 TB | Hiển thị cron `auto-cleanup-disk.sh` đã chạy chưa, log gần nhất | **C6 (em)** |

**Phân tích**: Hôm nay em đã viết `auto-cleanup-disk.sh` + patch `safe-deploy.sh` Pre-flight 3 disk check — đây là 2 công cụ **CLI ẨN** Letri không xem được. Cần 4 trang UI HẠ TẦNG để Letri **TỰ XEM** mà không phải SSH.

---

## 2. KHỚP MEMORY KIẾN TRÚC MENU (reference_kien_truc_menu_erp.md)

| Trang Letri thường nói | Đường đi chuẩn | URL | Status |
|---|---|---|---|
| Chi nhánh | HỆ THỐNG → Quản trị → Tổ chức → Chi nhánh | /admin/branches | ✅ LIVE |
| Đơn vị | HỆ THỐNG → Quản trị → Tổ chức → Đơn vị | /admin/companies | ✅ LIVE |
| CSDL | HỆ THỐNG → Quản trị → Tổ chức → CSDL | /admin/databases | ✅ LIVE |
| Tài khoản NV | HỆ THỐNG → Quản trị → Phân quyền → Tài khoản NV | /admin/users | ✅ LIVE |
| Nhật ký bảo mật | HỆ THỐNG → Quản trị → Bảo mật → Nhật ký bảo mật | /admin/audit-logs | ✅ LIVE |

→ 5/5 trang kiến trúc đã LIVE. Phù hợp 100% với memory.

---

## 3. GAP HẠ TẦNG (em đề xuất Phase 3)

Sau incident 15/5 đĩa 100% + script auto-cleanup-disk em viết → cần **4 trang UI HẠ TẦNG MỚI**:

### 3.1 /admin/system/health — "Trạng thái máy chủ"
- **Mục đích**: Letri xem nhanh server có sống không, không phải SSH
- **Hiển thị**: API health JSON, uptime VPS, pm2 process list (pos-api/pos-web online), Redis/PG status
- **Source**: gọi `/api/health` + endpoint mới `/api/system/health` (BE C6 viết, READ-only)
- **Cập nhật**: 30 giây/lần
- **Nút**: chỉ READ, KHÔNG có restart/stop (theo memory `feedback_security_stability_ask_first.md`)

### 3.2 /admin/system/disk — "Ổ cứng máy chủ"
- **Mục đích**: chống lặp incident đĩa 100% (Letri ép memory `feedback_check_disk_before_deploy.md` ⭐⭐⭐⭐⭐)
- **Hiển thị**: bar usage %, breakdown `/opt/pos-system` + `/opt/backup` + `/var/log` + `/root/.pm2`
- **Cảnh báo màu**: <80% xanh, 80-90% vàng, >90% đỏ
- **Nút**: "Chạy dọn ngay" (gọi `auto-cleanup-disk.sh` em đã viết) — nhưng yêu cầu Letri gõ "YES" theo memory `feedback_no_bypass_safe_deploy_confirm.md`

### 3.3 /admin/system/backup — "Bản sao lưu"
- **Mục đích**: Letri biết có backup mới nhất khi nào, có bao nhiêu bản
- **Hiển thị**: list `/opt/*.old-*` + `/opt/backup/*.tar.gz` + `/opt/backup/db-pre-*.sql.gz` với cột: tên / kích thước / ngày tạo / loại
- **Nút**: "Tải về" cho từng tar (nếu cần restore tay) — **CẤM** "Xoá" trên UI (chỉ qua SSH manual)

### 3.4 /admin/system/cron — "Lịch tự động"
- **Mục đích**: Letri biết các tác vụ tự động (backup daily 02:00, cleanup 03:00) có chạy không
- **Hiển thị**: list cron entry + last run + status (OK/FAIL) + log tail 20 dòng
- **Source**: SSH READ `crontab -l` + `tail -50 /var/log/auto-cleanup.log`
- **Nút**: "Xem log đầy đủ" mở modal

---

## 4. EFFORT ƯỚC TÍNH (nếu CEO ERP duyệt Phase 3)

| Trang | BE endpoint mới | FE page (Next.js) | Total |
|---|---|---|---|
| /admin/system/health | 30 phút | 1 giờ | 1.5 giờ |
| /admin/system/disk | 1 giờ | 1.5 giờ | 2.5 giờ |
| /admin/system/backup | 1 giờ | 1.5 giờ | 2.5 giờ |
| /admin/system/cron | 1 giờ | 1.5 giờ | 2.5 giờ |
| Sidebar phụ /admin/system layout | - | 1 giờ | 1 giờ |
| **TỔNG** | **3.5 giờ BE** | **6.5 giờ FE** | **10 giờ** |

→ Spawn 2 worker Sonnet song song (BE + FE) ETA 5 giờ thực.

---

## 5. CẦN VERIFY THÊM KHI CHROME MCP FREE

Khi Letri đóng Chrome → em mở lại Chrome MCP:
- [ ] Click sidebar 10 nhóm → đếm entry zone HỆ THỐNG có bao nhiêu mục
- [ ] /admin/users: filter "đã nghỉ" / "đang làm" có hoạt động không
- [ ] /admin/users: nút "Khoá tài khoản" có yêu cầu 2FA không (memory `project_endpoint_security_admin_device.md` A.8 insider threat)
- [ ] /admin/audit-logs: filter theo user/action/IP có hoạt động không
- [ ] /admin/audit-logs: có export bị mask PII không (memory `feedback_marketing_no_pii_in_md.md`)
- [ ] /admin/branches: dropdown 5 chi nhánh CT/DN/HN/HCM/NMVAT có đầy đủ + KHÔNG hardcode (memory)
- [ ] /admin/companies: hiển thị Vua An Toàn MST 0313334177 đúng
- [ ] /admin/databases: dropdown năm có hoạt động + tách dữ liệu năm cũ không
- [ ] /admin/system: sidebar phụ có entry nào, có duplicate với sidebar chính không (memory `feedback_no_duplicate_sidebar_entries.md`)

---

## 6. KẾT LUẬN AUDIT C6

✅ **TỐT**:
- 9/9 route kiến trúc bám chuẩn memory LIVE 200
- Production stable, API health OK
- Không có route HỆ THỐNG bị broken/500

⚠️ **GAP**:
- 4 trang UI hạ tầng (health/disk/backup/cron) CHƯA CÓ — Letri đang phải SSH xem
- Hôm nay em đã viết 2 script CLI (auto-cleanup + safe-deploy patch) nhưng chưa có UI

🆘 **BLOCK PARTIAL**:
- Chrome MCP profile lock → không verify được từng nút bên trong 9 route LIVE

🎯 **ĐỀ XUẤT**:
- CEO ERP duyệt Phase 3 build 4 trang UI hạ tầng (10 giờ effort, 2 worker Sonnet)
- HOẶC stand-by chờ Letri Macbook check result trước (theo plan ban đầu Q2=A)

---

## 7. NEXT STEP

Đợi CEO ERP duyệt qua file:
- `c6-platform/DUYET-CHROME-LOCK-20260515.md` (Letri đóng Chrome hay em làm B)
- `c6-platform/DUYET-PHASE-3-UI-HA-TANG-20260515.md` (có build 4 trang UI hay không)

— C6 Platform, 15/5/2026 21:42
