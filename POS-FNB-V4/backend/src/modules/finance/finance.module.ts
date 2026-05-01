import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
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
  ],
  providers: [FinanceService, FinanceCronService],
  controllers: [FinanceController],
  exports: [FinanceService, TypeOrmModule],
})
export class FinanceModule {}
