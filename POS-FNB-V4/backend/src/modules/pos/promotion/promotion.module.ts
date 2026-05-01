import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromotionController } from './promotion.controller';
import { PromotionService } from './promotion.service';
import { ApiposPosPromotions } from '../entities/apipos-pos-promotions.entity';
import { ApiposPosPromotionComboItems } from '../entities/apipos-pos-promotion-combo-items.entity';
import { ApiposPosPromotionGifts } from '../entities/apipos-pos-promotion-gifts.entity';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposPosPromotions,
      ApiposPosPromotionComboItems,
      ApiposPosPromotionGifts,
      ApiposPosOrders,
    ]),
  ],
  controllers: [PromotionController],
  providers: [PromotionService],
  exports: [PromotionService],
})
export class PromotionModule {}
