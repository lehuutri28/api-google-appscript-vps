# Wiki Index — Phache POS API v4 (Wecha)

**Cập nhật**: 2026-05-03
**Status**: Production live — `https://api.phache.com.vn`

---

## Đọc theo thứ tự (CEO mới onboard)

```
30 phút để hiểu toàn hệ thống:

1. (5 phút)  00-INDEX.md         ← bạn đang đọc — overview nhanh
2. (10 phút) 04-db-schema.md     ← hiểu data model, migration timeline
3. (5 phút)  07-pricing-promo.md ← hiểu business logic pricing
4. (5 phút)  05-deploy-runbook.md ← biết cách deploy an toàn
5. (5 phút)  06-troubleshooting.md ← biết 16 GOTCHA hay gặp
```

---

## Danh sách file wiki

| File | Mô tả | Cập nhật |
|------|-------|---------|
| `00-INDEX.md` | File này — map toàn bộ wiki | 2026-05-03 |
| `04-db-schema.md` | DB schema đầy đủ, migration timeline, ER diagram | 2026-05-03 |
| `05-deploy-runbook.md` | 7-step quality gate + 5 wave deploy + rollback | 2026-05-03 |
| `06-troubleshooting.md` | 16 GOTCHA + 4 E2E bug + checklist tự kiểm | 2026-05-03 |
| `07-pricing-promo.md` | Bảng giá, mã KM seed, cách Letri tạo mã mới | 2026-05-03 |

> File 01-03 (roadmap, auth, API reference) sẽ bổ sung trong sprint tiếp theo.

---

## Map task → file tham chiếu

| Task | File cần đọc |
|------|------------|
| Tạo bảng DB mới | `04-db-schema.md` → xem prefix naming, index pattern |
| Thêm migration | `04-db-schema.md` → check timestamp mới nhất |
| Deploy code mới | `05-deploy-runbook.md` → 7-step gate + 5 wave |
| Debug boot fail | `06-troubleshooting.md` → GOTCHA #6 (env), #7 (DI), #8 (routes) |
| Debug 404 route | `06-troubleshooting.md` → GOTCHA #8 + Bug E2E #1 |
| Debug rsync issue | `06-troubleshooting.md` → GOTCHA #4, #5 |
| Tạo mã khuyến mại | `07-pricing-promo.md` → hướng dẫn Swagger |
| Tính giá license | `07-pricing-promo.md` → bảng giá + logic promo_grant |
| Tắt mã KM khẩn | `07-pricing-promo.md` → SQL/Swagger tắt nhanh |
| Onboard CEO mới | Handover: `orchestrator-ceo/ceos/handovers/HANDOVER-CPOS-V4-20260503-EOD.md` |

---

## 20 NestJS Modules — map nhanh

| Module | Prefix route | Chức năng |
|--------|-------------|---------|
| `admin` | `/admin/auth`, `/admin/users` | Quản trị viên hệ thống |
| `auth` | `/auth/customer`, `/auth/staff` | JWT login customer + staff |
| `bank-webhooks` | `/webhooks/bank` | Nhận callback Sepay |
| `branches` | `/admin/branches`, `/staff/branches` | Quản lý chi nhánh |
| `cron` | (scheduled) | Tax alert 9:00 sáng, expire orders |
| `customer` | `/admin/customers` | CRUD khách hàng SaaS |
| `customer-me` | `/customer/me` | Khách tự xem/sửa profile |
| `erp` | `/erp/*` | Proxy → erp.wecha.vn |
| `events` | `/admin/events`, `/webhooks/outbound` | Webhook outbound |
| `finance` | `/admin/finance`, `/customer/finance` | Thu/chi, ví tiền |
| `health` | `/health` | Liveness check |
| `license` | `/admin/license`, `/public/license` | Phát và validate PosKey |
| `mailer` | (service) | SMTP Gmail gửi mail |
| `notifications` | (service) | Zalo OA alert + dedup |
| `orders` | `/public/orders`, `/admin/orders` | Đơn đăng ký license |
| `pos` | `/admin/pos`, `/customer/pos` | Menu, kho, đơn POS |
| `promo-codes` | `/admin/promo-codes` | CRUD mã khuyến mại |
| `staff` | `/admin/staff`, `/staff/*` | Nhân viên RBAC |
| `tax` | `/admin/tax`, `/customer/tax` | Engine thuế NĐ 141 |
| `vietqr` | `/public/vietqr` | Generate QR Vietcombank |

> Tất cả route đều có prefix `/v1/` từ `main.ts` `setGlobalPrefix('v1')`.
> Controller KHÔNG thêm `v1/` — sẽ thành double prefix.

---

## Tổng quan hệ thống

```
┌─── Apps Script Client (32 sheets) ────────────────────────┐
│  Web App: script.google.com/macros/s/AKfycby.../exec       │
│  Sheet test Letri: 1ztzBm3_8aP9RnbHnjODhjtMU_...          │
└──────────────────┬────────────────────────────────────────┘
                   │ HTTPS REST
                   ▼
┌─── NestJS Backend (api.phache.com.vn:3110) ───────────────┐
│  VPS: root@157.10.199.124                                   │
│  PM2: phache-api  |  Code: /opt/phache-pos/backend/        │
│  start.sh: source .env → node dist/main.js                 │
└──────────────────┬────────────────────────────────────────┘
                   │
                   ▼
┌─── PostgreSQL 14 (port 5433) ──────────────────────────────┐
│  DB: phache_pos_db  |  User: phache_pos_user               │
│  pg_hba: local trust (DB_PASS optional)                    │
│  Backup: /backup/phache-pos/  |  Cron: 2:00 AM daily      │
└────────────────────────────────────────────────────────────┘
```

---

## Thông tin production

| Item | Giá trị |
|------|---------|
| API | `https://api.phache.com.vn` |
| Health | `https://api.phache.com.vn/v1/health` |
| Swagger | `https://api.phache.com.vn/v1/docs` |
| VPS SSH | `root@157.10.199.124` |
| PM2 app | `phache-api` |
| Repo branch hiện tại | `feat/c12-webphache-onboarding-docs` |
| Test Letri sheet | `1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk` |
| License Letri | `WECHA-2605-V7S8WY-Z5KYLQ` (lifetime) |

---

## Lessons learned quan trọng

| Incident | Ghi lại tại |
|---------|-----------|
| 5 incident deploy 2/5/2026 | `docs/lessons-learned/2026-05-02-deploy-auto-poskey-4-incidents.md` |
| Deploy tổng Sprint 1-5 | `docs/lessons-learned/2026-05-01-deploy-pos-fnb-v4.md` |

---

## Backlog sprint tiếp theo

1. Đăng ký Sepay thật → điền `SEPAY_WEBHOOK_TOKEN` production
2. Cron refresh Zalo OA access_token (1h expire)
3. Landing page `phache.com.vn/dang-ky/pos-app` (Next.js)
4. UI test checklist: `docs/UI-TEST-CHECKLIST-2026-05-03.md`
5. CI/CD GitHub Actions (defer)
6. Helmet + rate limiting login (defer)
