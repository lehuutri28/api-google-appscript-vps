import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaxController } from './tax.controller';
import { TaxService } from './tax.service';
import { IndustryGroupsPublicController } from './industry-groups.public.controller';
import { ApiposTaxIndustryGroups } from './entities/apipos-tax-industry-groups.entity';
import { ApiposTaxConfig } from './entities/apipos-tax-config.entity';
import { ApiposTaxThresholds } from './entities/apipos-tax-thresholds.entity';
import { ApiposTaxCalcHistory } from './entities/apipos-tax-calc-history.entity';
import { ApiposTaxAlerts } from './entities/apipos-tax-alerts.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposTaxIndustryGroups,
      ApiposTaxConfig,
      ApiposTaxThresholds,
      ApiposTaxCalcHistory,
      ApiposTaxAlerts,
    ]),
  ],
  controllers: [TaxController, IndustryGroupsPublicController],
  providers: [TaxService],
  exports: [TypeOrmModule, TaxService],
})
export class TaxModule {}
