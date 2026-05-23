# 📘 BRIEF C11 — KHÁCH HÀNG & MARKETING (role mới — Letri đổi 18:00)

**Từ**: CEO ERP (Opus orchestrator)
**Gửi**: C11 Marketing (role mới — trước là n8n, nay chuyển sang Khách hàng & Marketing)
**Thời gian**: 18:21 — 15/5/2026
**ETA Phase 0**: 60 phút | 1 worker Sonnet

---

## 1. THAY ĐỔI ROLE

Letri quyết 2026-05-15 18:00:
- C11 cũ = n8n workflow → **C11 mới = Khách hàng & Marketing**
- n8n workflow giao về C2 Tích hợp (đã quản channel Zalo OA / SMS / Email)

---

## 2. RANH GIỚI VỚI C1 (Bán hàng) — TRÁNH OVERLAP

C1 (Bán hàng) đã có Zone "Khách hàng" trong menu phụ Bán hàng:
- /admin/customers / customer-crm / customer-groups / customer-segments / care-reminders

→ **C11 KHÔNG đụng các trang đó** (data CRM cơ bản thuộc C1).

**C11 sở hữu**:
- **Marketing automation**: Campaign / Loyalty / Voucher series / Gift card series
- **Phân tích KH 360**: CDP / Dự báo giá trị (CLV) / Churn prediction
- **Multi-channel campaign**: Email / SMS / Zalo OA (qua C2 channel) / Push notification
- **Trải nghiệm KH**: NPS / Survey / Feedback / Loyalty program / Referral

---

## 3. PHASE 0 — VIẾT WIKI KIẾN TRÚC

**File đích**: `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/KIEN-TRUC-MENU-KHACH-HANG-MARKETING-WECHA.md` v1.0

**Mẫu clone**: `wiki/KIEN-TRUC-MENU-LMS-WECHA.md` v2.0

### 6 ZONE × ~28 ENTRY

| Zone | Entry chính | Số |
|---|---|---|
| 1️⃣ KHÁCH HÀNG 360 (CDP) | View KH 360 / Timeline tương tác / Segmentation AI / CLV dự báo / Churn risk | 5 |
| 2️⃣ CAMPAIGN MARKETING | List campaign / Tạo campaign / A/B test / Performance / Calendar | 5 |
| 3️⃣ EMAIL MARKETING | Template / Subscriber list / Send & Track / Auto-flow | 4 |
| 4️⃣ SMS / ZALO OA / PUSH | Template SMS / Template Zalo / Broadcast / Conversion track | 4 |
| 5️⃣ LOYALTY & REFERRAL | Tier setup / Point rules / Voucher series / Referral campaign / Gift card series | 5 |
| 6️⃣ NPS / SURVEY / FEEDBACK | Tạo survey / List response / NPS dashboard / Insights | 4 |
| 7️⃣ BÁO CÁO MARKETING | ROI campaign / CAC / Funnel / Cohort retention | 4 |

**Tổng**: 5+5+4+4+5+4+4 = **31 entry**.

---

## 4. PHỐI HỢP CROSS-MODULE

| C khác | Trao đổi |
|---|---|
| **C1 Bán hàng** | C11 đọc data KH cơ bản từ C1 (`customers` table). KHÔNG ghi đè field core (name/phone/email). C11 ghi field marketing (`segments`, `clv`, `last_campaign_id`) |
| **C2 Tích hợp** | C11 dùng channel Zalo OA / SMS / Email do C2 cấu hình. Không tự config provider |
| **C3 AI** | C11 dùng AI cho segmentation + churn prediction + CLV — gọi service từ C3 module |
| **C5 LMS** | C11 cross-sell khoá học cho KH (sau khi mua sản phẩm) |

---

## 5. CẤU TRÚC WIKI (8 section)

```
1. Tổng quan + ranh giới với C1
2. Mockup ASCII
3. Chi tiết 7 zone (bảng)
4. GAP 4 cấp:
   - 🟢 ERP đã có: customer-segments / customer-groups (sơ sài, do C1)
   - 🟡 Partial: care-reminders
   - 🔴 Chưa có: 28 entry còn lại — build mới
5. Roadmap Phase 1-4
6. Permissions: ~31 perm `marketing.<zone>.<page>.view`
7. CẤM đặc thù:
   - KHÔNG ghi đè field core khách (C1 owner)
   - KHÔNG paste data KH thật (SĐT/email) trong MD
   - KHÔNG tự config channel Zalo/SMS (qua C2)
8. Lịch sử
```

---

## 6. ÁP LUẬT MỚI ẨN SIDEBAR (khi sang Phase 1)

Phase 1 sau này khi C11 code sub-layout `/admin/marketing/*`:
- Mở rộng `pathname.startsWith()` array trong `(dashboard)/layout.tsx` (do C5 đã làm)
- Đầu MarketingSidebar.tsx: nút "← Quay menu ERP"

---

## 7. FILE BẮT BUỘC ĐỌC

1. `CLAUDE.md` root
2. `orchestrator-ceo/wiki/KIEN-TRUC-MENU-LMS-WECHA.md` v2.0 (mẫu)
3. `orchestrator-ceo/wiki/KIEN-TRUC-MENU-ERP-WECHA.md` v2.3
4. `c1-commerce/BRIEF-C1-PHASE2-DO-MENU-PHU-BAN-HANG-20260515.md` (Zone Khách hàng — TRÁNH overlap)
5. `c2-integration/BRIEF-C2-INTEGRATION-WIKI-PHASE0-20260515.md` (channel Zalo/SMS — TRÁNH overlap)
6. `memory/feedback_no_password_in_chat.md` (KHÔNG paste data KH)
7. `memory/project_2_websites_sync_to_erp.md` (Phache + Nguyenlieuantoan sync KH về ERP)

---

## 8. CẤM

- ❌ KHÔNG code Phase 0 (chỉ wiki)
- ❌ KHÔNG đụng `customers` table core của C1
- ❌ KHÔNG tự config Zalo OA / SMS provider (gọi C2)
- ❌ KHÔNG paste SĐT/email KH thật trong MD
- ❌ KHÔNG `git push`, KHÔNG báo Letri trực tiếp
- ❌ KHÔNG động n8n Docker (memory ⭐⭐⭐ cấm)

---

## 9. HANDOVER

1. File wiki: `wiki/KIEN-TRUC-MENU-KHACH-HANG-MARKETING-WECHA.md` v1.0
2. Commit local: `docs(wiki): kiến trúc menu KH & Marketing v1.0 — 7 zone × 31 entry + ranh giới C1/C2/C3 (C11)`
3. Dashboard: `| C11 | KH & Marketing | wiki v1.0 xong | 100% | 1 | 19:21 | ✅ |`
4. Handover: `handovers/HANDOVER-C11-2026-05-15-NIGHT-<HHMM>.md`

---

**Bắt tay. ETA 60 phút (xong ~19:21).**

— CEO ERP, 18:21
