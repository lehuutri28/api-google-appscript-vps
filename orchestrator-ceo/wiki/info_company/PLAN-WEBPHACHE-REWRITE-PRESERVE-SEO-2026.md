# 🛡️ PLAN — Rewrite phache.com.vn KHÔNG MẤT SEO + BACKLINK + ADWORDS

> **Cập nhật**: 2026-05-07 sau quyết định Letri:
> - **BỎ Phase A** (Apps Script + Sheets) — đi thẳng Phase B + sync ERP
> - **GIỮ NGUYÊN URL/SEO/backlink** — KHÔNG được mất ranking Google
> - Code lại UI Next.js, sync ERP làm SoT (Single Source of Truth)
>
> **Owner**: Letri (decision) + C12 (FE) + C5 (BE ERP) + Opus orchestrate

---

## 🚨 TÌNH TRẠNG SEO HIỆN TẠI — KHÔNG ĐƯỢC PHÁ

### Inventory phache.com.vn (đã grab sitemap)
- **216 URL** đang được Google index
- **Phân bố**:
  - 105 bài blog `/day-pha-che-tra-sua-ngon/...` (long-tail SEO khoá pha chế)
  - 35 bài viết `/mo-quan/...` (kinh doanh quán)
  - 28 trang khoá học `/cac-khoa-hoc-day-pha-che/...` (commercial intent)
  - 24 tin tức `/tin-tuc/...`
  - 5 quán học viên thành công
  - 5 lịch khai giảng
  - 4 giảng viên `/doi-ngu-giang-vien/...`
  - 10+ trang lẻ (trang chủ, lịch sử, thư viện...)

### Risk nếu mất URL
- Google rank Top 3-10 cho keyword commercial → CTR cao → **AdWords lệch ngân sách**
- Backlink từ blog/forum/báo chí trỏ về URL cụ thể → 404 → **mất link juice**
- Ads landing page đã verify với Google → đổi URL → ads bị reject

---

## 🛡️ NGUYÊN TẮC TỐI THƯỢNG

| # | Nguyên tắc | Cách thực hiện |
|---|---|---|
| 1 | **KHÔNG đổi URL nào trong 216 URL hiện có** | Next.js dynamic route match đúng pattern cũ |
| 2 | **GIỮ NGUYÊN tất cả URL ảnh** `/upload/images/...` | Copy ảnh vào public/upload/images/ giữ y nguyên path |
| 3 | **GIỮ NGUYÊN title + meta description + h1** mỗi trang | Crawl + import vào DB → render lại bằng SSR |
| 4 | **301 redirect hợp lý** nếu BUỘC đổi URL | Map cũ → mới qua middleware |
| 5 | **Submit sitemap mới khi cutover** | Search Console verify ngay sau deploy |

---

## 📅 PHASE B — REWRITE NEXT.JS GIỮ SEO

### B0. ARCHIVE TOÀN BỘ (NGÀY 1 — em làm được ngay)

**Script tự động**: `claude/phache-website/archive-2026-05-07/scrape-all.sh`

```bash
cd claude/phache-website/archive-2026-05-07
bash scrape-all.sh
```

Script này sẽ:
1. Tải về **216 trang HTML** từ sitemap → folder `html/`
2. Extract **tất cả URL ảnh** từ HTML → list `inventory/all-images.txt`
3. Tải về **toàn bộ ảnh phache.com.vn/upload/...** → folder `images/upload/...` (giữ path)
4. Extract title + meta description + h1 → CSV `inventory/all-meta.csv` để audit content

**Effort**: ~30-60 phút chạy script, ~500MB-1GB data tuỳ số ảnh.

**Output**:
```
archive-2026-05-07/
├── html/                            # 216 files HTML cũ
├── images/upload/images/...         # Mọi ảnh giữ path gốc
├── inventory/
│   ├── all-urls.txt                 # 216 URL
│   ├── all-images.txt               # ~500-1000 image URLs
│   ├── url-pattern-summary.txt      # Phân loại 7 nhóm
│   └── all-meta.csv                 # Audit content (title/desc/h1/wordcount)
└── scrape-all.sh
```

### B1. DESIGN URL STRUCTURE — MAP 1:1

#### Giữ nguyên (KHÔNG đổi):
```
/                                     → Trang chủ
/passion-link-lich-su-phat-trien.html → Về Passion Link
/cac-khoa-hoc-day-pha-che.html        → Danh sách khoá
/cac-khoa-hoc-day-pha-che/{slug}-{id}.html → Chi tiết khoá (28 URL)
/doi-ngu-giang-vien/{slug}-{id}.html  → Giảng viên (4 URL)
/day-pha-che-tra-sua-ngon/{slug}.html → Blog pha chế (105 URL)
/mo-quan/{slug}.html                  → Blog mở quán (35 URL)
/tin-tuc/{slug}.html                  → Tin tức (24 URL)
/quan-hoc-vien-thanh-cong/{slug}.html → Quán học viên (5 URL)
/lich-khai-giang/{slug}.html          → Lịch khai giảng (5 URL)
/lich-khai-giang.html                 → Trang index lịch
/upload/images/{filename}             → ẢNH GIỮ NGUYÊN PATH
```

#### Thêm mới (URL mới, không conflict):
```
/khoa-tong-hop/                       → Landing index 3 khoá (đã làm)
/khoa-tong-hop/cao-cap.html           → Cao Cấp (đã làm)
/khoa-tong-hop/chuyen-nghiep.html     → Chuyên Nghiệp (đã làm)
/khoa-tong-hop/thuong-hieu.html       → Thương Hiệu (đã làm)
/dang-ky                              → Form đăng ký riêng (mới)
/tai-khoan/...                        → Khu vực khách hàng (mới)
```

### B2. NEXT.JS APP STRUCTURE

```
apps/webphache/
├── app/
│   ├── page.tsx                                          # /
│   ├── passion-link-lich-su-phat-trien/page.tsx          # → /passion-link-lich-su-phat-trien.html (route giữ extension)
│   ├── cac-khoa-hoc-day-pha-che/
│   │   ├── page.tsx                                       # Index khoá
│   │   ├── [slug]/page.tsx                                # Chi tiết 28 khoá (ID đã có trong slug)
│   ├── doi-ngu-giang-vien/[slug]/page.tsx                # 4 giảng viên
│   ├── day-pha-che-tra-sua-ngon/[slug]/page.tsx          # 105 blog
│   ├── mo-quan/[slug]/page.tsx                            # 35 bài
│   ├── tin-tuc/[slug]/page.tsx                            # 24 tin
│   ├── quan-hoc-vien-thanh-cong/[slug]/page.tsx          # 5 quán
│   ├── lich-khai-giang/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── khoa-tong-hop/                                     # Đã có (giữ nguyên)
│   ├── api/
│   │   ├── enrollments/route.ts                           # POST → ERP customer-lms
│   │   ├── courses/route.ts                               # GET từ ERP
│   │   ├── cohorts/route.ts
│   │   ├── posts/route.ts                                 # Blog content
│   ├── sitemap.ts                                         # Auto-gen từ DB ERP
│   ├── robots.ts
├── middleware.ts                                          # 301 nếu cần
├── next.config.js                                         # rewrites cho .html extension
```

### B3. NEXT.JS CONFIG GIỮ ĐUÔI .html

```js
// next.config.js
module.exports = {
  trailingSlash: false,
  async rewrites() {
    return [
      // Map .html extension → Next.js route
      { source: '/cac-khoa-hoc-day-pha-che/:slug.html', destination: '/cac-khoa-hoc-day-pha-che/:slug' },
      { source: '/doi-ngu-giang-vien/:slug.html', destination: '/doi-ngu-giang-vien/:slug' },
      { source: '/day-pha-che-tra-sua-ngon/:slug.html', destination: '/day-pha-che-tra-sua-ngon/:slug' },
      { source: '/mo-quan/:slug.html', destination: '/mo-quan/:slug' },
      { source: '/tin-tuc/:slug.html', destination: '/tin-tuc/:slug' },
      { source: '/quan-hoc-vien-thanh-cong/:slug.html', destination: '/quan-hoc-vien-thanh-cong/:slug' },
      { source: '/lich-khai-giang/:slug.html', destination: '/lich-khai-giang/:slug' },
      { source: '/passion-link-lich-su-phat-trien.html', destination: '/passion-link-lich-su-phat-trien' },
      { source: '/cac-khoa-hoc-day-pha-che.html', destination: '/cac-khoa-hoc-day-pha-che' },
      { source: '/lich-khai-giang.html', destination: '/lich-khai-giang' },
      { source: '/tin-tuc.html', destination: '/tin-tuc' },
      { source: '/thu-vien.html', destination: '/thu-vien' },
      { source: '/day-pha-che-tra-sua-ngon.html', destination: '/day-pha-che-tra-sua-ngon' },
      { source: '/mo-quan.html', destination: '/mo-quan' },
      { source: '/hoc-pha-che-online.html', destination: '/hoc-pha-che-online' },
    ];
  },
  // Giữ ảnh /upload path
  async headers() {
    return [
      { source: '/upload/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};
```

### B4. ERP DB SCHEMA (Postgres ERP Wecha)

```sql
-- Khoá học (28 khoá hiện có + 3 khoá tổng hợp v8)
CREATE TABLE lms_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_id INT,                            -- ID cũ trong URL (34, 72, 105, 137...)
  slug TEXT UNIQUE NOT NULL,                -- giữ nguyên slug URL cũ
  legacy_url TEXT,                          -- "/cac-khoa-hoc-day-pha-che/day-pha-che-mo-quan-tra-sua-tron-khoa-menu-ngon-72.html"
  course_type TEXT NOT NULL,
  name TEXT NOT NULL,
  short_name TEXT,
  description_html TEXT,                    -- CK: HTML body từ scrape
  meta_title TEXT,                          -- CK: <title> từ HTML cũ
  meta_description TEXT,                    -- CK: <meta description>
  h1_text TEXT,
  base_price BIGINT,
  discount_price BIGINT,
  duration_days INT,
  total_sessions INT,
  hero_image_url TEXT,                      -- giữ /upload/images/...
  hero_video_youtube_id TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Bài blog (105 + 35 + 24 = 164 bài)
CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_id INT,
  slug TEXT UNIQUE NOT NULL,                -- "khoa-pha-che-tra-sua-tran-chau-tra-thai-ngon"
  category TEXT NOT NULL,                   -- 'day-pha-che-tra-sua-ngon' / 'mo-quan' / 'tin-tuc'
  legacy_url TEXT NOT NULL,
  meta_title TEXT,
  meta_description TEXT,
  h1_text TEXT,
  excerpt TEXT,
  content_html TEXT NOT NULL,
  cover_image_url TEXT,
  published_at TIMESTAMPTZ,
  is_published BOOLEAN DEFAULT TRUE,
  view_count INT DEFAULT 0
);

-- Quán học viên thành công (5)
CREATE TABLE student_shops (...);

-- Giảng viên (4) — đã có schema từ trước
CREATE TABLE lms_instructors (...);

-- Đăng ký + Đợt — đã có schema ROADMAP cũ
CREATE TABLE lms_enrollments (...);
CREATE TABLE lms_cohorts (...);
```

### B5. MIGRATION SCRIPT (HTML cũ → ERP DB)

```ts
// scripts/migrate-legacy-content.ts
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';
import { db } from '@/lib/db';

for (const url of allUrls) {
  const html = readFileSync(`archive-2026-05-07/html/${slug(url)}.html`, 'utf-8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  
  const meta = {
    title: doc.querySelector('title')?.textContent,
    description: doc.querySelector('meta[name="description"]')?.getAttribute('content'),
    h1: doc.querySelector('h1')?.textContent,
    contentHtml: doc.querySelector('.content, .article-body, main')?.innerHTML,
    coverImage: doc.querySelector('.cover, article img')?.getAttribute('src'),
    legacyUrl: url,
  };
  
  // Insert vào table phù hợp
  if (url.includes('/cac-khoa-hoc-day-pha-che/')) {
    await db.insert(lmsCourses).values({...meta, slug: extractSlug(url), legacyId: extractId(url)});
  } else if (url.includes('/day-pha-che-tra-sua-ngon/')) {
    await db.insert(blogPosts).values({...meta, category: 'day-pha-che-tra-sua-ngon'});
  }
  // ... tương tự cho các category khác
}
```

### B6. SEO CHECKLIST CUTOVER (TRƯỚC KHI DEPLOY)

- [ ] Crawl + import 216 URL vào ERP DB
- [ ] 100% trang Next.js render đúng `<title>` + `<meta description>` + `<h1>` y như cũ
- [ ] 100% URL giữ nguyên (test bằng tool check 216 URL trả 200)
- [ ] Tất cả ảnh `/upload/images/*` accessible (copy y nguyên hoặc serve từ S3)
- [ ] sitemap.xml mới generate đủ 216+ URL
- [ ] robots.txt cho phép crawl + đặt sitemap URL
- [ ] Schema.org JSON-LD cho mỗi loại trang
- [ ] Submit sitemap mới ở Search Console NGAY khi deploy
- [ ] Test Google Rich Results Tool 10 URL random
- [ ] Monitor 4 tuần sau cutover: rank position, indexed count, 404 errors

### B7. SYNC ERP

Form đăng ký submit thẳng `POST /api/enrollments` → server-side route → gọi ERP Wecha API → tạo lead status=NEW → push notification cho sales (qua Telegram bot hoặc internal notification).

```ts
// app/api/enrollments/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { erpClient } from '@/lib/erp-client';

export async function POST(req: NextRequest) {
  const body = await req.json();
  // Validate Zod
  const validated = EnrollmentSchema.parse(body);
  // Push to ERP
  const result = await erpClient.lms.createEnrollment({
    ...validated,
    source: 'webphache-spa',
    ipAddress: req.headers.get('x-forwarded-for'),
    userAgent: req.headers.get('user-agent'),
  });
  // Realtime notification cho sales (qua ERP internal queue)
  return NextResponse.json({ success: true, enrollmentCode: result.code });
}
```

---

## 📋 EFFORT + TIMELINE ESTIMATE

| Task | Effort | Owner | Deadline |
|---|---|---|---|
| **B0 Archive** | 1 ngày | Em (script tự chạy) | NGAY |
| **B1 URL design + 28 khoá audit** | 2-3 ngày | C12 | Tuần 1 |
| **B2 Next.js scaffold + design system** | 3-5 ngày | C12 dev | Tuần 1-2 |
| **B3 Migration script HTML → DB** | 3-5 ngày | C12 dev | Tuần 2 |
| **B4 ERP schema + API endpoints** | 1-2 tuần | C5 dev | Tuần 2-3 |
| **B5 Build 7 page templates** | 2-3 tuần | C12 dev | Tuần 3-5 |
| **B6 SEO audit + checklist cutover** | 1 tuần | C12 + Letri | Tuần 5-6 |
| **B7 Wire form → ERP** | 3-5 ngày | C5 + C12 | Tuần 6 |
| **B8 Staging + testing 216 URL** | 1 tuần | QA | Tuần 7 |
| **B9 Deploy production + monitor SEO** | Ongoing | Letri + Opus | Tuần 8+ |

**Total**: ~6-8 tuần với 1 BE (C5) + 1 FE (C12) fulltime.

---

## ⚠️ DECISION POINT — LETRI CHỐT

1. **Hosting Next.js**:
   - Vercel free tier (deploy nhanh, CDN toàn cầu) — nhưng phải migrate domain DNS
   - Hoặc VPS Wecha (cùng infra ERP) — control hoàn toàn nhưng tốn ops
2. **Ai làm**:
   - Em (Opus) orchestrate + viết spec
   - C12 webphache hiện tại làm FE
   - C5 customer-lms làm BE (có conflict không?)
   - Có cần thuê thêm 1 dev fulltime?
3. **Cutover strategy**:
   - **Big bang**: deploy thay thế toàn bộ trong 1 lần (rủi ro cao, downtime ngắn)
   - **Parallel deploy**: web mới ở `v2.phache.com.vn`, test 1-2 tháng → đổi DNS (an toàn hơn)

---

## 🚀 EM ĐỀ XUẤT BƯỚC TIẾP NGAY HÔM NAY

1. ✅ Em chạy `scrape-all.sh` archive toàn bộ (em báo anh khi xong)
2. Audit content + viết spec chi tiết cho 7 page template
3. Anh chốt 3 câu hỏi DECISION POINT phía trên
4. Sprint 1 bắt đầu khi anh duyệt budget + assign C5/C12

---

**📍 File path**: `orchestrator-ceo/wiki/info_company/PLAN-WEBPHACHE-REWRITE-PRESERVE-SEO-2026.md`
**🔗 Related**:
- `claude/phache-website/archive-2026-05-07/` — folder archive HTML + ảnh
- [`COHORT-API-INTEGRATION-PLAN.md`](COHORT-API-INTEGRATION-PLAN.md) — chi tiết cohort API
- [`ROADMAP-WEBPHACHE-ERP-INTEGRATION-2026.md`](ROADMAP-WEBPHACHE-ERP-INTEGRATION-2026.md) — roadmap tổng (giờ skip Phase A)
- Memory `project_landing_v8_passion_link` — landing v8 đã production
