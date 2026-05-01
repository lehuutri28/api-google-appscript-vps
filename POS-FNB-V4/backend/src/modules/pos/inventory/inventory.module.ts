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
    ]),
  ],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
