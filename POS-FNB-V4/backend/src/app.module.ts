import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { validateEnv } from './config/env.validation';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { LicenseModule } from './modules/license/license.module';
import { CustomerModule } from './modules/customer/customer.module';
import { AdminModule } from './modules/admin/admin.module';
import { TaxModule } from './modules/tax/tax.module';
import { FinanceModule } from './modules/finance/finance.module';
import { PosModule } from './modules/pos/pos.module';
import { EventsModule } from './modules/events/events.module';
import { HealthModule } from './modules/health/health.module';
import { ErpModule } from './modules/erp/erp.module';
import { CommonServicesModule } from './common/services/common-services.module';
import { MetricsModule } from './common/metrics/metrics.module';
// Auto-PosKey flow — Batch 2 modules (2/5/2026)
import { OrdersModule } from './modules/orders/orders.module';
import { PromoCodesModule } from './modules/promo-codes/promo-codes.module';
import { VietqrModule } from './modules/vietqr/vietqr.module';
import { AuditModule } from './common/audit/audit.module';
// Auto-PosKey flow — Batch 3 modules: webhook bank, mailer, notifications, cron (2/5/2026)
import { BankWebhooksModule } from './modules/bank-webhooks/bank-webhooks.module';
import { MailerModule } from './modules/mailer/mailer.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CronModule } from './modules/cron/cron.module';
// Wizard Onboarding flow — Batch 4 modules (2/5/2026)
import { CustomerMeModule } from './modules/customer-me/customer-me.module';
import { BranchesModule } from './modules/branches/branches.module';
// Modules 10-15 — Staff RBAC, Print Bill, Branch Settings, GiaBanCN, Transfer, CostCron (2/5/2026)
import { StaffModule } from './modules/staff/staff.module';
import { TransferModule } from './modules/pos/transfer/transfer.module';

@Module({
  imports: [
    // Config toàn cục — đọc từ .env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
      // Validate env khi boot — optional keys (SEPAY, SMTP, etc.) vẫn cho pass
      validate: validateEnv,
    }),

    // TypeORM — connect PostgreSQL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        database: config.get<string>('DB_NAME', 'phache_pos_db'),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASS'),
        // Tự load entities qua autoLoadEntities — không cần liệt kê thủ công
        autoLoadEntities: true,
        // synchronize=false — dùng migrations thay vì auto-sync để tránh mất data production
        synchronize: false,
        logging: config.get<string>('NODE_ENV') === 'development',
        // SSL: chỉ bật khi DB remote (không phải localhost) VÀ env DB_SSL=true
        // DB localhost thường KHÔNG có SSL — Postgres self-hosted không enable mặc định
        ssl:
          config.get<string>('DB_SSL') === 'true'
            ? { rejectUnauthorized: false }
            : false,
      }),
      inject: [ConfigService],
    }),

    // Rate limiting — 100 request/60s mặc định
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('THROTTLE_TTL', 60),
          limit: config.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
      inject: [ConfigService],
    }),

    // Cron jobs (Finance khấu hao + Events outbox worker)
    ScheduleModule.forRoot(),

    // Common services dùng chung (NonceService Redis)
    CommonServicesModule,

    // Feature modules
    AuthModule,
    LicenseModule,
    CustomerModule,
    AdminModule,
    TaxModule,
    FinanceModule,
    PosModule,
    EventsModule,
    ErpModule,
    HealthModule,
    MetricsModule,

    // Auto-PosKey flow — Batch 2 modules
    AuditModule,        // global — AuditService available app-wide
    OrdersModule,       // public + admin orders endpoints + cron cancel-pending
    PromoCodesModule,   // admin promo-codes CRUD
    VietqrModule,       // helper service (no controller)

    // Auto-PosKey flow — Batch 3 modules
    // NOTE: LicenseModule phải đứng trước BankWebhooksModule để provide LICENSE_ISSUER
    BankWebhooksModule, // POST /v1/webhooks/bank/sepay + casso (501 placeholder)
    MailerModule,       // SMTP gửi email key, nhắc gia hạn, xác nhận order
    NotificationsModule, // Telegram alert cho admin
    CronModule,         // 4 cron: cancel-expired-orders, mark-keys-expired, sepay-poll-backup, expiry-reminder

    // Wizard Onboarding flow — Batch 4 modules (2/5/2026)
    CustomerMeModule,   // PATCH /v1/customers/me + PATCH /v1/customers/me/industry
    BranchesModule,     // GET+POST /v1/admin/branches + GET/PATCH /:id/settings (Module 12)

    // Sprint 5 Modules 10, 14 (2/5/2026)
    StaffModule,        // Module 10: GET+POST+PATCH+DELETE /v1/admin/staff (LicenseKeyGuard)
    TransferModule,     // Module 14: GET+POST /v1/pos/inventory/transfer (LicenseKeyGuard)
    // Module 11 (PrintBill): endpoint GET /pos/orders/:id/print trong OrderModule
    // Module 13 (GiaBanCN): endpoint GET/PATCH /pos/menu/:id/branch-prices trong MenuModule
    // Module 15 (CostRecalc Cron): CostRecalcCron — đăng ký riêng trong CronModule sau
  ],
})
export class AppModule {}
