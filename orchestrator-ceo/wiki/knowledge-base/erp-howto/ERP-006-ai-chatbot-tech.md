---
id: ERP-006
title: AI Chatbot - Kiến Trúc RAG & n8n Integration
category: erp-howto
tags: [chatbot, RAG, n8n, AI-agent, Qdrant, Claude, full-text-search, workflow]
source: 05-AI-AGENT-INTEGRATION.md
related: [SOP-007, ERP-001]
embedding_ready: true
confidentiality: internal
---

# AI Chatbot - Kiến Trúc RAG & n8n Integration

Chatbot nội bộ ERP dùng RAG (Retrieval-Augmented Generation) với Qdrant vector DB và Claude AI.

## Kiến Trúc Tổng Quan

```
User (ERP UI)
    ↓
Chatbot Widget (Frontend React)
    ↓
POST /chatbot/messages (NestJS API)
    ↓
Intent Classification
    ├── FAQ → PostgreSQL Full-Text Search (ts_vector)
    ├── Bug Report → Tạo Ticket → Bảng Nhận Việc IT
    ├── Feature Request → n8n workflow → Dev team
    └── Data Query → Qdrant RAG + Claude API → Answer
```

## Tính Năng Đã Hoàn Thành

- **Full-Text Search tiếng Việt:** PostgreSQL `ts_vector` + `ts_rank` — hiểu không dấu.
- **History Sync:** Đồng bộ PostgreSQL, không mất khi đổi trình duyệt.
- **Suggestion Chips:** Câu hỏi liên quan sau mỗi câu trả lời.
- **Timeout Recovery:** `Promise.race` 10s — tự reset trạng thái.
- **Analytics Table:** `chatbot_analytics` — upsert daily metrics.
- **UUID Session Guard:** Tự fix session rác, không throw lỗi.

## n8n Workflows Tích Hợp

| # | Workflow | Lịch | Mô tả |
|---|---------|------|-------|
| 1 | Daily LMS Report | 7:00 AM hàng ngày | Claude phân tích → Telegram CEO |
| 2 | Overdue Tuition Alert | 9:00 AM thứ Hai | DS quá hạn → Zalo OA nhắc phụ huynh |
| 3 | LMS Chatbot Q&A | Real-time | Telegram → Claude → API → trả lời |
| 4 | Weekly Attendance | 4:00 PM thứ Sáu | Tỷ lệ điểm danh → Email |

## Claude AI Tool Use (LMS Agent)

Claude có 5 tools để tự gọi API khi cần:
- `get_student_list` — danh sách học viên (filter: chi nhánh, trạng thái, search)
- `get_revenue_report` — báo cáo học phí (filter: ngày, chi nhánh, trạng thái)
- `get_consultant_dashboard` — KPI tư vấn viên
- `get_attendance_summary` — tổng hợp điểm danh
- `send_notification` — gửi thông báo (Zalo/SMS/Email)

## Service Account AI Agent

- User đặc biệt `ND_AI_AGENT` với role ADMIN, chỉ đọc.
- JWT refresh token 30 ngày (dài hơn user thường).
- Credentials lưu trong n8n, không hardcode trong code.

## Cost Control

- Ưu tiên Claude Sonnet (rẻ hơn Opus) cho phân tích báo cáo.
- Cache kết quả API 5-15 phút trong Redis.
- Giới hạn: 100 Claude API calls/ngày cho AI agent workflow.
- Nếu workflow lỗi 3 lần liên tiếp → cảnh báo Telegram admin kỹ thuật.

## API Endpoints Chatbot

```
POST /chatbot/messages      — Gửi tin nhắn
GET  /chatbot/messages      — Lịch sử chat (sync)
GET  /chatbot/analytics     — Metrics (days=7)
GET  /api/lms/ai/summary    — Tổng hợp cho AI agent
GET  /api/lms/ai/search     — Tìm kiếm tự nhiên
POST /api/lms/ai/action     — Thực thi hành động
```
