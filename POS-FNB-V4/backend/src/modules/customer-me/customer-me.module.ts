import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerMeController } from './customer-me.controller';
import { CustomerMeService } from './customer-me.service';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { ApiposTaxIndustryGroups } from '../tax/entities/apipos-tax-industry-groups.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';

/**
 * CustomerMeModule — Wizard onboarding endpoints
 *
 * Cần import ApiposLicKeys để LicenseKeyGuard có repository inject.
 * Cần import ApiposTaxIndustryGroups để validate industry_code.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposCustomers,
      ApiposTaxIndustryGroups,
      ApiposLicKeys,
    ]),
  ],
  controllers: [CustomerMeController],
  providers: [CustomerMeService, LicenseKeyGuard],
})
export class CustomerMeModule {}
