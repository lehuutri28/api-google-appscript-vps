---
id: SOP-011
title: Chatbot RAG — Qdrant + Gemini Tư Vấn Sản Phẩm (External)
category: operations
tags: [chatbot, RAG, Qdrant, Gemini, embedding, tu-van, san-pham, Facebook, Zalo]
source: W40-CHATBOT-RAG-QDRANT.md
related: [SOP-007, ERP-006, BIZ-001]
embedding_ready: true
confidentiality: internal
system: chatbot-external
---

# Chatbot RAG — Qdrant + Gemini Tư Vấn Sản Phẩm

Hệ thống chatbot **BÊN NGOÀI** (Facebook/Zalo) dùng RAG để tư vấn sản phẩm Passion Link & Vua An Toàn. Khác với chatbot nội bộ nhân viên (SOP-007).

> ⚠️ KHÔNG được phá 2 flow đang chạy: `facebook_chatai_V2` và `oa-zalo-chat-ai-vuaantoan`

## Kiến Trúc

```
Khách nhắn FB/Zalo
    ↓
n8n Webhook → Extract message
    ↓
[1] Search FAQ trong Qdrant collection "faq"
    ↓
[2] Search sản phẩm: POST /api/products/search-ai?q={message}
    → Embed query (Gemini text-embedding-004, 768 dims)
    → Query Qdrant collection "products" → top 5 kết quả
    ↓
Gemini 2.5 Flash: tổng hợp trả lời (≤ 200 từ)
    ↓
Reply FB API / Zalo OA API
```

## Qdrant Setup (VPS 157.10.199.124)

```
collection "products": 1,100 SKU đã nạp (cần re-embed với Gemini thực)
collection "faq":      FAQ chính sách bán hàng
Vector size:           768 dims (Gemini text-embedding-004)
Distance:              Cosine
Dashboard:             http://157.10.199.124:6333/dashboard
```

## System Prompt Chatbot Bán Hàng

```
Bạn là tư vấn viên AI của Passion Link School & Vua An Toàn.
- Đào tạo pha chế, mở quán FnB (Barista, Trà sữa, Kem, Chè, Cà phê)
- Bán nguyên liệu pha chế sỉ/lẻ (trà, bột, syrup, topping)
- Sản xuất thương hiệu riêng: Safe King, Wecha, Todeli, Cafehe
- 4 chi nhánh: HCM, Hà Nội, Cần Thơ, Đà Nẵng

QUY TẮC:
1. Chào hỏi nhẹ nhàng, xưng em/anh chị
2. Hỏi nhu cầu trước khi tư vấn
3. Đề xuất sản phẩm + giá chính xác từ data
4. Gợi ý combo/upsell khi phù hợp
5. Nếu hỏi khóa học → giới thiệu khóa + giá + thời lượng
6. Nếu muốn mua → hướng dẫn liên hệ hotline hoặc đặt trực tiếp
7. Trả lời ngắn gọn ≤ 200 từ
8. Kết thúc bằng câu hỏi để giữ khách
```

## API Endpoint Cần Có (Sprint 4)

```
GET /api/products/search-ai?q={query}
→ Embed query → search Qdrant "products"
→ Return: [{ name, brand, sellingPrice, unit, score }]

GET /api/chatbot/faq?q={query}
→ Search Qdrant "faq" collection
→ Return: best matching FAQ answer
```

## Phân Biệt 2 Loại Chatbot

| | Chatbot Nội Bộ (SOP-007) | Chatbot RAG Bán Hàng (file này) |
|--|--------------------------|--------------------------------|
| Người dùng | Nhân viên Wecha | Khách hàng FB/Zalo |
| KB | SOP + ERP howto | Product catalog + FAQ bán hàng |
| Vector DB | pgvector (KB này) | Qdrant (product collection) |
| Kênh | Widget trong ERP web | Facebook Messenger + Zalo OA |
| AI model | Claude sonnet | Gemini 2.5 Flash |
| n8n flows | Chatbot internal | facebook_chatai_V2, oa-zalo |
