# ADR-0011: Mobile App Nhân viên Chi nhánh — React Native + Offline-First

> Created: 2026-05-04
> Author: Worker Sonnet 4.6 (ADR-0011-MOBILE-APP-20260504)
> Status: **Proposed** (chờ Opus CEO ERP review + C9 UX/UI Crystal Glass RN + Letri ACK)
> Reviewers: Opus CEO ERP, C9 UX/UI, C5 People+Eco, C8 QA, C14 Opus MAX QA, Letri

---

## Bối cảnh

**Vua An Toàn có 5 chi nhánh hoạt động:**
- **NMVAT** — nhà máy sản xuất nguyên liệu (Vua An Toàn)
- **HCM** — chi nhánh TP.HCM
- **HN** — chi nhánh Hà Nội
- **DN** — chi nhánh Đà Nẵng
- **CT** — chi nhánh Cần Thơ

**Nhân viên chi nhánh (NV CN) cần thực hiện hàng ngày:**
1. Chấm công (check-in/out) với xác thực vị trí + selfie
2. Kiểm tra tồn kho (quét barcode hoặc nhập mã SP)
3. Đặt nguyên liệu từ kho NMVAT (internal requisition order)
4. Xem KPI cá nhân tháng + tiến độ + xếp hạng
5. Nhận task từ manager + báo hoàn thành

**Vấn đề hiện tại:**
- ERP web (Next.js) có đầy đủ tính năng nhưng **UX kém trên mobile** — responsive không phải native experience
- NV hay xử lý offline hoặc 3G yếu tại kho, nhà máy, địa điểm giao hàng
- Không có push notification cho task/KPI alert
- Chấm công qua web khó xác thực (giả GPS, ảnh cũ)
- 8 SaaS đối thủ (KiotViet/Sapo/iPOS/Toast/MISA/Getfly/Haravan/POS365) đều có native mobile app cho NV

**Tại sao phải quyết định bây giờ:**
- Sprint 3/4 roadmap đã có module C5 People (HRM) — mobile attendance là phần bổ sung tự nhiên
- C9 UX/UI đang chuẩn hóa Crystal Glass design system — cần extend sang React Native TRƯỚC khi có nhiều component custom
- ERP API backend đã đủ endpoint web; cần layer mobile-specific (JWT TTL dài + biometric + delta sync)
- Thiếu native app làm NV dùng Zalo group để báo tồn kho → mất data trail + audit log

---

## Quyết định

### D1. Stack: React Native 0.74+ với Expo SDK

**React Native** là lựa chọn chính, KHÔNG phải PWA, Flutter hay Native riêng.

Cấu hình tech stack:
```
React Native 0.74+       — cross-platform iOS + Android, JSX share pattern với Next.js
Expo SDK 51+             — managed workflow, OTA update qua EAS Update
TanStack Query v5        — server state sync với ERP API (caching, background refetch)
Zustand v4               — local UI state (modal, form draft, offline queue UI)
react-native-mmkv        — key-value storage (token, user pref, last sync ts)
WatermelonDB             — offline-first relational DB (sync với Postgres via delta API)
React Native Paper 5+    — UI component library (Material Design base, theme override Crystal Glass)
Expo Notifications       — push notification (APNs + FCM via Expo push service)
Expo Camera              — selfie capture chấm công + quét barcode SP
Expo Location            — GPS check-in location validation
Sentry React Native      — error tracking + crash reporting
```

### D2. Architecture: Offline-First với Delta Sync

Mọi action NV được persist local (WatermelonDB) trước. Sync lên ERP xảy ra:
- Ngay lập tức nếu có mạng (foreground sync)
- Background sync khi app về background
- Manual retry khi NV tap "Đồng bộ" trong tình huống offline kéo dài

**Conflict resolution:**
- `server_wins`: dữ liệu nghiệp vụ (tồn kho, KPI, task status từ manager)
- `client_wins`: draft form chưa submit, UI preference, local notification read state

### D3. 10 Endpoint REST mới cho ERP Backend

Mobile cần layer riêng (prefix `/mobile`) để tách concern:
- JWT TTL dài hơn (30 ngày, gia hạn qua biometric thay vì password)
- Response format gọn hơn (loại bỏ field nội bộ không cần thiết)
- Delta sync endpoint tách biệt khỏi REST CRUD thông thường

### D4. Migration: 2 bảng mới, reserve số 0117 + 0118

```
0117_mobile_devices.sql         — device registration, push token, biometric key hash
0118_mobile_sync_state.sql      — sync checkpoint per device per table
```

### D5. Crystal Glass Theme trên React Native

C9 UX/UI extend design tokens Crystal Glass sang React Native Paper theme override:
- Primary: `#4CAF50` (matcha green)
- Secondary: `#8B5E3C` (nâu trà)
- Accent: `#D4A373` (tea gold)
- Font: `Be Vietnam Pro` via Expo Google Fonts
- Background: `#F9F5F0` (kem nhạt, thay thế ảnh web trên mobile vì performance)

---

## Alternatives Đã Xem Xét

### Alt 1: PWA (Progressive Web App)

**Ưu điểm:**
- KHÔNG cần build native app, deploy qua URL
- Dùng lại 100% codebase Next.js hiện có
- Không cần App Store approval

**Nhược điểm:**
- Không có native camera API đủ mạnh cho selfie + GPS chấm công
- Background sync không ổn định trên iOS Safari (service worker bị kill)
- Push notification trên iOS Safari còn hạn chế (chỉ PWA 16.4+, nhiều bug)
- Offline-first khó implement hơn nhiều so với WatermelonDB native
- UX kém hơn native 20-30% trên các thao tác scan barcode

**Kết luận: Loại** — selfie + GPS + barcode scan + background sync là 4 dealbreaker.

### Alt 2: Flutter

**Ưu điểm:**
- Performance native tốt (Dart compiled to ARM)
- Design system Cupertino + Material tùy biến dễ
- Hot reload nhanh

**Nhược điểm:**
- **Team hiện tại = TypeScript/React stack** — Flutter/Dart là ngôn ngữ mới, learning curve 3-6 tháng
- Không share được code với Next.js web (2 codebase riêng)
- Ecosystem JS (TanStack Query, Zustand) không dùng được
- Ít plugin Expo-quality so với React Native ecosystem 2026

**Kết luận: Loại** — team risk quá cao, không có nhân lực Dart.

### Alt 3: Native iOS + Native Android (Swift + Kotlin)

**Ưu điểm:**
- Performance tốt nhất
- Access full native API
- App Store review dễ hơn (ít conflict)

**Nhược điểm:**
- Cần **2 codebase riêng biệt**, x2 effort
- Cần 2 developer (iOS + Android) thay vì 1 RN dev
- Đội ngũ hiện tại KHÔNG có Swift/Kotlin
- Time to market chậm nhất (ước tính +4-6 tháng so với RN)

**Kết luận: Loại** — cost/headcount không phù hợp startup scale hiện tại.

### Alt 4: React Native (được chọn) — tại sao thắng

- Team đã biết React + TypeScript → learning curve thấp nhất
- Share business logic, validation, type với Next.js web qua shared packages
- Expo SDK giải quyết phần lớn native API (camera, GPS, notifications) không cần viết native module
- WatermelonDB = best-in-class offline-first cho React Native, proven ở Nozbe/Dropsource
- OTA update (EAS Update) không cần App Store review cho hotfix
- Ecosystem 2026: React Native Paper, TanStack Query v5, Zustand v4 đều mature

---

## Offline-First Pattern

### Luồng dữ liệu

```
NV thực hiện action (check-in, đặt NL, báo task done)
         |
         v
[1] Persist local WatermelonDB (optimistic write)
    - Gán sync_status = 'pending'
    - Gán local_id = uuid()
    - Timestamp created_at local
         |
         v
[2] Update UI ngay lập tức (optimistic UI)
    - NV thấy action thành công ngay
    - Hiện badge "chờ đồng bộ" nếu offline
         |
         v
[3] SyncEngine check network state
    - Online? → flush queue ngay
    - Offline? → add to retry queue
         |
         v
[4] POST /mobile/sync/push (batch, max 50 records/request)
    - Server validate + persist
    - Server trả về server_ids[] + conflicts[]
         |
         v
[5] Reconcile local DB
    - Map local_id → server_id
    - Apply conflict resolution (server_wins cho nghiệp vụ)
    - Update sync_status = 'synced'
         |
         v
[6] GET /mobile/sync/changes?since=<last_sync_ts>
    - Pull delta từ server (KPI mới, task mới, inventory update)
    - Merge vào local WatermelonDB
    - Update last_sync_ts trong MMKV
```

### Retry Queue

```
Queue: MMKV key 'sync_queue' = Array<SyncAction>

SyncAction {
  id: uuid
  type: 'attendance' | 'internal_order' | 'task_complete'
  payload: object
  created_at: timestamp
  attempt_count: number
  next_retry_at: timestamp
}

Backoff: min(attempt_count^2 * 30s, 1800s)
// Attempt 1: 30s, 2: 120s, 3: 270s, 4: 480s, max: 30 phút

Max attempts: 48 (tổng ~24h offline coverage)
After max: flag as 'failed', alert NV sync thủ công
```

### Conflict Resolution Rules

| Table | Field | Strategy | Lý do |
|-------|-------|----------|-------|
| attendance | check_in_time | server_wins | Server có NTP chuẩn, chống sửa giờ |
| attendance | selfie_url | server_wins | Server xác thực ảnh |
| attendance | gps_lat/lng | client_wins | Client có GPS thật, server chỉ validate |
| internal_orders | status | server_wins | Approval flow trên server |
| internal_orders | items (draft) | client_wins | Draft chưa submit là của client |
| tasks | status | server_wins | Manager có quyền override |
| tasks | note_by_nv | client_wins | Note của NV là của NV |
| kpi | all fields | server_wins | KPI = tính toán server |
| inventory | quantity | server_wins | Source of truth = ERP |

---

## Architecture Diagram

### Layer Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    REACT NATIVE APP                      │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │                  UI Layer                         │   │
│  │  React Native Paper (Crystal Glass theme)         │   │
│  │  Screens: Attendance / Inventory / Order /        │   │
│  │           KPI / Tasks                             │   │
│  └──────────────────────┬───────────────────────────┘   │
│                         │                                │
│  ┌──────────────────────▼───────────────────────────┐   │
│  │              State Layer                          │   │
│  │  TanStack Query v5 ──── Zustand v4                │   │
│  │  (server state cache)   (local UI state)          │   │
│  └──────────────────────┬───────────────────────────┘   │
│                         │                                │
│  ┌──────────────────────▼───────────────────────────┐   │
│  │              API Client Layer                     │   │
│  │  Axios + interceptors (JWT inject, 401 refresh)   │   │
│  │  Request queue (offline buffer)                   │   │
│  └──────────┬──────────────────────┬────────────────┘   │
│             │ online               │ offline             │
│  ┌──────────▼──────────┐  ┌───────▼────────────────┐   │
│  │  Direct API call    │  │  Offline DB Layer       │   │
│  │  (foreground)       │  │  WatermelonDB           │   │
│  └──────────┬──────────┘  │  (SQLite underneath)    │   │
│             │              └───────┬────────────────┘   │
│             │                      │                     │
│  ┌──────────▼──────────────────────▼────────────────┐   │
│  │              Sync Engine Layer                    │   │
│  │  Background sync worker                           │   │
│  │  Retry queue (MMKV)                               │   │
│  │  Conflict resolver                                │   │
│  │  Delta checkpoint (MMKV: last_sync_ts)            │   │
│  └──────────────────────┬───────────────────────────┘   │
└─────────────────────────┼───────────────────────────────┘
                          │ HTTPS / JWT
         ─────────────────┼──────────────────
                          │
┌─────────────────────────▼───────────────────────────────┐
│                  ERP BACKEND (NestJS)                    │
│                                                          │
│  Mobile API Layer (/mobile/*)                            │
│  ┌──────────────────────────────────────────────────┐   │
│  │  AuthModule    AttendanceModule   InventoryModule │   │
│  │  KPIModule     TaskModule         SyncModule      │   │
│  └──────────────────────┬───────────────────────────┘   │
│                         │                                │
│  ┌──────────────────────▼───────────────────────────┐   │
│  │  Drizzle ORM + Postgres 16                        │   │
│  │  (existing tables + 2 new: mobile_devices,        │   │
│  │   mobile_sync_state)                              │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Flow: Chấm Công Offline → Sync

```
NV bấm "CHECK-IN"
      │
      ▼
Chụp selfie (Expo Camera)
      │
      ▼
Lấy GPS (Expo Location) ──── timeout 10s ──► GPS unavailable: hiện warning
      │                                       NV confirm manual location
      ▼
Validate GPS within branch radius (500m)
      │ fail                    │ pass
      ▼                         ▼
"Ngoài vùng check-in"    Write WatermelonDB
UI cho override           attendance record
(manager OTP required)    sync_status='pending'
                               │
                               ▼
                    Network available?
                    /              \
                  YES               NO
                   │                │
                   ▼                ▼
        POST /mobile/           Show badge
        attendance/check-in     "Chờ sync"
        (with selfie S3 URL      Queue retry
        + GPS + device_id)       30s backoff
                   │
                   ▼
          Server validate
          (face compare
          optional, Phase 2)
                   │
                   ▼
          Return server_id
          Update local record
          sync_status='synced'
                   │
                   ▼
          Show "Đã chấm công"
          Toast + vibrate
```

---

## 5 Module Core — Spec Chi Tiết

---

### Module 1: Chấm Công (Attendance)

#### User Journey

1. NV mở app → tap "Chấm công" từ Home Dashboard
2. App xin quyền Camera + Location (lần đầu tiên)
3. App hiện camera preview → NV chụp selfie (nút tròn to, dễ tap)
4. App tự động lấy GPS location (spinner max 10s)
5. App validate GPS trong bán kính 500m của chi nhánh NV thuộc
6. NV xác nhận → Write local + submit API (hoặc queue nếu offline)
7. Hiện kết quả: "Check-in lúc HH:MM — [Tên chi nhánh]"

**Check-out** tương tự nhưng không cần selfie (optional setting của manager).

#### Screen List

| Screen | Route | Mô tả |
|--------|-------|--------|
| AttendanceHome | `/attendance` | Lịch sử tuần + nút Check-in/Check-out to |
| CheckInCamera | `/attendance/checkin` | Camera preview + nút chụp + GPS status |
| CheckInConfirm | `/attendance/confirm` | Preview ảnh + GPS map + nút Xác nhận |
| AttendanceHistory | `/attendance/history` | Calendar view, filter tháng, export |
| OvertimeRequest | `/attendance/overtime` | Form đăng ký OT (Phase 2) |

#### API Endpoints

```
POST /mobile/attendance/check-in
  Body: {
    branch_id: uuid,
    selfie_base64: string,       // max 800KB, compress client-side
    gps_lat: number,
    gps_lng: number,
    gps_accuracy: number,        // meters
    device_id: string,           // from mobile_devices table
    client_timestamp: ISO8601,
    offline_uuid: uuid           // idempotency key từ local WatermelonDB
  }
  Response: {
    server_id: uuid,
    check_in_time: ISO8601,
    branch_name: string,
    status: 'ok' | 'out_of_range' | 'duplicate'
  }

POST /mobile/attendance/check-out
  Body: { same pattern, check_out_note: string optional }
```

#### Permissions Cần

- `attendance:create` — check-in/out bản thân
- `attendance:read_own` — xem lịch sử bản thân
- `attendance:admin` — xem/sửa lịch sử NV khác (chỉ manager)
- `device:register` — đăng ký device mới

#### Edge Cases Offline

| Case | Xử lý |
|------|-------|
| GPS timeout | Cho NV confirm manually, gắn flag `gps_manual=true`, manager review |
| Selfie > 800KB | Client-side compress xuống JPEG 70% trước submit |
| Check-in trùng (submit 2 lần khi network flaky) | `offline_uuid` làm idempotency key — server deduplicate |
| Device offline > 8 giờ | Sync khi có mạng, server validate `client_timestamp` vs server time ±2h |
| Chi nhánh không có bán kính GPS config | Fallback: không validate GPS, flag `gps_validation_skipped=true` |
| Check-in lúc 0:00 (ngày mới) | Server dùng `client_timestamp` timezone NV (UTC+7) |

---

### Module 2: Check Tồn Kho (Inventory Check)

#### User Journey

1. NV tap "Tồn kho" từ Home
2. Chọn: [Quét barcode] hoặc [Nhập mã SP]
3. Camera barcode scanner mở → quét mã 893xxx
4. App tìm trong local cache (WatermelonDB) trước → hiện ngay
5. Background: fetch realtime từ ERP API
6. Hiện kết quả: tên SP + tồn từng kho trong chi nhánh NV
7. NV có thể tap "Xem tất cả chi nhánh" (nếu có quyền)

#### Screen List

| Screen | Route | Mô tả |
|--------|-------|--------|
| InventorySearch | `/inventory` | Thanh tìm kiếm + scan button + recents |
| BarcodeScanner | `/inventory/scan` | Full-screen camera barcode scanner |
| ProductDetail | `/inventory/:sku` | Tên + barcode + tồn từng kho + lịch sử |
| InventoryHistory | `/inventory/:sku/history` | Lịch sử xuất nhập 30 ngày |

#### API Endpoints

```
GET /mobile/inventory/sku/:sku
  Response: {
    product_id: uuid,
    sku: string,
    name: string,
    unit: string,
    stock_by_warehouse: [
      {
        warehouse_id: uuid,
        warehouse_name: string,
        branch_name: string,
        quantity: number,
        updated_at: ISO8601
      }
    ],
    last_movement_at: ISO8601
  }
  Cache: 5 phút (staleTime TanStack Query)
  Offline: serve from WatermelonDB cache, show "Cập nhật lúc HH:MM"
```

#### Permissions Cần

- `inventory:read_own_branch` — xem tồn kho chi nhánh mình
- `inventory:read_all` — xem tất cả chi nhánh (manager+)
- `inventory:read_production` — xem kho NMVAT (chỉ NMVAT staff, KHÔNG leak NL công thức)

**NOTE bảo mật:** Endpoint này CHỈ trả về `quantity` + `product_name`. KHÔNG trả về `cost`, `supplier`, `BOM`, `formula_secret`. Respect rule `feedback_security_nl_sx_no_leak_pos`.

#### Edge Cases Offline

| Case | Xử lý |
|------|-------|
| SKU không có trong cache | Hiện "Không tìm thấy offline — kết nối mạng để tìm kiếm" |
| Barcode nhận dạng sai | Cho NV nhập tay, log `scan_confidence` |
| Tồn âm (data lỗi ERP) | Hiện 0, flag màu đỏ, không ẩn |
| SP không thuộc chi nhánh NV | Hiện "SP không có trong chi nhánh [X] — xem toàn hệ thống?" |
| Cache stale > 24h | Warning banner "Dữ liệu có thể cũ, vui lòng đồng bộ" |

---

### Module 3: Đặt Nguyên Liệu (Internal Requisition Order)

#### User Journey

1. NV tap "Đặt NL" từ Home
2. Hiện danh sách SP có thể đặt (filter: branch có quyền đặt từ NMVAT)
3. NV tìm kiếm hoặc browse category → tap SP → nhập số lượng cần
4. Thêm vào giỏ hàng nội bộ (local)
5. NV xem lại giỏ + note bổ sung → tap "Gửi đơn"
6. App lưu local + submit API (queue nếu offline)
7. NV nhận notification khi đơn được duyệt/từ chối bởi manager NMVAT

#### Screen List

| Screen | Route | Mô tả |
|--------|-------|--------|
| OrderCatalog | `/internal-order` | Browse catalog SP đặt được |
| OrderCart | `/internal-order/cart` | Giỏ hàng nội bộ + note |
| OrderSubmit | `/internal-order/submit` | Review + confirm + gửi |
| OrderHistory | `/internal-order/history` | Danh sách đơn đã đặt + status |
| OrderDetail | `/internal-order/:id` | Chi tiết đơn + tracking |

#### API Endpoints

```
POST /mobile/inventory/internal-order
  Body: {
    requesting_branch_id: uuid,
    items: [
      {
        product_id: uuid,
        requested_quantity: number,
        unit: string,
        note: string
      }
    ],
    total_note: string,
    requested_delivery_date: ISO8601,
    offline_uuid: uuid
  }
  Response: {
    order_id: uuid,
    order_number: string,   // PN-20260504-001
    status: 'pending_approval',
    created_at: ISO8601
  }

GET /mobile/inventory/internal-orders?branch_id=&status=&page=
  // Lịch sử đơn đặt NL
```

#### Permissions Cần

- `internal_order:create` — tạo đơn đặt NL (NV CN)
- `internal_order:read_own_branch` — xem đơn của chi nhánh mình
- `internal_order:approve` — duyệt/từ chối (NMVAT manager)
- `catalog:read_for_purchase` — xem catalog SP có thể đặt

**NOTE bảo mật:** Catalog hiển thị trong module này: CHỈ SP có `is_for_purchase=true` VÀ `is_internal_transfer=true`. KHÔNG hiện NVL nguyên liệu mật (công thức bí mật NMVAT).

#### Edge Cases Offline

| Case | Xử lý |
|------|-------|
| Đặt offline, mạng yếu | Draft lưu local MMKV, submit khi có mạng |
| SP hết hạn đặt hoặc discontinued | Server trả conflict, NV nhận notification "SP X không còn khả dụng" |
| Trùng đơn (double submit) | `offline_uuid` dedup ở server |
| Giỏ hàng chứa SP không được phép | Client validate trước (catalog filter), server validate lại |
| Manager timeout không duyệt | Sau 48h: auto-escalate Notification đến manager cấp trên |

---

### Module 4: KPI Cá Nhân (Personal KPI Dashboard)

#### User Journey

1. NV tap "KPI" từ Home
2. Hiện dashboard tháng hiện tại: % hoàn thành tổng thể + từng chỉ số
3. NV swipe để xem KPI tháng trước (so sánh)
4. Hiện ranking NV trong chi nhánh (ẩn tên người khác nếu config)
5. Tap vào từng chỉ số để xem breakdown chi tiết
6. Nhận push notification khi KPI đạt milestone (80%, 100%, vượt KPI)

#### Screen List

| Screen | Route | Mô tả |
|--------|-------|--------|
| KPIDashboard | `/kpi` | Tổng quan tháng + radar chart + overall % |
| KPIDetail | `/kpi/:metric_id` | Breakdown + lịch sử ngày + ghi chú |
| KPIHistory | `/kpi/history` | Timeline 6 tháng + trend |
| KPIRanking | `/kpi/ranking` | Bảng xếp hạng chi nhánh |

#### API Endpoints

```
GET /mobile/kpi/me?period=current
  Response: {
    employee_id: uuid,
    period: { month: number, year: number },
    overall_percent: number,
    metrics: [
      {
        metric_id: uuid,
        name: string,
        target: number,
        actual: number,
        unit: string,
        percent: number,
        trend: 'up' | 'down' | 'flat'
      }
    ],
    ranking_in_branch: number,
    branch_total_employees: number
  }
  Cache: 1 giờ (background refresh)

GET /mobile/kpi/me?period=YYYY-MM    // KPI tháng cụ thể
```

#### Permissions Cần

- `kpi:read_own` — xem KPI bản thân
- `kpi:read_branch` — xem KPI team (manager)
- `kpi:read_ranking` — xem bảng xếp hạng (configurable: ẩn/hiện)

#### Edge Cases Offline

| Case | Xử lý |
|------|-------|
| Chưa có KPI tháng hiện tại | Hiện "KPI chưa được thiết lập — liên hệ manager" |
| KPI data stale (offline) | Serve cache, hiện "Cập nhật lần cuối: HH:MM DD/MM" |
| Ranking ẩn (config off) | Ẩn số thứ hạng, chỉ hiện % bản thân |
| Metric undefined (NaN) | Hiện "--" không phải 0, tránh hiểu nhầm |
| KPI 0% đầu tháng | Hiện progress bar 0% kèm text "Chưa có data" |

---

### Module 5: Task Management (Nhận & Báo Kết Quả)

#### User Journey

1. NV nhận push notification "Bạn có task mới từ [Manager Name]"
2. Mở app → tab Tasks → thấy task mới highlight
3. NV đọc mô tả task + deadline + priority
4. NV tap "Bắt đầu" → status = `in_progress`
5. NV hoàn thành → tap "Báo done" → nhập note + attach ảnh proof (optional)
6. Manager nhận notification "NV X báo done task Y"
7. Manager confirm hoặc yêu cầu làm lại → NV nhận notification kết quả

#### Screen List

| Screen | Route | Mô tả |
|--------|-------|--------|
| TaskList | `/tasks` | Danh sách tasks + filter (pending/in_progress/done) |
| TaskDetail | `/tasks/:id` | Mô tả đầy đủ + attachments + comment thread |
| TaskComplete | `/tasks/:id/complete` | Form báo done + note + ảnh proof |
| TaskHistory | `/tasks/history` | Tasks đã hoàn thành + kết quả |

#### API Endpoints

```
GET /mobile/tasks/me?status=pending&page=1&limit=20
  Response: {
    tasks: [
      {
        task_id: uuid,
        title: string,
        description: string,
        priority: 'low' | 'normal' | 'high' | 'urgent',
        deadline: ISO8601,
        assigned_by: { name, avatar_url },
        status: 'pending' | 'in_progress' | 'done' | 'rejected',
        created_at: ISO8601
      }
    ],
    total: number
  }

POST /mobile/tasks/:id/complete
  Body: {
    completion_note: string,
    proof_photos: string[],    // S3 URLs, upload trước
    completed_at: ISO8601,
    offline_uuid: uuid
  }
  Response: {
    task_id: uuid,
    status: 'done',
    needs_manager_confirm: boolean
  }

PATCH /mobile/tasks/:id/start   // status → in_progress
```

#### Permissions Cần

- `task:read_own` — xem task được giao cho mình
- `task:update_own` — update status task của mình
- `task:create` — tạo task (chỉ manager)
- `task:assign` — giao task cho NV (chỉ manager)

#### Edge Cases Offline

| Case | Xử lý |
|------|-------|
| Báo done khi offline | Lưu local, sync khi có mạng. Deadline server validate theo server time |
| Task deadline đã qua khi sync | Server flag `completed_after_deadline`, manager review |
| Upload ảnh proof thất bại | Retry upload riêng biệt, không block task complete flow |
| Task bị thu hồi khi đang offline | Khi sync: local task update status='cancelled', notification cho NV |
| 2 NV cùng task (assign lại) | Server lưu `assigned_to_history[]`, NV cũ thấy "Task đã được chuyển" |

---

## 10 Endpoint REST ERP Backend Cần Build

### Tổng quan

Tất cả endpoint prefix `/mobile/` để phân biệt với REST API web hiện có.
Authentication: JWT với `audience: 'mobile'` claim — tách TTL policy.

```
Authorization: Bearer <jwt_token>
X-Device-Id: <device_id>        // từ mobile_devices table
X-App-Version: 1.0.0             // để server support multi-version
```

### Endpoint 1: Mobile Auth Login

```
POST /mobile/auth/login
Auth: none (public endpoint)

Request:
{
  "username": "nv@vuaantoan.vn",
  "password": "<hash>",
  "device_id": "uuid-from-device",     // thiết bị đã đăng ký
  "device_info": {
    "platform": "ios" | "android",
    "os_version": "17.4",
    "app_version": "1.0.0",
    "push_token": "ExponentPushToken[...]"
  }
}

Response 200:
{
  "access_token": "...",          // JWT TTL: 24h (shorter for security)
  "refresh_token": "...",         // TTL: 30d, biometric-refreshable
  "token_type": "Bearer",
  "employee": {
    "id": "uuid",
    "name": "Nguyễn Văn A",
    "branch_id": "uuid",
    "branch_name": "Chi nhánh HCM",
    "role": "staff" | "manager"
  }
}

Response 401: wrong credentials
Response 403: device not registered (require device registration flow)
Response 429: too many attempts (5 fail → 15 phút lockout)
```

### Endpoint 2: Mobile Auth Biometric Refresh

```
POST /mobile/auth/biometric-refresh
Auth: Bearer refresh_token

Request:
{
  "refresh_token": "...",
  "device_id": "...",
  "biometric_assertion": "..."    // FIDO2 assertion (Phase 2)
}

Response: { access_token, expires_in }
```

### Endpoint 3: Attendance Check-In

```
POST /mobile/attendance/check-in
Auth: Bearer (mobile)

Request:
{
  "branch_id": "uuid",
  "selfie_base64": "data:image/jpeg;base64,...",  // max 800KB
  "gps_lat": 10.7769,
  "gps_lng": 106.7009,
  "gps_accuracy": 15.5,           // meters
  "device_id": "uuid",
  "client_timestamp": "2026-05-04T08:30:00+07:00",
  "offline_uuid": "uuid"          // idempotency key
}

Response 200:
{
  "server_id": "uuid",
  "check_in_time": "2026-05-04T08:30:05+07:00",
  "branch_name": "Chi nhánh HCM",
  "gps_validated": true,
  "distance_from_branch": 123.4,  // meters
  "status": "ok"
}

Response 409: { "status": "duplicate", "existing_id": "uuid" }
Response 422: { "status": "out_of_range", "distance": 1234 }
```

### Endpoint 4: Attendance Check-Out

```
POST /mobile/attendance/check-out
Auth: Bearer (mobile)

Request: { same pattern as check-in, gps optional, check_out_note optional }

Response 200: { server_id, check_out_time, total_hours, status: "ok" }
Response 422: { "status": "no_checkin_found" }  // check-out không có check-in
```

### Endpoint 5: Inventory SKU Detail

```
GET /mobile/inventory/sku/:sku
Auth: Bearer (mobile)
Cache-Control: max-age=300 (5 phút, ERP set header)

Response 200:
{
  "product_id": "uuid",
  "sku": "8936089720022",
  "name": "Trà Sencha Xanh Wecha 100g",
  "unit": "túi",
  "category": "Trà",
  "stock_by_warehouse": [
    {
      "warehouse_id": "uuid",
      "warehouse_name": "Kho HCM Bán",
      "branch_id": "uuid",
      "branch_name": "Chi nhánh HCM",
      "quantity": 45,
      "updated_at": "2026-05-04T07:00:00Z"
    }
  ],
  "last_movement_at": "2026-05-03T14:22:00Z"
}
// NOTE: KHÔNG có cost, supplier_id, formula, BOM

Response 404: { "message": "SKU not found" }
Response 403: { "message": "No permission to view this product" }
```

### Endpoint 6: Create Internal Order

```
POST /mobile/inventory/internal-order
Auth: Bearer (mobile)

Request:
{
  "requesting_branch_id": "uuid",
  "items": [
    {
      "product_id": "uuid",
      "requested_quantity": 50,
      "unit": "kg",
      "note": "Cần gấp cho sự kiện 10/5"
    }
  ],
  "total_note": "Đơn định kỳ tuần 1 tháng 5",
  "requested_delivery_date": "2026-05-07",
  "offline_uuid": "uuid"
}

Response 201:
{
  "order_id": "uuid",
  "order_number": "PN-20260504-001",
  "status": "pending_approval",
  "created_at": "2026-05-04T09:15:00Z",
  "estimated_review_by": "2026-05-05T17:00:00Z"
}

Response 409: { "status": "duplicate", "existing_order_id": "uuid" }
Response 422: { "errors": [{ "product_id": "xxx", "reason": "product_not_available" }] }
```

### Endpoint 7: Personal KPI

```
GET /mobile/kpi/me?period=current
GET /mobile/kpi/me?period=2026-04
Auth: Bearer (mobile)

Response 200:
{
  "employee_id": "uuid",
  "employee_name": "Nguyễn Văn A",
  "period": { "month": 5, "year": 2026, "label": "Tháng 5/2026" },
  "overall_percent": 73.5,
  "metrics": [
    {
      "metric_id": "uuid",
      "name": "Doanh số bán",
      "target": 50000000,
      "actual": 36750000,
      "unit": "VND",
      "percent": 73.5,
      "trend": "up",
      "trend_vs_last_month": +5.2
    }
  ],
  "ranking_in_branch": 2,
  "branch_total_employees": 5,
  "last_updated": "2026-05-04T06:00:00Z"
}

Response 404: { "message": "No KPI configured for this employee" }
```

### Endpoint 8: Get My Tasks

```
GET /mobile/tasks/me?status=pending&page=1&limit=20
Auth: Bearer (mobile)

Response 200:
{
  "tasks": [
    {
      "task_id": "uuid",
      "title": "Kiểm đếm tồn kho kho A",
      "description": "Kiểm đếm toàn bộ SP nhóm Trà trước 17h",
      "priority": "high",
      "deadline": "2026-05-04T17:00:00Z",
      "assigned_by": {
        "id": "uuid",
        "name": "Trần Thị B",
        "avatar_url": "https://..."
      },
      "status": "pending",
      "created_at": "2026-05-04T08:00:00Z",
      "attachments": []
    }
  ],
  "total": 3,
  "page": 1,
  "limit": 20
}
```

### Endpoint 9: Complete Task

```
POST /mobile/tasks/:id/complete
Auth: Bearer (mobile)

Request:
{
  "completion_note": "Đã kiểm đếm xong, tổng 423 SP, báo cáo đính kèm",
  "proof_photos": ["https://s3.../proof1.jpg"],
  "completed_at": "2026-05-04T16:45:00Z",
  "offline_uuid": "uuid"
}

Response 200:
{
  "task_id": "uuid",
  "status": "done",
  "needs_manager_confirm": true,
  "completed_at": "2026-05-04T16:45:00Z"
}

Response 404: task not found hoặc not assigned to me
Response 409: { "status": "duplicate", "message": "Task already completed" }
Response 422: { "status": "already_cancelled" }
```

### Endpoint 10: Delta Sync Pull + Push

```
// PULL: lấy thay đổi từ server kể từ timestamp
GET /mobile/sync/changes?since=2026-05-04T06:00:00Z&tables=inventory,tasks,kpi
Auth: Bearer (mobile)

Response 200:
{
  "server_time": "2026-05-04T09:30:00Z",
  "changes": {
    "inventory": [
      { "product_id": "uuid", "sku": "...", "warehouse_id": "uuid",
        "quantity": 45, "updated_at": "...", "_deleted": false }
    ],
    "tasks": [ ... ],
    "kpi": [ ... ]
  },
  "next_since": "2026-05-04T09:30:00Z"   // checkpoint mới
}

// PUSH: đẩy offline actions lên server
POST /mobile/sync/push
Auth: Bearer (mobile)

Request:
{
  "device_id": "uuid",
  "actions": [
    {
      "type": "attendance_checkin",
      "offline_uuid": "uuid",
      "payload": { ... },
      "client_timestamp": "..."
    },
    {
      "type": "task_complete",
      "offline_uuid": "uuid",
      "payload": { ... },
      "client_timestamp": "..."
    }
  ]
}

Response 200:
{
  "results": [
    {
      "offline_uuid": "uuid",
      "status": "ok",
      "server_id": "uuid"
    },
    {
      "offline_uuid": "uuid",
      "status": "conflict",
      "conflict_type": "duplicate",
      "existing_server_id": "uuid"
    }
  ]
}
```

---

## Migration Reserve

### 0117: mobile_devices

```sql
-- 0117_mobile_devices.sql
CREATE TABLE mobile_devices (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_id     UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  device_uuid     VARCHAR(64) NOT NULL UNIQUE,
  platform        VARCHAR(10) NOT NULL CHECK (platform IN ('ios', 'android')),
  os_version      VARCHAR(20),
  app_version     VARCHAR(20),
  push_token      TEXT,                    -- Expo push token
  biometric_key   TEXT,                    -- FIDO2 public key hash (Phase 2)
  is_active       BOOLEAN DEFAULT true,
  last_seen_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_mobile_devices_employee ON mobile_devices(employee_id);
CREATE INDEX idx_mobile_devices_push_token ON mobile_devices(push_token) WHERE push_token IS NOT NULL;
```

### 0118: mobile_sync_state

```sql
-- 0118_mobile_sync_state.sql
CREATE TABLE mobile_sync_state (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id       UUID NOT NULL REFERENCES mobile_devices(id) ON DELETE CASCADE,
  table_name      VARCHAR(50) NOT NULL,
  last_sync_ts    TIMESTAMPTZ NOT NULL DEFAULT '2000-01-01',
  sync_version    BIGINT DEFAULT 0,
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(device_id, table_name)
);

CREATE INDEX idx_mobile_sync_device ON mobile_sync_state(device_id);
```

---

## Audit Log

Mọi action quan trọng qua mobile app phải được audit:

| Action | Audit table | Fields ghi log |
|--------|-------------|----------------|
| check-in/check-out | `audit_logs` | employee_id, device_id, gps_lat/lng, selfie_url, client_ts, server_ts |
| internal-order create | `audit_logs` | employee_id, branch_id, order_id, items_json |
| task complete | `audit_logs` | employee_id, task_id, completion_note, proof_photos |
| device register | `audit_logs` | employee_id, device_uuid, platform |
| sync push | `audit_logs` | device_id, action_count, conflict_count |
| biometric refresh | `audit_logs` | employee_id, device_id, success/fail |

---

## Hệ Quả

### Hệ Quả Tốt

- NV có UX native tốt hơn 20-30% so với responsive web
- Offline-first đảm bảo chấm công không thất bại dù mạng yếu tại kho
- Push notification tăng response rate cho task management
- Audit trail đầy đủ cho mọi hành động NV → compliance
- OTA update giảm downtime khi hotfix (không cần App Store review)

### Hệ Quả Cần Quản Lý

- **Thêm 2 infrastructure concern:** App Store account (iOS $99/năm + Android $25 once) + EAS Build quota
- **WatermelonDB schema migration:** phải viết migration script cho local DB khi upgrade app
- **2 bảng mới (0117+0118):** coordinate với migration number tracking (rule `feedback_migration_number_coordination`)
- **Push token expiry:** phải handle token rotate khi NV đổi device
- **NMVAT NL security:** mobile inventory endpoint phải qua same RBAC filter như web (rule `feedback_security_nl_sx_no_leak_pos`)
- **Multi-tenant:** JWT mobile claim phải có `tenant_id` + `branch_id` để isolate data

### Không Làm Trong Phase 1

- Biometric login (FIDO2) → Phase 2
- Face comparison selfie (AI) → Phase 2
- Offline barcode print → Phase 2
- Shift scheduling trên mobile → Phase 2 (C5 People)
- Manager approve trên mobile → Phase 2

---

## Tham Khảo

- WatermelonDB docs: https://nozbe.github.io/WatermelonDB/
- Expo EAS Build: https://docs.expo.dev/build/introduction/
- TanStack Query v5 offline: https://tanstack.com/query/v5/docs/framework/react/guides/offline
- React Native Paper: https://callstack.github.io/react-native-paper/
- ADR-0007: Wave 3 Acceleration (context roadmap)
- ADR-0008: Loyalty Point System (pattern tham khảo)
- Memory: `feedback_ui_wecha_crystal_glass` (Crystal Glass design spec)
- Memory: `feedback_security_nl_sx_no_leak_pos` (NL bảo mật)
- Memory: `project_pos_visibility_per_branch` (branch/warehouse rule)
- Memory: `project_company_layer_architecture` (5-layer company structure)
