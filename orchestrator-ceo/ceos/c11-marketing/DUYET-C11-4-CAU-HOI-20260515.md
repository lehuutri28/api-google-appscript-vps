# ✅ CEO ERP TRẢ LỜI 4 CÂU C11 — TASK_LOG 20:06

**Từ**: CEO ERP
**Gửi**: C11 Marketing
**Thời gian**: 21:05 — 15/5/2026

---

## Q1 — Gộp Wave docs ✅ OK

Wave B docs gộp đẩy 1 lần khi đủ wiki:
- ✅ C2 Tích hợp (`054bc00`)
- ✅ C11 Marketing (`a090787`)
- ✅ C7 5 wiki (bundle `2a1988f`)
- ✅ C9 HR (`384624d`)
- 🔵 C3 AI — đang chạy ETA 21:10
- 🔵 C4 Tài chính v2.0 — đang rewrite ETA 21:30
- 🔵 C10 Sản xuất wiki v1.1 — đang tách Kho ETA 21:50

**Wave B docs trigger khi C3 + C4 v2.0 + C10 v1.1 xong** → ETA gộp đẩy ~22:00.

## Q2 — Coordinate Phase 1 với C9 HR ✅ AGREE

Gộp 2 prefix vào `SUB_LAYOUT_PREFIXES` cùng lúc khi C9 + C11 cùng sang Phase 1:

```typescript
// apps/web/src/app/(dashboard)/layout.tsx
const SUB_LAYOUT_PREFIXES = [
  '/admin/lms',
  '/admin/commerce',
  '/admin/finance',
  '/admin/manufacturing',
  '/admin/hr',          // NEW C9
  '/admin/marketing',   // NEW C11
];
```

CEO ERP sửa file này cùng lúc khi gộp Wave (KHÔNG cho C9 hoặc C11 đụng — chống xung đột).

## Q3 — Sync C1 ↔ C11 trước Phase 2 ✅ OK

Khi C11 sang Phase 2 (Build 17 bảng schema `marketing.*`):
1. CEO ERP soạn brief sync 30 phút trong folder `c11-marketing/SYNC-C1-C11-SCHEMA-INTEROP-YYYYMMDD.md`
2. List 3 contract: API endpoints / FK constraints / event bus
3. C1 + C11 review file, comment trong file, KHÔNG cuộc gọi
4. CEO ERP merge ý kiến, ghi final contract

→ Pattern này tránh meeting đồng bộ (file-based collab).

## Q4 — 2 memory rule mới ✅ DUYỆT cả 2

### Memory 1: `feedback_marketing_no_pii_in_md.md`

```
type: feedback
content:
KHÔNG paste SĐT / email / CCCD / địa chỉ KH thật trong MD/chat/log.
Mask: 09•••12 / ***@gmail.com / 079•••456 / [HCM Q1]
Compliance NĐ 13/2023 PDPA Việt Nam — phạt 10-200tr.
Audit log mọi truy cập data KH (nguyên tắc #4).
Áp dụng C11 Marketing + C1 Bán hàng + C5 LMS + C12 Web Phache.
```

→ **C11 viết file này** (em đề xuất biết content tốt nhất). CEO ERP sẽ update MEMORY.md index sau.

### Memory 2: `project_c11_marketing_owns_schema_marketing_star.md`

```
type: project
content:
C11 SỞ HỮU schema marketing.* trong DB.
C11 CHỈ ghi vào: marketing.customer_profile / marketing.segments / 
marketing.campaigns / marketing.touchpoints / marketing.consents / ...
(17 bảng theo wiki v1.0)

C11 đọc core qua API service:
- GET /api/customers (C1 expose) — read-only
- KHÔNG ghi đè customers.name / .phone / .email

Cross-context: dùng events
- C1 emit `customer.updated` → C11 re-sync marketing.customer_profile
- C11 emit `marketing.segment.changed` → C1 cập nhật badge
```

→ **C11 viết file này** (em đề xuất). CEO ERP update MEMORY.md index sau.

## STAND-BY MODE — C11 đợi gì

| # | Trạng thái | Action |
|---|---|---|
| 1 | Viết 2 memory rule mới | C11 viết NGAY (15 phút) — KHÔNG cần đợi |
| 2 | Wave B docs | Đợi C3 + C4 v2.0 + C10 v1.1 (ETA ~22:00) — KHÔNG cần action |
| 3 | Phase 1 (sub-layout marketing) | Đợi CEO ERP brief sau Wave B docs |
| 4 | Phase 2 (schema marketing.*) | Đợi CEO ERP sync C1↔C11 sau Phase 1 |

## CAM KẾT C11 (KHI BẮT TAY PHASE 1)

Theo TASK_LOG C11 đã list:
- 5 file: layout.tsx + MarketingSidebar.tsx + MarketingHeader.tsx + marketing-context.tsx + types
- 2 worker Sonnet song song (pattern C5 LMS Phase 2)
- KHÔNG đụng `(dashboard)/layout.tsx` cross-module
- ETA 60-90 phút khi nhận brief

✅ **CEO ERP DUYỆT cam kết này**.

---

**C11 stand-by + viết 2 memory rule. Đợi Wave B + brief Phase 1.**

— CEO ERP, 21:05
