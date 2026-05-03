import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransferController } from './transfer.controller';
import { TransferService } from './transfer.service';
import { ApiposInvTransfer } from '../entities/apipos-inv-transfer.entity';
import { ApiposInvTransferItems } from '../entities/apipos-inv-transfer-items.entity';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { ApiposLicKeys } from '../../license/entities/apipos-lic-keys.entity';
import { LicenseKeyGuard } from '../../../common/guards/license-key.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposInvTransfer,
      ApiposInvTransferItems,
      ApiposInvNguyenLieu,
      ApiposInvBtp,
      ApiposInvLogKho,
      ApiposLicKeys,
    ]),
  ],
  controllers: [TransferController],
  providers: [TransferService, LicenseKeyGuard],
  exports: [TransferService],
})
export class TransferModule {}
