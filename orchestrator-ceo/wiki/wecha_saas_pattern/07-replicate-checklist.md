# Wecha SaaS — Checklist Build App Mới

> Dùng khi clone POS-FNB v4 để tạo app mới: HRM / LMS / ERP / future.
> CEO mới đọc file này sau 01-architecture.md.
> Cập nhật: 2026-05-03 | Version: 1.0

---

## Phase 0 — Pre-flight (trước khi chạm code)

- [ ] Xác nhận port chưa bị dùng trên VPS
  ```bash
  ssh user@vps-wecha "ss -tlnp | grep -E '312[0-9]'"
  ```
  - POS: 3110 | HRM: 3120 | LMS: 3130 | ERP: 3140

- [ ] Xác nhận DB name chưa tồn tại
  ```bash
  ssh user@vps-wecha "psql -U dbuser -c '\l' | grep hrm"
  # Phải thấy: không có output
  ```

- [ ] Tạo DB mới
  ```bash
  ssh user@vps-wecha "createdb -U dbuser phache_hrm_db"
  # Đổi: hrm_db → lms_db / erp_db theo app
  ```

- [ ] Xác nhận subdomain đã trỏ về VPS (nginx)
  ```bash
  curl -s https://api-hrm.phache.com.vn/v1/health
  # Expect: 502 Bad Gateway (app chưa chạy, nhưng nginx đã nhận)
  ```

---

## Phase 1 — Clone và đổi prefix

- [ ] Clone từ POS-FNB v4 sang folder mới
  ```bash
  cp -r pos-fnb-v4/ hrm-app/
  cd hrm-app/
  git init && git add . && git commit -m "chore: initial snapshot from pos-fnb-v4"
  ```

- [ ] Đổi tên app trong package.json
  ```json
  { "name": "wecha-hrm", "version": "1.0.0" }
  ```

- [ ] Đổi APP_NAME trong .env.example
  ```
  APP_NAME=wecha-hrm
  PORT=3120
  DATABASE_URL=postgresql://USER:PASS@localhost:5432/phache_hrm_db
  ```

- [ ] Đổi prefix DB table trong tất cả migration
  ```bash
  # Find all migration files dùng prefix cũ
  grep -r "apipos_" migrations/ --include="*.ts" -l
  # Rename: apipos_ → apihrm_  (hoặc apilms_ / apierp_)
  sed -i 's/apipos_/apihrm_/g' migrations/*.ts
  ```

- [ ] Đổi prefix trong TypeORM entities
  ```bash
  grep -r "@Entity('apipos_" src/ --include="*.ts" -l
  sed -i "s/@Entity('apipos_/@Entity('apihrm_/g" src/**/*.ts
  ```

---

## Phase 2 — License module

- [ ] Đổi prefix key trong license service
  ```typescript
  // src/modules/license/license.service.ts
  generateLicenseKey('WHRM')  // thay vì 'WECHA'
  // Đổi theo app: WHRM / WLMS / WERP
  ```

- [ ] Cập nhật REGEX validate key trong LicenseKeyGuard
  ```typescript
  // Phải accept cả format cũ POS lẫn format mới HRM (nếu cần backward compat)
  const KEY_PATTERN = /^W(HRM|LMS|ERP|ECHA)-\d{4}-[A-F0-9]{6}-[A-F0-9]{6}$/;
  ```

- [ ] Cập nhật email template với brand đúng
  - Subject: "Wecha HRM — License Key của bạn"
  - Không để email nói "POS"

---

## Phase 3 — Backend domain modules

- [ ] Archive modules POS-FNB không dùng
  ```bash
  git mv src/modules/pos/ src/modules/_archive_pos/
  # KHÔNG xoá — chỉ archive (memory: feedback_no_delete_archive_only.md)
  ```

- [ ] Tạo module domain mới theo nghiệp vụ

  **HRM — modules cần:**
  - `employees` — thông tin nhân viên
  - `shifts` — ca làm việc
  - `attendance` — chấm công (vào/ra)
  - `payroll` — tính lương
  - `leave-requests` — xin nghỉ phép
  - `labor-contracts` — hợp đồng lao động (optional v1)

  **LMS — modules cần:**
  - `courses` — khoá học
  - `lessons` — bài học (video/text/quiz)
  - `enrollments` — học viên đăng ký
  - `progress` — tiến độ học
  - `certificates` — chứng chỉ
  - `quizzes` — bài kiểm tra (optional v1)

  **ERP — modules cần:**
  - `chart-of-accounts` — sơ đồ tài khoản
  - `journal-entries` — nhật ký chứng từ
  - `invoices` — hoá đơn
  - `inventory` — tồn kho
  - `reports` — báo cáo tài chính
  - `tax-declarations` — khai thuế

- [ ] Viết migration init cho domain schema
  ```bash
  # Số migration tiếp theo sau platform tables
  # Platform tables: 0001-0004 (customers, licenses, orders, bank_txn)
  # Domain: bắt đầu từ 0005
  ```

- [ ] Check migration number với TASK_LOG để không trùng
  ```bash
  grep "migration #" orchestrator-ceo/TASK_LOG.md | tail -5
  ```

---

## Phase 4 — Apps Script client

- [ ] Tạo Google Sheet template mới (KHÔNG copy sheet POS cũ cho khách HRM)
  - Tạo Spreadsheet trắng trong Google Drive team
  - Lấy Spreadsheet ID → update `APP_INFO.sheet_template_id` trong Config.gs

- [ ] Đổi tên app trong Config.gs và Code.gs
  ```javascript
  var APP_INFO = {
    name: 'Wecha HRM',  // đổi
    version: '1.0.0',
    ...
  };
  ```

- [ ] Port Wizard 4 bước — chỉ sửa Bước 3
  - Bước 1 (License Key): GIỐNG HỆT POS, chỉ đổi placeholder text
  - Bước 2 (Thông tin tổ chức): GIỐNG HỆT
  - Bước 3 (Ngành nghề): THAY ĐỔI
    - POS-FNB: loại quán
    - HRM: loại tổ chức (quán F&B / cửa hàng / văn phòng)
    - LMS: loại khoá dạy (pha chế / mở quán / kế toán)
    - ERP: loại doanh nghiệp (hộ KD / TNHH / cổ phần)
  - Bước 4 (Chi nhánh đầu tiên): GIỐNG HỆT

- [ ] Đổi số sheet (Constants.gs)
  ```javascript
  // HRM: ~20 sheet (ít hơn POS 29 sheet)
  var SHEET_NAMES = {
    USERS: 'NguoiDung',
    // ... platform sheets giữ nguyên
    NHAN_VIEN: 'NhanVien',
    CA_LAM: 'Ca',
    CHAM_CONG: 'ChamCong',
    BANG_LUONG: 'BangLuong',
    // ...
  };
  ```

- [ ] Update SHEET_HEADERS trong KhoiTao.gs theo domain mới

- [ ] **QUAN TRỌNG:** Giữ nguyên KieuDang.html — không sửa brand CSS
  - Chỉ đổi text nội dung, KHÔNG đổi màu sắc
  - Commit KieuDang.html ngay sau apply bất kỳ thay đổi giao diện
  (memory: `feedback_kieudang_must_commit_immediately.md`)

- [ ] Obfuscate URL backend mới trong Config.gs
  ```javascript
  // URL: https://api-hrm.phache.com.vn/v1
  // Encode thành base64 chunks — xem 03-skeleton-apps-script.md
  ```

- [ ] Deploy Apps Script lên Google Apps Script project mới
  ```bash
  clasp create --title "Wecha HRM v1" --rootDir ./apps-script-readable
  clasp push
  clasp deploy --description "v1.0.0 initial"
  ```

---

## Phase 5 — Payment + pricing

- [ ] Thiết lập bảng giá riêng trong DB
  ```sql
  INSERT INTO apihrm_plan_prices (plan_code, amount, description) VALUES
    ('trial', 0, 'Dùng thử 30 ngày'),
    ('6m', 790000, '6 tháng'),
    ('1y', 1390000, '12 tháng'),
    ('lifetime', 2490000, 'Vĩnh viễn');
  -- Giá HRM thường thấp hơn POS vì tính năng đơn giản hơn
  ```

- [ ] Cập nhật Sepay webhook URL mới
  - Dashboard Sepay → Thêm webhook URL: `https://api-hrm.phache.com.vn/v1/webhook/bank`
  - Hoặc dùng chung 1 webhook + route theo app prefix trong memo

- [ ] Test end-to-end flow thanh toán với VietQR test

---

## Phase 6 — Nginx + domain

- [ ] Thêm nginx config cho subdomain mới
  ```nginx
  server {
    server_name api-hrm.phache.com.vn;
    location / {
      proxy_pass http://localhost:3120;
      proxy_set_header X-Real-IP $remote_addr;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
  }
  ```

- [ ] Cấp SSL certificate
  ```bash
  certbot --nginx -d api-hrm.phache.com.vn
  ```

- [ ] Test nginx config trước khi reload
  ```bash
  nginx -t && nginx -s reload
  ```

---

## Phase 7 — PM2 + deploy

- [ ] Tạo PM2 ecosystem config cho app mới
  ```javascript
  // ecosystem.config.js
  module.exports = {
    apps: [
      {
        name: 'hrm-api',     // đổi theo app
        script: 'dist/main.js',
        cwd: '/opt/hrm-system/apps/api',
        instances: 2,
        exec_mode: 'cluster',
        env_production: {
          NODE_ENV: 'production',
          PORT: 3120,
        },
      },
    ],
  };
  ```

- [ ] Deploy theo 10-bước chuẩn (xem `06-deploy-process.md`)

- [ ] Smoke test sau deploy
  ```bash
  curl -s https://api-hrm.phache.com.vn/v1/health
  ```

---

## Phase 8 — QA

- [ ] Test wizard 4 bước end-to-end trong Sheet
- [ ] Test login/logout trong App
- [ ] Test tất cả CRUD của domain chính (HRM: chấm công + tính lương)
- [ ] Test license expire (dùng plan trial, set expires_at = NOW()-1h trong DB)
- [ ] Test dark mode + light mode
  - Nền tối khi bật `🌙` — nếu nền sáng = BUG
- [ ] Test footer không che sidebar khi scroll tới item cuối
- [ ] Test logout/escape route từ mọi trang
- [ ] Test trên mobile (screen 375px)

---

## Checklist tóm tắt theo app

### Wecha HRM

| Item | Port | DB | Key prefix | Subdomain |
|------|------|-----|------------|-----------|
| Backend | 3120 | `phache_hrm_db` | `WHRM-` | `api-hrm.phache.com.vn` |
| Table prefix | `apihrm_*` | | | |
| Domain modules | employees, shifts, attendance, payroll, leave | | | |

### Wecha LMS

| Item | Port | DB | Key prefix | Subdomain |
|------|------|-----|------------|-----------|
| Backend | 3130 | `phache_lms_db` | `WLMS-` | `api-lms.phache.com.vn` |
| Table prefix | `apilms_*` | | | |
| Domain modules | courses, lessons, enrollments, progress, certificates | | | |

### Wecha ERP

| Item | Port | DB | Key prefix | Subdomain |
|------|------|-----|------------|-----------|
| Backend | 3140 | `phache_erp_db` | `WERP-` | `api-erp.phache.com.vn` |
| Table prefix | `apierp_*` | | | |
| Domain modules | chart-of-accounts, journal-entries, invoices, inventory, reports | | | |

---

## Những thứ KHÔNG thay đổi khi build app mới

- KieuDang.html brand CSS (matcha green `#4CAF50`, nâu `#8B5E3C`, tea gold `#D4A373`)
- LicenseKeyGuard logic
- HMAC signing trong ApiClient.gs
- VietQR + Sepay webhook idempotent 3 lớp
- Wizard Bước 1, 2, 4
- Email template structure
- Zalo OA notify
- 10-bước deploy
- safe-deploy.sh interactive confirm
- PM2 cluster mode 2 workers
