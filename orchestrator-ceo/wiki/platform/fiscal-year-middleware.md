# Fiscal Year Middleware — NestJS Spec (Sprint 4 Prep)

> Auto-inject `fiscal_year` vào mọi query giao dịch, controlled by request header `X-Database-Year`.

## 1. Mục tiêu

Hệ thống ERP Wecha cần khả năng tách biệt data theo năm tài chính để phục vụ:

- **Báo cáo tài chính**: Doanh thu, chi phí, lợi nhuận theo năm đóng sổ
- **Audit trail**: Tra cứu lịch sử giao dịch năm cũ mà không trộn lẫn data năm hiện tại
- **Archive**: Năm tài chính đã đóng có thể được đẩy sang storage lạnh hoặc read-only mode
- **Multi-year operation**: Cho phép kế toán làm việc song song với 2 năm (VD: đang chạy 2026 nhưng vẫn điều chỉnh bổ sung 2025)

Thay vì filter thủ công từng query, middleware sẽ auto-inject `fiscal_year` vào tất cả query giao dịch một lần duy nhất tại tầng middleware — đảm bảo không bỏ sót bảng nào và giảm coupling trong service layer.

---

## 2. Flow tổng quan

```
Client Request
│
│  Header: X-Database-Year: 2026
│  Header: Authorization: Bearer <token>
│
▼
NestJS FiscalYearMiddleware
│  - Đọc header X-Database-Year
│  - Parse + validate (integer, 4 chữ số, 2020-2030)
│  - Fallback: new Date().getFullYear() nếu header thiếu
│  - Store vào AsyncLocalStorage
│
▼
AsyncLocalStorage (FiscalYearContext)
│  - Giữ { year: 2026 } suốt lifetime của request
│  - Accessible từ bất kỳ layer nào (service, repo, subscriber)
│
▼
Service Layer (repo.find / prisma.orders.findMany)
│  - Service code KHÔNG cần biết fiscal_year
│  - ORM interceptor/subscriber tự inject WHERE fiscal_year = 2026
│
▼
ORM Layer (TypeORM Subscriber / Prisma Extension)
│  - beforeInsert: set entity.fiscal_year = getFiscalYear()
│  - beforeFind/findMany: append WHERE fiscal_year = 2026
│
▼
PostgreSQL Query
   SELECT * FROM orders
   WHERE ... AND fiscal_year = 2026
```

---

## 3. Components

### 3.1 FiscalYearMiddleware

**Path**: `apps/api/src/middleware/fiscal-year.middleware.ts`

**Nhiệm vụ**: Đọc header, validate, lưu vào AsyncLocalStorage.

```typescript
// Pseudo-code — không dùng trực tiếp, xem phần Implementation Notes
@Injectable()
export class FiscalYearMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const headerYear = req.headers['x-database-year'] as string;
    const currentYear = new Date().getFullYear();

    // Fallback nếu header không có
    const rawYear = headerYear ?? String(currentYear);

    // Validate format (4 chữ số)
    if (!/^\d{4}$/.test(rawYear)) {
      throw new BadRequestException(
        `X-Database-Year phải là số nguyên 4 chữ số, nhận: "${rawYear}"`
      );
    }

    const year = parseInt(rawYear, 10);

    // Validate range hợp lý
    const MIN_YEAR = 2020;
    const MAX_YEAR = 2030;
    if (year < MIN_YEAR || year > MAX_YEAR) {
      throw new BadRequestException(
        `fiscal_year ngoài phạm vi cho phép [${MIN_YEAR}-${MAX_YEAR}]: ${year}`
      );
    }

    // Inject vào AsyncLocalStorage, giữ context xuyên suốt request lifecycle
    fiscalYearContext.run({ year }, () => next());
  }
}
```

**Đăng ký trong AppModule**:

```typescript
// app.module.ts
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(FiscalYearMiddleware)
      .forRoutes({ path: 'api/*', method: RequestMethod.ALL });
      // Hoặc exclude routes không cần fiscal_year: /auth/*, /health, /system
  }
}
```

**Implementation notes**:
- Áp dụng cho tất cả route dưới `/api/*` trừ các endpoint public: `/auth/login`, `/health`, `/system/*`
- `next()` được gọi bên trong `fiscalYearContext.run()` — không gọi ngoài vì mất context
- Error throw trước khi `run()` → middleware return 400 trực tiếp, không vào handler

---

### 3.2 FiscalYearContext (AsyncLocalStorage)

**Path**: `apps/api/src/common/fiscal-year.context.ts`

**Nhiệm vụ**: Singleton store giữ `fiscal_year` theo từng request riêng biệt (thread-safe).

```typescript
import { AsyncLocalStorage } from 'async_hooks';

interface FiscalYearStore {
  year: number;
}

// Singleton — export 1 instance dùng chung toàn app
export const fiscalYearContext = new AsyncLocalStorage<FiscalYearStore>();

/**
 * Lấy fiscal_year của request hiện tại.
 * Throw nếu gọi ngoài request context (VD: trong cron job standalone).
 */
export function getFiscalYear(): number {
  const store = fiscalYearContext.getStore();
  if (!store) {
    // Cần xử lý gracefully cho cron jobs — xem phần 6.4
    throw new Error('FiscalYearContext: không có store — gọi ngoài request context?');
  }
  return store.year;
}

/**
 * Lấy fiscal_year với fallback (dùng cho cron job / background task).
 */
export function getFiscalYearOrDefault(fallback?: number): number {
  const store = fiscalYearContext.getStore();
  return store?.year ?? fallback ?? new Date().getFullYear();
}
```

**Tại sao AsyncLocalStorage**:
- Không cần truyền `year` qua từng function signature (tránh prop-drilling)
- Thread-safe: mỗi request có store riêng, không trộn lẫn concurrent requests
- Không cần thay đổi interface của các service hiện có

---

### 3.3 TypeORM Subscriber (áp dụng nếu ORM là TypeORM)

> **NOTE cho C1**: Phần này chỉ dùng nếu backend đang dùng TypeORM. Nếu dùng Prisma → bỏ qua, xem 3.4.

**Path**: `apps/api/src/database/subscribers/fiscal-year.subscriber.ts`

```typescript
@EventSubscriber()
export class FiscalYearSubscriber implements EntitySubscriberInterface {
  /**
   * Danh sách bảng cần auto-inject fiscal_year.
   * C1 review + bổ sung nếu thiếu bảng.
   */
  private readonly FISCAL_YEAR_TABLES = new Set([
    'orders', 'order_items',
    'invoices', 'invoice_items',
    'payments', 'payment_transactions',
    'cashbook_entries',
    'hr_salary', 'hr_salary_details',
    'hr_attendance',
    'inventory_movements',
    'stocktake_records',
    'vat_declarations',
    'ads_campaign_stats',
  ]);

  // INSERT: set fiscal_year trên entity mới
  beforeInsert(event: InsertEvent<any>) {
    if (
      event.entity &&
      this.FISCAL_YEAR_TABLES.has(event.metadata.tableName)
    ) {
      event.entity.fiscal_year = getFiscalYear();
    }
  }

  // UPDATE: không override fiscal_year đã có (immutable sau khi insert)
  beforeUpdate(event: UpdateEvent<any>) {
    if (
      event.entity &&
      this.FISCAL_YEAR_TABLES.has(event.metadata.tableName) &&
      event.entity.fiscal_year === undefined
    ) {
      event.entity.fiscal_year = getFiscalYear();
    }
  }
}
```

**Giới hạn của TypeORM Subscriber**:
- `beforeInsert`/`beforeUpdate` hoạt động tốt cho write
- SELECT auto-filter phức tạp hơn: TypeORM không có `beforeFind` hook đơn giản
- Giải pháp cho SELECT: dùng **Custom Repository** hoặc **QueryBuilder interceptor** tự override `find()`:

```typescript
// Trong BaseTransactionRepository (abstract class)
async find(options?: FindManyOptions<T>): Promise<T[]> {
  return super.find({
    ...options,
    where: {
      ...options?.where,
      fiscal_year: getFiscalYear(),  // Tự inject
    },
  });
}
```

---

### 3.4 Prisma Extension (áp dụng nếu ORM là Prisma)

> **NOTE cho C1**: Phần này chỉ dùng nếu backend đang dùng Prisma. Nếu dùng TypeORM → bỏ qua, xem 3.3.

**Path**: `apps/api/src/database/prisma.service.ts` (sửa PrismaService hiện có)

```typescript
const FISCAL_YEAR_MODELS = [
  'Order', 'OrderItem',
  'Invoice', 'InvoiceItem',
  'Payment', 'PaymentTransaction',
  'CashbookEntry',
  'HrSalary', 'HrSalaryDetail',
  'HrAttendance',
  'InventoryMovement',
  'StocktakeRecord',
  'VatDeclaration',
  'AdsCampaignStat',
] as const;

// Prisma Client Extension — inject vào PrismaService constructor
export const prismaWithFiscalYear = new PrismaClient().$extends({
  query: {
    $allModels: {
      async $allOperations({ args, query, model, operation }) {
        const isFiscalModel = FISCAL_YEAR_MODELS.includes(model as any);

        if (!isFiscalModel) {
          return query(args);
        }

        // SELECT operations: inject WHERE fiscal_year
        if (['findMany', 'findFirst', 'findUnique', 'count', 'aggregate'].includes(operation)) {
          args.where = {
            ...args.where,
            fiscal_year: getFiscalYearOrDefault(),
          };
        }

        // CREATE operations: inject fiscal_year vào data
        if (operation === 'create') {
          args.data = {
            ...args.data,
            fiscal_year: getFiscalYearOrDefault(),
          };
        }

        if (operation === 'createMany') {
          args.data = (args.data as any[]).map((item: any) => ({
            ...item,
            fiscal_year: item.fiscal_year ?? getFiscalYearOrDefault(),
          }));
        }

        return query(args);
      },
    },
  },
});
```

**Lưu ý Prisma Extension**:
- Dùng `getFiscalYearOrDefault()` (không throw) để tránh crash khi Prisma gọi trong migration
- `findUnique` theo ID vẫn bị filter — cần override riêng nếu muốn lookup cross-year (VD: tìm order theo ID mà không biết năm)
- Nên expose `prismaRaw` (không extension) cho các use case admin/migration

---

## 4. Bảng cần fiscal_year column (migration Sprint 4)

### Bảng giao dịch — CAN ADD fiscal_year

| Bảng | Lý do |
|---|---|
| `orders` | Đơn hàng theo năm |
| `order_items` | Chi tiết đơn hàng |
| `invoices` | Hóa đơn xuất/nhập |
| `invoice_items` | Chi tiết hóa đơn |
| `payments` | Thanh toán |
| `payment_transactions` | Log giao dịch thanh toán |
| `cashbook_entries` | Sổ quỹ thu/chi |
| `hr_salary` | Bảng lương tháng |
| `hr_salary_details` | Chi tiết khoản lương |
| `hr_attendance` | Chấm công (daily) |
| `inventory_movements` | Xuất/nhập kho |
| `stocktake_records` | Kiểm kê kho |
| `vat_declarations` | Khai báo thuế VAT |
| `ads_campaign_stats` | Snapshot thống kê quảng cáo |

### Bảng master data — KHÔNG cần fiscal_year

| Bảng | Lý do |
|---|---|
| `users`, `roles`, `permissions` | Identity, không thay đổi theo năm |
| `products`, `categories` | SKU catalog, chỉ có 1 bản current |
| `customers` | Profile khách hàng |
| `branches` | Cấu hình chi nhánh |
| `menu`, `bom` | Recipe/công thức, không archive theo năm |
| `settings`, `configs` | System config |

> **C1 action**: Kiểm tra xem còn bảng giao dịch nào chưa được list. Đặc biệt chú ý: bảng liên quan loyalty points, vouchers, store credits nếu có.

---

## 5. Migration plan

### 5.1 SQL migration (chạy trong maintenance window)

```sql
-- ====================================================
-- Migration: Add fiscal_year column to transaction tables
-- Sprint 4 Week 1 — chạy trên pos_db (port 5433)
-- ====================================================

-- BƯỚC 1: Add column với DEFAULT từ created_at (backfill tự động cho data cũ)
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE invoices
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE invoice_items
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE payment_transactions
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE cashbook_entries
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE hr_salary
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE hr_salary_details
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE hr_attendance
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE inventory_movements
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE stocktake_records
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE vat_declarations
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

ALTER TABLE ads_campaign_stats
  ADD COLUMN IF NOT EXISTS fiscal_year INTEGER
  NOT NULL DEFAULT EXTRACT(YEAR FROM created_at)::INTEGER;

-- BƯỚC 2: Index cho từng bảng (chạy sau ADD COLUMN)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_fiscal_year ON orders(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_items_fiscal_year ON order_items(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_invoices_fiscal_year ON invoices(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_invoice_items_fiscal_year ON invoice_items(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_payments_fiscal_year ON payments(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_payment_transactions_fiscal_year ON payment_transactions(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_cashbook_entries_fiscal_year ON cashbook_entries(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_hr_salary_fiscal_year ON hr_salary(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_hr_salary_details_fiscal_year ON hr_salary_details(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_hr_attendance_fiscal_year ON hr_attendance(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_inventory_movements_fiscal_year ON inventory_movements(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_stocktake_records_fiscal_year ON stocktake_records(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_vat_declarations_fiscal_year ON vat_declarations(fiscal_year);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_ads_campaign_stats_fiscal_year ON ads_campaign_stats(fiscal_year);
```

### 5.2 Backfill data cũ (nếu ADD COLUMN không tự backfill)

```sql
-- Chạy sau migration nếu cần verify hoặc override backfill
UPDATE orders
SET fiscal_year = EXTRACT(YEAR FROM created_at)::INTEGER
WHERE fiscal_year IS NULL OR fiscal_year = 0;

-- Tương tự cho các bảng khác
-- Nên wrap trong batch UPDATE để tránh lock table lớn:
-- UPDATE orders SET fiscal_year = ... WHERE id BETWEEN x AND y
```

### 5.3 Notes về performance khi ALTER TABLE lớn

- `ADD COLUMN ... NOT NULL DEFAULT <constant>` trên PostgreSQL 11+ không rewrite table (nhanh)
- `ADD COLUMN ... NOT NULL DEFAULT <expression từ cột khác>` (như `EXTRACT(YEAR FROM created_at)`) **có thể rewrite table** trên dữ liệu cũ — kiểm tra version PG và size bảng
- Dùng `CREATE INDEX CONCURRENTLY` để không lock table khi tạo index
- Nên chạy trong maintenance window 22:00-02:00 hoặc dùng `pg_partman` / `pg_repack`

---

## 6. API Contract

### 6.1 Request chuẩn

```http
GET /api/orders
X-Database-Year: 2026
Authorization: Bearer eyJhbGci...

GET /api/invoices?status=paid
X-Database-Year: 2025
Authorization: Bearer eyJhbGci...

POST /api/orders
X-Database-Year: 2026
Authorization: Bearer eyJhbGci...
Content-Type: application/json

{ "customer_id": 123, "items": [...] }
```

### 6.2 Response behavior

| Scenario | Behavior |
|---|---|
| Header `X-Database-Year: 2026` | Query và trả về data năm 2026 |
| Header `X-Database-Year: 2025` | Query và trả về data archive năm 2025 |
| Header thiếu | Default năm hiện tại (`new Date().getFullYear()`) |
| Header `X-Database-Year: abc` | 400 Bad Request |
| Header `X-Database-Year: 2019` | 400 Bad Request (ngoài range) |
| Header `X-Database-Year: 2031` | 400 Bad Request (ngoài range) |

### 6.3 Error responses

```json
// 400 — Header không hợp lệ
{
  "statusCode": 400,
  "message": "X-Database-Year phải là số nguyên 4 chữ số, nhận: \"abc\"",
  "error": "Bad Request"
}

// 400 — Ngoài range
{
  "statusCode": 400,
  "message": "fiscal_year ngoài phạm vi cho phép [2020-2030]: 2019",
  "error": "Bad Request"
}

// 403 — Không có permission xem năm đó (nếu implement RBAC theo năm)
{
  "statusCode": 403,
  "message": "Không có quyền truy cập dữ liệu năm 2024",
  "error": "Forbidden"
}
```

### 6.4 Background tasks / Cron jobs

Cron job không có request context → không có `X-Database-Year` header. Giải pháp:

```typescript
// Trong CronJobService
async runYearEndReport() {
  const targetYear = 2025; // Hardcode hoặc config
  await fiscalYearContext.run({ year: targetYear }, async () => {
    // Tất cả query bên trong sẽ dùng fiscal_year = 2025
    await this.reportService.generateYearEnd();
  });
}
```

---

## 7. Frontend Integration

### 7.1 Axios interceptor

```typescript
// libs/api-client.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

apiClient.interceptors.request.use((config) => {
  // Đọc từ localStorage (user đã chọn) hoặc default năm hiện tại
  const fiscalYear =
    localStorage.getItem('selected_fiscal_year') ||
    String(new Date().getFullYear());

  config.headers['X-Database-Year'] = fiscalYear;
  return config;
});
```

### 7.2 User Settings UI (C4 CORE implement)

```typescript
// components/FiscalYearSelector.tsx — pseudo-code
const availableYears = [2024, 2025, 2026]; // Lấy từ API /api/system/fiscal-years

function FiscalYearSelector() {
  const [selected, setSelected] = useState(
    localStorage.getItem('selected_fiscal_year') || String(new Date().getFullYear())
  );

  const handleChange = (year: string) => {
    setSelected(year);
    localStorage.setItem('selected_fiscal_year', year);
    // Reload data hiện tại hoặc navigate
    window.location.reload();
  };

  return (
    <Select value={selected} onValueChange={handleChange}>
      {availableYears.map(y => <Option key={y} value={String(y)}>{y}</Option>)}
    </Select>
  );
}
```

**UX notes**:
- Hiển thị năm đang active ở header/navbar — user luôn biết đang xem năm nào
- Khi switch năm, có confirmation dialog nếu user đang có unsaved form
- Badge/label rõ ràng khi xem data archive (năm khác năm hiện tại)

---

## 8. Testing

### 8.1 Unit test — Middleware

```typescript
// fiscal-year.middleware.spec.ts
describe('FiscalYearMiddleware', () => {
  it('extract year từ header hợp lệ', () => {
    const req = { headers: { 'x-database-year': '2026' } };
    // Expect: fiscalYearContext.run({ year: 2026 }, next) được gọi
  });

  it('fallback về năm hiện tại nếu header thiếu', () => {
    const req = { headers: {} };
    const expectedYear = new Date().getFullYear();
    // Expect: context chứa { year: expectedYear }
  });

  it('reject year < 2020', () => {
    const req = { headers: { 'x-database-year': '2019' } };
    // Expect: throw BadRequestException
  });

  it('reject year > 2030', () => {
    const req = { headers: { 'x-database-year': '2031' } };
    // Expect: throw BadRequestException
  });

  it('reject year không phải số', () => {
    const req = { headers: { 'x-database-year': 'current' } };
    // Expect: throw BadRequestException
  });

  it('reject year float', () => {
    const req = { headers: { 'x-database-year': '2026.5' } };
    // Expect: throw BadRequestException (không phải 4 chữ số)
  });
});
```

### 8.2 Integration test — API endpoint

```typescript
// orders.e2e-spec.ts (sử dụng supertest + test DB)
describe('Orders fiscal year filter', () => {
  beforeAll(async () => {
    // Seed: 5 orders năm 2025, 5 orders năm 2026
  });

  it('GET /api/orders với X-Database-Year: 2026 trả về 5 orders năm 2026', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/orders')
      .set('X-Database-Year', '2026')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(5);
    expect(res.body.data.every((o: any) => o.fiscal_year === 2026)).toBe(true);
  });

  it('POST /api/orders với X-Database-Year: 2026 tạo order với fiscal_year=2026', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/orders')
      .set('X-Database-Year', '2026')
      .set('Authorization', `Bearer ${token}`)
      .send({ customer_id: 1, items: [...] });

    expect(res.status).toBe(201);
    expect(res.body.fiscal_year).toBe(2026);
  });

  it('GET /api/orders không header trả về orders năm hiện tại', async () => {
    const currentYear = new Date().getFullYear();
    const res = await request(app.getHttpServer())
      .get('/api/orders')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.every((o: any) => o.fiscal_year === currentYear)).toBe(true);
  });

  it('GET /api/orders với X-Database-Year: abc trả về 400', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/orders')
      .set('X-Database-Year', 'abc')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });
});
```

### 8.3 E2E test (Playwright / Cypress)

- User login → navigate đến Orders list → default năm hiện tại
- User mở Settings → chọn năm 2025 → danh sách orders reload → hiển thị badge "Xem dữ liệu 2025"
- User tạo order mới trong năm 2025 → order được lưu với `fiscal_year = 2025`
- User switch về năm 2026 → order vừa tạo không hiển thị

---

## 9. Performance

### 9.1 Index strategy

Mỗi bảng giao dịch cần ít nhất:
- Single index `fiscal_year` (đã có trong migration)
- Composite index cho query phổ biến: `(fiscal_year, branch_id)`, `(fiscal_year, status)` — C1 analyze EXPLAIN ANALYZE để quyết định

### 9.2 PostgreSQL Partition (khi data lớn)

Áp dụng khi bảng có > 1 triệu rows/năm (kiểm tra với `SELECT COUNT(*), EXTRACT(YEAR FROM created_at) FROM orders GROUP BY 2`):

```sql
-- Chuyển orders sang partitioned table
CREATE TABLE orders_partitioned (LIKE orders INCLUDING ALL)
PARTITION BY RANGE (fiscal_year);

CREATE TABLE orders_2024 PARTITION OF orders_partitioned
FOR VALUES FROM (2024) TO (2025);

CREATE TABLE orders_2025 PARTITION OF orders_partitioned
FOR VALUES FROM (2025) TO (2026);

CREATE TABLE orders_2026 PARTITION OF orders_partitioned
FOR VALUES FROM (2026) TO (2027);
```

Lợi ích: Query `WHERE fiscal_year = 2026` chỉ scan partition 2026, bỏ qua hoàn toàn data năm cũ.

**Note**: Migration sang partitioned table phức tạp, cần lên kế hoạch riêng. Chỉ thực hiện nếu query perf thực sự là bottleneck.

### 9.3 Query cache (optional)

Cache response theo `(user_id, fiscal_year, endpoint, query_params)` dùng Redis:

```typescript
// Trong interceptor hoặc service
const cacheKey = `orders:year=${fiscalYear}:branch=${branchId}:page=${page}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);
// ... query DB ...
await redis.setex(cacheKey, 300, JSON.stringify(result)); // TTL 5 phút
```

Invalidate cache khi có write trong cùng fiscal_year.

---

## 10. Migration path Sprint 4

| Week | Task | Owner | Status |
|---|---|---|---|
| Week 1 | Chạy migration SQL add `fiscal_year` column 14 bảng | C1 COMMERCE | TODO |
| Week 1 | Verify data backfill (`EXTRACT(YEAR FROM created_at)`) | C1 COMMERCE | TODO |
| Week 1 | Create index CONCURRENTLY trên 14 bảng | C1 COMMERCE | TODO |
| Week 2 | Implement `FiscalYearContext` (AsyncLocalStorage) | C1 COMMERCE | TODO |
| Week 2 | Implement `FiscalYearMiddleware` | C1 COMMERCE | TODO |
| Week 2 | Implement ORM integration (TypeORM Subscriber hoặc Prisma Extension) | C1 COMMERCE | TODO |
| Week 2 | Unit test middleware | C8 QA | TODO |
| Week 3 | Frontend Axios interceptor | C4 CORE | TODO |
| Week 3 | FiscalYearSelector UI component | C4 CORE | TODO |
| Week 3 | Integration test API | C8 QA | TODO |
| Week 4 | E2E test + UAT | C8 QA | TODO |
| Week 4 | Deploy staging → production | C6 PLATFORM | TODO |
| Week 4 | Monitor query performance post-deploy | C6 PLATFORM | TODO |

---

## 11. Rủi ro

| Rủi ro | Mức độ | Giải pháp |
|---|---|---|
| Data cũ có `fiscal_year = NULL` sau migration | CAO | Backfill ngay sau ADD COLUMN, verify COUNT trước release |
| Frontend quên set header | TRUNG BÌNH | Axios interceptor global bắt buộc; backend không crash (fallback năm hiện tại) |
| Year range cứng 2020-2030 | THẤP | Review và update config mỗi 2-3 năm; hoặc đổi thành `currentYear ± 5` |
| ALTER TABLE khóa production | CAO | Chạy maintenance window 22:00; dùng `CREATE INDEX CONCURRENTLY` |
| Cross-year lookup bị filter sai | TRUNG BÌNH | Expose `prismaRaw` / bypass hook cho admin endpoints |
| Cron job thiếu context | TRUNG BÌNH | Dùng `fiscalYearContext.run({ year })` wrapper cho mọi background task |
| Prisma `findUnique` bị inject fiscal_year sai | TRUNG BÌNH | Override riêng cho lookup-by-ID pattern trong Prisma Extension |
| Partition migration phức tạp nếu data lớn | THẤP | Defer sang Sprint 5-6, chỉ làm khi thực sự cần |

---

## 12. Open Questions (cần C1 trả lời trước Week 2)

- [ ] **ORM hiện tại là TypeORM hay Prisma?** Quyết định implement section 3.3 hay 3.4
- [ ] **Bảng giao dịch nào chưa được list trong section 4?** VD: loyalty_points, voucher_usages, store_credits, purchase_orders
- [ ] **Policy permission theo năm**: Ai được xem data năm cũ? Chỉ kế toán? Hay tất cả user có quyền orders:read?
- [ ] **Archive năm cũ**: Giữ trong `pos_db` (đơn giản, recommend) hay offload sang database riêng (phức tạp)?
- [ ] **Bảng có `fiscal_year` khác convention `created_at`**: VD hr_salary dùng `salary_month` hay `period_year` làm fiscal year basis?
- [ ] **Range 2020-2030**: Có hợp lý không? Hệ thống có data trước 2020 không?
- [ ] **Nominal fiscal year vs calendar year**: Wecha có dùng năm tài chính lệch lịch (VD: tháng 4 năm này đến tháng 3 năm sau) không? Nếu có, logic phức tạp hơn nhiều.

---

## 13. Owner & Responsibilities

| Role | Responsibility |
|---|---|
| **C1 COMMERCE** | Implement backend: middleware, context, ORM integration, migration SQL |
| **C4 CORE** | Frontend: Axios interceptor, FiscalYearSelector UI, localStorage management |
| **C6 PLATFORM** | Review spec, deploy infrastructure, monitor query performance, partitioning nếu cần |
| **C8 QA** | Test plan, unit/integration/E2E test, UAT sign-off |
| **C2 FINANCE** | UAT nghiệp vụ: verify báo cáo năm đúng, kế toán xác nhận logic tách năm |

**Target**: Sprint 4 Week 3 — merge to main
**Review deadline**: C1 trả lời Open Questions trước Sprint 4 Week 1 Day 3

---

## 14. Reference

- NestJS Middleware: https://docs.nestjs.com/middleware
- NestJS AsyncLocalStorage: https://docs.nestjs.com/recipes/async-local-storage
- Node.js `async_hooks` AsyncLocalStorage: https://nodejs.org/api/async_context.html
- TypeORM Event Subscribers: https://typeorm.io/listeners-and-subscribers
- Prisma Client Extensions: https://www.prisma.io/docs/orm/prisma-client/client-extensions
- PostgreSQL Declarative Partitioning: https://www.postgresql.org/docs/14/ddl-partitioning.html
- PostgreSQL `CREATE INDEX CONCURRENTLY`: https://www.postgresql.org/docs/14/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY
