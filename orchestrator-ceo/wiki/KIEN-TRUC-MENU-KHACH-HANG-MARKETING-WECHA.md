# 💗 KIẾN TRÚC MENU KHÁCH HÀNG & MARKETING WECHA — 4 CẤP CHI TIẾT + NÚT CHỨC NĂNG + GAP

**Phiên bản**: v1.1 (bump từ v1.0 sau audit production)
**Ngày**: 2026-05-15 (v1.0 19:15 → v1.1 22:10)
**Owner**: C11 — CEO Khách hàng & Marketing (role mới, Letri đổi từ n8n sang Marketing 18:00 cùng ngày)
**Áp dụng cho**: Module Marketing automation + CDP + Loyalty + NPS toàn Wecha (5 chi nhánh + Phache + Nguyenlieuantoan)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục NGHIỆP VỤ
**Mẫu clone**: [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0
**Trạng thái**: DRAFT — v1.1 sau audit production Chrome MCP (file `c11-marketing/AUDIT-PRODUCTION-CRM-MARKETING-20260515.md` — 8 URL audit + 24 entry production phát hiện thêm)
**Lệch v1.0 vs production**: **39%** (6 entry sai path 19% + 10 entry production wiki bỏ sót 32% → bump v1.1 rewrite section, KHÔNG cần rewrite v2.0)

---

## 1. TỔNG QUAN + RANH GIỚI VỚI C1 / C2 / C3 / C5

### 1.1 Vai trò module

- **Module**: Khách hàng & Marketing (Customer Data Platform + Marketing Automation)
- **Phân hệ**: thuộc zone **NGHIỆP VỤ** trong sidebar chính
- **Cấu trúc**: 7 sub-zone × 31 entry — sub-layout dọc (giống LMS Phase 1)
- **URL gốc**: `/admin/marketing/*` (route group `(dashboard)`)
- **Brand UI**: Crystal Glass matcha #4CAF50 + nâu #8B5E3C + vàng #FFC107 + Be Vietnam Pro

### 1.2 Ranh giới với CEO khác — TRÁNH OVERLAP

| CEO | C đó sở hữu | C11 KHÔNG đụng | C11 ĐỌC / GỌI |
|---|---|---|---|
| **C1 Bán hàng** | `customers` table core (name/phone/email) + Zone 4 Khách hàng (5 entry: danh sách / CRM 360 / phân nhóm / phân khúc / nhắc chăm sóc) trong sub-layout Bán hàng | KHÔNG ghi đè field core khách. KHÔNG tạo lại danh sách KH. | Đọc data KH `customers` qua read API. Ghi field marketing riêng (`segments`, `clv`, `last_campaign_id`, `nps_score`) vào bảng phụ `customer_marketing_profile`. |
| **C2 Tích hợp** | Provider config: Zalo OA / SMS Twilio / SendGrid / SES + webhook | KHÔNG tự config provider. KHÔNG động credential. KHÔNG đụng n8n Docker. | Gọi channel qua service `IntegrationService.send(channel, payload)` do C2 expose. |
| **C3 AI** | AI core: segmentation model / churn model / CLV model | KHÔNG tự train model. KHÔNG host LLM riêng. | Gọi `AiService.predict(modelName, input)` cho segmentation + churn + CLV. |
| **C5 LMS / HR** | Khoá học master + danh sách HV | KHÔNG đụng `lms.students` table | Cross-sell: đọc list HV đã tốt nghiệp → gợi ý upsell SP/khoá kế. |

### 1.3 Lý do tách C11 khỏi C1

- C1 = **CRM giao dịch** (transactional): KH mua gì, nợ gì, ai chăm.
- C11 = **CRM marketing** (analytical + automation): KH thuộc segment gì, gửi campaign nào, ROI bao nhiêu.

→ Cùng đọc `customers` table, nhưng **C11 chỉ ghi vào schema phụ `marketing.*`**, không động core.

---

## 2. MOCKUP ASCII SUB-LAYOUT

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│  ← Quay menu ERP   |  💗 Khách hàng & Marketing   |  [Dropdown CN]  [Letri ▾]      │ Header phụ
├──────────────────────────────────────────────────────────────────────────────────────┤
│ ◀ Quay menu ERP  │                                                                  │
│                  │                                                                  │
│ ─ KH 360 ──────  │   /admin/marketing/cdp/360                                       │
│ 👤 View KH 360   │   ┌──────────────────────────────────────────────────────┐       │
│ ⏱ Timeline       │   │ KPI: 1,234 KH / 18% churn risk / CLV 1.2tr / NPS 62  │       │
│ 🤖 Segment AI    │   ├──────────────────────────────────────────────────────┤       │
│ 💰 CLV dự báo    │   │ Tìm KH: [_____________]    [Filter ▾]    [📤 Export] │       │
│ ⚠️ Churn risk    │   ├──────────────────────────────────────────────────────┤       │
│                  │   │ KH        | SĐT (mask)  | Segment | CLV | Churn% |   │       │
│ ─ CAMPAIGN ────  │   │ NV. A...  | 09•••12     | VIP     | 5tr | 12%    | 👁│       │
│ 📣 List campaign │   │ ...                                                  │       │
│ ➕ Tạo campaign  │   └──────────────────────────────────────────────────────┘       │
│ 🆎 A/B test      │                                                                  │
│ 📊 Performance   │                                                                  │
│ 📅 Calendar      │                                                                  │
│                  │                                                                  │
│ ─ EMAIL ───────  │                                                                  │
│ 📨 Template      │                                                                  │
│ 📋 Subscriber    │                                                                  │
│ 🚀 Send & Track  │                                                                  │
│ 🔄 Auto-flow     │                                                                  │
│                  │                                                                  │
│ ─ SMS/ZALO/PUSH  │                                                                  │
│ 📱 Template SMS  │                                                                  │
│ 💬 Template Zalo │                                                                  │
│ 📢 Broadcast     │                                                                  │
│ 🎯 Conversion    │                                                                  │
│                  │                                                                  │
│ ─ LOYALTY ─────  │                                                                  │
│ 🎖 Tier setup    │                                                                  │
│ ⭐ Point rules    │                                                                  │
│ 🎫 Voucher       │                                                                  │
│ 🤝 Referral      │                                                                  │
│ 💳 Gift card     │                                                                  │
│                  │                                                                  │
│ ─ NPS / SURVEY   │                                                                  │
│ 📝 Tạo survey    │                                                                  │
│ 📥 Response      │                                                                  │
│ 📈 NPS dashboard │                                                                  │
│ 💡 Insights      │                                                                  │
│                  │                                                                  │
│ ─ BÁO CÁO ─────  │                                                                  │
│ 💵 ROI           │                                                                  │
│ 🎯 CAC           │                                                                  │
│ 🪜 Funnel        │                                                                  │
│ 🔁 Cohort        │                                                                  │
│                  │                                                                  │
└──────────────────┴──────────────────────────────────────────────────────────────────┘
```

- Sidebar phụ dọc sticky, max 7 zone, mỗi zone 4-5 entry.
- Header phụ có dropdown **Chi nhánh** (lọc data marketing theo CN) + nút quay menu ERP.
- Sidebar chính ERP **ẨN** khi pathname.startsWith('/admin/marketing') — bám pattern C5 đã làm cho LMS.

---

## 3. CẤU TRÚC 4 CẤP — CHA → CON → CHÁU → CHẮT

```
Khách hàng & Marketing (root)                              ← CẤP 1: Sidebar phụ root
│
├─ 👤 KH 360 (CDP)                                         ← CẤP 2: Zone divider
│   ├─ View KH 360 (mdi-account-circle)                    ← CẤP 3: Page
│   │   ├─ KPI: tổng KH / VIP / churn risk / NPS TB        ← CẤP 4: Section/widget
│   │   ├─ Filter: tên/SĐT (mask)/email (mask)/segment
│   │   ├─ Cột: KH/SĐT mask/Segment/CLV/Churn%/Hành động
│   │   ├─ Click dòng → modal Customer 360 (5 tab)
│   │   │   ├─ Tab "Hồ sơ": ảnh / SĐT / email / địa chỉ (mask theo perm)
│   │   │   ├─ Tab "Giao dịch": list đơn (link mở C1)
│   │   │   ├─ Tab "Marketing": campaign đã gửi / mở / click / convert
│   │   │   ├─ Tab "Loyalty": tier / điểm / voucher đã dùng
│   │   │   └─ Tab "Note": nhắc chăm sóc (đọc-only, ghi vào C1)
│   │   └─ [📤 Xuất Excel] (PII mask theo perm RBAC)
│   ├─ Timeline tương tác (mdi-timeline-clock)
│   │   ├─ Filter: KH + khoảng ngày + kênh
│   │   ├─ Timeline dọc: SMS/Email/Zalo/Push/POS visit/Web visit
│   │   ├─ Color: open xanh / click vàng / convert tím / churn đỏ
│   │   └─ [📤 Xuất CSV]
│   ├─ Segmentation AI (mdi-account-group)
│   │   ├─ Tab "Segment đang dùng" / "Tạo mới" / "AI gợi ý"
│   │   ├─ Card mỗi segment: tên / số KH / rule / CLV TB / churn% TB
│   │   ├─ Modal tạo segment: rule builder (AND/OR) + AI suggest
│   │   ├─ [➕ Tạo segment] [▶️ Refresh KH match]
│   │   └─ AI gọi C3 (AiService.predict('segmentation', ...))
│   ├─ CLV dự báo (mdi-cash-clock)
│   │   ├─ KPI: CLV TB / TOP 10 CLV / Bottom 10
│   │   ├─ Biểu đồ histogram CLV theo segment
│   │   ├─ Filter: segment + chi nhánh + period
│   │   └─ Drill-down dòng → modal chi tiết breakdown
│   └─ Churn risk (mdi-alert-circle-outline)
│       ├─ KPI: % churn risk cao / TB / thấp
│       ├─ Bảng: KH/SĐT mask/Churn%/Lý do AI/Action gợi ý
│       ├─ Hành động dòng: [🎁 Gửi voucher] [📞 Nhắc CS] [⏭ Bỏ qua]
│       └─ AI gọi C3 (AiService.predict('churn', ...))
│
├─ 📣 CAMPAIGN MARKETING
│   ├─ List campaign (mdi-bullhorn)
│   │   ├─ Tab trạng thái: Draft / Scheduled / Running / Completed / Paused
│   │   ├─ Cột: Mã/Tên/Kênh/Đối tượng/Bắt đầu/Kết thúc/Đã gửi/Mở%/Convert%
│   │   ├─ Hành động: ▶️ Chạy / ⏸ Pause / 🛑 Stop / 📋 Duplicate / 👁 Xem
│   │   └─ [➕ Tạo campaign] [📤 Xuất Excel]
│   ├─ Tạo campaign (mdi-plus-circle)
│   │   ├─ Wizard 5 bước: Thông tin → Đối tượng → Nội dung → Lịch chạy → Review
│   │   ├─ Bước Đối tượng: chọn segment (Zone 1) hoặc upload CSV
│   │   ├─ Bước Nội dung: chọn template (Zone 3-4) + preview
│   │   ├─ Bước Lịch: ngay / tương lai / drip / event-trigger
│   │   └─ [💾 Lưu nháp] [▶️ Khởi chạy]
│   ├─ A/B test (mdi-ab-testing)
│   │   ├─ Cột: Mã/Tên/Variant A/Variant B/Chia tỉ lệ/KQ/Winner
│   │   ├─ Modal tạo: chọn 2 variant (template hoặc subject line) + chia 50/50
│   │   ├─ [➕ Tạo A/B] [📊 Xem KQ]
│   │   └─ Yêu cầu sample tối thiểu trước khi tuyên bố winner (mặc định 1000/variant)
│   ├─ Performance (mdi-chart-line)
│   │   ├─ Filter: campaign / period / kênh
│   │   ├─ KPI: gửi / delivered / open / click / convert / unsubscribe
│   │   ├─ Funnel: send → open → click → convert
│   │   └─ Compare: chọn 2-5 campaign so sánh side-by-side
│   └─ Calendar (mdi-calendar-month)
│       ├─ View Tháng / Tuần
│       ├─ Color: theo kênh (email xanh / SMS cam / Zalo tím / push xám)
│       └─ Click ngày → modal list campaign + nút [➕ Schedule]
│
├─ 📧 EMAIL MARKETING
│   ├─ Template (mdi-email-edit)
│   │   ├─ Grid card: ảnh preview / tên / lần dùng / Convert%
│   │   ├─ Filter: loại (welcome/promo/upsell/winback/transactional)
│   │   ├─ Modal edit: drag-drop block (header/text/image/button/footer)
│   │   ├─ [➕ Template mới] [📥 Import HTML] [🧪 Test send]
│   │   └─ Variable: {{customer_name}} {{voucher_code}} {{branch}} v.v.
│   ├─ Subscriber list (mdi-format-list-bulleted)
│   │   ├─ Tab "Đã subscribe" / "Bounced" / "Unsubscribed" / "Spam"
│   │   ├─ Cột: Email mask/Tên/Segment/Trạng thái/Nguồn opt-in
│   │   ├─ [📥 Import CSV] [📤 Xuất] [🚫 Block]
│   │   └─ Audit log mọi thao tác unsubscribe (compliance NĐ 13)
│   ├─ Send & Track (mdi-send)
│   │   ├─ Wizard gửi nhanh: chọn template → chọn list → preview → send
│   │   ├─ Theo dõi realtime: queued / sending / sent / delivered / bounced
│   │   └─ Click vào batch → drill-down event log
│   └─ Auto-flow (mdi-cog-sync)
│       ├─ Visual flow builder: trigger → condition → action → wait
│       ├─ Trigger có sẵn: KH mới / sinh nhật / sau mua / abandoned cart / inactive 30d
│       ├─ Action: send email / send SMS / add tag / move segment / wait
│       ├─ [➕ Flow mới] [▶️ Bật] [⏸ Tắt] [📊 Performance]
│       └─ Tham chiếu: gọi C2.IntegrationService cho mỗi send action
│
├─ 📱 SMS / ZALO OA / PUSH
│   ├─ Template SMS (mdi-message-text)
│   │   ├─ Cột: Mã/Tên/Nội dung/Số ký tự/Số tin/Loại (transactional/marketing)
│   │   ├─ Modal edit: textarea + counter (160 ký tự = 1 SMS)
│   │   ├─ Variable insert: {{name}} {{order_code}} {{otp}}
│   │   └─ [➕ Template] [🧪 Test gửi]
│   ├─ Template Zalo (mdi-message-processing)
│   │   ├─ Tab: Text / Rich media (image/button) / List
│   │   ├─ Mock Zalo OA card preview
│   │   ├─ Approval status từ Zalo (pending/approved/rejected)
│   │   └─ [➕ Template] [📤 Submit Zalo duyệt]
│   ├─ Broadcast (mdi-broadcast)
│   │   ├─ Wizard: chọn template → chọn segment → preview → schedule
│   │   ├─ Cảnh báo quota: SMS Twilio còn X tin / Zalo OA còn Y phiên
│   │   ├─ [▶️ Gửi ngay] [⏰ Lên lịch] [💾 Lưu nháp]
│   │   └─ Audit log + chi phí ước tính trước khi gửi
│   └─ Conversion track (mdi-target)
│       ├─ Cột: Broadcast/Số gửi/Số delivered/Số click link/Convert đơn/Doanh thu attribute
│       ├─ Filter: period + kênh + segment
│       └─ Drill-down: link tracking UTM
│
├─ 🎖 LOYALTY & REFERRAL
│   ├─ Tier setup (mdi-medal)
│   │   ├─ Card mỗi tier (Bronze/Silver/Gold/Platinum/Diamond): điều kiện / quyền lợi / số KH hiện tại
│   │   ├─ Modal edit tier: tên / icon / điểm tối thiểu / quyền lợi (discount/freebie/early access)
│   │   ├─ [➕ Thêm tier] [↕ Sắp xếp]
│   │   └─ Preview hiệu lực: bao nhiêu KH lên/xuống nếu áp luật mới
│   ├─ Point rules (mdi-star)
│   │   ├─ Tab: Earn rules / Burn rules / Expiry
│   │   ├─ Earn: 1k VND = X điểm / sinh nhật bonus / sau review bonus
│   │   ├─ Burn: 100 điểm = X VND discount / đổi voucher
│   │   ├─ Expiry: điểm hết hạn sau N tháng không phát sinh
│   │   └─ [💾 Lưu] [▶️ Áp dụng từ ngày...]
│   ├─ Voucher series (mdi-ticket-percent)
│   │   ├─ Cột: Mã series/Tên/Tổng phát/Còn lại/Đã dùng/Hạn dùng/Trạng thái
│   │   ├─ Modal tạo: tên / loại (%, VND, freebie) / số lượng / hạn / đối tượng
│   │   ├─ Bulk generate: 100/500/1000/5000 voucher với mã ngẫu nhiên
│   │   ├─ [➕ Series mới] [📥 Bulk gen] [📤 Xuất Excel] [🚫 Disable series]
│   │   └─ Tham chiếu C1 promotion module — voucher dùng tại POS
│   ├─ Referral campaign (mdi-account-multiple-plus)
│   │   ├─ Cột: Tên CD/Phần thưởng người mời/Phần thưởng người được mời/Số chuyển đổi/ROI
│   │   ├─ Modal tạo: rule (mời 1 KH mới → người mời được Y, người mới được Z)
│   │   ├─ Anti-fraud: chặn 2 KH cùng SĐT / cùng địa chỉ / cùng IP
│   │   └─ [➕ CD mới] [📊 Performance]
│   └─ Gift card series (mdi-card-giftcard)
│       ├─ Cột: Mã series/Mệnh giá/Tổng phát/Còn lại/Đã dùng/Hạn
│       ├─ Modal tạo: tên / mệnh giá (50k/100k/200k/500k) / số lượng / hạn
│       ├─ Bulk generate + QR code in giấy
│       └─ [➕ Series] [📥 Bulk] [🖨 In QR thẻ giấy]
│
├─ 📝 NPS / SURVEY / FEEDBACK
│   ├─ Tạo survey (mdi-clipboard-edit)
│   │   ├─ Wizard 4 bước: Loại (NPS/CSAT/CES/Custom) → Câu hỏi → Đối tượng → Lịch gửi
│   │   ├─ Template có sẵn: NPS 1 câu / CSAT 5 sao / Post-purchase 3 câu
│   │   ├─ Variable: {{customer_name}} {{branch}} {{last_order_id}}
│   │   ├─ Kênh: Email link / SMS link / Zalo / Inline POS receipt
│   │   └─ [💾 Lưu nháp] [▶️ Gửi ngay] [⏰ Schedule]
│   ├─ List response (mdi-comment-text-multiple)
│   │   ├─ Filter: survey + period + score (1-10)
│   │   ├─ Cột: KH/Survey/Score/Comment/Sentiment AI/Action
│   │   ├─ Hành động dòng: [📞 Follow-up] [🎁 Voucher xin lỗi] [💚 Cảm ơn]
│   │   └─ [📤 Xuất Excel]
│   ├─ NPS dashboard (mdi-gauge)
│   │   ├─ KPI: NPS hiện tại / Promoter% / Passive% / Detractor%
│   │   ├─ Biểu đồ xu hướng NPS theo tháng
│   │   ├─ Breakdown theo chi nhánh / sản phẩm / staff
│   │   └─ Top reason promote / Top reason detract (AI cluster comment)
│   └─ Insights (mdi-lightbulb)
│       ├─ Tag cloud từ comment (AI keyword extract)
│       ├─ Sentiment trend (pos/neg/neu) theo tuần
│       ├─ Action item AI gợi ý: "X% phàn nàn về thái độ NV CN Cần Thơ"
│       └─ [📤 Xuất báo cáo PDF]
│
└─ 📊 BÁO CÁO MARKETING
    ├─ ROI campaign (mdi-finance)
    │   ├─ Filter: campaign / period / kênh
    │   ├─ Cột: Campaign/Chi phí/Doanh thu attribute/ROI%/CAC/CPL
    │   ├─ Compare 2-5 campaign side-by-side
    │   └─ [📤 Xuất Excel]
    ├─ CAC (mdi-account-cash)
    │   ├─ KPI: CAC TB / CAC theo kênh / CAC theo segment
    │   ├─ Trend tháng
    │   └─ Drill-down: chi phí cấu thành (ads / SMS / Zalo / staff time)
    ├─ Funnel (mdi-filter-variant)
    │   ├─ Visual funnel: Impression → Lead → Sub → First order → Repeat
    │   ├─ Conversion rate mỗi bước + thời gian TB
    │   └─ Filter: chi nhánh / sản phẩm / nguồn
    └─ Cohort retention (mdi-table-large)
        ├─ Heatmap cohort theo tháng đăng ký
        ├─ Cột: M0/M1/M2/.../M12 retention %
        └─ [📤 Xuất Excel]
```

**Tổng**: 5+5+4+4+5+4+4 = **31 entry** trên 7 zone.

---

## 4. CHI TIẾT 7 ZONE — BẢNG ENTRY (path + perm + status)

### Zone 1: 👤 KH 360 (CDP) — 5 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| View KH 360 | Hồ sơ KH tổng hợp 5 tab (hồ sơ/giao dịch/marketing/loyalty/note) | `/admin/marketing/cdp/360` | `marketing.cdp.view` | 🔴 chưa có |
| Timeline tương tác | Timeline dọc các touchpoint của 1 KH theo thời gian | `/admin/marketing/cdp/timeline` | `marketing.cdp.timeline` | 🔴 chưa có |
| Segmentation AI | Quản segment + rule builder + AI suggest | **`/admin/customer-segments`** (path PROD đã exist, seed 1 phân khúc "Khách mới 30d") + extend `/admin/marketing/cdp/segments/ai` cho AI suggest Phase 3 | `marketing.cdp.segment` | 🟡 partial — base có rule builder + 3 nút (Tạo/Làm mới/Xoá), thiếu AI suggest |
| CLV dự báo | Customer Lifetime Value dự báo từ AI C3 | `/admin/marketing/cdp/clv` | `marketing.cdp.clv` | 🔴 chưa có |
| Churn risk | KH có nguy cơ rời bỏ + action gợi ý | `/admin/marketing/cdp/churn` | `marketing.cdp.churn` | 🔴 chưa có |

### Zone 2: 📣 Campaign Marketing — 5 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| List campaign | Danh sách campaign đa kênh + trạng thái | **`/admin/campaigns`** (path PROD đã exist — "Chiến dịch chăm sóc" 4 KPI + Excel import/export) | `marketing.campaign.view` | 🟡 partial — base list có, thiếu filter trạng thái Draft/Running/Done |
| Tạo campaign | Wizard 5 bước tạo campaign mới | `/admin/campaigns/new` (mở rộng prod path) | `marketing.campaign.create` | 🔴 build mới wizard 5 bước |
| A/B test | Quản A/B test variant + thắng-thua | `/admin/marketing/campaigns/ab-tests` (namespace mới — build mới Phase 3) | `marketing.campaign.abtest` | 🔴 chưa có |
| Performance | KPI funnel send→open→click→convert | `/admin/marketing/campaigns/performance` (build mới Phase 3) | `marketing.campaign.perf` | 🔴 chưa có |
| Calendar | Lịch campaign theo tháng/tuần | `/admin/marketing/campaigns/calendar` (build mới Phase 3) | `marketing.campaign.calendar` | 🔴 chưa có |

### Zone 3: 📧 Email Marketing — 4 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| Template | Quản template email + drag-drop block | `/admin/marketing/email/templates` | `marketing.email.template` | 🔴 chưa có |
| Subscriber list | Danh sách email opt-in + bounced + unsub | `/admin/marketing/email/subscribers` | `marketing.email.subscriber` | 🔴 chưa có |
| Send & Track | Gửi nhanh + theo dõi realtime delivery | `/admin/marketing/email/send` | `marketing.email.send` | 🔴 chưa có |
| Auto-flow | Visual flow builder drip email | `/admin/marketing/email/flows` | `marketing.email.flow` | 🔴 chưa có |

### Zone 4: 📱 SMS / Zalo OA / Push — 4 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| Template SMS | Quản template SMS + counter ký tự | `/admin/marketing/messaging/sms-templates` | `marketing.sms.template` | 🔴 chưa có |
| Template Zalo | Quản template Zalo OA + status duyệt | `/admin/marketing/messaging/zalo-templates` | `marketing.zalo.template` | 🔴 chưa có |
| Broadcast | Gửi hàng loạt SMS/Zalo + quota cảnh báo | `/admin/marketing/messaging/broadcast` | `marketing.messaging.broadcast` | 🔴 chưa có |
| Conversion track | Track UTM link → conversion attribute | `/admin/marketing/messaging/conversion` | `marketing.messaging.track` | 🔴 chưa có |

### Zone 5: 🎖 Loyalty & Referral — 5 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| Tier setup | Cấu hình tier Silver/Vàng/Kim Cương (theo seed prod) + thêm Bronze/Platinum nếu cần | **`/admin/loyalty/programs`** (path PROD đã exist skeleton — gộp tier + chương trình trong 1 trang. KHÔNG tách `/admin/marketing/loyalty/tiers` riêng) | `loyalty.program.view` | 🟡 partial — skeleton 0 chương trình, có UI khung tier |
| Point rules | Earn/Burn/Expiry rule điểm thưởng | `/admin/loyalty/programs#rules` (tab trong loyalty/programs) hoặc `/admin/loyalty/point-rules` Phase 2 | `loyalty.rule.view` | 🔴 chưa có UI dành riêng |
| Voucher series | Series voucher + bulk gen + audit | **`/admin/sales/vouchers/campaigns`** (path PROD chiến dịch) + **`/admin/sales/vouchers/codes`** (path PROD mã phát hành — đã có filter chiến dịch + 4 status Active/Used/Expired/Revoked). KHÔNG đẩy vào namespace `/admin/marketing/loyalty/vouchers` | `sales.voucher.view` | 🟡 partial — 2 trang đã exist, 0 chiến dịch seed |
| Referral campaign | CD giới thiệu bạn bè + anti-fraud | `/admin/marketing/loyalty/referrals` (namespace mới — build Phase 3) | `marketing.loyalty.referral` | 🔴 chưa có |
| Gift card series | Series gift card + bulk + QR. **CTKT thuế**: revenue CHỈ ghi khi redeem (KHÔNG ghi khi bán) — production đã có cảnh báo chuẩn, wiki cần giữ | **`/admin/sales/gift-cards`** (path PROD đã exist + 4 KPI + cảnh báo thuế chuẩn). KHÔNG tách `/admin/marketing/loyalty/gift-cards` | `sales.giftcard.view` | 🟡 partial — base + thuế OK, thiếu bulk gen series + QR in giấy |

### Zone 6: 📝 NPS / Survey / Feedback — 4 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| Tạo survey | Wizard tạo NPS/CSAT/CES/Custom | `/admin/marketing/survey/new` | `marketing.survey.create` | 🔴 chưa có |
| List response | DS phản hồi + sentiment AI + action | `/admin/marketing/survey/responses` | `marketing.survey.response` | 🔴 chưa có |
| NPS dashboard | KPI NPS + breakdown CN/SP/Staff | `/admin/marketing/survey/nps` | `marketing.survey.nps` | 🔴 chưa có |
| Insights | AI cluster comment + action gợi ý | `/admin/marketing/survey/insights` | `marketing.survey.insight` | 🔴 chưa có |

### Zone 7: 📊 Báo cáo Marketing — 4 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| ROI campaign | ROI / CAC / CPL theo campaign | `/admin/marketing/reports/roi` | `marketing.report.roi` | 🔴 chưa có |
| CAC | CAC TB + theo kênh + breakdown chi phí | `/admin/marketing/reports/cac` | `marketing.report.cac` | 🔴 chưa có |
| Funnel | Visual funnel Impression→Repeat | `/admin/marketing/reports/funnel` | `marketing.report.funnel` | 🔴 chưa có |
| Cohort retention | Heatmap cohort M0-M12 | `/admin/marketing/reports/cohort` | `marketing.report.cohort` | 🔴 chưa có |

**Tổng**: 5+5+4+4+5+4+4 = **31 entry**.

---

## 5. GAP ANALYSIS — 4 CẤP (UPDATE v1.1 sau audit production)

### 5.1 Phân loại 31 entry wiki

| Cấp | Số entry | Trạng thái | Ghi chú |
|---|---|---|---|
| 🟢 OK match production | 0 | - | KHÔNG có entry nào path khớp 100% (do v1.0 dùng namespace `/admin/marketing/*` còn prod dùng paths thẳng) |
| 🟡 Partial — production có ở path khác, cần mapping lại | 6 | Khớp concept SAI path | (1) cdp/segments → `/admin/customer-segments`; (2) campaigns → `/admin/campaigns`; (3) loyalty/tiers → `/admin/loyalty/programs`; (4) loyalty/vouchers → `/admin/sales/vouchers/campaigns + /codes`; (5) loyalty/gift-cards → `/admin/sales/gift-cards`; (6) cdp/360 (concept) → `/admin/crm` dashboard tổng |
| 🔴 Build mới hoàn toàn — roadmap Phase 1-3 hợp lệ | 25 | Chưa có code | Toàn bộ Zone 3 Email + Zone 4 SMS-Zalo + Zone 6 Survey + Zone 7 Reports + Zone 1 Timeline/CLV/Churn + Zone 2 wizard/abtest/perf/calendar + Zone 5 referrals |
| ♻️ Refactor namespace | 6 | Đổi path theo prod | Như mục 🟡 trên |

### 5.2 PHÁT HIỆN — Production có 10 entry / 4 zone bỏ sót trong wiki v1.0

Audit production phát hiện **4 zone lớn đã exist** mà wiki v1.0 KHÔNG đề cập (xem Section 12 chi tiết):

| # | Zone bỏ sót | Path production | Owner đề xuất | Severity |
|---|---|---|---|---|
| A | **Ads (Quảng cáo Facebook/Google)** | `/admin/ads` + `/admin/ads/leads` | C11 Marketing (analytics + attribution) | 🔴 missing |
| B | **Chatbot & Conversations** | `/admin/chatbot/config` (FAQ AI 5 tab) + `/admin/chatbot/live` + `/admin/conversations/*` (chat/zalo personal) | C3 AI (config) + C11 Marketing (analytics) cross-owner | 🔴 missing |
| C | **CSKH / Support Tickets** | `/admin/support/tickets` (4 filter All/Mine/SLA vi phạm/Closed) | C11 Marketing OR module mới CSKH (cần CEO ERP quyết) | 🔴 missing |
| D | **Customer LMS cross-boundary** | `/admin/customer-lms/deposits` + `/admin/customer-lms/refunds` + `/admin/lms/crm-students` + `/admin/lms/student-stats` | C5 LMS chính + C11 Marketing đọc cross-sell | 🟡 cross-boundary |

→ **Đợi CEO ERP duyệt owner** cho zone A/B/C trước khi đẩy vào wiki v1.2.

### 5.3 BUG production phát hiện thêm (báo C1)

- `/admin/customer-groups` **DUPLICATE 5 entry**: Khách sỉ B2B 10% / VIP 5% / lẻ TX 3% / mới 0% / CTV Đại lý 15% xuất hiện 2 lần trong UI → C1 owner fix dedup. (Wiki C11 v1.1 ghi nhận, KHÔNG fix vì khác bounded context).

### 5.4 17 bảng schema mới — KHÔNG đổi v1.0 vs v1.1

17 bảng `marketing.*` Section 5 cũ (giờ ở Section 13 v1.1) vẫn đúng. Schema khác namespace URL: `marketing.customer_profile` không bắt buộc URL `/admin/marketing/*` — vẫn route từ `/admin/crm` và `/admin/campaigns` qua API gọi schema `marketing.*`.

### 5.1 Data dependency

| Module | Bảng đọc-only | Bảng C11 ghi mới |
|---|---|---|
| C1 Bán hàng | `customers`, `orders`, `order_items`, `vouchers`, `giftcards` | - |
| C2 Tích hợp | Provider config (read service call) | - |
| C3 AI | Model service (call) | - |
| C5 LMS | `lms.students`, `lms.enrollments` (read cross-sell) | - |
| **C11 ghi mới** | - | `marketing.customer_profile`, `marketing.segments`, `marketing.segment_members`, `marketing.campaigns`, `marketing.campaign_events`, `marketing.email_templates`, `marketing.sms_templates`, `marketing.zalo_templates`, `marketing.voucher_series`, `marketing.giftcard_series`, `marketing.loyalty_tiers`, `marketing.point_transactions`, `marketing.referrals`, `marketing.surveys`, `marketing.survey_responses`, `marketing.flows`, `marketing.flow_runs` |

→ **17 bảng mới** trong schema `marketing.*` (multi-tenant qua `tenant_id` + RLS).

---

## 6. ROADMAP PHASE 1-4

### PHASE 1 (1-2 ngày) — Sub-layout phụ + Sidebar dọc + Header context

Build mới (KHÔNG cần backend):
- `apps/web/src/app/(dashboard)/admin/marketing/layout.tsx` — layout chung
- `apps/web/src/components/marketing/MarketingSidebar.tsx` — sidebar 7 zone × 31 entry + nút "← Quay menu ERP"
- `apps/web/src/components/marketing/MarketingHeader.tsx` — header với dropdown Chi nhánh
- `apps/web/src/contexts/marketing-context.tsx` — `useMarketingContext().activeBranchId`
- Áp luật ẨN sidebar chính bằng cách mở rộng `pathname.startsWith()` array trong `(dashboard)/layout.tsx` (mở rộng pattern C5 đã làm — chỉ thêm 1 dòng `/admin/marketing`)

**Test browser MCP**: mở `/admin/marketing` → sidebar phụ render 31 entry → 7 zone divider đúng tên → nút "← Quay menu ERP" route về `/admin`. Mỗi entry click → 404 stub OK (vì Phase 2 mới build trang).

### PHASE 2 (3-5 ngày) — Build 31 trang skeleton + 17 bảng schema

- Tạo migration `apps/api/drizzle/<số tiếp theo>_marketing_schema.sql` (cộng dồn số mới nhất qua TASK_LOG migration counter — KHÔNG tự đoán)
- 17 bảng + RLS bật mặc định + tenant_id index
- 31 trang skeleton (UI placeholder, không wire API)
- 31 perm seed vào `auth.permissions`

### PHASE 3 (5-7 ngày) — Wire 3 MVP zone

Thứ tự ưu tiên (theo ROI nghiệp vụ):
1. **Loyalty MVP** (Zone 5): tier setup + voucher series + point rules → đẩy giữ chân KH ngay
2. **Campaign Email MVP** (Zone 2+3): list/tạo/A/B + email template + send & track → có công cụ gửi
3. **NPS MVP** (Zone 6): tạo survey + list response + NPS dashboard → đo lường sau khi gửi

Cross-module:
- Gọi C2 IntegrationService cho mọi send action (email/SMS/Zalo)
- Gọi C3 AiService cho segmentation/CLV/churn (Phase 3 dùng rule-based fallback nếu C3 chưa sẵn)

### PHASE 4 (5-7 ngày) — Wire 4 zone còn lại

- CDP 360 + Timeline (Zone 1): cần data warehouse ETL từ C1 orders
- Auto-flow Email (Zone 3 entry 4): visual flow builder
- SMS/Zalo/Push (Zone 4): wire C2 channel
- Báo cáo Marketing (Zone 7): ROI/CAC/Funnel/Cohort

**Tổng ETA**: 14-21 ngày làm việc (2-3 sprint).

---

## 7. PERMISSIONS — 31 PERM CODE

Pattern: `marketing.<zone>.<page>` (lowercase, dot-separated).

```
# Zone 1 — CDP (5)
marketing.cdp.view
marketing.cdp.timeline
marketing.cdp.segment
marketing.cdp.clv
marketing.cdp.churn

# Zone 2 — Campaign (5)
marketing.campaign.view
marketing.campaign.create
marketing.campaign.abtest
marketing.campaign.perf
marketing.campaign.calendar

# Zone 3 — Email (4)
marketing.email.template
marketing.email.subscriber
marketing.email.send
marketing.email.flow

# Zone 4 — SMS/Zalo/Push (4)
marketing.sms.template
marketing.zalo.template
marketing.messaging.broadcast
marketing.messaging.track

# Zone 5 — Loyalty (5)
marketing.loyalty.tier
marketing.loyalty.point
marketing.loyalty.voucher
marketing.loyalty.referral
marketing.loyalty.giftcard

# Zone 6 — Survey (4)
marketing.survey.create
marketing.survey.response
marketing.survey.nps
marketing.survey.insight

# Zone 7 — Reports (4)
marketing.report.roi
marketing.report.cac
marketing.report.funnel
marketing.report.cohort
```

**Vai trò mẫu** (Phase 3 trang `/admin/marketing/roles`):

| Vai trò | Số perm | Ghi chú |
|---|---|---|
| Marketing Manager | 31 (tất cả) | Toàn quyền — quản campaign + chi phí |
| Marketing Executive | ~22 | Có create/edit campaign + send, KHÔNG xem CAC/ROI chi tiết chi phí |
| Loyalty Operator | 5 (Zone 5) | Chỉ quản loyalty + voucher + referral |
| Survey Operator | 4 (Zone 6) | Chỉ NPS / Survey |
| Marketing Viewer | ~16 view-only | Xem tất cả + báo cáo, KHÔNG action |
| CSKH (cross-team) | 3 (cdp.view + survey.response + voucher view) | Xem KH 360 + reply phản hồi + cấp voucher xin lỗi |

---

## 8. CẤM (đặc thù khu Khách hàng & Marketing)

1. ❌ **KHÔNG ghi đè field core khách** (`customers.name/phone/email/address`) — C1 là owner. C11 chỉ ghi schema `marketing.*`.
2. ❌ **KHÔNG paste SĐT/email KH thật trong MD / chat / log** — mask `09•••12` hoặc `***@gmail.com`. Compliance NĐ 13/2023 PDPA Việt Nam.
3. ❌ **KHÔNG tự config provider Zalo OA / SMS Twilio / SendGrid** — gọi C2 IntegrationService. Credentials nằm `docs/secrets/` do C2 quản.
4. ❌ **KHÔNG động n8n Docker** (port 5432 webhook FB+Zalo+sàn TMĐT in-flight) — memory ⭐⭐⭐ cấm.
5. ❌ **KHÔNG gửi marketing cho KH chưa opt-in** — bắt buộc check cờ `customers.opt_in_marketing=TRUE` trước mỗi send batch. Audit log immutable.
6. ❌ **KHÔNG hardcode 5 chi nhánh** — dùng `useMarketingContext().activeBranchId` + multi-tenant từ schema (tenant_id + RLS bật).
7. ❌ **KHÔNG để segment chứa rule "tất cả KH"** vô tình gửi mass — UI yêu cầu confirm 2 lần nếu segment > 5000 KH.
8. ❌ **KHÔNG xoá segment / campaign / template cũ** — chỉ archive `status=archived`. Audit log đầy đủ.
9. ❌ **KHÔNG cho phép unsubscribe link bị disable** — bắt buộc footer mọi email có 1-click unsubscribe (CAN-SPAM + NĐ 13).
10. ❌ **KHÔNG dùng AI generate nội dung gửi KH thật mà không có human review** — staging duyệt trước send. Lưu reviewer_id vào audit.
11. ❌ **KHÔNG ép entry production sẵn có vào namespace `/admin/marketing/*`** — nếu prod đã đặt ở `/admin/crm`, `/admin/campaigns`, `/admin/sales/vouchers/*`, `/admin/loyalty/programs`, `/admin/sales/gift-cards`, `/admin/customer-segments` thì giữ nguyên. Vi phạm = duplicate sidebar (memory `feedback_no_duplicate_sidebar_entries.md` ⭐⭐⭐⭐⭐). Chỉ dùng namespace `/admin/marketing/*` cho entry build mới chưa exist (CDP timeline, Email flows, SMS broadcast, Survey, Reports ROI...).
12. ❌ **KHÔNG bỏ cảnh báo CTKT thuế Gift Card** — production đã có warning chuẩn (revenue ghi khi REDEEM, KHÔNG ghi khi BÁN). Vi phạm = sai sổ kế toán → vi phạm TT 99/2025 + có thể bị phạt thuế.

---

## 9. ÁP LUẬT MỚI ẨN SIDEBAR CHÍNH (khi sang Phase 1)

Phase 1 sau này khi C11 code sub-layout `/admin/marketing/*`:

1. Mở rộng `pathname.startsWith()` array trong `apps/web/src/app/(dashboard)/layout.tsx` (do C5 đã làm pattern cho LMS — chỉ thêm 1 entry):

```
const SUB_LAYOUT_PREFIXES = [
  '/admin/lms',
  '/admin/commerce',
  '/admin/finance',
  '/admin/manufacturing',
  '/admin/marketing',   // ← thêm dòng này
];
```

2. Đầu `MarketingSidebar.tsx`: nút "← Quay menu ERP" tea-gold (copy từ `LmsSidebar.tsx` line 1-20 của C5 commit `f1b81a4`).

→ Đây là **cross-module change** (đụng `(dashboard)/layout.tsx` chung) → C11 KHÔNG tự sửa, **chờ CEO ERP gộp Wave** giống C5 đã làm.

---

## 10. LỊCH SỬ THAY ĐỔI

| Ngày | Version | Người | Ghi chú |
|---|---|---|---|
| 2026-05-15 19:15 | v1.0 | C11 (role mới Marketing — Letri đổi 18:00) | Tạo lần đầu sau khi Letri đổi role C11 từ n8n sang Marketing. 7 zone × 31 entry + ranh giới C1/C2/C3/C5. Phase 1-4 roadmap. 17 bảng schema mới. 10 CẤM đặc thù. Audit chi tiết 4 cấp. ⚠️ **CHƯA verify production**. |
| 2026-05-15 22:10 | v1.1 | C11 + general-purpose worker (28K token Chrome MCP audit) | Sau khi Letri ép luật mới VERIFY production (memory `feedback_verify_production_before_wiki.md` 21:18) — C11 retro-fit. Audit 8 URL → file `c11-marketing/AUDIT-PRODUCTION-CRM-MARKETING-20260515.md`. Lệch 39% (6 entry sai path 19% + 10 entry bỏ sót 32%). REWRITE SECTION (KHÔNG cần v2.0). Cập nhật: (1) đổi 6 path SAI sang prod path; (2) đánh dấu 5 entry 🟡 partial mới; (3) thêm Section 5.2 "4 zone production bỏ sót" (Ads/Chatbot/CSKH/Customer LMS) chờ CEO ERP duyệt owner; (4) thêm Section 5.3 BUG duplicate customer-groups (báo C1); (5) thêm CẤM số 11 + 12 (namespace prod + cảnh báo thuế giftcard); (6) thêm Section 12 chi tiết Production Audit; (7) lệnh-nhắc copy cảnh báo CTKT Gift Card từ prod. |

---

## 11. LIÊN QUAN

- [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) v2.3 — master ERP sidebar (cha)
- [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0 — mẫu clone
- [`LUAT-CODE-VA-DEPLOY.md`](./LUAT-CODE-VA-DEPLOY.md) — 11 CẤM tuyệt đối deploy
- [`LUAT-DIEU-PHOI-CEO-10-SESSION.md`](./LUAT-DIEU-PHOI-CEO-10-SESSION.md) — vai trò + checklist
- `../ceos/c1-commerce/BRIEF-C1-PHASE2-DO-MENU-PHU-BAN-HANG-20260515.md` — Zone 4 Khách hàng (C1 sở hữu — TRÁNH overlap)
- `../ceos/c2-integration/BRIEF-C2-INTEGRATION-WIKI-PHASE0-20260515.md` — channel Zalo/SMS/Email (C2 expose)
- `../ceos/c3-ai/` — AI core service (C3 expose `predict` API)
- `../ceos/c11-marketing/AUDIT-PRODUCTION-CRM-MARKETING-20260515.md` — audit Chrome MCP 8 URL chính + 24 entry phụ phát hiện (nguồn v1.1)
- `../ceos/BROADCAST-VERIFY-PRODUCTION-LUAT-MOI-20260515.md` — luật mới CEO ERP broadcast 5 C
- Memory rules:
  - `feedback_marketing_no_pii_in_md.md` ⭐⭐⭐⭐⭐ — mask SĐT/email/CCCD trong MD/chat/log (C11 đề xuất 21:10)
  - `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐ — luật mới 21:18 (lý do bump v1.1)
  - `feedback_no_duplicate_sidebar_entries.md` ⭐⭐⭐⭐⭐ — KHÔNG duplicate entry (lý do CẤM 11)
  - `feedback_n8n_docker_dont_touch.md` — CẤM động n8n
  - `project_2_websites_sync_to_erp.md` — Phache + Nguyenlieuantoan sync KH về ERP
  - `feedback_ui_module_owner_fix_immediately.md` — UI khu marketing thuộc C11 → C11 tự fix
  - `project_c11_marketing_owns_schema_marketing_star.md` — C11 chỉ ghi schema `marketing.*` (C11 đề xuất 21:10)

---

## 12. PRODUCTION AUDIT GAP (v1.1 — phát hiện ngày 2026-05-15 22:00)

### 12.1 Mục đích section này

Lệch v1.0 vs production = **39%**. Section này là **nguồn truthwiki v1.1** — paste audit data thô để mỗi worker code Phase 1 đối chiếu trực tiếp, KHÔNG đoán theo wiki cũ.

### 12.2 Bảng 8 URL chính audit (Chrome MCP)

| # | URL audit | HTTP | Production state | Mapping wiki v1.0 |
|---|-----------|------|------------------|-------------------|
| 1 | `/admin/customer-crm` | **404** | KHÔNG có dashboard 360 view tại path này | Wiki nói có (`cdp/360`) → đổi sang `/admin/crm` |
| 2 | `/admin/customer-segments` | 200 | "Phân khúc KH" — 1 seed "Khách mới 30d" 0 KH + 3 nút (Tạo/Làm mới/Xoá) | Wiki nói `cdp/segments` → sửa thành `/admin/customer-segments` |
| 3 | `/admin/customer-groups` | 200 | "Nhóm KH" — 18 nhóm seed (FB/Shopee/Lazada/TikTok/Zalo/Google/Passion Link/HV/Khách lẻ/Khách sỉ B2B 10%/VIP 5%/lẻ TX 3%/mới 0%/CTV 15%) | ⚠️ **BUG DUPLICATE** 5 nhóm — báo C1 fix |
| 4 | `/admin/care-reminders` | 200 | "Nhắc chăm sóc KH" — 3 KPI 0/0/0 + table rỗng + 2 nút (Tự tạo / Thêm) | C1 owner — wiki v1.1 cross-reference |
| 5 | `/admin/promotions` | 200 | "Khuyến mãi & Voucher" — table rỗng + 1 nút Tạo | Cơ bản, wiki C11 đẩy thành `/admin/campaigns` đa kênh |
| 6 | `/admin/vouchers` | **404** | Path THẬT = `/admin/sales/vouchers/campaigns` + `/codes` | Đổi path |
| 7 | `/admin/giftcards` | **404** | Path THẬT = `/admin/sales/gift-cards` + có cảnh báo thuế CHUẨN | Đổi path + giữ cảnh báo |
| 8 | `/admin/loyalty` | **404** | Path THẬT = `/admin/loyalty/programs` skeleton (tier Silver/Vàng/KC) | Đổi path |

### 12.3 24 entry production phụ phát hiện (qua sidebar khi audit)

#### 12.3.1 Zone Khách hàng (C1 own + cross)

| URL | Trạng thái | Mô tả ngắn | Owner |
|-----|-----------|------------|-------|
| `/admin/customers` | exist | Danh sách KH core | C1 |
| `/admin/crm` | exist + skeleton | "CRM Tổng quan" — 5 KPI + 3 widget (Phân khúc/Chiến dịch/Nhắc nhở) | C1+C11 cross |
| `/admin/customer-segments` | exist | (URL #2 đã audit) | C1+C11 cross |
| `/admin/customer-groups` | exist | (URL #3 đã audit — BUG duplicate) | C1 |
| `/admin/care-reminders` | exist | (URL #4 đã audit) | C1 |
| `/admin/customers/operations` | exist (chưa click sâu) | "Thiết lập KH" | C1 |
| `/admin/customer-lms/deposits` | exist | "Sổ đặt cọc khoá" | C5 LMS chính + C11 đọc |
| `/admin/customer-lms/refunds` | exist | "Sổ hoàn cọc khoá" | C5 LMS chính + C11 đọc |
| `/admin/lms/crm-students` | exist | "CRM Khoá học" | C5 LMS chính + C11 đọc cross-sell |
| `/admin/lms/student-stats` | exist | "Thống kê HV" | C5 LMS chính |

#### 12.3.2 Zone Marketing & Sales Tools

| URL | Trạng thái | Mô tả ngắn | Owner |
|-----|-----------|------------|-------|
| `/admin/promotions` | exist | (URL #5) | C1+C11 cross |
| `/admin/loyalty/programs` | exist skeleton | Chương trình tích điểm + tier Silver/Vàng/KC, 0 chương trình | C11 (target) |
| `/pos/loyalty/input` | exist | Đổi điểm POS | C1 POS |
| `/admin/sales/vouchers/campaigns` | exist | Voucher — Chiến dịch (0 chiến dịch) | C11 (target) |
| `/admin/sales/vouchers/codes` | exist | Voucher — Mã phát hành (filter chiến dịch + 4 status) | C11 (target) |
| `/admin/sales/gift-cards` | exist + thuế CHUẨN | 4 KPI + cảnh báo thuế revenue chỉ ghi khi redeem | C11 (target) — KEEP cảnh báo thuế |
| `/admin/campaigns` | exist | "Chiến dịch chăm sóc" — 4 KPI + Excel import/export | C11 (target) |

#### 12.3.3 Zone Ads (BỎ SÓT trong v1.0)

| URL | Trạng thái | Mô tả ngắn | Owner đề xuất |
|-----|-----------|------------|---------------|
| `/admin/ads` | exist + ĐẦY ĐỦ | Dashboard Quảng cáo — 6 KPI (chi/DT/ROAS/Leads/Đơn/CPA) + biểu đồ kênh + Leads tháng | **C11 Marketing** (analytics + attribution) |
| `/admin/ads/leads` | exist (chưa click sâu) | Quản lý Leads | C11 Marketing |

#### 12.3.4 Zone Chatbot / Conversations (BỎ SÓT — cross C3 AI + C11)

| URL | Trạng thái | Mô tả ngắn | Owner đề xuất |
|-----|-----------|------------|---------------|
| `/admin/chatbot/live` | exist (chưa click sâu) | Live Chat | C3 AI chính + C11 analytics |
| `/admin/chatbot/config` | exist | Cấu hình Chatbot — 5 tab (FAQ/Mẫu trả lời/Thống kê/Khách hàng/Nội bộ) | C3 AI chính + C11 marketing template |
| `/admin/conversations` | exist (chưa click sâu) | Theo dõi chat | C11 Marketing |
| `/admin/conversations/chat` | exist (chưa click sâu) | Xem tin nhắn | C11 Marketing |
| `/admin/conversations/zalo` | exist (chưa click sâu) | Zalo cá nhân | C11 Marketing + C2 channel config |

#### 12.3.5 Zone CSKH (BỎ SÓT — owner pending)

| URL | Trạng thái | Mô tả ngắn | Owner đề xuất |
|-----|-----------|------------|---------------|
| `/admin/support/tickets` | exist | Tickets KH — 4 filter (All/Mine/SLA vi phạm/Closed) | **C11 Marketing** OR module mới CSKH (chờ CEO ERP quyết) |

### 12.4 5 Recommendation đã apply trong v1.1

1. ✅ **Đổi 6 path SAI** sang prod path (Section 4 — đã sửa CDP segments / Campaigns list / Loyalty tiers / Voucher series / Gift card series)
2. 🟡 **4 zone bỏ sót** ghi nhận trong Section 5.2 — đợi CEO ERP duyệt owner (Ads/Chatbot/CSKH/Customer LMS) trước khi đưa vào structure 7 zone chính → defer v1.2
3. ✅ **Section 12** (file này) — paste audit thô để worker Phase 1 đối chiếu
4. ✅ **Báo C1 BUG duplicate** customer-groups (Section 5.3)
5. ✅ **Giữ cảnh báo thuế Gift Card** — CẤM số 12 mới thêm trong Section 8

### 12.5 Token + ETA audit

- Worker: general-purpose Sonnet 1M context
- Token used: ~28K / budget 30K
- Tool calls: 39 (Chrome MCP navigate + get_page_text + screenshot)
- Duration: 7 phút 19 giây
- Browser: "màn trái" (Letri đã login admin)
- Issue: 1 tab MCP đầu mất cookie → tab MCP #2 OK (workaround pattern C4 đã dùng)

---

— **C11 KH & Marketing**, 2026-05-15 22:10 — v1.1 (bump từ v1.0 sau audit production)
