---
id: RCP-004
title: Migration GAS → VPS — Yêu Cầu & Bài Học
category: recipes
tags: [migration, GAS, VPS, postgresql, lessons-learned]
source: 02-VPS-MIGRATION-REQUIREMENTS.md, C5-GAS-AUDIT-MIGRATION.md
related: [ERP-001, BIZ-001, SOP-005]
embedding_ready: true
confidentiality: internal
---

## 1. Migration Overview

Dự án chuyển đổi hệ thống LMS từ Google Apps Script (GAS) + Google Sheets sang VPS tự quản với Stack:
- **Backend**: Node.js 20 LTS + Fastify 4.x + Prisma 5.x
- **Database**: PostgreSQL 16 + Redis 7
- **Frontend**: React 18 + Vite (hoặc vanilla JS + glass morphism)
- **Infrastructure**: Nginx, Let's Encrypt, PM2, Docker Compose

**Scope**: Migrate 24 Google Sheets → ~40 PostgreSQL tables. Giữ UI pattern đã validate, cải thiện performance & security.

## 2. Tech Stack VPS

### Backend
```
Runtime:     Node.js 20 LTS
Framework:   Fastify 4.x
ORM:         Prisma 5.x (type-safe, auto migration)
Auth:        JWT + bcrypt (saltRounds: 12)
Validation:  Zod
File Upload: Multer → MinIO
Realtime:    Socket.io (attendance, notifications)
Queue:       BullMQ + Redis
```

### Database & Storage
```
Primary:     PostgreSQL 16 (lms_prod)
Cache:       Redis 7 (sessions, rate-limit, queue)
Files:       MinIO (student images, documents, certificates)
Backup:      pg_dump daily → /opt/backups/lms/
```

### Frontend
```
Framework:   React 18 + Vite (hoặc giữ vanilla + glass CSS)
UI Library:  Custom glass morphism (không change design)
State:       Zustand / Context API
HTTP:        Axios + refresh token interceptor
Build:       Nginx reverse proxy + static files
```

## 3. Data Migration Strategy

### 3.1 Pre-Migration Checklist

- [ ] Freeze GAS writes (read-only mode)
- [ ] De-duplicate KhachHang theo phone_hash
- [ ] Parse JSON từ CongThuc.ThanhPhan → normalize rows
- [ ] Hash tất cả plain-text password NguoiDung
- [ ] Validate số liệu tổng trước/sau migration (reconcile)
- [ ] Setup backup: tar cũ / copy .env / rsync / test restore

### 3.2 Migration Phases

| Phase | Nội dung | Thời gian | Owner |
|-------|---------|----------|-------|
| 1 | Schema design + Prisma setup | 3-5 ngày | C1+C5 |
| 2 | Auth + RBAC (user, roles, permissions) | 1-2 ngày | C1 |
| 3 | Core LMS (courses, classes, students, attendance, grades) | 5-7 ngày | C1+C5 |
| 4 | Finance + Payments | 2-3 ngày | C4+C1 |
| 5 | Training Inventory (ADR-001) + BOM (ADR-002) | 5-7 ngày | C1+C5 |
| 6 | Ecosystem extensions (Alumni, Supply, Disposal) | 7-10 ngày | C5 |
| 7 | Cutover + validation | 2 tuần | All |

**Tổng**: 6-8 tuần từ Phase 1 đến Go-live

## 4. REST API Design

### Base URL
```
https://lms.phache.com.vn/api/v1
```

### Auth Endpoints
```
POST   /auth/login              JWT + refreshToken (15m + 7d)
POST   /auth/refresh            Renew access token
POST   /auth/logout             Invalidate refresh token
GET    /auth/me                 Current user info + roles
PUT    /auth/change-password    Hash + bcrypt
```

### LMS Core Endpoints
```
GET    /courses                 List all courses
GET    /courses/:id             Course detail + lessons
POST   /classes                 Create class
GET    /classes/:id/students    Enrollment list
GET    /attendance?classId=&date=  Mark attendance
POST   /grades                  Submit grades
GET    /grades/:studentId       Grade transcript
```

### Admin/RBAC
```
POST   /users                   Create user + assign role
GET    /users/:id/permissions   Check permission
GET    /roles                   List roles + permission matrix
```

## 5. Security Considerations

### Password Migration
```
GAS plain text "password123" → NOT import directly
Instead:
  1. Hash existing: bcrypt.hashSync("password123", 12)
  2. Set flag: user.password_needs_reset = true
  3. First login: require change password
```

### JWT Strategy
```json
Access Token (15m):
{
  "sub": "ND001",
  "role": "ADMIN",
  "chiNhanh": "CN001",
  "iat": 1744123456,
  "exp": 1744124356
}

Refresh Token (7d): lưu Redis + DB hash
```

### Rate Limiting
```
Login: 5 req/min/IP
API:   100 req/min/user
Upload: 10 files/min/user
```

## 6. Performance Optimization

### Database Indexes
```sql
-- Full-text search
CREATE INDEX idx_hoc_sinh_fts ON customers USING gin(to_tsvector('simple', display_name));

-- Common queries
CREATE INDEX idx_enrollments_class ON enrollments(class_id);
CREATE INDEX idx_attendances_session_date ON attendances(lesson_session_id, attendance_date);
CREATE INDEX idx_grades_customer_class ON grades(customer_id, class_id);
```

### Caching Strategy
```
Redis keys:
  user:{id}:permissions          TTL 1h
  class:{id}:enrollment:list     TTL 30m
  course:{id}:lessons            TTL 24h
```

## 7. UI Pattern Reuse

| Pattern | GAS | Ecosystem | Status |
|---------|-----|-----------|--------|
| Glass Morphism Table | Tất cả màn | Standard component | REUSE |
| Mobile Card Transform | Tất cả | Tailwind responsive | REUSE |
| Inline Edit | Diem, DiemDanh | React controlled input | REUSE |
| Multi-filter Bar | ThongKe, DiemDanh | URL query params | REUSE |
| Auto-save | GiaoDienMon | useDebounce + PATCH | REUSE |
| SPA Hash Routing | SpaRouter.gs | Next.js App Router | ADAPT |

**Lợi ích:** 6 pattern đã user-tested → không cần UX redesign

## 8. Deployment Checklist

### Pre-Deploy (5 bước bắt buộc)
```bash
# 1. Backup old system
tar -czf /opt/backup/deploy-$(date +%Y%m%d-%H%M%S).tar.gz \
    /opt/apps/lms/old/

# 2. Setup .env
cp /etc/secrets/lms.env /opt/apps/lms/api/.env

# 3. Database migration
cd /opt/apps/lms/api
npx prisma migrate deploy
npx prisma db seed

# 4. Build & test
npm run build
npm run test

# 5. PM2 restart
pm2 restart lms-api --cron "0 0 * * *" backup
pm2 save
```

### Go-Live Steps
```
Day 0 (06:00 AM):
  1. Stop GAS script (freeze writes)
  2. Export final data dump from Sheets
  3. Run final migration script
  4. Smoke test: 10 key user flows (login, enroll, grade)
  5. Switch DNS → VPS
  
Day 1-7 (Parallel Run):
  - GAS: read-only (archive)
  - VPS: live production
  - Support team: monitor errors, hotline backup
  
Day 8+:
  - Archive GAS completely
  - Database optimization pass
```

## 9. Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| **Password plain text** | Hash trước import, set reset flag |
| **CongThuc JSON** | Viết parser, normalize → test samples |
| **Duplicate KhachHang** | Dedup phone_hash + merge approval |
| **GAS 6-min timeout** | Batch job PostgreSQL chạy thoải mái |
| **Team skill gap** | Fastify + Prisma docs, spike 1 tuần |

## 10. Post-Migration Validation

```sql
-- Reconcile customer counts
SELECT COUNT(*) FROM customers_old;
SELECT COUNT(*) FROM customers;  -- phải bằng

-- Validate enrollment integrity
SELECT c.id, COUNT(e.id) enrollment_count
FROM customers c
LEFT JOIN enrollments e ON c.id = e.customer_id
GROUP BY c.id
HAVING enrollment_count > 0;

-- Check permission matrix loaded
SELECT COUNT(*) FROM permissions
WHERE namespace = 'lms.training.*';  -- phải có 35 row

-- Verify password hash format
SELECT COUNT(*) FROM users
WHERE password LIKE '$2$%';  -- bcrypt prefix
```

---

*Note: Bài học từ sprint 3 VPS deployment — luôn backup trước, test rollback, check pm2 status tỉ mỉ.*
