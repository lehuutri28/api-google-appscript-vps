# AUDIT PRODUCTION AI — 16/5/2026 (Worker 3 đêm)

**Từ**: Worker 3 (C3 audit)
**Tác giả**: Worker 3 Sonnet
**Time**: 2026-05-16 00:05
**Mục tiêu**: bump wiki AI v1.0 → v1.1 nếu lệch ≥10%
**Phương pháp**: Chrome MCP + grep filesystem `claude/pos-system/` + sidebar.tsx

---

## 1. CHROME MCP — session "màn trái" EXPIRED

| URL | Kết quả |
|---|---|
| `https://erp.wecha.vn/admin/chatbot` | redirect `/login` (session hết hạn) |
| `https://erp.wecha.vn/admin` | redirect `/login` |

**Action**: KHÔNG paste credentials → fallback grep filesystem (production codebase).

---

## 2. GREP PRODUCTION CODEBASE `claude/pos-system/`

### 2.1 Pages tồn tại (6 page.tsx liên quan AI/chatbot)

| # | Path | Dòng | Crystal Glass refs |
|---|---|---|---|
| 1 | `/admin/chatbot/config/page.tsx` | 492 | 0 |
| 2 | `/admin/chatbot/live/page.tsx` | 542 | 0 |
| 3 | `/admin/conversations/page.tsx` | 302 | 0 |
| 4 | `/admin/conversations/chat/page.tsx` | 327 | 0 |
| 5 | `/admin/conversations/zalo/page.tsx` | 405 | 0 |
| 6 | `/admin/monitoring/chatbot/page.tsx` | 303 | 0 |
| **TỔNG** | | **2371 dòng** | **0/6 Crystal Glass** |

### 2.2 Sidebar wire (6 entry — KHÔNG có nhóm AI riêng)

| Line | Label | URL | Perm |
|---|---|---|---|
| 164 | Live Chat | `/admin/chatbot/live` | `chatbot.chat` |
| 165 | Chatbot | `/admin/chatbot/config` | `chatbot.manage` |
| 166 | Theo dõi chat | `/admin/conversations` | `customers.view` |
| 167 | Xem tin nhắn | `/admin/conversations/chat` | `chatbot.view` |
| 168 | Zalo cá nhân | `/admin/conversations/zalo` | `chatbot.view` |
| 326 | Chatbot Log | `/admin/monitoring/chatbot` | `chatbot.view` |

**Cấu trúc thực tế**: 5 entry chính (line 164-168) nằm trong nhóm "Khách hàng & Marketing" (sau comment `// 4.3 Tin nhắn & Chat`), Chatbot Log nằm nhóm "Theo dõi hệ thống" line 326. **KHÔNG có 1 entry root "Mở hệ AI" → /admin/ai** như wiki v1.0 đề xuất (path `/admin/ai/*` HOÀN TOÀN chưa tồn tại).

### 2.3 BE modules (5 modules NestJS)

| Module | Controllers |
|---|---|
| `chatbot` | chatbot.controller, chatbot-internal.controller, chatbot-ai.service, intent-router, facebook.service, zalo.service |
| `chatbot-rag` | chatbot-rag.controller |
| `chatbot-hrm` | chatbot-hrm.controller |
| `conversation-tracking` | (verified trước, không grep lại) |
| `user-feedback` | (verified trước) |

---

## 3. SO WIKI v1.0 — GAP TABLE

| Zone wiki v1.0 | Đếm v1.0 | Production thực | Lệch |
|---|---|---|---|
| 1 CHATBOT V3 KHÁCH | 6 entry (4🟢/1🟡/1🔴) | 5 entry hoạt động (chatbot/* + conversations/*) | 1 entry "Persona"/Auto-esc chưa có (đúng wiki) |
| 2 RAG KIẾN THỨC | 5 entry (0🟢/1🟡/4🔴) | 0 entry FE, BE module có | Đúng wiki — 5🔴 thật |
| 3 CỐ VẤN F&B | 5 entry (toàn 🔴) | 0 entry, 0 BE | Đúng wiki |
| 4 CHATBOT NV NỘI BỘ | 5 entry (0🟢/1🟡/4🔴) | 0 entry FE, BE chatbot-hrm có | Đúng wiki |
| 5 AI ADMIN | 5 entry (0🟢/1🟡/4🔴) | 0 entry FE, có 1 trang gần `/admin/monitoring/chatbot` | Đúng wiki |

### 3.1 Lệch điểm quan trọng (KHÔNG nêu trong v1.0)

**A. UX/Crystal Glass — 6/6 page LỆCH chuẩn brand (~100% gap chưa nêu)**

Wiki v1.0 mục 2 mockup ASCII vẽ "Crystal Glass card · matcha green + tea gold" nhưng grep 6 page = **0 Crystal Glass refs** (không có `wecha-card` / `maxglass` / `#4CAF50` / `#8B5E3C` / `#D4A373`).

→ Phải thêm gap "🟡 Brand chuẩn Crystal Glass" cho cả 6 page hiện có.

**B. Cấu trúc menu — KHÔNG có sub-layout /admin/ai**

Wiki v1.0 mục 1 viết "1 root link Mở hệ AI → /admin/ai. Sidebar phụ dọc 6 zone × 26 entry hiển thị trong /admin/ai/*".

Thực tế:
- `/admin/ai/*` HOÀN TOÀN chưa code (0 folder)
- 5 entry chatbot/conversations nằm rải rác trong group KH/Marketing line 164-168
- 1 entry monitoring/chatbot nằm group Theo dõi line 326

→ Sub-layout AI **chưa build**. Wiki v1.0 mô tả TARGET, chưa nêu rõ là TARGET (đọc giả có thể nhầm là hiện tại).

**C. /admin/improvement-requests — perm `chatbot.manage` (chưa nêu v1.0)**

Line 59 sidebar có entry "Bảng Nhận Việc" perm `chatbot.manage` — có thể liên quan zone chatbot NV nội bộ (Worker 1 đang fix bug redirect). Wiki v1.0 chưa cite.

### 3.2 Tính % lệch

- 5 zone wiki đúng về scope + đếm 🟢/🟡/🔴 (4/5 zone khớp 100%) → **scope đúng**
- Gap mới phát hiện: Crystal Glass 100% chưa nêu + sub-layout target vs hiện tại không phân biệt + 1 entry improvement-requests bỏ sót
- **Lệch ước tính: ~15%** (scope đúng, structure note + UX brand thiếu)

→ **Quyết**: bump v1.0 → v1.1 (lệch ≥10% < 50%). KHÔNG rewrite v2.0.

---

## 4. WIKI v1.1 — DELTA UPDATE

Bump v1.0 → v1.1, ghi rõ:

1. **Mục 1 TỔNG QUAN**: thêm note `(TARGET state — sub-layout /admin/ai chưa build, hiện 6 page rải rác KH/Marketing+Monitoring)`
2. **Mục 3 Zone 1**: thêm cột "Crystal Glass" cho 4 entry 🟢 — đánh dấu 🟡 BRAND (0/6 page hiện chưa apply class wecha-card)
3. **Mục 3 thêm entry**: 1.7 "Bảng Nhận Việc" `/admin/improvement-requests` perm `chatbot.manage` 🟢 (line 59 sidebar) — nhưng có bug redirect Worker 1 đang fix
4. **Mục 4 GAP**: thêm dòng "🟡 6 page hiện chưa apply Crystal Glass brand → Phase 1.5 retrofit"
5. **Mục 5 ROADMAP**: thêm Phase 1.5 "Retrofit Crystal Glass 6 page hiện có" trước Phase 2 RAG
6. **Mục 8 LỊCH SỬ**: thêm dòng v1.1 với lý do

---

## 5. CẤM ĐÃ TUÂN

- ❌ KHÔNG paste API key Gemini/OpenAI/Claude (audit không grep `.env`)
- ❌ KHÔNG click Tải xuống/Xoá button (session expired)
- ❌ KHÔNG screenshot folder uncommitted
- ✅ KHÔNG paste data thật KH (SĐT/email/MST)

---

## 6. KẾT LUẬN

- Wiki v1.0 SCOPE ĐÚNG (5 zone × 26 entry mapping production khớp 4/5 zone)
- Lệch ~15% ở **structure note** (target vs hiện tại) + **Crystal Glass gap** (100% page hiện chưa apply) + **1 entry sót**
- Bump v1.1 — thêm 4 ghi chú quan trọng (mục 4 trên)
- Token Worker 3: ~12K

— Worker 3 đêm 16/5/2026
