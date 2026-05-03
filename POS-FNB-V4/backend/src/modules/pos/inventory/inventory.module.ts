import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvNhapKho } from '../entities/apipos-inv-nhap-kho.entity';
import { ApiposInvXuatKho } from '../entities/apipos-inv-xuat-kho.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { ApiposFinanceThuChi } from '../../finance/entities/apipos-finance-thuchi.entity';
import { ApiposCostRecipeBtp } from '../entities/apipos-cost-recipe-btp.entity';
import { ApiposLicKeys } from '../../license/entities/apipos-lic-keys.entity';
import { LicenseKeyGuard } from '../../../common/guards/license-key.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposInvNguyenLieu,
      ApiposInvBtp,
      ApiposInvNhapKho,
      ApiposInvXuatKho,
      ApiposInvLogKho,
      ApiposFinanceThuChi,
      ApiposCostRecipeBtp,
      // Cần để LicenseKeyGuard inject repository
      ApiposLicKeys,
    ]),
  ],
  controllers: [InventoryController],
  providers: [InventoryService, LicenseKeyGuard],
  exports: [InventoryService],
})
export class InventoryModule {}
