import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelegramService } from './telegram.service';
import { NotificationsService } from './notifications.service';
import { ZaloOaSendService } from './zalo-oa-send.service';
import { BigOrderAlertService } from './big-order-alert.service';
import { ApiposZaloOaConfig } from './zalo-oa.entity';
import { ApiposCanhBaoLog } from './canh-bao-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposZaloOaConfig, ApiposCanhBaoLog]),
  ],
  providers: [
    TelegramService,
    NotificationsService,
    ZaloOaSendService,
    BigOrderAlertService,
  ],
  exports: [NotificationsService, ZaloOaSendService, BigOrderAlertService, TelegramService],
})
export class NotificationsModule {}
