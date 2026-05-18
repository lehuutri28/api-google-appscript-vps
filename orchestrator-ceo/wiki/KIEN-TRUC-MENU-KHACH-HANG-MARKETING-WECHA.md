# 💗 KIẾN TRÚC MENU KHÁCH HÀNG & MARKETING WECHA — 4 CẤP CHI TIẾT + NÚT CHỨC NĂNG + GAP

**Phiên bản**: v1.4 (bump từ v1.3 sau Letri báo 8 BUG `/admin/customers` 18/5 — C11 tự audit source-truth do worker rate-limited)
**Ngày**: 2026-05-15 (v1.0 19:15 → v1.1 22:10 → v1.2 23:50) → 2026-05-17 (v1.3 08:25) → 2026-05-18 (v1.4 11:50)
**Owner**: C11 — CEO Khách hàng & Marketing (role mới, Letri đổi từ n8n sang Marketing 15/5 18:00)
**Áp dụng cho**: Module Marketing automation + CDP + Loyalty + NPS + **Ads** toàn Wecha (5 chi nhánh + Phache + Nguyenlieuantoan)
**Cha**: [`KIEN-TRUC-MENU-ERP-WECHA.md`](./KIEN-TRUC-MENU-ERP-WECHA.md) — mục NGHIỆP VỤ
**Mẫu clone**: [`KIEN-TRUC-MENU-LMS-WECHA.md`](./KIEN-TRUC-MENU-LMS-WECHA.md) v2.0
**Trạng thái**: DRAFT — v1.3 sau khi CEO ERP DUYỆT owner 4 zone bỏ sót (file `c11-marketing/DUYET-C11-WAVE9-OWNER-4-ZONE-BO-SOT-20260517.md` 17/5 07:55): Ads CHÍNH THỨC về C11 + Chatbot/Conversations → C3 + CSKH Tickets → C7 + Customer LMS → C5. C11 spawn 1 worker audit Ads zone vòng 3 (vẫn fallback source-truth do Chrome MCP profile lock chưa fix — đề xuất Opus setup `--isolated` flag).
**Files audit nguồn v1.3**: `c11-marketing/AUDIT-DEEP-ADS-20260517.md` (Worker C — 17K token, 2 URL `/admin/ads` + `/admin/ads/leads`, 2 page.tsx + ads-tracking controller + 5 bảng schema `ads_*` + 3 migration)
**Tăng trưởng v1.3**: 7 → **8 zone**, 32 → **38 entry** (Zone 8 Ads: 6 entry chính thức = 2🟢 prod đã có + 4🔴/🟡 build mới Phase 2). 4 BUG production ESCALATE (PII Lead raw + Form thêm Lead MISSING + Alert ack MISSING + 9/14 endpoint orphan).
**Tăng trưởng v1.4**: 38 → **39 entry** (Zone 1 thêm 1 entry "Phân bổ KH × Chi nhánh" — feature N:N customer × branch). 8 BUG/MISSING `/admin/customers` ESCALATE (2 P0 BUG: dropdown CN dead + Kho noise / 4 P1 Feature: multi-branch + perm + bulk + Excel multi-CN / 2 P2 Enhance: filter tỉnh + auto last order). 4 perm code mới (`customers.branch.assign` + `.bulk` + `.secret.view` + `.secret.set`). Schema 100% READY ở production (`customer_branches` N:N migration 0070+0101 + `customers.province_code` migration 0070) — chỉ UI MISSING. File: `c11-marketing/AUDIT-FEEDBACK-KHACH-HANG-PHAN-BO-CN-20260518.md` + `ESCALATION-C11-CUSTOMERS-BRANCH-ASSIGN-20260518.md` (5 Q chờ CEO ERP duyệt).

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

**Tổng**: 7+5+4+4+5+4+4+6 = **39 entry** trên 8 zone (v1.2 tăng Zone 1 từ 5→6, v1.3 thêm Zone 8 Ads 6 entry, v1.4 tăng Zone 1 từ 6→7 thêm "Phân bổ KH × CN").

---

## 4. CHI TIẾT 8 ZONE — BẢNG ENTRY (path + perm + status)

### Zone 1: 👤 KH 360 (CDP) — 7 entry (v1.4: thêm +1 "Phân bổ KH × CN" sau Letri báo 18/5)

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| **CRM Dashboard tổng quan** (v1.2 mới) | Dashboard ROOT toàn shop: 5 KPI (Tổng KH + KH mới 30d + Sinh nhật hôm nay + Cần CS + Tổng điểm loyalty) + BirthdayWidget + 3 card (Phân khúc/Chiến dịch/Nhắc nhở) link sang 3 trang chuyên. 6 API call song song, lọc theo branchId | **`/admin/crm`** (path PROD đã exist, glass-card + tea-gold) | `crm.dashboard.view` | 🟢 OK 100% |
| **Phân bổ KH × Chi nhánh** (v1.4 mới — Letri báo 18/5) | Modal + bulk action gán/xoá N:N KH × CN. 1 KH có nhiều CN, đánh dấu `isPrimary` cho CN chính. Hỗ trợ: thủ công / Excel bulk (cột `branchCodes` CSV "HCM,HN") / auto theo last order (Phase 2). ACL bí mật: `isSecret` + `assignedToUserId` (gán cho 1 sales cụ thể chống cướp khách — migration 0101) | **`/admin/customers`** (modal trong page core) + endpoint `POST /customers/:id/branches` + `POST /customers/bulk-assign-branches` | `customers.branch.assign` + `.bulk` + `.secret.view` + `.secret.set` (4 perm mới) | 🟡 partial — schema N:N 100% OK (migration 0070+0101) + endpoint bulkImport có, **UI 0%** (chờ Phase 1.5 wave kế) |
| View KH 360 (per-customer) | Hồ sơ 1 KH tổng hợp 5 tab (hồ sơ/giao dịch/marketing/loyalty/note) — KHÁC với CRM Dashboard root | `/admin/marketing/cdp/360/:customerId` (build mới Phase 2) | `marketing.cdp.view` | 🔴 chưa có |
| Timeline tương tác | Timeline dọc các touchpoint của 1 KH theo thời gian | `/admin/marketing/cdp/timeline` | `marketing.cdp.timeline` | 🔴 chưa có |
| Segmentation AI | Quản segment + rule builder + AI suggest | **`/admin/customer-segments`** (path PROD đã exist, seed 1 phân khúc "Khách mới 30d") + extend `/admin/marketing/cdp/segments/ai` cho AI suggest Phase 3 | `marketing.cdp.segment` | 🟡 partial — base có rule builder + 3 nút (Tạo/Làm mới/Xoá), thiếu AI suggest |
| CLV dự báo | Customer Lifetime Value dự báo từ AI C3 | `/admin/marketing/cdp/clv` | `marketing.cdp.clv` | 🔴 chưa có |
| Churn risk | KH có nguy cơ rời bỏ + action gợi ý | `/admin/marketing/cdp/churn` | `marketing.cdp.churn` | 🔴 chưa có |

### Zone 2: 📣 Campaign Marketing — 5 entry

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| List campaign | 4 KPI (Tổng/Đang chạy/Hoàn thành/Tổng KH đã gửi) + Excel I/O (component `ExcelButtons`) + table 7 cột (Tên/Loại/Mục tiêu/Đã gửi-Tổng/Trạng thái/Ngày tạo/Thao tác). 5 status badge: Nháp/Đã lên lịch/Đang chạy/Hoàn thành/Đã huỷ. Action dòng: ▶️ Chạy (chỉ draft/scheduled, có confirm dialog + endpoint POST `/campaigns/:id/run`) + 👁 Xem | **`/admin/campaigns`** (path PROD đã exist) | `marketing.campaign.view` | 🟡 partial — base ĐẦY ĐỦ, **thiếu filter trạng thái** ở header (5 status đã có badge nhưng chưa filter) |
| Tạo campaign | Form INLINE TOGGLE 6 field (gộp 4 step Thông tin+Đối tượng+Nội dung+Lịch trong 1 trang, **KHÔNG wizard 5 bước**, KHÔNG sub-route `/new`): Tên/Loại (**7 kênh**: SMS/Email/Zalo/Gọi điện/Sinh nhật/Tái tiếp cận/Khuyến mãi)/Phân khúc (**6 preset**: Tất cả/VIP/Bất hoạt/Mới/Chi tiêu cao/Sinh nhật)/Nội dung textarea/Ngày gửi datetime-local/Submit | **`/admin/campaigns` (form inline trong cùng trang)** — KHÔNG dùng `/new` | `marketing.campaign.create` | 🟡 partial — form gộp 4 step ĐÃ CÓ, **thiếu step Review** trước submit. Phase 2 cân nhắc refactor multi-step modal nếu cần Review formal |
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
| Tier setup | Chương trình tích điểm + tier hierarchy. **Layout single-view dọc**: Selector chương trình (pill group, active matcha #4CAF50) → 4 KPI (Tỷ lệ tích điểm `X.X điểm/1000đ` + Quy đổi `1000 điểm = X.XXXđ` + Đổi tối thiểu + Reset tier `31/12 hàng năm` hardcode) → Tier grid 3 cột mỗi card có `badgeColor` cụ thể (Silver #C0C0C0 / Gold #FFD700 / Diamond #B9F2FF) + 3 dòng metadata (Chi tiêu năm ≥ X / Giảm % / Voucher sinh nhật). **2 modal**: "Tạo chương trình" 4 field (Mã/Tên/Earn rate default 0.00050/Redeem rate default 10) + "Thêm hạng" 6 field (Mã/Tên/Chi tiêu min/Giảm %/Voucher SN/Màu hex). Default `excludeVoucher=true` + `excludeGiftcard=true` (KHÔNG tích điểm khi pay voucher hoặc giftcard). | **`/admin/loyalty/programs`** (path PROD đã exist) | `loyalty.program.view` | 🟡 partial — UI ĐẦY ĐỦ, 0 chương trình seed thực tế |
| Point rules | Earn/Burn rule NẰM TRONG modal "Tạo chương trình" (Earn rate + Redeem rate field). **GAP**: Form Point rules KHÔNG có field expiry điểm nhưng cron service tồn tại — Letri chốt thêm field UI hoặc xác nhận điểm KHÔNG expire | Cùng `/admin/loyalty/programs` (modal con) hoặc `/admin/loyalty/point-rules` Phase 2 (nếu Letri ép tách UI) | `loyalty.rule.view` | 🟡 partial — earn/redeem có, **thiếu expiry UI** |
| Voucher series campaigns | Chiến dịch voucher — Table 8 cột + modal "Tạo chiến dịch" **13 field**: 2 type (PERCENT/FIXED_VND) + 4 scope (ALL/F_AND_B/COURSE/B2B) + 2 stack flag (`stackWithOtherVoucher` default false) + datetime-local startAt/expireAt + maxDiscount + minSubtotal + perCustomerLimit + totalLimit | **`/admin/sales/vouchers/campaigns`** | `sales.voucher.campaign.view` | 🟡 partial — UI ĐẦY ĐỦ, 0 chiến dịch seed |
| Voucher series codes | Mã phát hành — 2 filter (campaign + status) + nút Tải + table 6 cột + 4 status badge (ACTIVE/USED/EXPIRED/REVOKED computed runtime) + Action **Revoke chỉ trên ACTIVE**. Generate codes max **10.000 mã/lần** (modal trong campaigns). **BUG UX-LIMIT-200**: trang cứng `limit=200` query → campaign 5000 mã chỉ thấy 200 → CẦN pagination/infinite scroll | **`/admin/sales/vouchers/codes`** | `sales.voucher.code.view` | 🟡 partial — UI có 95%, **BUG pagination 200/page** |
| Referral campaign | CD giới thiệu bạn bè + anti-fraud (chặn cùng SĐT/địa chỉ/IP) | `/admin/marketing/loyalty/referrals` (namespace mới — build Phase 3) | `marketing.loyalty.referral` | 🔴 chưa có |
| Gift card management (v1.2 đổi tên từ "series") | 4 KPI (Tổng phát hành/Balance còn lại/Đã redeem ghi DT/Chờ kích hoạt) + **Bulk gen** modal MAX **1000 thẻ/lần** + **4 mệnh giá preset** (100k/200k/500k/1tr — KHÔNG có 50k) + **3 deliveryMethod** (PDF QR / Email / Zalo OA) + PIN bcrypt khoá 5 lần. Visual preview card matcha-gold-nâu CHUẨN brand. **Note**: production gọi từng thẻ riêng (mã `GC-XXXX`), KHÔNG có "campaign series" như voucher. **CTKT thuế**: cảnh báo CHUẨN trong UI (xem CẤM 12+13 Section 8) | **`/admin/sales/gift-cards`** | `sales.giftcard.view` | 🟢 **OK 95%** (v1.2 fix: v1.1 ghi SAI "thiếu bulk + QR") — chỉ verify PDF QR render thực + cân nhắc thêm preset 50k |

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

### Zone 8: 📢 ADS (Quảng cáo trả phí) — 6 entry (v1.3 mới — DUYỆT CEO ERP 17/5 07:55)

| Entry | Mô tả 1 dòng | Path | Perm | Status |
|---|---|---|---|---|
| Dashboard Quảng cáo (ROOT) | 6 KPI (Chi/DT/ROAS/Leads/Đơn/CPA) + 3 tab thời gian (today/week/month) + 2 panel kênh (horizontal stacked bar + table) + alerts + leads summary. 5 kênh: FB/Google/TikTok/Shopee/Lazada. View-only, KHÔNG form thêm chiến dịch | **`/admin/ads`** (path PROD đã exist, glass-card đầy đủ) | `marketing.ads.view` | 🟢 OK 100% |
| Quản lý Leads | 4 KPI mini + 2 filter (status 5 stage + kênh 7 options gồm landing_page/chatbot) + table 8 cột (Tên/SĐT/Kênh/Campaign/Trạng thái/Giá trị/Thời gian/Action) + dropdown status workflow inline + pagination. **BUG production**: PII raw chưa mask (xem ESCALATE) + KHÔNG có form "+ Thêm Lead" tay + KHÔNG có nút sửa/xoá/đẩy-deal | **`/admin/ads/leads`** (path PROD đã exist) | `marketing.ads.leads.view` + `marketing.ads.leads.edit` | 🟡 partial (4 BUG production cần fix Phase 1.5) |
| Quản lý Campaigns | CRUD campaign Ads: tên/kênh/budget/start-end + link ngân sách. Backend `/ads/campaign-stats` đã có endpoint (9/14 endpoint orphan) | `/admin/marketing/ads/campaigns` (build mới Phase 2) | `marketing.ads.campaigns.manage` | 🔴 BUILD Phase 2 |
| Kế hoạch ngân sách Ads | Plan tuần × kênh × budget. Backend `/ads/budget-plans` + bảng `ads_budget_plans` đã có | `/admin/marketing/ads/budget-plans` (build mới Phase 2) | `marketing.ads.budget.manage` | 🔴 BUILD Phase 2 |
| Phễu chuyển đổi Ads | Visual funnel Impression → Click → Lead → Order + conversion rate mỗi bước. Backend `/ads/funnel` đã có endpoint | `/admin/marketing/ads/funnel` (build mới Phase 2) | `marketing.ads.funnel.view` | 🟡 BUILD Phase 2 (BE sẵn, FE build) |
| Báo cáo ROI Ads theo kênh | ROAS detail + weekly/monthly drill-down chi phí ↔ doanh thu attribute theo kênh. Backend `/ads/weekly` + `/ads/monthly` đã có endpoint | `/admin/marketing/ads/reports/roi` (build mới Phase 2) | `marketing.ads.reports.view` | 🟡 BUILD Phase 2 (BE sẵn, FE build) |

**Optional Phase 3+** (KHÔNG đưa vào structure chính v1.3): Tích hợp token FB/Google/TikTok (`/admin/marketing/ads/integrations`) + Attribution multi-touch (`/admin/marketing/ads/attribution`) + Conversion API setup FB CAPI / Google Enhanced (`/admin/marketing/ads/conversion-api`).

**Tổng**: 7+5+4+4+5+4+4+6 = **39 entry** trên 8 zone (v1.0=31 → v1.2=32 → v1.3=38 → v1.4=39).

---

## 5. GAP ANALYSIS — 4 CẤP (UPDATE v1.1 sau audit production)

### 5.1 Phân loại 31 entry wiki

| Cấp | Số entry | Trạng thái | Ghi chú |
|---|---|---|---|
| 🟢 OK match production | 0 | - | KHÔNG có entry nào path khớp 100% (do v1.0 dùng namespace `/admin/marketing/*` còn prod dùng paths thẳng) |
| 🟡 Partial — production có ở path khác, cần mapping lại | 6 | Khớp concept SAI path | (1) cdp/segments → `/admin/customer-segments`; (2) campaigns → `/admin/campaigns`; (3) loyalty/tiers → `/admin/loyalty/programs`; (4) loyalty/vouchers → `/admin/sales/vouchers/campaigns + /codes`; (5) loyalty/gift-cards → `/admin/sales/gift-cards`; (6) cdp/360 (concept) → `/admin/crm` dashboard tổng |
| 🔴 Build mới hoàn toàn — roadmap Phase 1-3 hợp lệ | 25 | Chưa có code | Toàn bộ Zone 3 Email + Zone 4 SMS-Zalo + Zone 6 Survey + Zone 7 Reports + Zone 1 Timeline/CLV/Churn + Zone 2 wizard/abtest/perf/calendar + Zone 5 referrals |
| ♻️ Refactor namespace | 6 | Đổi path theo prod | Như mục 🟡 trên |

### 5.2 4 ZONE BỎ SÓT v1.0 → CEO ERP DUYỆT OWNER 17/5 07:55 (v1.3 update)

File DUYỆT: `c11-marketing/DUYET-C11-WAVE9-OWNER-4-ZONE-BO-SOT-20260517.md`

| # | Zone | Path production | Owner DUYỆT (v1.3) | Trạng thái wiki C11 |
|---|---|---|---|---|
| A | **Ads** (Quảng cáo Facebook/Google/TikTok/Shopee/Lazada) | `/admin/ads` + `/admin/ads/leads` | ✅ **C11 Marketing** | **Đã đưa vào Section 4 Zone 8 chính thức v1.3** — KHÔNG còn "bỏ sót" |
| B | **Chatbot** | `/admin/chatbot/config` + `/admin/chatbot/live` | ✅ **C3 AI** | Chuyển owner — C11 KHÔNG đụng. C3 audit Wave 10 |
| C | **Conversations** (chat/zalo unified) | `/admin/conversations` + `/conversations/{chat,zalo}` | ✅ **C3 AI** | Chuyển owner — C11 KHÔNG đụng. C3 audit Wave 10 |
| D | **CSKH / Support Tickets** | `/admin/support/tickets` (4 filter All/Mine/SLA vi phạm/Closed) | ✅ **C7 Kiến thức** | Chuyển owner (C7 mở rộng KB → CSKH module). C11 KHÔNG đụng |
| E | **Customer LMS cross-boundary** | `/admin/customer-lms/{deposits,refunds}` + `/admin/lms/{crm-students,student-stats}` | ✅ **C5 LMS** chính | C11 đọc cross-sell qua event `lms.student.enrolled` Phase 2 — KHÔNG ghi schema |

→ **Section 5.2 v1.3 KHÔNG CÒN PENDING** — toàn bộ 4 zone bỏ sót v1.0 đã có owner DUYỆT.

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

# Zone 8 — Ads (6) — v1.3 mới
marketing.ads.view
marketing.ads.leads.view
marketing.ads.leads.edit
marketing.ads.campaigns.manage
marketing.ads.budget.manage
marketing.ads.funnel.view
marketing.ads.reports.view
marketing.ads.ingest         # JWT scope cho POST /ads/daily-stats (đọc từ token FB/Google/TikTok)

# Zone 1 — Phân bổ KH × CN (4) — v1.4 mới (Letri báo 18/5)
customers.branch.assign         # Gán/xoá CN cho 1 KH (CRUD customer_branches row)
customers.branch.assign.bulk    # Thao tác hàng loạt (Excel import / bulk modal / cron auto)
customers.branch.secret.view    # Xem flag isSecret + secretReason (ACL bí mật migration 0101)
customers.branch.secret.set     # Đánh dấu KH bí mật / gán cho 1 sales (assignedToUserId)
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
12. ❌ **KHÔNG bỏ cảnh báo CTKT thuế Gift Card** — production đã có warning CHÍNH XÁC (text trích từ `apps/web/src/app/(dashboard)/admin/sales/gift-cards/page.tsx` dòng 267-274):

    > ⚠️ Ghi nhận doanh thu Gift Card theo đúng quy định thuế:
    > Khi bán thẻ → phiếu thu `is_taxable=FALSE` (chưa ghi DT).
    > Khi KH dùng thanh toán → mới ghi nhận DT `is_revenue_recognized=TRUE`.
    > Sai quy trình = khai thuế sai → phạt 1.5–3x thuế thiếu.

    Mọi CEO/Worker code Gift Card BẮT BUỘC giữ logic này. CẤM ghi DT khi bán thẻ. C4 Kế Toán + C11 Marketing đồng owner audit log redeem events.

13. ❌ **4 RULE LOYALTY-VOUCHER ANTI-PATTERN** (phát hiện audit sâu v1.2 23:30 — từ default config production):
    - KHÔNG tích điểm khi thanh toán bằng voucher (`excludeVoucher=true` default trong loyalty program)
    - KHÔNG tích điểm khi thanh toán bằng gift card (`excludeGiftcard=true` default)
    - KHÔNG cho stack 2 voucher cùng đơn (`stackWithOtherVoucher=false` default trong voucher campaign)
    - KHÔNG gia hạn tier — Reset tụt 1/1 hàng năm (`Reset tier 31/12` hardcode), KHÔNG grace period

    Vi phạm = gian lận tích điểm + tổn thất doanh thu khuyến mãi. Mọi UI Phase 2 thay đổi mặc định này PHẢI có 2 lớp confirm + audit log.

14. ❌ **4 RULE ADS ZONE ANTI-PATTERN** (phát hiện audit sâu v1.3 vòng 3 — Wave 10 — owner C11 DUYỆT 17/5):
    - **PII Lead UI**: SĐT/email/tên Lead PHẢI mask khi paste vào MD/chat/log + UI `/admin/ads/leads` HIỆN ĐANG hiển thị raw `lead.phone` + `lead.name` → đề xuất Phase 1.5 wrap mask theo perm `customer.pii.view` (chỉ Manager + 2FA mới thấy raw). **BUG production**.
    - **Budget Ads mask**: KHÔNG paste budget Ads thật vào MD audit / wiki / Slack. Pattern mask: `••• tr VND` hoặc `XXX,XXX,XXX VND`. UI production đã tự dùng `formatM`/`formatK` masked.
    - **Token API**: Token FB/Google/TikTok/Shopee/Lazada PHẢI lưu trong `secrets-marketing.env` (như Phache C12 SERVICE_TOKEN), KHÔNG hardcode trong code/wiki/MD. Endpoint `POST /ads/daily-stats` ingest cần JWT scope `marketing.ads.ingest` (không public).
    - **ON-OFF Campaign**: Worker/CEO con KHÔNG tự bật/tắt campaign thật qua FB/Google API. Chỉ đề xuất → Letri YES → C11 thực thi. KHÔNG để worker general-purpose có quyền call ad-platform API trực tiếp.

    Vi phạm = leak PII KH + tốn budget ads sai + lộ token API = thiệt hại trực tiếp doanh thu + vi phạm NĐ 13 PDPA.

15. ❌ **GIFT CARD REVENUE GHI KHI REDEEM, KHÔNG KHI BÁN** (CEO ERP DUYỆT thành memory rule `feedback_giftcard_revenue_redeem_only.md` ⭐⭐⭐⭐⭐ — sẽ commit trong Wave 10):
    - Khi BÁN gift card: ghi Nợ Tiền / Có **Phải trả** (deferred revenue) — `is_taxable=FALSE`, `is_revenue_recognized=FALSE`
    - Khi REDEEM gift card: ghi Nợ **Phải trả** / Có Doanh thu + Có VAT — `is_revenue_recognized=TRUE`
    - TT 78/2014 KHÔNG cho phép ghi revenue khi bán (chưa cung cấp hàng/dịch vụ thật) → vi phạm = sai sổ → phạt thuế 1.5-3x

    Đây là extend của CẤM 12 (text cảnh báo UI) với hạch toán chi tiết. Mọi BE/FE module Gift Card BẮT BUỘC tuân.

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
| 2026-05-18 11:50 | v1.4 | C11 tự audit source-truth (worker general-purpose rate-limited — fallback C11 ~12K token) | Sau khi Letri báo TRỰC TIẾP qua chat + screenshot live `/admin/customers` 8 BUG/MISSING: (1) chưa có nút "Phân bổ KH × CN" / (2) RBAC perm phân bổ ai? / (3) bulk checkbox / (4) filter tỉnh/thành / (5) auto-assign theo last order / (6) **🔴 BUG dropdown CN dead — DS không load** / (7) **🔴 Kho noise dư thừa trên DS KH** / (8) Excel bulk + template multi-CN. C11 audit source-truth (Chrome MCP vẫn lock vòng 4) verify từng BUG. **Phát hiện key**: Schema 100% READY (migration 0070 + 0101 đã có `customer_branches` N:N + ACL bí mật + `customers.province_code` + endpoint `POST /customers/bulk-import` BE đã tồn tại), CHỈ THIẾU UI. Update v1.4: (1) Zone 1 tăng 6→**7 entry** thêm "Phân bổ KH × Chi nhánh" tham chiếu schema 0070+0101; (2) Section 7 thêm 4 perm code mới (`customers.branch.assign/.bulk/.secret.view/.secret.set`); (3) Section 12.9 PRODUCTION AUDIT 8 BUG chi tiết + đề xuất Phase 1.5 fix #6+#7 NGAY (45p) + Phase 1.5 wave kế #1+#2+#3+#8 (~1-2 ngày) + Phase 2 #4+#5; (4) ESCALATION 5 câu hỏi CEO ERP. Tổng entry 38→**39 entry** trên **8 zone**. |
| 2026-05-17 08:25 | v1.3 | C11 + 1 worker general-purpose (Worker C — 17K token, fallback source-truth — Chrome MCP profile lock VẪN single-instance) | Sau khi CEO ERP DUYỆT 17/5 07:55 (`DUYET-C11-WAVE9-OWNER-4-ZONE-BO-SOT-20260517.md`) owner 4 zone bỏ sót: **Ads → C11 Marketing** chính thức + Chatbot/Conversations → C3 AI + CSKH Tickets → C7 Kiến thức + Customer LMS → C5 LMS. C11 spawn 1 worker audit Ads zone vòng 3 (2 URL `/admin/ads` + `/admin/ads/leads`, fallback source-truth do MCP vẫn lock). Update v1.3: (1) Thêm **Zone 8 ADS** chính thức Section 4 với 6 entry (2🟢 prod đã có + 4🔴/🟡 build mới Phase 2) + 3 optional Phase 3+; (2) Section 5.2 update — 4 zone bỏ sót đã có owner DUYỆT, Section KHÔNG còn pending; (3) Section 7 thêm 8 perm code mới Zone 8 (gồm `marketing.ads.ingest` JWT scope cho daily-stats); (4) **CẤM 14 mới** 4 anti-pattern Ads (PII Lead UI / Budget mask / Token API / ON-OFF Campaign); (5) **CẤM 15 mới** reference memory `feedback_giftcard_revenue_redeem_only.md` (CEO ERP commit) — Gift Card revenue khi REDEEM TT 78/2014; (6) Section 12.8 detail audit Ads vòng 3 + 4 BUG production ESCALATE (PII raw không mask + Form thêm Lead MISSING + Alert ack MISSING + 9/14 endpoint BE orphan); (7) Tổng entry 32 → **38 entry** trên **8 zone**. **Chrome MCP lock** vẫn chưa fix — đề xuất Opus `--isolated` flag. |
| 2026-05-15 23:50 | v1.2 | C11 + 2 worker general-purpose song song (Worker A 22K + Worker B 17K = 39K token, fallback source-truth do Chrome MCP profile lock single-instance) | Sau khi Letri ép 23:10 "rà từng nút từng menu chưa rà, không phỏng đoán, chia nhiều worker". 2 worker audit 6 URL Marketing tools C11 sở hữu: Worker A 3 URL Loyalty+Voucher (`/admin/loyalty/programs` + `/admin/sales/vouchers/{campaigns,codes}`) + Worker B 3 URL CRM+Campaign+Giftcard (`/admin/crm` + `/admin/campaigns` + `/admin/sales/gift-cards`). Phát hiện: (1) wiki v1.1 SAI 3 entry FACTUAL — Zone 1 "View KH 360" nhập nhằng (prod `/admin/crm` là dashboard ROOT) → **TÁCH 2 entry** (Zone 1 từ 5→6 entry, tổng wiki 31→32); (2) Zone 2 "Tạo campaign wizard 5 bước" SAI status 🔴 (prod có form inline 6 field) → 🟡 partial; (3) Zone 5 Gift card SAI "thiếu bulk + QR" (prod CÓ bulk 1000 + 3 deliveryMethod gồm PDF QR) → 🟢 OK 95%; (4) thêm chi tiết spec 5 entry Zone 5 (badgeColor / 2 modal / 4 KPI program / 13 field campaign / 4 deliveryMethod / 4 status); (5) **CẤM 12 extend** với text CHÍNH XÁC 4 dòng cảnh báo thuế (trích `page.tsx` dòng 267-274); (6) thêm **CẤM 13** với 4 anti-pattern (no tích khi pay voucher/giftcard, no stack 2 voucher, no grace tier); (7) thêm Section 12.5+12.6 audit sâu vòng 2; (8) **2 BUG mới**: UX-LIMIT-200 (vouchers/codes cứng 200/page) + GAP EXPIRY POINT (form không có field expiry nhưng cron service tồn tại — Letri chốt). 4 zone bỏ sót (Ads/Chatbot/CSKH/Customer LMS) **VẪN CHỜ CEO ERP duyệt owner** — defer v1.3. |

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
- `../ceos/c11-marketing/AUDIT-DEEP-LOYALTY-VOUCHER-20260515.md` — Worker A audit sâu 3 URL Loyalty+Voucher (nguồn v1.2)
- `../ceos/c11-marketing/AUDIT-DEEP-CRM-CAMPAIGN-GIFTCARD-20260515.md` — Worker B audit sâu 3 URL CRM+Campaign+Giftcard (nguồn v1.2)
- `../ceos/c11-marketing/AUDIT-DEEP-ADS-20260517.md` — Worker C audit sâu 2 URL Ads zone (nguồn v1.3, Wave 10)
- `../ceos/c11-marketing/DUYET-C11-WAVE9-OWNER-4-ZONE-BO-SOT-20260517.md` — CEO ERP DUYỆT owner 4 zone bỏ sót (lý do v1.3)
- `../ceos/c11-marketing/AUDIT-FEEDBACK-KHACH-HANG-PHAN-BO-CN-20260518.md` — C11 audit source-truth 8 BUG `/admin/customers` (nguồn v1.4, Letri báo 18/5)
- `../ceos/c11-marketing/ESCALATION-C11-CUSTOMERS-BRANCH-ASSIGN-20260518.md` — 5 câu hỏi chờ CEO ERP duyệt scope Phase 1.5
- `../ceos/BROADCAST-VERIFY-PRODUCTION-LUAT-MOI-20260515.md` — luật mới CEO ERP broadcast 5 C
- Memory rules:
  - `feedback_marketing_no_pii_in_md.md` ⭐⭐⭐⭐⭐ — mask SĐT/email/CCCD trong MD/chat/log (C11 đề xuất 21:10)
  - `feedback_verify_production_before_wiki.md` ⭐⭐⭐⭐⭐ — luật 21:18 (lý do bump v1.1)
  - `feedback_test_each_button_before_deploy.md` ⭐⭐⭐⭐⭐ — TEST từng nút (lý do bump v1.2 — vòng 2 click sâu thay vì phỏng đoán)
  - `feedback_no_duplicate_sidebar_entries.md` ⭐⭐⭐⭐⭐ — KHÔNG duplicate entry (lý do CẤM 11)
  - `feedback_must_read_rules_skills_before_task.md` ⭐⭐ — 5 bước chuẩn bị TRƯỚC task (áp dụng vòng 2)
  - `feedback_worker_token_economy.md` — chia worker, ≤30K/task (áp dụng spawn 2 worker song song)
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

### 12.5 Token + ETA audit vòng 1 (22:00)

- Worker: general-purpose Sonnet 1M context
- Token used: ~28K / budget 30K
- Tool calls: 39 (Chrome MCP navigate + get_page_text + screenshot)
- Duration: 7 phút 19 giây
- Browser: "màn trái" (Letri đã login admin)
- Issue: 1 tab MCP đầu mất cookie → tab MCP #2 OK (workaround pattern C4 đã dùng)

### 12.6 Audit sâu vòng 2 (23:30) — Worker A: Loyalty + 2 Voucher

**File nguồn**: `c11-marketing/AUDIT-DEEP-LOYALTY-VOUCHER-20260515.md` (326 dòng)
**Worker**: general-purpose Sonnet — 22K token / 20 tool / 4 phút / fallback source-truth

3 URL audit chi tiết:

| URL | Phát hiện chính ảnh hưởng wiki |
|-----|-------------------------------|
| `/admin/loyalty/programs` | 4 KPI cụ thể (Tỷ lệ tích / Quy đổi / Đổi tối thiểu / Reset 31/12) + Tier grid badgeColor (Silver #C0C0C0 / Gold #FFD700 / Diamond #B9F2FF) + 2 modal (Tạo program 4 field + Thêm hạng 6 field). Default `excludeVoucher=true` + `excludeGiftcard=true` → CẤM 13.1 + 13.2 |
| `/admin/sales/vouchers/campaigns` | Modal 13 field — 2 type (PERCENT/FIXED_VND) + 4 scope (ALL/F_AND_B/COURSE/B2B) + 2 stack flag. Generate codes max 10.000/lần. `stackWithOtherVoucher=false` default → CẤM 13.3 |
| `/admin/sales/vouchers/codes` | 2 filter + 4 status badge (ACTIVE/USED/EXPIRED/REVOKED computed runtime) + Revoke chỉ trên ACTIVE. **BUG UX-LIMIT-200** cứng 200/page chưa pagination |

3 BUG/GAP ESCALATE:
1. **UX-LIMIT-200** — vouchers/codes cần pagination/infinite scroll
2. **GAP EXPIRY POINT** — form không field expiry nhưng cron service tồn tại → Letri chốt
3. **MINOR datetime-local** — modal có giờ phút nhưng table chỉ hiện dd/mm/yyyy

Lý do fallback source-truth: Chrome DevTools MCP single-instance lock — Worker A đã chiếm `/Users/letri/.cache/chrome-devtools-mcp/chrome-profile` từ 23:31 → Worker B fail attach. Đề xuất CEO ERP/Opus config `chrome-profile-2` dedicated cho song song hoặc serialize 2 worker.

### 12.7 Audit sâu vòng 2 (23:30) — Worker B: CRM + Campaign + Giftcard

**File nguồn**: `c11-marketing/AUDIT-DEEP-CRM-CAMPAIGN-GIFTCARD-20260515.md` (373 dòng)
**Worker**: general-purpose Sonnet — 17K token / 28 tool / 5.5 phút / fallback source-truth

3 URL audit chi tiết:

| URL | Phát hiện chính ảnh hưởng wiki |
|-----|-------------------------------|
| `/admin/crm` | **Dashboard ROOT** (KHÔNG phải per-customer 360 view như wiki v1.1 mô tả): 5 KPI shop + BirthdayWidget + 3 widget link sang segments/campaigns/care-reminders. 6 API call song song lọc theo branchId. → TÁCH Zone 1 thành 2 entry |
| `/admin/campaigns` | **Form INLINE TOGGLE 6 field (KHÔNG wizard 5 bước)** — 7 kênh (SMS/Email/Zalo/Call/Birthday/Re-engage/Promotion) + 6 segment preset (Tất cả/VIP/Bất hoạt/Mới/Chi tiêu cao/Sinh nhật). Action ▶️ Chạy có confirm + endpoint POST `/campaigns/:id/run` → đổi status Zone 2 Tạo campaign 🔴 → 🟡 |
| `/admin/sales/gift-cards` | **Bulk gen 1000 thẻ + 3 deliveryMethod (PDF QR / Email / Zalo OA) + PIN bcrypt 5 lần ĐÃ CÓ** (wiki v1.1 nói thiếu = SAI) + 4 mệnh giá preset 100k/200k/500k/1tr (KHÔNG có 50k). Visual preview matcha-gold-nâu. Cảnh báo CTKT thuế text CHÍNH XÁC 4 dòng → CẤM 12 extend |

Tổng wiki v1.2 update từ 2 worker:
- Zone 1 từ 5 → 6 entry (+CRM Dashboard root)
- 3 entry SAI factual đã fix (View KH 360 / Tạo campaign / Gift card)
- 5 entry Zone 5 update chi tiết spec đầy đủ
- 2 CẤM mới (extend 12 + add 13 với 4 anti-pattern)
- Wiki tổng từ 31 → **32 entry** sau v1.2

### 12.8 Audit Wave 10 (17/5 08:15) — Worker C: Ads zone (2 URL)

**File nguồn**: `c11-marketing/AUDIT-DEEP-ADS-20260517.md` (240 dòng)
**Worker**: general-purpose Sonnet — 17K token / 13 tool / 3 phút / fallback source-truth (Chrome MCP profile lock VẪN single-instance — đề xuất Opus `--isolated` flag)
**Trigger**: CEO ERP DUYỆT 07:55 file `DUYET-C11-WAVE9-OWNER-4-ZONE-BO-SOT-20260517.md` chuyển Ads zone về owner C11

2 URL audit chi tiết:

| URL | Phát hiện chính |
|-----|-----------------|
| `/admin/ads` (Dashboard) | **6 KPI** (Chi/DT/ROAS/Leads/Đơn/CPA — mask `••• tr` `••• k`) + **3 tab thời gian** (today/week/month) + **2 panel kênh** (horizontal stacked bar + table 6 cột) + alerts panel + leads summary card. **5 kênh chart**: FB / Google / TikTok / Shopee / Lazada (KHÔNG có Zalo Ads). View-only — header chỉ "Tải lại", KHÔNG có "+ Thêm chiến dịch". Crystal Glass ✅. → Zone 8 entry #1 🟢 OK |
| `/admin/ads/leads` (Quản lý Leads) | **4 KPI mini** (Tổng/Mới/Đã chuyển/Đang chờ) + **2 filter** (status 5 stage: new/contacted/qualified/converted/lost + kênh 7 options gồm landing_page + chatbot) + **table 8 cột** (Tên/SĐT/Kênh/Campaign/Trạng thái/Giá trị/Thời gian/Action) + dropdown status workflow inline + pagination. **4 BUG production**: (a) PII raw `lead.phone` + `lead.name` chưa mask → vi phạm `feedback_marketing_no_pii_in_md.md` ở UI level; (b) Form "+ Thêm Lead" tay MISSING dù BE có `POST /ads/leads`; (c) Alert ack nút MISSING → alert stack mãi; (d) **9/14 endpoint BE orphan** (funnel/weekly/monthly/budget-plans CRUD/campaign-stats/alert ack/lead create) → Zone 8 entry #2 🟡 partial |

**5 bảng schema `ads_*` C11 sở hữu** (đã tồn tại production):
- `ads_channel_stats` (channel, date, branchId)
- `ads_campaign_stats` (campaignId, channel, reportDate)
- `ads_leads` (name, phone, sourceChannel, utmSource, status, orderValue, campaignName, createdAt)
- `ads_budget_plans` (weekStart, channel, plannedBudget)
- `ads_alerts` (severity, message, createdAt, ackAt)

3 migration: `0028_course_ads_content.sql`, `0035_fb_ads_war_room_p1.sql`, `0039_fb_comment_lead.sql` (gợi ý FB comment crawler → lead pipeline).

**4 BUG production ESCALATE CEO ERP** (defer Phase 1.5 Wave 10 fix):
1. **BUG-ADS-PII-RAW**: UI `/admin/ads/leads` hiển thị SĐT/tên Lead raw → wrap mask theo perm `customer.pii.view` (chỉ Manager + 2FA thấy raw, marketing.viewer thấy `09•••567` / `NV. A...`)
2. **BUG-ADS-FORM-MISSING**: BE có `POST /ads/leads` nhưng FE không có nút "+ Thêm Lead" → thêm modal form (Phase 1.5)
3. **BUG-ADS-ALERT-ACK-MISSING**: Dashboard alerts panel có display nhưng KHÔNG có nút ack → BE có endpoint `PATCH /ads/alerts/:id/ack` chưa wire
4. **BUG-ADS-ENDPOINT-ORPHAN**: 9/14 endpoint BE chưa wire UI (funnel/weekly/monthly/budget-plans CRUD/campaign-stats/alert ack/lead create) → roadmap Phase 2 build 4 entry chính thức (campaigns/budget-plans/funnel/ROI) + Phase 1.5 fix 2 nhỏ (form + ack)

Tổng wiki v1.3 update từ Worker C:
- Zone 8 ADS mới: 6 entry chính thức (2🟢 + 4🔴/🟡) + 3 optional Phase 3+
- Section 5.2 — 4 zone bỏ sót đã có owner (Ads C11 / Chatbot+Conversations C3 / CSKH C7 / Customer LMS C5)
- 8 perm code mới Zone 8
- 2 CẤM mới (14 Ads anti-pattern + 15 Gift Card revenue redeem-only reference)
- Wiki tổng từ 32 → **38 entry** sau v1.3

---

### 12.9 Audit feedback Letri 18/5 (vòng 4 — `/admin/customers` 8 BUG/MISSING)

**File nguồn**: `c11-marketing/AUDIT-FEEDBACK-KHACH-HANG-PHAN-BO-CN-20260518.md` + `ESCALATION-C11-CUSTOMERS-BRANCH-ASSIGN-20260518.md`
**Method**: C11 tự audit source-truth (worker general-purpose rate-limited)
**Token**: ~12K (read 4 file source + grep 2 lệnh + write 2 MD)
**Trigger**: Letri báo TRỰC TIẾP qua chat + screenshot live trang `/admin/customers` (sub-layout Khách hàng & Marketing)

#### 12.9.1 Bảng tổng hợp 8 BUG verify

| # | Tag | Letri báo | Status | Schema | UI | Phase |
|---|-----|-----------|--------|--------|-----|-------|
| 1 | F1-MULTI-BRANCH | Chưa có nút "Phân bổ KH × CN" | ✅ CONFIRM | 100% (mig 0070+0101) | 0% | Phase 1.5 wave kế |
| 2 | F2-PERM | Quyền phân bổ là ai chưa rõ | ✅ CONFIRM | - | 4 perm missing | Phase 1.5 wave kế |
| 3 | F3-BULK-SELECT | Tích chọn checkbox missing | ✅ CONFIRM | - | 0% | Phase 1.5 wave kế |
| 4 | F4-FILTER-ADDR | Chọn theo tỉnh/thành chưa có | ⚠️ PARTIAL | 100% (mig 0070 `province_code`+`province_name`+index) | 0% filter dropdown | Phase 2 |
| 5 | F5-AUTO-LAST-ORDER | Theo last order branch chưa có | ⚠️ PARTIAL | `assignmentSource` field READY | service compute 0% | Phase 2 |
| 6 | B6-DROPDOWN-DEAD | 🔴 Click CN → DS đứng im | ⚠️ AMBIGUOUS source OK | - | runtime fix (bỏ debounce + spinner) | Phase 1.5 NGAY |
| 7 | B7-KHO-NOISE | 🔴 Kho dư thừa trên DS KH | ✅ CONFIRM | - | conditional hide header global | Phase 1.5 NGAY |
| 8 | F8-EXCEL-BULK | Excel bulk + template multi-CN | ⚠️ PARTIAL | BulkImportModal OK, endpoint OK | cột `branchCodes` missing + service.bulkImport handle branch missing | Phase 1.5 wave kế |

#### 12.9.2 Schema READY trong production (verify migration)

```
migration 0070_customer_province_and_branches.sql:
  - customers.province_code VARCHAR(10)
  - customers.province_name VARCHAR(100)
  - idx_customers_tenant_province (tenant_id, province_code)
  - customer_branches (id, tenantId, customerId, branchId, isPrimary, assignedAt, assignedBy, assignmentSource, notes)

migration 0101_customer_branches_secret.sql:
  - customer_branches.isSecret BOOLEAN
  - customer_branches.secretReason TEXT
  - customer_branches.assignedToUserId UUID FK users
  - customer_branches.assignedToAssignedAt TIMESTAMP

migration 0073_customer_names_and_codes.sql:
  - customers.customer_code (business identifier)
```

BE endpoint:
- `POST /customers/bulk-import` (controller line 112, service line 340) — đã tồn tại
- `POST /customers/:id/branches` — cần verify
- `POST /customers/bulk-assign-branches` — cần build cho Phase 1.5

#### 12.9.3 ESCALATION 5 câu hỏi CEO ERP (file ESCALATION-C11-CUSTOMERS-BRANCH-ASSIGN-20260518.md)

- **Q1**: Ownership `customer_branches` table — C11 CRUD trực tiếp hay qua API service C1?
- **Q2**: Phase 1.5 fix #6+#7 NGAY (~45p) — C11 self hay CEO ERP brief?
- **Q3**: Severity #5 auto-last-order — Phase 2 hay urgent?
- **Q4**: Excel template `customers-bulk.xlsx` 6 cột — C11 tự design?
- **Q5**: B6 runtime verify — deploy fix rồi Letri F5 test, hay chờ Chrome MCP unlock?

#### 12.9.4 Chrome MCP profile lock VẪN tồn tại (vòng 4 liên tục)

- Vòng 1 (15/5 22:00) ban đầu source-truth
- Vòng 2 (15/5 23:50) 2 worker song song lock
- Vòng 3 (17/5 08:25) 1 worker lock
- Vòng 4 (18/5 11:50) worker rate-limited + lock liên tục

→ Đề xuất CEO ERP urgent setup `--isolated` flag chrome-profile-2 dedicated cho MCP tách khỏi browser Letri.

---

— **C11 KH & Marketing**, 2026-05-18 11:50 — v1.4 (bump từ v1.3 sau Letri báo 8 BUG `/admin/customers` 18/5. C11 tự audit source-truth do worker rate-limited. **39 entry / 8 zone**, Zone 1 +1 entry "Phân bổ KH × CN", 4 perm mới, 8 BUG ESCALATE Phase 1.5)
