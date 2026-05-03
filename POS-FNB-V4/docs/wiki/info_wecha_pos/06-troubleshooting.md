# Troubleshooting — Phache POS API v4

**Cập nhật**: 2026-05-03
**Bao gồm**: 16 GOTCHA deploy + 4 bug E2E runtime + TypeORM gotcha

---

## 16 GOTCHA Deploy

### GOTCHA #1 — Port 5432 conflict

**Triệu chứng**: `ECONNREFUSED 127.0.0.1:5432`

**Cause**: VPS dùng PostgreSQL port **5433** (cài thêm PG 14 song song PG default). `.env` phải có `DB_PORT=5433`.

**Fix**:
```bash
ssh root@157.10.199.124 'pg_lsclusters'
# Tìm dòng có "5433" là cluster đang dùng
```

---

### GOTCHA #2 — JWT_SECRET trống

**Triệu chứng**: `secretOrPrivateKey must have a value` lúc boot.

**Cause**: `.env` thiếu `JWT_SECRET` hoặc để trống.

**Fix**: Điền giá trị random 32+ chars vào `.env`. KHÔNG paste trong chat (memory rule).

---

### GOTCHA #3 — pm2 cluster không inject env

**Triệu chứng**: App boot được khi `node dist/main.js` trực tiếp nhưng process variables `undefined` khi pm2 cluster mode.

**Cause**: pm2 cluster fork không source `.env` file.

**Fix**: `start.sh` wrapper:
```bash
#!/bin/bash
source /opt/phache-pos/backend/.env
export $(grep -v '^#' /opt/phache-pos/backend/.env | xargs)
exec node /opt/phache-pos/backend/dist/main.js
```

Commit file này vào git. ecosystem.config.js trỏ `script: './start.sh'`.

---

### GOTCHA #4 — rsync xóa `start.sh` (Incident 1 — 2/5)

**Triệu chứng**: `bash: /opt/phache-pos/backend/start.sh: No such file or directory` → 502.

**Cause**: `rsync --delete-after` từ máy local (không có file) → xóa VPS-only files.

**Fix**: KHÔNG dùng `--delete-after`. Commit MỌI file deploy vào git trước rsync.

**Verify**:
```bash
ssh root@157.10.199.124 'ls /opt/phache-pos/backend/start.sh'
```

---

### GOTCHA #5 — Heredoc clipboard lẫn (Incident 2 — 2/5)

**Triệu chứng**: File server chứa nội dung không mong muốn (>1KB cho file ~200 bytes).

**Cause**: Letri Cmd+V khi clipboard có sẵn nội dung khác. Heredoc multi-line rất dễ dính.

**Fix**: File >5 dòng → dùng `scp`, KHÔNG heredoc:
```bash
# Đúng:
scp deploy/start.sh root@157.10.199.124:/opt/phache-pos/backend/

# Verify ngay sau:
ssh root@157.10.199.124 'head -3 /opt/phache-pos/backend/start.sh && wc -l /opt/phache-pos/backend/start.sh'
```

---

### GOTCHA #6 — env.validation reject optional keys (Incident 3 — 2/5)

**Triệu chứng**: `[ConfigValidation] Missing required env vars: DB_PASS` → boot fail ngay.

**Cause**: `env.validation.ts` để `DB_PASS` trong REQUIRED list nhưng production dùng pg_hba trust (không cần pass).

**Fix**: Optional keys = chỉ reject nếu là placeholder `<...>`, KHÔNG reject nếu trống/undefined:
```typescript
// ĐÚNG:
if (value && value.startsWith('<') && value.endsWith('>')) {
  errors.push(`${key} còn là placeholder`);
}
// SAI: if (!value) errors.push(`${key} is required`)  // cho DB_PASS
```

---

### GOTCHA #7 — DI graph runtime fail (Incident 4 — 2/5)

**Triệu chứng**: `Nest can't resolve dependencies of SepayService (..., ?, ...). Symbol(LICENSE_ISSUER) at index [3] is not available in BankWebhooksModule`

**Cause**: `SepayService` dùng `@Inject(LICENSE_ISSUER)` nhưng `BankWebhooksModule` không import `LicenseModule` (provider token đó).

**Fix**: Thêm `LicenseModule` vào `imports[]` của `BankWebhooksModule`.

**Audit pattern** (chạy trước build):
```bash
# Tìm tất cả @Inject với custom token
grep -r "@Inject(" src/modules --include="*.ts" -B5 | grep -A1 "SYMBOL\|ISSUER\|TOKEN"
# Verify: module dùng @Inject(X) phải import module provide X
```

---

### GOTCHA #8 — Routes double prefix `/v1/v1/` (Incident 5 — 2/5)

**Triệu chứng**: `POST /v1/public/orders` → 404. Log NestJS show `Mapped {/v1/v1/public/orders, POST}`.

**Cause**: `main.ts` đã `app.setGlobalPrefix('v1')` + controller viết `@Controller('v1/public/orders')`.

**Fix**: Bỏ `v1/` trong tất cả `@Controller()`:
```typescript
// SAI: @Controller('v1/public/orders')
// ĐÚNG: @Controller('public/orders')
```

**Audit**:
```bash
grep -rn "@Controller(" src/modules --include="*.ts" | grep "'v1/"
# Không output = OK
```

---

### GOTCHA #9 — Migration timestamp conflict

**Triệu chứng**: TypeORM từ chối chạy migration `Already exists`.

**Cause**: 2 migration dùng cùng timestamp.

**Fix**: Check timestamp mới nhất trước khi tạo migration:
```bash
ls src/database/migrations/ | sort | tail -5
# Dùng số tiếp theo, cách ít nhất 100000
```

---

### GOTCHA #10 — pnpm lockfile mismatch

**Triệu chứng**: `ERR_PNPM_OUTDATED_LOCKFILE` khi `pnpm install --frozen-lockfile`.

**Cause**: `pnpm-lock.yaml` không đồng bộ với `package.json` (thêm dependency không lock lại).

**Fix**:
```bash
# Máy local:
pnpm install  # Cập nhật lockfile
git add pnpm-lock.yaml
git commit -m "chore: update pnpm lockfile"
```

---

### GOTCHA #11 — pm2 restart vs reload

**Triệu chứng**: Downtime trong deploy (app dừng 3-5 giây).

**Cause**: `pm2 restart` kill rồi start lại. `pm2 reload` zero-downtime rolling.

**Fix**: Luôn dùng `pm2 reload phache-api --update-env`.

---

### GOTCHA #12 — SSL cert expire

**Triệu chứng**: `SSL_ERROR_HANDSHAKE_FAILURE_ALERT`.

**Cause**: Let's Encrypt cert 90 ngày, cron renew không chạy.

**Fix**:
```bash
ssh root@157.10.199.124 'certbot renew --nginx'
```

---

### GOTCHA #13 — Backup dir không tồn tại

**Triệu chứng**: `pg_dump: error: could not open file "/backup/..."`.

**Fix**:
```bash
ssh root@157.10.199.124 'mkdir -p /backup/phache-pos/{db,code}'
```

---

### GOTCHA #14 — TypeORM `Cannot read property 'databaseName'`

**Triệu chứng**: Runtime error khi query với `where: { columnName: value }`.

**Cause**: TypeORM `@Column({name: 'snake_case'})` — khi code dùng `propertyName` trong query raw nhưng TypeORM không map.

**Fix**: Dùng camelCase property name trong TypeORM query builder, KHÔNG column name:
```typescript
// ĐÚNG: .where('entity.createdAt > :date', { date })
// SAI:  .where('entity.created_at > :date', { date })  // trong .where() alias
```

---

### GOTCHA #15 — NGINX 504 Gateway Timeout khi migration chạy lâu

**Triệu chứng**: `504 Gateway Time-out` khi `pnpm migration:run` chạy > 60s.

**Cause**: nginx `proxy_read_timeout` default 60s.

**Fix**: Migration nên chạy trực tiếp trên VPS, KHÔNG qua HTTP.

---

### GOTCHA #16 — Node 18 vs 20 module incompatibility

**Triệu chứng**: `ERR_MODULE_NOT_FOUND` cho một số native addon.

**Cause**: VPS chạy Node 18, local Node 20.

**Fix**:
```bash
# Kiểm tra version khớp
ssh root@157.10.199.124 'node -v'
node -v  # máy local
```

---

## 4 Bug E2E Runtime (phát hiện ngày 2/5)

### Bug E2E #1 — Staff double prefix `/v1/v1/staff`

**Symptom**: `GET /v1/staff` → 404 sau deploy.

**Root cause**: `@Controller('v1/staff')` + globalPrefix → `/v1/v1/staff`.

**Fix**: Đổi thành `@Controller('staff')`. Pattern giống Incident 5 nhưng ở staff module, worker tiếp theo lặp lại lỗi.

**Lesson**: Brief worker BẮT BUỘC ghi: *"globalPrefix('v1') đã có ở main.ts — controller chỉ viết tên path, KHÔNG thêm v1/"*.

---

### Bug E2E #2 — Snake case DTO alias trả `undefined`

**Symptom**: Response JSON có `full_name: undefined` dù DB có dữ liệu.

**Root cause**: DTO class dùng camelCase property nhưng không expose alias snake_case cho JSON serialization.

**Fix**:
```typescript
// Trong DTO ResponseDto:
@Expose({ name: 'full_name' })
fullName: string;

// Trong controller:
return plainToClass(StaffResponseDto, staff, { excludeExtraneousValues: true });
```

---

### Bug E2E #3 — JSONB array query `= ANY('{...}'::uuid[])`

**Symptom**: `ERROR: operator does not exist: uuid = uuid[]` khi query `WHERE id = ANY('{uuid1,uuid2}'::uuid[])`.

**Root cause**: TypeORM `In()` operator với JSONB column generate invalid SQL syntax trong một số case.

**Fix**: Dùng `.whereInIds()` hoặc raw `IN (:...ids)`:
```typescript
// ĐÚNG:
.where('entity.id IN (:...ids)', { ids: uuidArray })
// hoặc:
.whereInIds(uuidArray)
```

---

### Bug E2E #4 — orderBy camelCase vs column name

**Symptom**: `column "createdAt" does not exist` khi `.orderBy('entity.createdAt', 'DESC')`.

**Root cause**: TypeORM QueryBuilder với string literal dùng property name, nhưng một số version map không đúng.

**Fix**: Luôn dùng column alias:
```typescript
.orderBy('entity.created_at', 'DESC')
// Hoặc dùng object syntax:
.orderBy({ 'entity.createdAt': 'DESC' })  // works nếu có @Column({name:'created_at'})
```

**Recommendation**: Test `orderBy` trong E2E với filter thật khi viết service mới.

---

## Checklist tự kiểm tra trước PR

```
[ ] pnpm build PASS
[ ] pnpm test PASS (unit + integration)
[ ] Không có @Controller('v1/...')
[ ] Mọi @Inject(TOKEN) → module import provider tương ứng
[ ] env.validation.ts chỉ REQUIRED keys có trên production
[ ] File VPS-only (start.sh, ecosystem.config.js) đã commit git
[ ] Migration timestamp không trùng với migration cũ
[ ] orderBy dùng column alias, không camelCase raw string
[ ] DTO @Expose alias nếu có snake_case API response
[ ] JSONB array query dùng IN (:...ids) không = ANY()
```
