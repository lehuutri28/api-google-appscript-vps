# 🤖 PIPELINE TỰ ĐỘNG VIẾT BÀI + LÀM HÌNH ĐĂNG WEBPHACHE

> **Mục đích**: Mỗi ngày tự động sinh 1-3 bài blog SEO chất lượng cho phache.com.vn — không tốn nhân lực, scale 100+ bài/tháng.
>
> **Stack**: n8n (orchestrator) + Google Gemini 2.5 Pro (text) + Google Imagen 4 (image) + ERP API (publish) + Telegram (notify).
>
> **Cập nhật**: 2026-05-07

---

## 🏗️ KIẾN TRÚC TỔNG THỂ

```
┌────────────────────────────────────────────────────────────────┐
│                    n8n WORKFLOW (1 lần/ngày)                    │
└────────────────────────────────────────────────────────────────┘
       │
       ├─[1]─ Cron 9h sáng / Webhook manual
       │
       ├─[2]─ Lấy keyword từ Google Sheets queue
       │       hoặc auto-pick từ Google Trends VN
       │
       ├─[3]─ Gemini 2.5 Pro: Outline + Body
       │       Input:  keyword, brand voice, target length
       │       Output: {title, slug, h1, h2[], body_html, faq[], meta}
       │
       ├─[4]─ Gemini Imagen 4: Cover image (1200×630)
       │       Prompt: "Professional Vietnamese tea/coffee shop ..."
       │       + 2-3 ảnh inline minh hoạ
       │
       ├─[5]─ Upload ảnh S3/Mat Bao /upload/images/auto/{date}/{slug}-{n}.webp
       │
       ├─[6]─ POST /api/admin/blog-posts (ERP)
       │       Status = DRAFT (chờ Letri review)
       │       Hoặc auto-PUBLISH nếu đã train fine
       │
       ├─[7]─ Telegram bot báo Letri:
       │       "Bài mới: {title} — {url} — Review trong 24h"
       │
       └─[8]─ Update sitemap.xml + ping Google
```

---

## 📋 PHẦN 1 — KEYWORD QUEUE GOOGLE SHEETS

Sheet `BLOG_KEYWORD_QUEUE` ở Drive Letri:

| col | header | ví dụ | mô tả |
|---|---|---|---|
| A | priority | 1 | 1 cao, 5 thấp |
| B | keyword_main | "công thức trà sữa trân châu đường đen" | từ khoá chính |
| C | keywords_secondary | "trân châu đường đen ngon, cách pha trà sữa" | LSI |
| D | category | "day-pha-che-tra-sua-ngon" | folder URL |
| E | target_length | 1500 | số từ |
| F | tone | "thân thiện chuyên gia" | giọng văn |
| G | cta_course_id | 553 | khoá CTA cuối bài |
| H | status | NEW / IN_PROGRESS / PUBLISHED | |
| I | published_at | 2026-05-07 | |
| J | published_url | /day-pha-che-tra-sua-ngon/cong-thuc-tra-sua-tran-chau-duong-den.html | |

**Cách fill keyword**:
- Thủ công: Letri bỏ vào 50-100 keyword 1 lần
- Tự động: n8n workflow phụ scrape Google Trends + Ahrefs API → fill vào sheet hàng tuần

---

## 📋 PHẦN 2 — N8N WORKFLOW JSON (IMPORTABLE)

File: `/Users/letri/Projects/erp-project/n8n/workflows/auto-blog-publish-2026.json`

```json
{
  "name": "Auto Blog Publish — Gemini + ERP",
  "nodes": [
    {
      "name": "⏰ Cron 9h sáng",
      "type": "n8n-nodes-base.scheduleTrigger",
      "parameters": {
        "rule": { "interval": [{ "field": "cronExpression", "expression": "0 9 * * *" }] }
      }
    },
    {
      "name": "📋 Lấy keyword từ Sheet",
      "type": "n8n-nodes-base.googleSheets",
      "parameters": {
        "operation": "lookup",
        "sheetId": "{{ $env.SHEET_KEYWORD_QUEUE }}",
        "lookupColumn": "status",
        "lookupValue": "NEW",
        "limit": 1
      }
    },
    {
      "name": "🚦 Mark IN_PROGRESS",
      "type": "n8n-nodes-base.googleSheets",
      "parameters": {
        "operation": "update",
        "updateKey": "row",
        "values": { "status": "IN_PROGRESS" }
      }
    },
    {
      "name": "🤖 Gemini Text Generate",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "POST",
        "url": "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key={{ $env.GEMINI_API_KEY }}",
        "bodyContentType": "json",
        "jsonBody": {
          "contents": [{
            "parts": [{
              "text": "={{ $json.systemPrompt }}"
            }]
          }],
          "generationConfig": {
            "temperature": 0.7,
            "responseMimeType": "application/json",
            "responseSchema": {
              "type": "object",
              "properties": {
                "title": {"type":"string"},
                "slug": {"type":"string"},
                "meta_description": {"type":"string"},
                "h1": {"type":"string"},
                "excerpt": {"type":"string"},
                "body_html": {"type":"string"},
                "faq": {"type":"array","items":{"type":"object","properties":{"q":{"type":"string"},"a":{"type":"string"}}}},
                "image_prompts": {"type":"array","items":{"type":"string"}}
              },
              "required": ["title","slug","meta_description","h1","body_html","image_prompts"]
            }
          }
        }
      }
    },
    {
      "name": "🎨 Gemini Imagen Cover",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "POST",
        "url": "https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key={{ $env.GEMINI_API_KEY }}",
        "jsonBody": {
          "instances": [{ "prompt": "={{ $json.image_prompts[0] }}" }],
          "parameters": { "sampleCount": 1, "aspectRatio": "16:9" }
        }
      }
    },
    {
      "name": "🖼️ Upload S3/Mat Bao",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "POST",
        "url": "https://erp.wecha.vn/api/admin/uploads",
        "authentication": "headerAuth",
        "headerAuth": { "name": "Authorization", "value": "=Bearer {{ $env.ERP_TOKEN }}" }
      }
    },
    {
      "name": "📝 POST tới ERP",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "POST",
        "url": "https://erp.wecha.vn/api/admin/blog-posts",
        "authentication": "headerAuth",
        "headerAuth": { "name": "Authorization", "value": "=Bearer {{ $env.ERP_TOKEN }}" },
        "jsonBody": {
          "category": "={{ $('📋 Lấy keyword từ Sheet').item.json.category }}",
          "title": "={{ $('🤖 Gemini Text Generate').item.json.title }}",
          "slug": "={{ $('🤖 Gemini Text Generate').item.json.slug }}",
          "meta_title": "={{ $('🤖 Gemini Text Generate').item.json.title }}",
          "meta_description": "={{ $('🤖 Gemini Text Generate').item.json.meta_description }}",
          "h1_text": "={{ $('🤖 Gemini Text Generate').item.json.h1 }}",
          "excerpt": "={{ $('🤖 Gemini Text Generate').item.json.excerpt }}",
          "content_html": "={{ $('🤖 Gemini Text Generate').item.json.body_html }}",
          "cover_image_url": "={{ $('🖼️ Upload S3/Mat Bao').item.json.url }}",
          "faq_jsonld": "={{ JSON.stringify($('🤖 Gemini Text Generate').item.json.faq) }}",
          "status": "DRAFT",
          "source": "auto-gemini",
          "ai_model": "gemini-2.5-pro+imagen-4"
        }
      }
    },
    {
      "name": "✅ Mark PUBLISHED",
      "type": "n8n-nodes-base.googleSheets",
      "parameters": {
        "operation": "update",
        "values": {
          "status": "PUBLISHED",
          "published_at": "={{ $now.toFormat('yyyy-MM-dd HH:mm') }}",
          "published_url": "={{ $('📝 POST tới ERP').item.json.url }}"
        }
      }
    },
    {
      "name": "📲 Telegram báo Letri",
      "type": "n8n-nodes-base.telegram",
      "parameters": {
        "chatId": "={{ $env.TELEGRAM_LETRI_CHAT }}",
        "text": "📝 *Bài mới đã tạo (DRAFT)*\n\n*{{ $('🤖 Gemini Text Generate').item.json.title }}*\n\n📂 {{ $('📋 Lấy keyword từ Sheet').item.json.category }}\n📊 {{ $('🤖 Gemini Text Generate').item.json.body_html.length }} ký tự\n🔗 {{ $('📝 POST tới ERP').item.json.preview_url }}\n\nReview trong 24h:\n✅ /approve_{{ $('📝 POST tới ERP').item.json.id }}\n❌ /reject_{{ $('📝 POST tới ERP').item.json.id }}\n✏️ /edit_{{ $('📝 POST tới ERP').item.json.id }}",
        "additionalFields": { "parse_mode": "Markdown" }
      }
    },
    {
      "name": "🌐 Ping Google sitemap",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "method": "GET",
        "url": "https://www.google.com/ping?sitemap=https://phache.com.vn/sitemap.xml"
      }
    }
  ]
}
```

---

## 📋 PHẦN 3 — SYSTEM PROMPT GEMINI (TEXT)

File: `/Users/letri/Projects/erp-project/orchestrator-ceo/wiki/prompts/blog-generator-prompt.md`

```
Bạn là content writer chuyên ngành F&B (trà sữa, cà phê, pha chế) cho thương hiệu Passion Link Vietnam — trung tâm dạy pha chế mở quán có 17 năm kinh nghiệm, 3000+ học viên đã thành công.

THƯƠNG HIỆU:
- Passion Link · since 2009
- 4 chi nhánh: TP.HCM, Hà Nội, Cần Thơ, Đà Nẵng
- 3 khoá tổng hợp chính: Cao Cấp 6tr · Chuyên Nghiệp 8.88tr · Thương Hiệu 25tr
- CEO: Lê Hữu Trí
- Giảng viên cốt lõi: Lư Nguyễn Tuấn Đạt, Lê Thoại Vy (Cô Vy), Nhữ Mai Đức (Thầy Đức Anh), Trần Thị Kim Anh

VOICE:
- Thân thiện chuyên gia — ngôn ngữ đời thường, tránh jargon
- Số liệu cụ thể (ví dụ "lời 25k/ly", "ROI 4 ngày", "30 ly/ngày")
- KHÔNG dùng "tôi", dùng "Passion Link" hoặc "chúng tôi"
- KHÔNG bịa fakerule, chỉ viết thông tin có cơ sở

NHIỆM VỤ: Viết 1 bài blog SEO chuẩn cho keyword "{{ keyword_main }}".

YÊU CẦU CỤ THỂ:
1. **Title** (60-65 ký tự): chứa keyword chính + brand
2. **Slug** (URL-friendly, không dấu, không số ID)
3. **Meta description** (150-160 ký tự): mô tả lợi ích cho khách
4. **H1** giống title hoặc biến thể
5. **Excerpt** (200 ký tự): tóm tắt
6. **Body HTML** (~{{ target_length }} từ) cấu trúc:
   - Mở bài hook (vấn đề khách gặp phải)
   - 3-5 H2 logic (mỗi H2 có 2-3 đoạn + bullet)
   - Có ít nhất 1 bảng so sánh/checklist
   - Có 2-3 câu trích dẫn chuyên gia (đặt CEO Lê Hữu Trí, hoặc các thầy/cô)
   - CTA giữa bài (link tới /khoa-tong-hop/{{ cta_course_slug }})
   - Kết luận + CTA cuối (đăng ký cọc 500k)
   - Khuyến cáo 2-3 lỗi thường gặp khi DIY
7. **FAQ** 4-6 câu (chuẩn schema.org FAQPage)
8. **Image prompts** (3-5 prompt tiếng Anh cho Gemini Imagen):
   - 1 cover 16:9 (cảnh quán cà phê/trà sữa Việt Nam thực tế, ánh sáng tự nhiên)
   - 2-3 ảnh inline minh hoạ bước/sản phẩm

KEYWORD SECONDARY phải xuất hiện tự nhiên: {{ keywords_secondary }}

CHỐNG ĐẠO VĂN: KHÔNG copy từ web khác. Mỗi câu phải original.

NGÔN NGỮ: Tiếng Việt, dấu chuẩn, không lỗi chính tả.

OUTPUT: JSON đúng schema response_schema.

CẤM:
- KHÔNG mention các brand alumni đã phá sản: Royaltea, Gutea, Ilacha, M's Jolly, Jolly Minh
- KHÔNG hứa "100% thành công", "kiếm 100tr/tháng" — vi phạm Luật Quảng cáo VN
- KHÔNG dùng emoji nếu category = tin-tuc (giữ nghiêm túc), category khác OK 1-3 emoji/H2
```

---

## 📋 PHẦN 4 — IMAGE PROMPT TEMPLATE (Gemini Imagen 4)

```
Style: Photorealistic, professional Vietnamese F&B photography
Lighting: Soft natural light, golden hour
Color tone: Warm matcha green + caramel gold + cream
Mood: Welcoming, modern, authentic Vietnamese tea/coffee shop

[SUBJECT — Gemini fill from text generation]

Composition: 16:9 ratio, rule-of-thirds, shallow depth of field
Quality: 4K sharp, magazine-grade
NO text, NO watermark, NO logos
NO unrealistic colors, NO cartoon style
```

Ví dụ subject Gemini sinh:
- "Hot trà sữa trân châu đường đen Đài Loan trong ly thủy tinh, sủi bọt, trân châu đen bóng, đặt trên bàn gỗ"
- "Barista Việt Nam đang shake bình trà bên máy espresso, quán nhỏ nội thất gỗ, ánh sáng cửa sổ"
- "Top-down view 6 ly đồ uống signature: matcha latte, brulee tea, cold brew, sinh tố, soda, trà chanh"

---

## 📋 PHẦN 5 — ERP API ENDPOINTS CẦN BUILD (C5 owner)

```ts
// POST /api/admin/blog-posts — Tạo bài (status DRAFT/PUBLISHED)
{
  category: 'day-pha-che-tra-sua-ngon' | 'mo-quan' | 'tin-tuc',
  slug: string,                    // URL-friendly
  title: string,
  meta_title: string,
  meta_description: string,
  h1_text: string,
  excerpt: string,
  content_html: string,
  cover_image_url: string,
  inline_image_urls: string[],
  faq_jsonld: string,              // FAQ schema
  status: 'DRAFT' | 'PUBLISHED',
  source: 'auto-gemini' | 'manual',
  ai_model: string,
  cta_course_id?: number,
  scheduled_publish_at?: timestamp,
  utm_campaign?: string,
}
// → Response: { id, url: '/day-pha-che-tra-sua-ngon/{slug}.html', preview_url }

// POST /api/admin/uploads — Upload ảnh
multipart/form-data { file, alt, category }
→ { id, url: '/upload/images/auto/2026-05-07/abc.webp', cdn_url, size, hash }

// PATCH /api/admin/blog-posts/:id/approve — Letri duyệt từ Telegram
→ status PUBLISHED + sitemap regen

// PATCH /api/admin/blog-posts/:id/reject — Letri từ chối → archive

// GET /api/public/sitemap.xml — Auto-gen từ DB
→ XML response cached 1h
```

---

## 📋 PHẦN 6 — TELEGRAM BOT HANDLER (Letri tương tác)

```ts
// /approve_{id} command
bot.command(/approve_(\d+)/, async (ctx) => {
  const id = ctx.match[1];
  await fetch(`${ERP_URL}/api/admin/blog-posts/${id}/approve`, { method: 'PATCH', headers: AUTH });
  ctx.reply(`✅ Đã duyệt bài #${id} — đã PUBLIC trên phache.com.vn`);
});

// /reject_{id}
bot.command(/reject_(\d+)/, async (ctx) => {
  await fetch(`${ERP_URL}/api/admin/blog-posts/${ctx.match[1]}/reject`, { method: 'PATCH', headers: AUTH });
  ctx.reply(`❌ Đã từ chối — bài chuyển vào archive`);
});

// /edit_{id} — gửi link admin UI để edit trực tiếp
bot.command(/edit_(\d+)/, (ctx) => {
  ctx.reply(`✏️ ${ERP_URL}/admin/blog-posts/${ctx.match[1]}/edit`);
});

// /stats — Thống kê tuần
bot.command('stats', async (ctx) => {
  const stats = await fetch(`${ERP_URL}/api/admin/blog-stats?range=7d`).then(r => r.json());
  ctx.reply(`📊 7 ngày qua:
• ${stats.total_drafts} bài DRAFT
• ${stats.total_published} bài PUBLISHED
• Tổng view: ${stats.total_views}
• Top keyword: ${stats.top_keywords.join(', ')}`);
});
```

---

## 📋 PHẦN 7 — CHẾ ĐỘ AUTO-PUBLISH FULL (sau khi train fine)

Sau 2-3 tuần kiểm chứng quality, có thể bật:
- Bỏ bước Letri review → bài đăng thẳng PUBLISHED
- ✅ Trigger sitemap regen
- ✅ Auto submit URL Google Search Console qua Indexing API
- ✅ Auto share bài lên fanpage Facebook (n8n node Facebook)
- ✅ Auto tạo 5-10 short tweet + post Threads/Linkedin

---

## 💰 CHI PHÍ ƯỚC TÍNH (50 BÀI/THÁNG)

| Item | Cost/đơn vị | 50 bài/tháng |
|---|---:|---:|
| Gemini 2.5 Pro text (input ~3K tokens, output ~8K) | $0.005-0.04/bài | ~$1-2 |
| Gemini Imagen 4 (4 ảnh/bài) | $0.04/ảnh × 200 = $8 | $8 |
| n8n self-hosted (đã có) | 0 | 0 |
| Mat Bao bandwidth ảnh | ~free | 0 |
| **TỔNG** | | **~$10/tháng** |

So với thuê content writer (~$50-100/bài × 50 = $2500-5000/tháng) → **tiết kiệm 99%**.

---

## 📅 TIMELINE TRIỂN KHAI

| Tuần | Task | Owner |
|---|---|---|
| **Tuần 1** | Build ERP API endpoints `/api/admin/blog-posts` + `/api/admin/uploads` | C5 |
| **Tuần 1** | Schema DB `blog_posts` + index + admin UI list/edit | C5 |
| **Tuần 2** | n8n workflow JSON (em viết, anh import) + test với 1 bài | Em + n8n CEO |
| **Tuần 2** | System prompt Gemini text + Imagen + tinh chỉnh | Em + Letri review |
| **Tuần 2** | Telegram bot handlers approve/reject | Em |
| **Tuần 3** | Letri fill 50-100 keyword vào Sheets queue | Letri |
| **Tuần 3** | Chạy thử 5 bài → Letri review chất lượng | Em + Letri |
| **Tuần 4** | Tinh chỉnh prompt + chạy 1 bài/ngày trong 1 tháng | Auto |
| **Tháng 2+** | Bật auto-publish full nếu quality OK | |

---

## ⚠️ DECISION POINT — LETRI CHỐT

1. **Gemini API key**: anh đã có hay em đăng ký mới? (Free tier $200 credit cho dự án mới)
2. **Telegram bot**: dùng bot Wecha hiện có (cần token) hay tạo bot mới `@phache_blog_bot`?
3. **Auto-publish vs DRAFT review**: tuần đầu bắt đầu DRAFT-only (Letri duyệt)?
4. **N8n credential**: ai có quyền add credential GEMINI_API_KEY vào n8n VPS? (Memory cảnh báo "KHÔNG động n8n Docker")
5. **Storage ảnh**: Mat Bao `/upload/images/auto/` hay S3 riêng?

---

**📍 File**: `orchestrator-ceo/wiki/info_company/AUTO-CONTENT-PIPELINE-N8N-GEMINI-2026.md`
**🔗 Related**:
- `PLAN-WEBPHACHE-REWRITE-PRESERVE-SEO-2026.md` — Phase B web rewrite
- `ROADMAP-WEBPHACHE-ERP-INTEGRATION-2026.md` — Roadmap tổng
- Memory `feedback_n8n_docker_dont_touch` — KHÔNG restart n8n
- Memory `project_landing_v8_passion_link` — landing v8

**📅 Created**: 2026-05-07
**👤 Owner**: Letri (decision) + C5 (ERP API) + n8n CEO (workflow) + Opus orchestrate
