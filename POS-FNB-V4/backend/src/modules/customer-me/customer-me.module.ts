import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerMeController } from './customer-me.controller';
import { CustomerMeService } from './customer-me.service';
import { CustomerMeFinanceController } from './customer-me-finance.controller';
import { CustomerMeFinanceService } from './customer-me-finance.service';
import { CustomerMePromotionController } from './customer-me-promotion.controller';
import { CustomerMePromotionService } from './customer-me-promotion.service';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { ApiposTaxIndustryGroups } from '../tax/entities/apipos-tax-industry-groups.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';
import { ApiposFinanceCategories } from '../finance/entities/apipos-finance-categories.entity';
import { ApiposFinanceWallets } from '../finance/entities/apipos-finance-wallets.entity';
import { ApiposPosPromotions } from '../pos/entities/apipos-pos-promotions.entity';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';

/**
 * CustomerMeModule — Wizard onboarding + thu chi + KM endpoints cho chủ quán.
 *
 * Tất cả endpoint dùng X-License-Key (không cần admin JWT).
 * Cần import các entity để LicenseKeyGuard và service có repository inject.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposCustomers,
      ApiposTaxIndustryGroups,
      ApiposLicKeys,
      ApiposFinanceThuChi,
      ApiposFinanceCategories,
      ApiposFinanceWallets,
      ApiposPosPromotions,
    ]),
  ],
  controllers: [
    CustomerMeController,
    CustomerMeFinanceController,
    CustomerMePromotionController,
  ],
  providers: [
    CustomerMeService,
    CustomerMeFinanceService,
    CustomerMePromotionService,
    LicenseKeyGuard,
  ],
})
export class CustomerMeModule {}
