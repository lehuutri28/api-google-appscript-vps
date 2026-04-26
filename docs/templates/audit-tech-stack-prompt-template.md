# 🔍 AUDIT TECH STACK — Dự án erp.wecha.vn

## 🎯 Mục tiêu
Quét toàn bộ codebase dự án `erp.wecha.vn` và lập **báo cáo kỹ thuật chi tiết** về 
công nghệ đang sử dụng. **KHÔNG ĐOÁN** — chỉ báo cáo những gì đọc được từ file thực tế.

## 📋 Phạm vi điều tra

### 1. FRONTEND
Đọc các file sau (nếu có) để xác định:
- `package.json` (frontend folder) → ngôn ngữ, framework, thư viện
- `tsconfig.json` / `jsconfig.json` → TypeScript hay JavaScript
- `next.config.*` / `vite.config.*` / `nuxt.config.*` → build tool
- `tailwind.config.*` / `postcss.config.*` → styling
- `app/` hoặc `pages/` → routing pattern
- `components/ui/` → component library (shadcn/MUI/Antd?)

**Báo cáo:**
- Ngôn ngữ chính (TS/JS) + version
- Framework (Next.js/Vue/Nuxt/React thuần) + version
- UI library (Tailwind/shadcn/MUI/Antd/Chakra)
- State management (Zustand/Redux/Jotai/Context)
- Form (react-hook-form/Formik) + validation (Zod/Yup)
- Data fetching (TanStack Query/SWR/axios)
- Chart/visualization (Recharts/Chart.js/D3)
- Top 10 dependencies quan trọng nhất

### 2. BACKEND
Đọc:
- `package.json` (backend) hoặc `requirements.txt` / `pyproject.toml` / `pom.xml`
- `nest-cli.json` / `main.ts` / `app.module.ts` → NestJS structure
- `src/modules/` → liệt kê các module nghiệp vụ
- `prisma/schema.prisma` / `ormconfig.*` / `migrations/` → ORM
- `Dockerfile` / `docker-compose.yml` → runtime

**Báo cáo:**
- Ngôn ngữ + framework (NestJS/Express/FastAPI) + version
- Kiến trúc (monolith/microservice/modular)
- Danh sách module nghiệp vụ
- ORM (Prisma/TypeORM/Sequelize) + version
- API style (REST/GraphQL/tRPC)
- Queue/Job (BullMQ/Bull/Agenda)
- WebSocket (Socket.io/native ws)
- Authentication library (Passport/JWT/Lucia)

### 3. DATABASE & STORAGE
Đọc:
- `prisma/schema.prisma` hoặc thư mục `migrations/`
- File `.env.example` (KHÔNG đọc `.env` thật)
- `docker-compose.yml`

**Báo cáo:**
- Database chính (PostgreSQL/MySQL) + version
- Số lượng bảng (entities)
- Có dùng pgvector / extension đặc biệt không
- Cache layer (Redis) — cấu hình thế nào
- Vector DB riêng (Qdrant/Pinecone) không
- Object storage (S3/R2/local)
- Backup strategy (đọc cron job, script backup nếu có)

### 4. AI & INTEGRATIONS
Quét code tìm:
- `@anthropic-ai/sdk` / `openai` / `@google/generative-ai`
- File chứa `MISA` / `Haravan` / `Zalo` / `VNPay` / `MoMo` / `GHN`
- Folder `n8n/` hoặc workflow JSON
- Folder `agents/` hoặc `ai/`

**Báo cáo:**
- Model AI đang gọi (Claude/Gemini/Local)
- Pattern sử dụng (RAG/Function calling/Agent)
- Các API bên thứ ba đã tích hợp

### 5. BẢO MẬT (quan trọng)
Quét tìm:
- Middleware auth (Guards, Interceptors trong NestJS)
- Helmet, CORS config
- Rate limiting (`@nestjs/throttler` / `express-rate-limit`)
- Validation (`class-validator` / `zod`)
- Hash password (`bcrypt` / `argon2`)
- Cấu hình HTTPS, JWT secret rotation
- File `.env.example` để xem các secret cần có
- `nginx.conf` / `Caddyfile` nếu có

**Báo cáo:**
- Authentication (JWT/Session/OAuth2)
- Authorization (RBAC/ABAC) — đọc Guards/Decorators
- Mã hoá password (thuật toán nào)
- Có 2FA chưa
- Multi-tenant isolation (Row-Level Security/schema-per-tenant/discriminator)
- API security (rate limit, CORS, helmet)
- Audit log có chưa
- Secret management (env file/Vault/Doppler)
- ⚠️ Liệt kê các **lỗ hổng bảo mật rõ ràng** nếu phát hiện
  (hardcoded secret, SQL raw không parameterize, CORS *, v.v.)

### 6. DEVOPS & INFRA
Đọc:
- `Dockerfile`, `docker-compose.yml`
- `.github/workflows/` → CI/CD
- `nginx.conf` / `Caddyfile`
- README deployment

**Báo cáo:**
- Container hoá: có/không
- CI/CD pipeline: tool gì, deploy đi đâu
- Reverse proxy
- Monitoring/logging (Grafana/Loki/Sentry)

---

## 📤 ĐỊNH DẠNG OUTPUT

Tạo file `TECH_STACK_AUDIT.md` ở root project với cấu trúc:

```markdown
# Báo cáo Tech Stack — erp.wecha.vn
> Ngày audit: [YYYY-MM-DD]
> Người audit: Claude Code

## 1. Tổng quan
- Loại dự án: [monorepo/separate/...]
- Cấu trúc thư mục: [tree 2 cấp]

## 2. Frontend
| Hạng mục | Công nghệ | Version | Ghi chú |
|---|---|---|---|

## 3. Backend
[bảng tương tự]

## 4. Database
[bảng tương tự]

## 5. AI & Integrations
[bảng tương tự]

## 6. Bảo mật ⚠️
### Đã có:
### Còn thiếu / Cần cải thiện:
### Lỗ hổng phát hiện:

## 7. DevOps
[bảng tương tự]

## 8. Khuyến nghị ưu tiên
1. [Vấn đề bảo mật khẩn cấp nếu có]
2. [Nâng cấp dependency lỗi thời]
3. [Best practice còn thiếu]
```

---

## ⚠️ NGUYÊN TẮC BẮT BUỘC

1. **KHÔNG ĐOÁN** — nếu không tìm thấy file, ghi rõ "Không phát hiện" thay vì suy đoán.
2. **KHÔNG ĐỌC `.env`** thật — chỉ đọc `.env.example`.
3. **KHÔNG SỬA CODE** — chỉ đọc và báo cáo.
4. **CHỈ TRÍCH DẪN VERSION CHÍNH XÁC** từ `package.json` / lockfile, không nhớ từ training data.
5. Nếu phát hiện secret bị commit (API key, password trong code), **báo động đỏ ngay đầu báo cáo**.
6. Nếu codebase lớn, ưu tiên đọc: `package.json` → `prisma/schema.prisma` → `app.module.ts` → `.env.example` → `docker-compose.yml` trước.

---

Bắt đầu bằng cách chạy `tree -L 2 -I 'node_modules|.next|dist|.git'` để xem cấu trúc, 
sau đó tiến hành audit theo thứ tự 6 phần ở trên.
