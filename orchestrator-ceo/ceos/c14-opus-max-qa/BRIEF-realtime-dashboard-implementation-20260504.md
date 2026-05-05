# BRIEF: Real-time TV Dashboard — Implementation Plan

**Date:** 2026-05-03
**ADR:** 0038-real-time-tv-dashboard.md
**Author:** Worker Sonnet 4.6
**Status:** PENDING OPUS APPROVE + Letri ACK pilot TV HCM

---

## 1. Tóm tắt

Dashboard TV realtime hiển thị DT 5 CN Vua An Toàn, chạy Chrome kiosk mode trên Smart TV Android. Milestone alerts chuông khi đạt 100tr/200tr/500tr. Mobile companion cho Letri xem từ điện thoại. Foundation để scale tới 1000+ franchise sau này.

**Effort tổng:** 2-3 tuần
**Cost phần cứng:** 0đ (reuse TV HCM) → 5-10tr khi mua TV mới cho CN khác
**Cost infra:** 0đ thêm (reuse Cloudflare Pages + Redis hiện có)

---

## 2. Migration Numbers: 0313-0317

| Migration | Bảng | Mô tả |
|-----------|------|-------|
| 0313 | `dashboard_screens` | Đăng ký TV/mobile/desktop screen |
| 0314 | `dashboard_widgets` | Widget config per screen (JSONB) |
| 0315 | `dashboard_milestones` | Ngưỡng chuông 100tr/200tr/500tr |
| 0316 | `dashboard_alerts` | Alert log + idempotency |
| 0317 | `dashboard_view_logs` | Uptime tracking, heartbeat |

**Lưu ý C14**: Verify range 0313-0317 không conflict trước khi chạy migration.

---

## 3. Phân công theo Phase

### Phase 1 — Backend Foundation (Tuần 1, ~5 ngày)

| Task | CEO phụ trách | Effort |
|------|--------------|--------|
| Migration 0313-0317 (5 bảng) | Worker BE | 1 ngày |
| `DashboardModule` NestJS scaffold | Worker BE | 0.5 ngày |
| `DashboardAggregationService` (Redis cache 30s) | Worker BE | 1.5 ngày |
| `DashboardGateway` WebSocket + Redis Pub/Sub | Worker BE | 1.5 ngày |
| `DashboardSerializer` (strip PII, aggregate) | Worker BE | 0.5 ngày |

**Deliverable Phase 1:** `GET /dashboard/:screenId/data` trả về aggregate đúng + WS push khi có đơn mới

### Phase 2 — REST Admin Endpoints (Tuần 1-2, ~4 ngày)

| Task | CEO phụ trách | Effort |
|------|--------------|--------|
| POST/PUT/DELETE `/admin/dashboard/screens` | Worker BE | 1 ngày |
| POST `/admin/dashboard/widgets` (CRUD + config validation) | Worker BE | 1 ngày |
| POST `/admin/dashboard/milestones` | Worker BE | 0.5 ngày |
| POST `/admin/dashboard/alerts/:id/acknowledge` | Worker BE | 0.5 ngày |
| GET `/dashboard/companion/:userId/data` (mobile Letri) | Worker BE | 1 ngày |

**Deliverable Phase 2:** Admin có thể tạo screen + config widgets qua API

### Phase 3 — Frontend TV + Crystal Glass Big-Screen (Tuần 2, ~5 ngày)

| Task | CEO phụ trách | Effort |
|------|--------------|--------|
| Route `/dashboard/tv/:screenId` (Next.js kiosk page) | **C9 UX/UI** | 1 ngày |
| 8 Widget components (W1-W8) Crystal Glass big-screen | **C9 UX/UI** | 3 ngày |
| WebSocket hook + reconnect logic + polling fallback | **C9 UX/UI** | 0.5 ngày |
| Screen Wake Lock API (màn hình không tắt) | **C9 UX/UI** | 0.5 ngày |

**Deliverable Phase 3:** TV URL live, 8 widget hiển thị đúng, tự reconnect WS

### Phase 4 — Milestone Sound + Mobile Companion (Tuần 2-3, ~4 ngày)

| Task | CEO phụ trách | Effort |
|------|--------------|--------|
| Milestone sound trigger (W7 + Audio API) | **C9 UX/UI** | 1 ngày |
| Sound files (3 mức: 100tr/200tr/500tr) | Letri chọn / Worker tích hợp | 0.5 ngày |
| Mapbox GL JS W6 map 5 CN với DT realtime | **C9 UX/UI** | 1.5 ngày |
| Route `/dashboard/companion` mobile Letri | **C9 UX/UI** | 1 ngày |

**Deliverable Phase 4:** Chuông kêu khi milestone, map sống, Letri xem mobile

### Phase 5 — Pilot + QA HCM TV (Tuần 3, ~3 ngày)

| Task | CEO phụ trách | Effort |
|------|--------------|--------|
| Cài TV HCM: Chrome kiosk + URL + Wake Lock | **Letri** (1 lần, 30 phút) | 30p |
| Service token tạo cho TV HCM | **C1 Infra** | 0.5 ngày |
| QA 5 test case (xem Mục 5) | **C8 QA** | 2.5 ngày |
| Perf test: 5 WS client đồng thời + Redis load | **C8 QA** | 1 ngày |

---

## 4. Tech Stack Dashboard

```
Next.js 14.2         — /dashboard/tv/:screenId route
Socket.io client     — WebSocket + polling fallback
Recharts 2.x         — spark chart W1, bar chart W4, heatmap W8
Mapbox GL JS 3.x     — W6 map (free tier 50k loads/tháng)
Tailwind CSS         — Crystal Glass tokens override cho big-screen
Screen Wake Lock API — màn hình không sleep
Audio API (browser)  — milestone sound

NestJS               — DashboardModule + DashboardGateway
@nestjs/websockets   — Socket.io Gateway
Socket.io + Redis    — Redis Pub/Sub (ioredis adapter)
Bull/BullMQ          — background job aggregate refresh mỗi 30s
ioredis              — Redis cache (namespace: dashboard:{tenantId}:*)
```

---

## 5. QA: 5 Test Case bắt buộc

### TC-01: Realtime Update khi có đơn mới

```
Setup: TV HCM kết nối WS, screen đang show W1 = 50,000,000đ
Action: Tạo đơn mới HCM 250,000đ qua POS
Expected: TV W1 cập nhật 50,250,000đ trong <= 3 giây
          W5 Live Feed hiện "Đơn #XXXX từ HCM 250,000đ"
          W2 orders_count +1
```

### TC-02: WebSocket Reconnect sau mất mạng

```
Setup: TV kết nối WS bình thường
Action: Tắt WiFi TV 60 giây
Expected: TV hiện "Đang kết nối lại..." banner
          Polling fallback 30s kick in (data không cũ hơn 30s)
          Khi WiFi restore: WS reconnect trong <= 10s
          Banner biến mất
```

### TC-03: Milestone Sound phát đúng 1 lần

```
Setup: DT hôm nay = 98,000,000đ, milestone 100M active
Action: Tạo đơn 3,000,000đ → DT vượt 100M
Expected: Sound milestone-100m.mp3 phát 1 lần
          W7 hiện tick "100 triệu"
          dashboard_alerts ghi 1 row (played_at filled)
          Tạo thêm đơn 1M: sound KHÔNG phát lần 2
```

### TC-04: Drill-down CN (Map W6)

```
Setup: TV hiện W6 map với 5 pin CN
Action: Click pin HCM
Expected: Map fly to HCM zoom level 15
          Popup hiện: "HCM: 82,500,000đ | 312 đơn | Top SP: Trà Xanh Matcha"
          KHÔNG hiện customer_name, customer_phone
```

### TC-05: Multi-screen isolation (2 tenant)

```
Setup: Tenant A (Vua An Toàn) TV, Tenant B (franchise test) TV
Action: Tạo đơn Tenant B 1,000,000đ
Expected: TV Tenant A KHÔNG nhận WS event từ Tenant B
          TV Tenant B cập nhật DT +1M
          Redis key check: namespace không overlap
```

---

## 6. Cost Analysis

### Hardware (1 lần)

| Item | Cost | Ghi chú |
|------|------|---------|
| Smart TV HCM | 0đ | Đã có sẵn (pilot) |
| TV CN sau (DN/HN/CT) | 5-8tr/TV | TCL/Samsung 43" Full HD |
| Raspberry Pi 5 + Monitor (phương án thay thế) | 8-10tr/bộ | Chỉ khi TV hỏng hoặc scale 10+ màn |

### Infra (tháng)

| Item | Cost | Ghi chú |
|------|------|---------|
| Cloudflare Pages | 0đ | Free tier |
| Redis (hiện có) | 0đ thêm | Reuse ERP Redis |
| Postgres (hiện có) | 0đ thêm | Chỉ thêm 5 bảng nhỏ |
| Mapbox GL JS | 0đ | Free tier 50k loads/tháng (5 TV × 300 loads/ngày × 30 ngày = 45k < 50k) |
| **Tổng infra** | **0đ/tháng** | |

---

## 7. Open Questions cần Letri ACK

| # | Question | Priority | Default nếu không ACK |
|---|----------|---------|----------------------|
| Q1 | Letri chọn sound cho milestone (ký âm thanh, nhạc chuông, hay upload file)? | Medium | Worker dùng sound free từ [Mixkit](https://mixkit.co/) |
| Q2 | Target DT ngày mỗi CN là bao nhiêu (để % trong W1)? | Medium | Không hiện %, chỉ hiện raw number |
| Q3 | TV HCM đặt ở phòng nào? Cần Letri cài Chrome kiosk mode thủ công 1 lần | High (Pilot) | Defer pilot đến khi Letri có thời gian |
| Q4 | Mapbox token (cần tạo account Mapbox free)? | Medium | Defer W6 map đến Phase 2 nếu chưa có token |
| Q5 | Mobile companion: Letri muốn push notification khi milestone (cần cài PWA lên điện thoại)? | Low | Không push, chỉ xem khi mở browser |

---

## 8. Phân công CEO

| CEO | Vai trò trong ADR-0038 |
|-----|----------------------|
| **Worker BE** | Migration 0313-0317, DashboardModule, AggregationService, WS Gateway, REST API |
| **C9 UX/UI** | 8 widget components Crystal Glass big-screen, TV route, WS hook, Sound, Mobile companion UI |
| **C1 Infra** | Service token cho TV, Redis adapter setup, WebSocket sticky session config (Nginx) |
| **C8 QA** | 5 test case + perf test 5 WS concurrent |
| **C11 n8n** | KHÔNG cần (pipeline đủ với Redis Pub/Sub + NestJS event emitter) |
| **C14 Opus MAX QA** | Verify migration range 0313-0317 không conflict, sign-off trước deploy |
| **Letri** | ACK 5 open questions + cài Chrome kiosk TV HCM (30 phút, 1 lần) |

---

## 9. Crystal Glass Big-Screen Variant (C9 brief)

Dashboard TV cần **big-screen variant** của Crystal Glass:
- Font size x1.5 so với web thường (headline 96px, subtext 48px)
- Matcha green `#4CAF50` giữ nguyên cho số DT
- Nâu `#8B5E3C` cho label/header
- Tea gold `#D4A373` cho accent (milestone, achievement)
- Background: ảnh phache.com.vn dim 30% (không full opacity vì số cần đọc được từ 5m)
- KHÔNG có sidebar, KHÔNG có header navbar (fullscreen pure dashboard)
- Grid CSS 4 cột × 3 hàng, widget auto-arrange theo position

Tham khảo: `lms-english/KieuDang.html` — extend token sang TV scale.

---

## 10. Deployment Sequence (sau QA pass)

1. Merge branch `feature/dashboard-0038` vào `main`
2. Cloudflare Pages auto-deploy frontend
3. NestJS deploy backend (Wave đơn, restart PM2)
4. Chạy migration 0313-0317 trên production DB
5. Letri cài Chrome kiosk URL TV HCM
6. Verify heartbeat: `SELECT last_active_at FROM dashboard_screens WHERE screen_id='HCM-TV-001'` > NOW() - 2 phút
7. Done
