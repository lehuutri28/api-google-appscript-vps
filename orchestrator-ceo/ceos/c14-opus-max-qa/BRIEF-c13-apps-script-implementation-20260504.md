# BRIEF: C13 Apps Script Lifetime License — Implementation Plan

> Created: 2026-05-04
> Author: Worker Sonnet 4.6
> For: Opus CEO / C14 QA / Letri review
> ADR: docs/adr/0015-c13-apps-script-lifetime-license.md
> Status: PENDING — chờ Letri ACK: (1) VPS chọn, (2) Payment merchant account

---

## Tóm tắt 1 dòng

Build hệ thống bán Apps Script POS mini / quản lý kho mini cho học viên Passion Link — mua 1 lần 250–790k, key validate qua VPS riêng, auto payment VNPay/MoMo.

---

## Pending ACK từ Letri (BLOCK trước khi dev)

| # | Câu hỏi | Lý do cần biết |
|---|---|---|
| P1 | VNPay + MoMo merchant account dùng tài khoản nào? Vua An Toàn hay Passion Link? | Cần để đăng ký IPN webhook URL, nhận tiền đúng pháp nhân |
| P2 | VPS C13 mua ở đâu? (DigitalOcean, Vultr, Bizfly, ViettelCloud?) | Team quen stack nào, giá phải chăng không? |
| P3 | 2 sản phẩm đầu tiên tên chính thức là gì? | GAS dev cần để build UI, content |
| P4 | Gift license áp dụng ngay từ đầu hay defer sang Phase 2? | Scope dev Phase 1 |

---

## Effort ước tính

**Total: 4–6 tuần** (2 dev parallel)

| Dev | Nhiệm vụ | Tuần |
|---|---|---|
| BE Dev (Node.js) | VPS setup, Postgres schema, 8 endpoints, payment webhook, email | 4 tuần |
| GAS Dev | Apps Script template, key activation UI, heartbeat integration, watermark | 3 tuần |
| QA + UAT | 8 test scenario, staging test, go-live | 1 tuần |

---

## Stack chi tiết

### VPS C13 Backend

```
Node.js 20 LTS
├── Express.js 4.x (REST API)
├── Drizzle ORM (type-safe Postgres)
├── Postgres 15 (riêng — KHÔNG share ERP)
├── Nodemailer (gửi key email)
├── express-rate-limit (chống spam)
├── jsonwebtoken (license token)
├── speakeasy (TOTP 2FA cho admin)
└── PM2 + Nginx (deploy)
```

**Không dùng NestJS**: C13 nhỏ, Express đủ, tránh overhead boilerplate.

**Không dùng MySQL**: Postgres JSONB tiện cho `gateway_raw` và `features`, consistent với stack ERP team quen.

**Chi phí VPS ước tính**: 1 vCore / 1GB RAM / 20GB SSD = ~200–350k/tháng (Bizfly Cloud VN) hoặc ~5 USD/tháng (DigitalOcean Droplet).

### Google Apps Script

```
Google Apps Script (V8 runtime)
├── PropertiesService (lưu HMAC_SECRET + API_BASE_URL — KHÔNG hardcode)
├── UrlFetchApp (gọi VPS API)
├── SpreadsheetApp (UI + watermark)
└── HtmlService (dialog nhập key)
```

**Không dùng Google Workspace add-on** (quá phức tạp, review lâu, KHÔNG phù hợp model key).

---

## Phases

### Phase 1 (Tuần 1–2): Foundation

- [ ] VPS setup, Postgres schema 5 bảng
- [ ] Endpoint activate + heartbeat (core flow)
- [ ] GAS template: nhập key dialog + heartbeat wrapper
- [ ] Email gửi key (Nodemailer)
- [ ] Admin endpoint: list licenses + manual bank-confirm

### Phase 2 (Tuần 3–4): Payment

- [ ] VNPay IPN webhook (staging sandbox)
- [ ] MoMo IPN webhook (staging)
- [ ] Auto key generation sau payment success
- [ ] Checkout page (simple HTML trên VPS hoặc Google Form)

### Phase 3 (Tuần 4–5): Anti-piracy + Admin

- [ ] Anti-piracy: IP anomaly detection, auto-suspend > 5 IP/24h
- [ ] Admin dashboard: `/admin/c13/licenses` + `/admin/c13/anti-piracy/alerts`
- [ ] Revoke endpoint
- [ ] Gift key generation cho Vua An Toàn PA-A program

### Phase 4 (Tuần 5–6): QA + Go-live

- [ ] 8 test scenario (xem section bên dưới)
- [ ] Staging smoke test với VNPay sandbox
- [ ] Deploy production
- [ ] Monitor 7 ngày đầu

---

## 8 Test Scenarios

| # | Scenario | Input | Expected |
|---|---|---|---|
| T1 | Happy path: mua VNPay → nhận key → activate → dùng | Order VNPay thành công | Key email → activate OK → heartbeat OK |
| T2 | Activate key đúng lần 1 | Key valid + sheet_id mới | `status=active`, token trả về |
| T3 | Activate key lần 2 trên sheet khác | Cùng key + sheet_id khác | `E002: key already bound` |
| T4 | Heartbeat với token hết hạn | JWT expired | `E008: token expired`, yêu cầu re-activate |
| T5 | Key share detection (> 5 IP) | 6 IP khác nhau trong 24h | Auto suspend, heartbeat → `E010` |
| T6 | Admin revoke | Admin gọi revoke endpoint | Heartbeat tiếp theo → `E009: revoked` |
| T7 | Re-activate sau revoke (sai) | Cùng key sau revoke | Reject — key revoked không reactivate |
| T8 | Gift key activate | Key source=gift + sheet_id | Activate OK, `features` theo product |
| T9 | VNPay IPN duplicate (retry) | Cùng gateway_txn_id gọi 2 lần | Idempotent — không gen 2 key |
| T10 | Bank confirm sai amount | amount != payment record | Reject, log error |

---

## Coordination cần thiết

### Với Letri
- Cung cấp: VNPay merchant ID + hash key (nhập tay, KHÔNG paste trong chat — rule memory 3)
- Cung cấp: MoMo partner code + secret key (tương tự)
- Xác nhận: pháp nhân nhận tiền (Passion Link hay Vua An Toàn?)
- Quyết định: VPS provider

### Với C13 (khi assign dev)
- Bàn giao: ADR-0015 + BRIEF này
- Cần: 1 BE dev Node.js + 1 GAS dev (hoặc 1 người biết cả 2)
- Repo: tạo repo riêng `c13-license-server` (KHÔNG trong monorepo ERP)

### Với C1/C2 (ERP) — chỉ coordination, KHÔNG code chung
- C13 cần biết `erp_customer_id` format để ghi vào `c13_licenses.erp_customer_id`
- C1/C2 cần biết khi gift license activate → log event vào ERP audit (optional Phase 2)

---

## Security checklist

- [ ] HMAC_SECRET GAS: lưu trong Script Properties, KHÔNG commit vào code
- [ ] VNPay/MoMo keys: environment variable VPS, KHÔNG trong source code
- [ ] Admin JWT secret: env var, rotate 90 ngày
- [ ] Key hash: SHA-256, KHÔNG lưu cleartext
- [ ] HTTPS only: Nginx redirect HTTP → HTTPS
- [ ] Rate limit: 10 activate/IP/hour, 100 heartbeat/license/hour
- [ ] Admin 2FA: TOTP bắt buộc cho revoke + bank-confirm
- [ ] DB: không expose port Postgres ra internet, chỉ localhost

---

## Cost model

| Item | Chi phí |
|---|---|
| VPS C13 | ~200–500k/tháng |
| Domain (nếu cần) | ~200k/năm |
| Email SMTP | Có thể dùng Gmail SMTP free (500 email/ngày) hoặc Mailgun free tier |
| VNPay MDR | ~1.1–1.5% per transaction |
| MoMo MDR | ~1.5–2% per transaction |
| Dev effort | 4–6 tuần (lương dev team) |

**Break-even**: 100 license × 500k avg = 50M. Sau đó = passive income với chi phí vận hành ~500k/tháng.

---

## Giải thích cho Letri (đời thường)

Anh có thể hình dung như thế này:

- Học viên học xong Passion Link → muốn có phần mềm quản lý quán nhỏ → mua 1 lần như mua phần mềm bản quyền
- Họ chuyển khoản/VNPay/MoMo → hệ thống tự gửi key vào email → họ nhập key vào Google Sheet → dùng ngay
- Key được bảo vệ: 1 key chỉ dùng được trên 1 file Google Sheet. Nếu ai chia sẻ key cho người khác, hệ thống phát hiện và khóa tự động
- Khách mua nguyên liệu Vua An Toàn tier nhỏ (< 20M/tháng) có thể được tặng key miễn phí để họ gắn kết với mình hơn

---

*BRIEF-c13-apps-script-implementation-20260504 | Worker Sonnet 4.6 | 2026-05-04*
