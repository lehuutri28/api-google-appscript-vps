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
// Module 8: Tax Export — warning-level + monthly Excel
import { TaxExportService } from './tax-export.service';
import { TaxExportController } from './tax-export.controller';
import { ApiposPosOrders } from '../pos/entities/apipos-pos-orders.entity';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposTaxIndustryGroups,
      ApiposTaxConfig,
      ApiposTaxThresholds,
      ApiposTaxCalcHistory,
      ApiposTaxAlerts,
      // Module 8
      ApiposPosOrders,
      ApiposFinanceThuChi,
      ApiposLicKeys,
    ]),
  ],
  controllers: [TaxController, IndustryGroupsPublicController, TaxExportController],
  providers: [TaxService, TaxExportService],
  exports: [TypeOrmModule, TaxService, TaxExportService],
})
export class TaxModule {}
