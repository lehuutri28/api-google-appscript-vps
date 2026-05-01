import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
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

@Module({
  imports: [
    // Config toàn cục — đọc từ .env
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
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
        ssl:
          config.get<string>('NODE_ENV') === 'production'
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
  ],
})
export class AppModule {}
