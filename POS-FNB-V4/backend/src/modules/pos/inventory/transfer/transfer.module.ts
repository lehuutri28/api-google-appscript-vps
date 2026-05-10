import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { TransferController } from './transfer.controller';
import { TransferService } from './transfer.service';
import { ApiposInvTransfer } from '../../entities/apipos-inv-transfer.entity';
import { CommonServicesModule } from '../../../../common/services/common-services.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposInvTransfer]),
    ConfigModule,
    CommonServicesModule, // NonceService cho HmacGuard
  ],
  controllers: [TransferController],
  providers: [TransferService],
  exports: [TransferService],
})
export class TransferModule {}
