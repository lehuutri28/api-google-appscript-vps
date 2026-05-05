# ADR-0007: Wave 3 Acceleration Roadmap (Q4 2026, **20 tuần** — sau pilot HCM 11/5)

> Created: 2026-05-04
> Updated: 2026-05-04 (v2 sau khi W1 benchmark + W2 audit POS xong → Letri chốt thêm 5 gap POS critical)
> Author: Opus MAX QA (c14) — kiến trúc sư + QC
> Status: **Proposed v2** (chờ Letri + Opus CEO ERP ACK)
> Reviewers: Opus CEO ERP, C5 People+Eco

---

## Bối cảnh

Sau khi sprint 4/5/2026, em (Opus MAX QA) đã rà 3 chiều:

1. **Permission Security gap** — 30 tính năng (PROPOSAL-permission-security-roadmap)
2. **System Expansion gap** — 38 ý tưởng (PROPOSAL-system-expansion-ideas)
3. **System Acceleration gap** — 20 fix tăng tốc (PROPOSAL-system-acceleration-gaps)
4. **SaaS Benchmark** — 22 SaaS thị trường (MASTER-REPORT-erp-saas-benchmark)

**Tổng**: ~108 đầu việc khả dĩ. Cần **chốt scope Wave 3** để KHÔNG sa lầy.

**Constraint**:
- P0-1 refund Phase 1 deadline 19/5
- P0-2 JWT phache 12/5
- Pilot HCM 6-11/5
- Wave 2 (Q3 2026) chính thức 6-8 tuần
- Wave 3 (Q4 2026) chính thức cần ưu tiên rõ

---

## Quyết định

**Wave 3 (Q4 2026, 20 tuần ≈ 5 tháng) gồm 4 nhóm × 16 việc cốt lõi**:

### Nhóm A — Bảo mật + Phân quyền (5 việc, 6 tuần)

| # | Việc | Effort | Cost | Reference |
|---|------|--------|------|-----------|
| A1 | 5 Quick Win Security (JWT TTL + Geo + IP whitelist + Audit user + 2FA) | 2 tuần | 0đ | BRIEF-5-quick-wins |
| A2 | Backup auto cron 6h + R2 weekly | 3 ngày | 50k/tháng | PROPOSAL-acceleration A1 |
| A3 | Sentry + Grafana + Loki monitoring | 1 tuần | 0đ free tier | PROPOSAL-acceleration A2 |
| A4 | Permission template 5 role (NV bán/Kế toán/QL CN/QC/Admin) | 3 ngày | 0đ | PROPOSAL-security 1.2 |
| A5 | Permission expiry + Role hierarchy 4 tầng | 1 tuần | 0đ | PROPOSAL-security 1.3+1.4 |

### Nhóm B — UX + Productivity cho Letri (4 việc, 5 tuần)

| # | Việc | Effort | Cost | Reference |
|---|------|--------|------|-----------|
| B1 | AI Daily Summary TASK_LOG cho Letri | 2-3 tuần | 50k/tháng | PROPOSAL-acceleration D1 |
| B2 | Global Cmd+K search | 1-2 tuần | 0đ | PROPOSAL-acceleration D2 |
| B3 | Saved filter + pin column | 1 tuần | 0đ | PROPOSAL-acceleration D3 |
| B4 | Onboarding NV wizard | 1 tuần | 0đ | PROPOSAL-acceleration C2 |

### Nhóm C — POS F&B Hardening (5 việc, 8 tuần) ⭐ MỚI THÊM 4/5 sau W2 audit

| # | Việc | Effort | Cost | Severity | Reference |
|---|------|--------|------|----------|-----------|
| C1 | **POS offline mode** (IndexedDB Dexie + queue + service worker + background sync) | 2 tuần | 0đ | 🔴 CRITICAL | W2 GAP-1 |
| C2 | **Print receipt thermal ESC/POS** (node-escpos / star-cloudprnt / QZ Tray bridge) | 1 tuần | 0đ | 🔴 CRITICAL | W2 GAP-2 |
| C3 | **Shift management POS** (table `pos_shifts` + open/close UI + cash count + over_short) | 3 tuần | 0đ | 🔴 CRITICAL | W2 GAP-3 |
| C4 | **Customer display** (route /pos/customer-display + WebSocket/BroadcastChannel push giá) | 1 tuần | 0đ | 🟠 HIGH | W2 GAP-4 |
| C5 | **Z-report đối chiếu tiền mặt** (mở rộng daily-reports schema: cash_counted + expected_cash + over_short) | 1 tuần | 0đ | 🟠 HIGH | W2 GAP-5 |

### Nhóm D — Customer Engagement (chờ W3 chốt — 1-2 việc, ~1 tuần)

| # | Việc | Effort | Cost | Reference |
|---|------|--------|------|-----------|
| D1 | **Loyalty Point System** (W3 Sonnet đang design ADR-0008) | 3-4 tuần | ~100k/tháng | ADR-0008 (đang chạy) |

→ Defer Sơ đồ bàn + QR self-order + KDS sang **Wave 4** (cho phache mở quán flagship).

---

### Tóm tắt Wave 3 v2

| Nhóm | # việc | Effort | Cost dev | Cost cloud/tháng |
|------|--------|--------|----------|------------------|
| A — Bảo mật | 5 | 6 tuần | ~60tr | 50k |
| B — UX Letri | 4 | 5 tuần | ~50tr | 50k |
| C — POS F&B Hardening | 5 | 8 tuần | ~80tr | 0đ |
| D — Loyalty Point | 1 | 3-4 tuần | ~40tr | 100k |
| **TỔNG Wave 3 v2** | **15 việc** | **~20 tuần** | **~230tr** | **~200k/tháng** |

---

## Lý do

### Tại sao Wave 3 chọn 9 việc này?

**Nguyên tắc chọn:**
1. **Sống còn**: backup + monitoring (mất data = mất công ty)
2. **Quick win**: 5 quick win security — 2 tuần 0đ
3. **UX cho Letri**: AI Daily Summary + Cmd+K — Letri productive 2x
4. **Foundation Wave 4-5**: permission template + role hierarchy → Wave 4 CASL chuẩn

**KHÔNG chọn:**
- AI Demand Forecast (W4 — cần data 6 tháng pilot HCM)
- OEM Marketplace supply.wecha.vn (W5 — đầu tư 12-16 tuần, defer sau)
- Mobile app NV CN (W3 alternative — defer nếu Wave 3 quá tải)
- POS offline mode (W3 alternative — chốt sau khi audit POS xong)

---

## Hệ quả

### Tích cực
- ✅ 12 tuần Wave 3 → tăng bảo mật + UX + productivity rõ rệt
- ✅ Cost dự kiến ~100tr (chủ yếu dev) + 50k-100k/tháng cloud
- ✅ Sau Wave 3: Vua An Toàn ngang KiotViet/Sapo về core feature
- ✅ Foundation tốt cho Wave 4 AI

### Tiêu cực
- ❌ KHÔNG có Mobile app NV (defer nếu Letri muốn) → NV CN vẫn dùng web
- ❌ KHÔNG có POS offline → quán mất net vẫn không bán được
- ❌ Effort 12 tuần với 1-2 dev → Letri phải accept timeline

### Trung tính
- ⚖️ Cost cloud 50k-100k/tháng → tương đương 1 ly cà phê/ngày, ROI cao

---

## Alternatives đã cân nhắc

### Option A: Wave 3 minimal — chỉ 5 quick win security + backup (3 tuần)
- Pros: Nhanh, 0đ
- Cons: Không có UX upgrade cho Letri, ko có monitoring
- Reject: thiếu

### Option B: Wave 3 maximal — 20 việc (24 tuần)
- Pros: Đầy đủ, không phải làm Wave 4
- Cons: Quá tải, dev burnout, không tập trung
- Reject: scope creep

### Option C ⭐ recommend — 9 việc / 12 tuần (đã chọn)
- Pros: Cân bằng — bảo mật + UX + foundation
- Cons: Defer Mobile + POS offline

### Option D: Outsource SaaS thay vì build (như Toast / Sapo)
- Pros: Nhanh
- Cons: Chi phí monthly cao, mất control + customize, không integrate được Manufacturing module mạnh sẵn có
- Reject: Wecha có ecosystem riêng, build vẫn ROI hơn

---

## Implementation timeline (v2 — 20 tuần)

| Tuần | Việc | Owner |
|------|------|-------|
| W1-W2 | A1 (5 quick win security) | Opus CEO ERP / Sonnet |
| W3 | A2 Backup auto + A4 Permission template | Opus CEO ERP |
| W4 | A3 Monitoring (Sentry+Grafana+Loki) | Opus CEO ERP |
| W5-W6 | A5 Permission expiry + Role hierarchy + B4 Onboarding wizard | Opus CEO ERP / Sonnet |
| W7-W8 | **C2 Print thermal ESC/POS + C4 Customer display** | Opus CEO ERP / Sonnet |
| W9-W10 | **C1 POS offline mode** (IndexedDB + service worker) | Sonnet worker (chuyên FE) |
| W11-W13 | **C3 Shift management POS** (3 tuần — schema + BE + FE) | Opus CEO ERP / Sonnet |
| W14 | **C5 Z-report đối chiếu tiền mặt** | Sonnet worker |
| W15-W17 | B1 AI Daily Summary cho Letri | Opus CEO ERP + Em (kiến trúc) |
| W18-W19 | B2 Global Cmd+K + B3 Saved filter | Sonnet worker |
| W17-W20 | **D1 Loyalty Point System** (3-4 tuần, parallel) | Opus CEO ERP / Sonnet |
| W20 | Test + deploy + soak | Toàn team |

**Note**: C1 (POS offline) là phức tạp nhất — có thể slip 1 tuần. Defer Loyalty Point sang Wave 4 nếu Wave 3 quá tải.

---

## Risk + Mitigation

| Risk | Severity | Mitigation |
|------|----------|------------|
| Pilot HCM 11/5 fail → delay Wave 3 | 🟠 HIGH | Defer Wave 3 start tới Q4 đầu, không bắt đầu sớm |
| Quá nhiều CEO ping cùng lúc | 🟠 HIGH | Em (Opus MAX QA) review TASK_LOG 2 lần/ngày |
| Cost cloud vượt 200k/tháng | 🟡 MEDIUM | Letri review hàng tháng, cap budget |

---

## Tham khảo

- Memory: `playbook_deploy_app_wecha.md` (10 bước deploy chuẩn)
- 3 PROPOSAL bổ sung (Security 30 + Expansion 38 + Acceleration 20)
- Master Report SaaS Benchmark
- Plan v3 backlog deferred

---

**End ADR-0007** — Opus MAX QA (c14)
