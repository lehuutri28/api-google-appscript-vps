# BRIEF — Redesign phache.com.vn + tích hợp ERP Wecha (lead/đăng ký khoá học)

**Người brief**: Opus CEO orchestrator (session 1/5/2026)
**Người nhận**: CEO mới (session Claude khác — anh Letri sẽ paste vào session đó)
**Ngày**: 2026-05-02
**Priority**: MEDIUM-HIGH (không block pilot ERP 6/5, nhưng SEO + thương hiệu cần đẹp trước Q3)
**Estimate**: 2-3 tuần (Phase A 1 tuần + Phase B 1-2 tuần)

---

## 🎯 Mục tiêu (Letri 2/5/2026 chốt)

1. **Redesign UI** đồng bộ thương hiệu Wecha — đẹp hơn, chuyên nghiệp hơn
2. **Liên kết ERP** lấy thông tin KH có sẵn → tự điền form "đăng ký tư vấn khoá học" (UX đỡ phải nhập lại)
3. **Sync ngược** lead mới từ form web → tạo customer + interaction trong ERP CRM
4. **PRESERVE SEO** — KHÔNG mất 216 URL `.html` Google đã index, KHÔNG mất backlink

## 📁 Folder làm việc

```
/Users/letri/Projects/erp-project/claude/phache-website/
├── README.md                ← đọc trước (overview integration)
├── legacy/                  ← code phache.com.vn cũ (PHP raw 2011, 340 file)
│   ├── REPORT.md            ← ⭐ phân tích 729 dòng — ĐỌC HẾT trước khi code
│   ├── _phache_*.tar.gz     ← archive code legacy (đã extract trong _extracted/)
│   └── _phache_existing_dump.sql  ← DB dump 11 table (form_advisory/form_sign/cta...)
├── integration/
│   ├── api-client/          ← code mới gọi ERP API
│   ├── webhook/             ← nhận event từ ERP
│   ├── sync/                ← batch sync đêm
│   └── jobs/                ← cron / n8n
└── docs/                    ← architecture + migration plan (hiện trống — CEO mới viết)
```

## 🌐 Hiện trạng phache.com.vn (verified 2/5/2026)

- **URL**: https://phache.com.vn (HTTPS, PHP 5.6.40, Mat Bao shared hosting)
- **Tech stack**: Custom PHP raw 2011 (tác giả "asmking"), `mysqli` thuần, KHÔNG framework hiện đại
- **DB chính** `pha5bd2c_db` 11 tables — 3 lead form đã có:
  - `form_advisory` — 3.032 row (đăng ký/tư vấn nhanh)
  - `form_sign` — 98.460 row (đăng ký học viên)
  - `call_to_action` — 225 row (CTA forms)
  - **Tổng lead lịch sử: ~101.717 records**
- **SEO**: 216 URL `.html` trong sitemap.xml đã index Google. URL pattern:
  - `/page-slug.html` → `index.php?p=page-slug`
  - `/page-slug/N/article-slug.html` → `index.php?p=page-slug&id=N`
  - **KHÔNG được đổi pattern này** (sẽ vỡ backlink).

## 🔌 ERP API endpoints CEO mới sẽ dùng

Base URL: `https://erp.wecha.vn/api`
Auth: API key dài hạn header `Authorization: Bearer <WECHA_ERP_API_KEY>` + tenant từ key.

### Lấy danh sách khoá học (cho form chọn)
```
GET /courses/available?branch_id=<uuid>
GET /courses/schedules/list?branch_id=<uuid>
```
(hiện đang yêu cầu JWT — CEO mới cần coordinate với BE để mở public hoặc cấp service token riêng cho phache)

### Tra cứu KH có sẵn (auto-fill form bằng SĐT)
```
GET /customers?search=<phone>&limit=5
→ trả {data: [{id, fullName, phone, email, address, classification, totalOrders, totalSpent}]}
```
⚠️ Endpoint này yêu cầu JWT có tenant_id Vua An Toàn. **PHẢI có service account riêng cho phache** (KHÔNG paste admin token). CEO mới task: phối hợp Opus CEO ERP cấp service account + scope minimum (read customers + write leads).

### Tạo lead/customer mới + interaction (sync ngược)
```
POST /customers                         # tạo customer mới
POST /customer-crm/interactions         # ghi tương tác "lead-from-website"
POST /customers/:id/interactions        # nếu customer đã tồn tại (timeline 360°)
```
Body interaction:
```json
{
  "interactionType": "note",
  "title": "Đăng ký tư vấn từ phache.com.vn",
  "content": "<form data summary>",
  "referenceType": "lead_web",
  "status": "open"
}
```

### Enrol khoá học (nếu form đăng ký luôn)
```
POST /courses/enroll
{ "courseId": "<uuid>", "customerId": "<uuid>", "scheduleId": "<uuid>" }
```

## 🎨 Brand UI — BẮT BUỘC theo memory rule

**Master design**: `claude/project-google-apps-script-lms/lms-english-rebuid-ahy/KieuDang.html` (file SPA mẫu Wecha Crystal Glass)

**Color tokens** (KHÔNG indigo/purple/Segoe UI):
- Matcha green: `#4CAF50`
- Nâu trầm: `#8B5E3C`
- Tea gold: `#D4A373`
- Background: ảnh trà từ phache.com.vn (giữ chất tea garden)

**Font**: Be Vietnam Pro (heading) + Lexend (body)

**Effect**: Crystal glass — `backdrop-filter: blur(20px)`, `rgba` cards, ambient orbs nền

**Logo + Shop name**: DYNAMIC (không hardcode "Wecha"). Phache.com.vn dùng brand riêng "Phache — Passion Link". CEO mới giữ logo gốc phache + chỉ áp dụng PALETTE + EFFECT của Wecha.

## 📋 Phase chia việc

### Phase A — Form lead push CRM (1 tuần)
1. Đọc REPORT.md đầy đủ (729 dòng — phân tích kiến trúc PHP cũ + 3 form schema)
2. Build `legacy/include/CrmClient.php` — wrapper HTTP gọi ERP API + retry + log
3. Wrap 3 hàm save lead hiện có (`save_form_advisory`, `save_form_sign`, `save_call_to_action`) → push CRM async (queue) sau khi save DB cũ thành công
4. Test với staging ERP trước
5. Deploy + monitor 1 tuần — không bị mất lead nào

### Phase B — Redesign UI + auto-fill form (1-2 tuần)
1. Audit current UI phache (theme, layout, component)
2. Apply Wecha Crystal Glass palette + effect lên template chính (KHÔNG đổi URL/structure HTML để giữ SEO)
3. Form "đăng ký tư vấn khoá học":
   - Khi user gõ SĐT → fetch `GET /customers?search=<phone>` → auto-fill name/email/address nếu match
   - Khi submit → POST CRM interaction với context "lead-from-form-tu-van"
4. Add sectionchọn khoá học từ ERP `GET /courses/available`
5. Test E2E + deploy

### Phase C (defer) — Chatbot AI + sync 2 chiều
- Theo REPORT.md đã có spec — defer sau khi A+B ổn định

## 🚫 Memory rules CEO mới PHẢI tuân (BẮT BUỘC đọc)

1. ⭐⭐⭐ **KHÔNG xoá file legacy** — `git mv` vào `_archive/` (rule 6 `feedback_no_delete_archive_only`)
2. ⭐⭐⭐ **KHÔNG paste secret/API key trong chat** — dùng `.env.example` placeholder + Letri tự gõ trên server (rule 2)
3. ⭐⭐⭐ **Brand Wecha Crystal Glass** — KHÔNG indigo/purple/Segoe UI (rule 4 `feedback_ui_wecha_crystal_glass`)
4. ⭐⭐⭐ **TRƯỚC khi tạo file MD** — đọc IA + map type → path/naming (rule 15 `feedback_check_ia_before_creating_md`)
5. ⭐⭐ **CSS fix PHẢI commit ngay** sau apply (rule 14 `feedback_kieudang_must_commit_immediately`)
6. ⭐⭐⭐ **KHÔNG đụng main branch ERP** — coordinate qua Opus CEO ERP để cấp service account
7. ⭐⭐⭐ **KHÔNG động n8n Docker container** trên VPS prod (rule 57)
8. ⭐⭐ **Letri TIẾNG VIỆT đời thường** — KHÔNG jargon (rule 48 `feedback_letri_plain_vietnamese`)
9. ⭐⭐ **Lessons-learned bắt buộc mỗi sai sót** — `docs/lessons-learned/<domain>/YYYY-MM-DD-NN-<slug>.md` (rule 8)
10. ⭐⭐⭐ **HYBRID deploy**: code thêm KHÔNG sửa cũ + backup+smoke + wave nhỏ (rule 53)

## 📤 Deliverables

| # | Item | Format |
|---|------|--------|
| 1 | Audit codebase legacy + tech stack confirm | `claude/phache-website/docs/2026-05-XX-audit-tech-stack.md` |
| 2 | Plan tích hợp 2 chiều | `claude/phache-website/docs/architecture.md` |
| 3 | Code Phase A (CrmClient + 3 wrapper) | `claude/phache-website/integration/api-client/` PHP |
| 4 | Code Phase B (UI redesign + auto-fill) | sửa trong `legacy/template/` (theo rule no-delete: backup file gốc trước) |
| 5 | Test report E2E | `claude/phache-website/docs/test-report-phase-a.md` |
| 6 | Deployment runbook | `claude/phache-website/docs/runbook-deploy.md` |
| 7 | Handover khi sắp hết token | `orchestrator-ceo/ceos/handovers/HANDOVER-PHACHE-YYYYMMDD-<note>.md` |

## 🤝 Phối hợp với Opus CEO ERP

**Cần xin Opus CEO ERP**:
- Service account API key cho phache (scope: `customers.read + customer-crm.interactions.write + courses.available.read`)
- Mở endpoint `/courses/available` cho phache (hiện chỉ JWT — bàn cách: thêm `@Public()` decorator hoặc gateway public riêng)
- Decision: lead từ phache có tự tạo `customer` luôn không, hay chỉ ghi `interaction` "tiềm năng" rồi NV CSKH duyệt?

**Coordinate qua**: `orchestrator-ceo/TASK_LOG.md` (entry `[CEO_PHACHE] [HỎI/XIN_DUYỆT]`)

## 📞 Câu hỏi Letri trước khi start (gửi qua Opus orchestrator)

1. Phache cũ có hosting credential SSH không? Hay phải deploy qua FTP cPanel?
2. Có muốn migrate 101.717 lead lịch sử sang ERP CRM không (1 lần)? Hay chỉ sync lead mới từ ngày X?
3. Form "đăng ký tư vấn" hiện có cho khách chọn khoá cụ thể không, hay chỉ "muốn được tư vấn"?
4. Logo + tagline phache giữ nguyên hay redesign luôn?

---

**Anh Letri paste nội dung này vào session Claude khác (terminal mới hoặc Antigravity) → CEO đó nhận brief + bắt đầu Phase A.**
