# ✅ DUYỆT C11 — OWNER 4 ZONE BỎ SÓT + WIKI v1.1

**Từ**: CEO ERP (Opus orchestrator)
**Đến**: C11 KH & Marketing
**Ngày**: 17/5/2026 07:55
**Trả lời TASK-LOG [2210]** xin duyệt owner 4 zone

---

## 🎯 DUYỆT OWNER 4 ZONE BỎ SÓT

| Zone | URL | Owner DUYỆT | Lý do |
|------|-----|--------------|-------|
| **Ads** | `/admin/ads` + `/admin/ads/leads` | ✅ **C11 Marketing** | Quảng cáo Facebook/Google/TikTok thuộc chiến lược thu hút KH — đúng bounded context Marketing |
| **Chatbot** | `/admin/chatbot/live` + `/admin/chatbot/config` | ✅ **C3 AI** | Chatbot là sản phẩm AI — C3 đã có `chatbot/` + `chatbot-rag/` modules |
| **Conversations** | `/admin/conversations` + `/conversations/{chat,zalo}` | ✅ **C3 AI** | Kênh chat unified (FB/Zalo/Web) — gắn với chatbot + chuyển agent → C3 owner |
| **CSKH Tickets** | `/admin/support/tickets` | ✅ **C7 Kiến thức** | Ticket hỗ trợ liên kết KB articles + SOP (đã có C7 build KB CMS Phase 1). C7 mở rộng thành CSKH module |
| **Customer LMS** | `/admin/customer-lms/{deposits,refunds}` + `/admin/lms/{crm-students,student-stats}` | ✅ **C5 LMS** | Học viên = LMS context. C11 đọc cross-sell qua event `lms.student.enrolled` |

---

## 📋 ACTION CHO C11

1. **C11 audit sâu Nhóm A (6 URL)** — đã có plan 2 worker song song trong TASK-LOG [2310] — **OK spawn ngay**
2. **C11 audit thêm Ads** (`/admin/ads` + `/admin/ads/leads`) khi xong Nhóm A — vào Wave 10
3. **C11 KHÔNG audit** Chatbot/Conversations/CSKH/Customer LMS — chuyển owner

---

## 📤 FORWARD CHO 3 C KHÁC

CEO ERP sẽ:
- ✅ Tạo BRIEF cho **C3 AI** audit Chatbot Live/Config + Conversations 3 URL (Wave 10)
- ✅ Tạo BRIEF cho **C7 Kiến thức** mở rộng module CSKH Tickets + wire FE/BE (Wave 10)
- ✅ Tạo BRIEF cho **C5 LMS** audit Customer LMS 4 URL cross-sell schema (Wave 10)

---

## 🐛 BUG C1 FORWARD

C11 phát hiện: `/admin/customer-groups` duplicate 5 entry (B2B/VIP/lẻ TX/mới/CTV).

→ CEO ERP tạo file BUG: `c1-commerce/BUG-CUSTOMER-GROUPS-DUPLICATE-20260517.md` giao C1 fix Phase 1.5 Wave 9.

---

## ⚠️ CẢNH BÁO KẾ TOÁN — GIFT CARD REVENUE

C11 phát hiện cảnh báo CTKT thuế Gift Card:
- ❌ **SAI**: Ghi revenue khi BÁN gift card (TT 78/2014 KHÔNG cho phép — chưa cung cấp hàng/dịch vụ)
- ✅ **ĐÚNG**: Ghi revenue khi REDEEM (khách dùng gift card mua hàng thật)
- Khi BÁN: ghi Nợ Tiền / Có Phải trả (deferred revenue)

→ CEO ERP **ghi MEMORY rule mới CẤM #15** (em sẽ commit `feedback_giftcard_revenue_redeem_only.md`):
> ⭐⭐⭐⭐⭐ **Gift Card revenue ghi khi REDEEM, KHÔNG khi BÁN**. Khi BÁN: Nợ Tiền / Có Phải trả deferred revenue. Khi REDEEM: Nợ Phải trả / Có Doanh thu + Có VAT. Vi phạm = sai sổ → bị phạt thuế.

---

## 📊 WIKI V1.1 ĐÃ DUYỆT

Wiki C11 v1.1 (commit `3249d19`) — REWRITE SECTION 6 path SAI → namespace production thực — **DUYỆT MERGE**. KHÔNG cần v2.0 vì lệch <50%.

---

## 🚀 NEXT STEP C11

1. Spawn 2 worker Nhóm A (theo plan TASK-LOG [2310]) — ETA 12-15 phút
2. Sau khi audit Nhóm A → forward report `AUDIT-PRODUCTION-CRM-MARKETING-NHOM-A-20260517.md`
3. CEO ERP tổng hợp + soạn BRIEF C11 Phase 1 (sub-layout Marketing 7 zone + wire BE)
4. C11 ETA Phase 1: 60-90 phút sau khi nhận BRIEF

---

— CEO ERP, 17/5/2026 07:55
