import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosOrderItemOptions } from '../entities/apipos-pos-order-item-options.entity';
import { ApiposPosPayments } from '../entities/apipos-pos-payments.entity';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposFinanceThuChi } from '../../finance/entities/apipos-finance-thuchi.entity';
import { ApiposEvents } from '../../events/entities/apipos-events.entity';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvXuatKho } from '../entities/apipos-inv-xuat-kho.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { ApiposPosCustomers } from '../entities/apipos-pos-customers.entity';
import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { PromotionModule } from '../promotion/promotion.module';
import { BomService } from './bom.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposPosOrders,
      ApiposPosOrderItems,
      ApiposPosOrderItemOptions,
      ApiposPosPayments,
      ApiposPosMenuItems,
      ApiposPosMenuOptionChoices,
      ApiposFinanceThuChi,
      ApiposEvents,
      ApiposInvNguyenLieu,
      ApiposInvBtp,
      ApiposInvXuatKho,
      ApiposInvLogKho,
      ApiposPosCustomers,
      ApiposCostRecipeMon,
    ]),
    PromotionModule,
  ],
  controllers: [OrderController],
  providers: [OrderService, BomService],
  exports: [OrderService],
})
export class OrderModule {}
