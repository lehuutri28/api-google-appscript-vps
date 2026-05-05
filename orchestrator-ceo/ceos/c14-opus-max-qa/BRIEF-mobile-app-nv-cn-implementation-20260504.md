# BRIEF: Mobile App NV Chi Nhánh — Implementation Plan

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0011-MOBILE-APP-20260504)
> Ref ADR: `docs/adr/0011-mobile-app-nv-cn-react-native.md`
> Status: Chờ Opus CEO ERP + C9 UX/UI + C14 QA review trước khi assign sprint

---

## Tóm tắt

Mobile app React Native cho nhân viên 5 chi nhánh Vua An Toàn (NMVAT/HCM/HN/DN/CT). 5 module core: Chấm công + Tồn kho + Đặt NL + KPI + Task. Offline-first via WatermelonDB. 10 endpoint REST mới trên ERP NestJS.

---

## Effort Estimate

### Team Cần

| Role | Effort | Ghi chú |
|------|--------|---------|
| React Native Developer (fulltime) | 8-10 tuần | Senior RN, hiểu Expo SDK + WatermelonDB |
| Backend Developer (part-time 50%) | 8 tuần | NestJS, build 10 endpoint + 2 migration |
| UI/UX (C9) | 2 tuần | Crystal Glass theme extend sang RN Paper |
| QA (C8 + C14) | 2 tuần (phase cuối) | Test 10 offline case + 5 sync conflict |

**Tổng: 8-10 tuần calendar time** nếu chạy parallel BE + FE.

### Breakdown theo Module

| Module | RN Dev (ngày) | BE Dev (ngày) | Tổng |
|--------|--------------|--------------|------|
| Boilerplate + Auth + Device | 5 | 3 | 8 |
| Module 1: Chấm công | 6 | 4 | 10 |
| Module 2: Tồn kho | 4 | 2 | 6 |
| Module 3: Đặt NL | 5 | 3 | 8 |
| Module 4: KPI | 4 | 2 | 6 |
| Module 5: Task | 5 | 3 | 8 |
| Offline-first + Sync Engine | 6 | 4 | 10 |
| Push Notification setup | 2 | 1 | 3 |
| Crystal Glass theme RN | 4 | 0 | 4 |
| Testing + Bug fix | 5 | 3 | 8 |
| App Store submit + EAS | 3 | 0 | 3 |
| **Total** | **49** | **25** | **74** |

---

## Migration Reserve Numbers

Theo rule `feedback_migration_number_coordination` — phải check số mới nhất trước khi tạo.

**Reserve tạm thời:**
- `0117_mobile_devices.sql` — bảng đăng ký device + push token
- `0118_mobile_sync_state.sql` — checkpoint sync per device per table

**ACTION REQUIRED trước khi tạo:** Check số migration mới nhất trong `backend/drizzle/` để confirm 0117+0118 chưa bị claim bởi branch khác. Nếu bị conflict → dùng số tiếp theo.

---

## Coordinate Workstreams

### C9 UX/UI — Crystal Glass Theme React Native

**Deliverable cần từ C9:**
1. Design token file `crystal-glass.theme.ts` cho React Native Paper (matcha #4CAF50 + nâu #8B5E3C + tea gold #D4A373)
2. Font setup `Be Vietnam Pro` via `expo-google-fonts`
3. 5 template screen (Home Dashboard, Attendance, Inventory, KPI, Task)
4. Dark mode (🌙) support — ref memory `feedback_dark_mode_must_be_dark`
5. Navigation pattern: Tab bar 5 module + Stack per module

**NOTE C9:** React Native KHÔNG dùng ảnh phache.com.vn làm background (performance) — dùng màu kem `#F9F5F0` thay thế.

### Opus CEO ERP — 10 Endpoint Backend

**Deliverable cần từ Opus CEO ERP (hoặc dispatch worker):**
1. NestJS module `MobileModule` tách biệt, prefix `/mobile`
2. JWT strategy riêng `mobile` audience (TTL 24h access + 30d refresh)
3. 10 endpoint theo spec ADR-0011 Section "10 Endpoint REST"
4. 2 migration file (0117+0118) via Drizzle
5. Audit log integration cho 6 action types
6. RBAC guard: `inventory:read_production` block NL bí mật

**Sequence:** Backend endpoint TRƯỚC. RN team mock data, sau đó integrate.

### C8 QA — Test Plan

**Phải test trước release:**

#### 10 Test Case Offline

| # | Scenario | Expected |
|---|----------|---------|
| 1 | Check-in khi airplane mode | Lưu local, badge "Chờ sync", sync ngay khi có mạng |
| 2 | Check-in + tắt app trước sync | Sync hoàn thành khi mở lại app (background sync) |
| 3 | Submit đơn đặt NL offline | Queue local, sync khi có mạng, order_number trả về |
| 4 | Báo done task offline | Lưu local với timestamp đúng, sync sau |
| 5 | Xem tồn kho offline | Serve cache WatermelonDB, hiện "Cập nhật lúc HH:MM" |
| 6 | Xem KPI offline | Serve cache 1 giờ, warning nếu > 24h |
| 7 | Submit 2 lần cùng action (double tap) | Idempotency key ngăn duplicate, 1 record duy nhất |
| 8 | Offline > 8 giờ → check-in | Sync OK, server validate `client_timestamp` ±2h |
| 9 | Đặt NL 50 item offline | Batch sync hoạt động, không timeout |
| 10 | Network flaky (3G yếu) | Retry exponential backoff, không crash app |

#### 5 Test Case Sync Conflict

| # | Scenario | Expected Resolution |
|---|----------|---------------------|
| 1 | NV check-in offline, manager sửa giờ trên web → sync | `server_wins` — giờ server ghi đè |
| 2 | NV báo done task offline, manager cancel task trên web → sync | Task local update = `cancelled`, push notification cho NV |
| 3 | 2 device cùng submit check-in 1 NV | Server nhận `offline_uuid` khác nhau → conflict `duplicate`, trả existing_id cho device 2 |
| 4 | NV draft đơn đặt NL offline, SP discontinued trên server → sync | Server trả conflict item, NV nhận notification remove item |
| 5 | KPI update từ server sau khi app offline 2 ngày | `server_wins` hoàn toàn, cache replace, hiện "KPI đã cập nhật" toast |

#### Regression Checklist (mọi deploy mobile)

- [ ] Check-in + check-out flow end-to-end (online)
- [ ] Check-in offline → sync flow
- [ ] Barcode scan → inventory detail
- [ ] Internal order create + submit
- [ ] Task list load + complete
- [ ] KPI dashboard render đúng số
- [ ] Push notification nhận được
- [ ] Dark mode không bị white background (ref memory `feedback_dark_mode_must_be_dark`)
- [ ] App không crash khi rotate device
- [ ] Deep link `/tasks/:id` từ notification mở đúng screen

---

## Phased Rollout

### Phase 1 (Tuần 1-4): Foundation + Auth + Attendance

**Mục tiêu:** App chạy được trên iOS + Android, chấm công hoạt động offline.
- Boilerplate Expo + navigation + Crystal Glass theme
- JWT login + device registration
- Module Chấm công hoàn chỉnh (selfie + GPS + offline + sync)
- WatermelonDB setup + SyncEngine skeleton
- Endpoint 1-4 backend

**Deploy:** Internal test (TestFlight + Android APK direct), 5 NV NMVAT test pilot.

### Phase 2 (Tuần 5-7): Inventory + Order + Sync

**Mục tiêu:** Scan tồn kho + đặt NL offline hoạt động.
- Module Tồn kho (barcode scan + offline cache)
- Module Đặt NL (cart + submit + history)
- SyncEngine hoàn chỉnh (delta pull + bulk push + retry queue)
- Endpoint 5-6 + 9-10 backend

**Deploy:** Internal beta, 2 manager + 10 NV test.

### Phase 3 (Tuần 8-10): KPI + Task + QA + App Store

**Mục tiêu:** Full 5 module, App Store submit.
- Module KPI (dashboard + chart + ranking)
- Module Task (list + complete + notification)
- Push notification setup (Expo + EAS)
- C8 QA full test 10 offline + 5 conflict
- App Store submit (iOS) + Google Play (Android)
- Endpoint 7-8 backend

---

## Security Checklist

- [ ] JWT mobile audience tách biệt với web JWT
- [ ] Device registration required trước login (không login bare JWT)
- [ ] Inventory endpoint không lộ cost/supplier/BOM/formula (rule `feedback_security_nl_sx_no_leak_pos`)
- [ ] `inventory:read_production` guard cho kho NMVAT
- [ ] Audit log mọi 6 action types
- [ ] Selfie upload qua presigned S3 URL (không base64 lên server trực tiếp — Phase 2 refactor)
- [ ] GPS validation 500m radius (configurable per branch)
- [ ] Rate limit: login 5 fail → 15 phút lockout
- [ ] Push token encrypted tại rest
- [ ] `offline_uuid` idempotency cho tất cả write action

---

## Dependencies và Blockers

| Dependency | Owner | Status | Notes |
|-----------|-------|--------|-------|
| Crystal Glass RN theme | C9 UX/UI | TODO | Cần trước tuần 2 |
| 10 endpoint backend | Opus CEO ERP / Worker | TODO | Cần trước tuần 3 |
| 2 migration (0117+0118) | Opus CEO ERP / Worker | TODO | Confirm migration number |
| Expo EAS account setup | Letri / DevOps | TODO | App Store account $99/năm |
| Google Play account | Letri / DevOps | TODO | $25 one-time |
| Branch GPS coordinates config | C5 People / Letri | TODO | 5 tọa độ chi nhánh |
| KPI metric definitions | C5 People | TODO | Cần biết KPI nào NV cần xem |

---

## App Store Info (cần Letri xác nhận)

- **App Name:** "Vua An Toàn — Nhân viên" (hoặc tên Letri muốn)
- **Bundle ID iOS:** `vn.vuaantoan.staff`
- **Package Name Android:** `vn.vuaantoan.staff`
- **App icon:** Crystal Glass logo brand (C9 tạo)
- **Minimum iOS:** 16.0 (Expo SDK 51 requirement)
- **Minimum Android:** API 26 (Android 8.0)

---

## Questions cho Opus CEO trước khi Dispatch

1. Migration number 0117+0118 có conflict không? Cần check `backend/drizzle/` branch khác
2. `MobileModule` NestJS — tách module riêng hay extend `AttendanceModule`/`InventoryModule` hiện có?
3. KPI metric schema hiện tại (C5 People) đã có chưa? Mobile cần `GET /kpi/me`
4. Selfie storage: S3 hay local filesystem server? Cần quyết trước tuần 1
5. Face recognition (check-in verify) — Phase 2 hay loại bỏ hoàn toàn?

---

## TASK LOG Entry

`[WORKER-SONNET] [DONE] [ID: ADR-0011-MOBILE-APP-20260504] ADR-0011 + BRIEF mobile app NV chi nhánh React Native offline-first — 5 module core + 10 endpoint + 2 migration + test plan`
