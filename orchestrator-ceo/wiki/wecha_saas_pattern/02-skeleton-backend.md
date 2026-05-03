# Wecha SaaS — Backend NestJS Skeleton

> Template cho CEO mới init backend app HRM/LMS/ERP từ POS-FNB v4.
> Cập nhật: 2026-05-03 | Version: 1.0

---

## Cấu trúc folder chuẩn

```
apps/api/
├── src/
│   ├── main.ts                    # bootstrap, port, global pipes
│   ├── app.module.ts              # root module, import tất cả
│   │
│   ├── modules/
│   │   ├── auth/                  # JWT auth (admin dashboard)
│   │   ├── license/               # LicenseKeyGuard + verify endpoint
│   │   ├── customer/              # Admin: CRUD customers
│   │   ├── customer-me/           # Customer tự xem thông tin của mình
│   │   ├── orders/                # Tạo order + QR + track status
│   │   ├── promo-codes/           # Mã KM: free/percent/amount
│   │   ├── vietqr/                # Sinh QR từ BIN+ACC+memo
│   │   ├── bank-webhooks/         # Nhận webhook Sepay + match order
│   │   ├── mailer/                # Email: cấp key, welcome, gia hạn
│   │   ├── notifications/         # Zalo OA notify
│   │   ├── cron/                  # Expire license, remind renew
│   │   │
│   │   └── [domain]/              # Module nghiệp vụ riêng từng app
│   │       ├── pos/               # FNB: menu, orders, inventory
│   │       ├── hrm/               # HRM: attendance, payroll, shift
│   │       ├── lms/               # LMS: courses, lessons, progress
│   │       └── erp/               # ERP: accounting, cost, report
│   │
│   ├── shared/
│   │   ├── guards/
│   │   │   ├── license-key.guard.ts   # @UseGuards(LicenseKeyGuard)
│   │   │   └── jwt-auth.guard.ts
│   │   ├── decorators/
│   │   │   ├── current-customer.decorator.ts  # @CurrentCustomer()
│   │   │   └── public.decorator.ts            # @Public() bỏ qua guard
│   │   ├── interceptors/
│   │   │   └── response-transform.interceptor.ts  # { success, data, meta }
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── pipes/
│   │   │   └── validation.pipe.ts
│   │   └── utils/
│   │       ├── hmac.util.ts       # verify HMAC từ Apps Script
│   │       └── date.util.ts
│   │
│   └── config/
│       ├── database.config.ts
│       ├── jwt.config.ts
│       └── env.validation.ts
│
├── migrations/
│   ├── 0001-init-license-tables.ts
│   ├── 0002-init-orders-tables.ts
│   └── 000N-[domain]-tables.ts
│
├── .env.example
├── package.json
├── tsconfig.json
└── nest-cli.json
```

---

## Module list và trách nhiệm

### Modules platform (giống nhau mọi app)

| Module | Route prefix | Trách nhiệm |
|--------|-------------|-------------|
| `auth` | `/v1/auth` | Login admin dashboard, JWT |
| `license` | `/v1/license` | Verify key, check expiry, bind sheet |
| `customer` | `/v1/admin/customers` | Admin quản lý khách hàng |
| `customer-me` | `/v1/me` | Khách xem key của mình |
| `orders` | `/v1/public/orders` + `/v1/admin/orders` | Tạo order, track status |
| `promo-codes` | `/v1/public/promo-codes/validate` | Validate + apply mã KM |
| `vietqr` | internal | Sinh QR payload (không expose) |
| `bank-webhooks` | `/v1/webhook/bank` | Nhận Sepay, match, cấp key |
| `mailer` | internal | Template email, gửi qua SMTP |
| `notifications` | internal | Zalo OA via Zalo API |
| `cron` | internal | Check license expire hằng ngày |

### Module domain (đổi theo từng app)

**POS-FNB:** menu, inventory, orders-pos, branches, loyalty, reporting

**HRM:** employees, shifts, attendance, payroll, leave-requests

**LMS:** courses, lessons, enrollments, progress, certificates

**ERP:** accounts, journal-entries, cost-centers, reports, tax-declarations

---

## LicenseKeyGuard — cơ chế hoạt động

```typescript
// src/shared/guards/license-key.guard.ts — SKELETON (không phải code thật)

@Injectable()
export class LicenseKeyGuard implements CanActivate {
  constructor(
    @InjectRepository(LicenseKey) private repo: Repository<LicenseKey>,
    private cache: CacheService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // 1. Lấy key từ header X-License-Key
    const key = request.headers['x-license-key'];
    if (!key) throw new UnauthorizedException('Missing license key');

    // 2. Check cache trước (TTL 5 phút) — tránh DB hit mỗi request
    const cached = await this.cache.get(`license:${key}`);
    if (cached) {
      request.customer = cached;
      return true;
    }

    // 3. Query DB
    const license = await this.repo.findOne({
      where: { key, status: 'active' },
      relations: ['customer'],
    });

    // 4. Check expiry (null = lifetime)
    if (!license) throw new UnauthorizedException('Invalid license key');
    if (license.expires_at && license.expires_at < new Date()) {
      throw new UnauthorizedException('License expired');
    }

    // 5. Verify HMAC signature nếu body có data
    const hmacHeader = request.headers['x-hmac-signature'];
    if (hmacHeader) {
      const valid = verifyHmac(request.body, hmacHeader, license.hmac_secret);
      if (!valid) throw new UnauthorizedException('Invalid HMAC signature');
    }

    // 6. Cache kết quả + attach vào request
    await this.cache.set(`license:${key}`, license.customer, 300);
    request.customer = license.customer;
    return true;
  }
}
```

**Sử dụng:**
```typescript
// Controller bình thường — guard apply toàn module
@UseGuards(LicenseKeyGuard)
@Controller('v1/pos')
export class PosController {}

// Lấy customer trong handler
@Get('menu')
getMenu(@CurrentCustomer() customer: CustomerEntity) {
  return this.menuService.findAll(customer.id);
}

// Route public — bỏ qua guard
@Public()
@Post('v1/public/orders')
createOrder(@Body() dto: CreateOrderDto) {}
```

---

## DTO convention — tiếng Anh / tiếng Việt alias

Học từ bug E2E ngày 3/5: Apps Script gửi key tiếng Việt, Backend expect camelCase.

**Nguyên tắc:**
- DTO property: camelCase English
- TypeORM column: snake_case English
- Không dùng tiếng Việt làm field name trong DTO

```typescript
// ĐÚNG
export class CreateOrderDto {
  @IsString()
  shopName: string;       // camelCase

  @IsEmail()
  email: string;

  @IsEnum(['trial', '6m', '1y', 'lifetime'])
  planCode: string;

  @IsOptional()
  @IsString()
  promoCode?: string;
}

// SAI — không làm thế này
export class CreateOrderDto {
  ten_quan: string;       // snake_case trong DTO
  tenQuan: string;        // tiếng Việt
}
```

**TypeORM Entity convention:**
```typescript
@Entity('apipos_licenses')   // table: snake_case với prefix app
export class LicenseKeyEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'license_key', unique: true })  // column snake_case
  licenseKey: string;                              // property camelCase

  @Column({ name: 'expires_at', nullable: true })
  expiresAt: Date | null;

  @Column({ name: 'plan_code' })
  planCode: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
```

---

## Migration init schema

```typescript
// migrations/0001-init-license-tables.ts — TEMPLATE

export class InitLicenseTables0001 implements MigrationInterface {
  // Đổi prefix theo app: apipos_ / apihrm_ / apilms_ / apierp_
  private prefix = 'apipos_';

  async up(queryRunner: QueryRunner): Promise<void> {
    // customers table
    await queryRunner.query(`
      CREATE TABLE ${this.prefix}customers (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email       VARCHAR(255) UNIQUE NOT NULL,
        phone       VARCHAR(20),
        full_name   VARCHAR(255) NOT NULL,
        shop_name   VARCHAR(255),
        status      VARCHAR(20) DEFAULT 'active',
        created_at  TIMESTAMPTZ DEFAULT NOW(),
        updated_at  TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // license_keys table
    await queryRunner.query(`
      CREATE TABLE ${this.prefix}license_keys (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_id  UUID REFERENCES ${this.prefix}customers(id),
        license_key  VARCHAR(30) UNIQUE NOT NULL,
        plan_code    VARCHAR(20) NOT NULL,
        status       VARCHAR(20) DEFAULT 'active',
        hmac_secret  VARCHAR(64) NOT NULL,
        sheet_ids    TEXT[],
        expires_at   TIMESTAMPTZ,
        activated_at TIMESTAMPTZ,
        created_at   TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // orders table
    await queryRunner.query(`
      CREATE TABLE ${this.prefix}orders (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_token  VARCHAR(32) UNIQUE NOT NULL,
        customer_id  UUID REFERENCES ${this.prefix}customers(id),
        plan_code    VARCHAR(20) NOT NULL,
        amount       BIGINT NOT NULL,
        promo_code   VARCHAR(50),
        status       VARCHAR(20) DEFAULT 'pending',
        qr_content   TEXT,
        paid_at      TIMESTAMPTZ,
        created_at   TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    // bank_transactions table
    await queryRunner.query(`
      CREATE TABLE ${this.prefix}bank_transactions (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        external_id  VARCHAR(100) UNIQUE NOT NULL,
        order_id     UUID REFERENCES ${this.prefix}orders(id),
        amount       BIGINT NOT NULL,
        memo         VARCHAR(255),
        bank_code    VARCHAR(20),
        received_at  TIMESTAMPTZ NOT NULL,
        created_at   TIMESTAMPTZ DEFAULT NOW()
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS ${this.prefix}bank_transactions`);
    await queryRunner.query(`DROP TABLE IF EXISTS ${this.prefix}orders`);
    await queryRunner.query(`DROP TABLE IF EXISTS ${this.prefix}license_keys`);
    await queryRunner.query(`DROP TABLE IF EXISTS ${this.prefix}customers`);
  }
}
```

---

## ENV keys chuẩn

File `.env.example` phải có đủ các key này:

```bash
# ── DATABASE ──────────────────────────────────────────
DATABASE_URL=postgresql://USER:PASS@localhost:5432/phache_pos_db
# Đổi: pos_db → hrm_db / lms_db / erp_db theo app

# ── APP ───────────────────────────────────────────────
PORT=3110
NODE_ENV=production
APP_NAME=wecha-pos

# ── JWT (admin dashboard) ─────────────────────────────
JWT_SECRET=<generate với openssl rand -hex 32>
JWT_EXPIRES_IN=7d

# ── SMTP (email cấp key) ──────────────────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@wecha.vn
SMTP_PASS=<app password, không phải gmail password>
SMTP_FROM="Wecha License <noreply@wecha.vn>"

# ── BANK / VIETQR ─────────────────────────────────────
BANK_BIN=970436
BANK_ACCOUNT_NUMBER=<số tài khoản>
BANK_ACCOUNT_NAME=CONG TY WECHA
BANK_ACCOUNT_SHORT=WECHA

# ── SEPAY WEBHOOK ─────────────────────────────────────
SEPAY_WEBHOOK_SECRET=<lấy từ dashboard Sepay>

# ── ZALO OA ───────────────────────────────────────────
ZALO_OA_ACCESS_TOKEN=<lấy từ Zalo Developer>
ZALO_OA_ID=<OA ID>

# ── TELEGRAM (alert ops) ──────────────────────────────
TELEGRAM_BOT_TOKEN=<bot token>
TELEGRAM_CHAT_ID=<chat ID ops team>

# ── HMAC (Apps Script signing) ────────────────────────
HMAC_ALGORITHM=sha256
# secret lưu per-license trong DB, không dùng ENV chung
```

**Quy tắc secret:**
- KHÔNG paste ENV value vào chat (memory rule: `feedback_no_password_in_chat.md`)
- PHẢI dùng `read -s VAR` khi nhập tay trên terminal
- Rotate ngay nếu đã lỡ paste

---

## Pre-commit + test convention

```json
// package.json scripts
{
  "scripts": {
    "build": "nest build",
    "test": "jest --coverage --coverageThreshold='{\"global\":{\"lines\":80}}'",
    "test:e2e": "jest --config jest-e2e.json",
    "lint": "eslint src --ext .ts --fix",
    "typecheck": "tsc --noEmit",
    "pre-deploy": "pnpm typecheck && pnpm lint && pnpm build && pnpm test"
  }
}
```

Coverage threshold tối thiểu 80% lines. Không merge nếu test fail.

---

## Response format chuẩn

Mọi API trả về cùng format:

```json
// Success
{ "success": true, "data": { ... }, "meta": { "timestamp": "..." } }

// Error
{ "success": false, "code": "LICENSE_EXPIRED", "message": "License đã hết hạn" }

// List
{ "success": true, "data": [...], "meta": { "total": 100, "page": 1, "limit": 20 } }
```

`ResponseTransformInterceptor` tự wrap response. Controller chỉ return data thuần.
