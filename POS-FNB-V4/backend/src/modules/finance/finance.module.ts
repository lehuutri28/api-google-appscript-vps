import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ApiposFinanceCategories } from './entities/apipos-finance-categories.entity';
import { ApiposFinanceThuChi } from './entities/apipos-finance-thuchi.entity';
import { ApiposFinanceWallets } from './entities/apipos-finance-wallets.entity';
import { ApiposFinanceAssets } from './entities/apipos-finance-assets.entity';
import { FinanceService } from './finance.service';
import { FinanceController } from './finance.controller';
import { FinanceCronService } from './finance.cron.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposFinanceCategories,
      ApiposFinanceThuChi,
      ApiposFinanceWallets,
      ApiposFinanceAssets,
    ]),
    // JwtModule cần thiết cho AdminJwtGuard (Sprint 5 worker forgot)
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        secret: cfg.get<string>('ADMIN_JWT_SECRET') || cfg.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: cfg.get<string>('JWT_EXPIRES_IN') || '15m' },
      }),
    }),
  ],
  providers: [FinanceService, FinanceCronService],
  controllers: [FinanceController],
  exports: [FinanceService, TypeOrmModule],
})
export class FinanceModule {}
