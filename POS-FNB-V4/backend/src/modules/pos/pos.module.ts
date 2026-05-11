import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiposPosCategories } from './entities/apipos-pos-categories.entity';
import { ApiposPosMenuItems } from './entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptions } from './entities/apipos-pos-menu-options.entity';
import { ApiposPosMenuOptionChoices } from './entities/apipos-pos-menu-option-choices.entity';
import { ApiposPosOrders } from './entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from './entities/apipos-pos-order-items.entity';
import { ApiposPosOrderItemOptions } from './entities/apipos-pos-order-item-options.entity';
import { ApiposPosPayments } from './entities/apipos-pos-payments.entity';
import { ApiposPosPromotions } from './entities/apipos-pos-promotions.entity';
import { ApiposPosPromotionComboItems } from './entities/apipos-pos-promotion-combo-items.entity';
import { ApiposPosPromotionGifts } from './entities/apipos-pos-promotion-gifts.entity';
import { ApiposPosCustomers } from './entities/apipos-pos-customers.entity';
import { ApiposInvNguyenLieu } from './entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from './entities/apipos-inv-btp.entity';
import { ApiposInvNhapKho } from './entities/apipos-inv-nhap-kho.entity';
import { ApiposInvXuatKho } from './entities/apipos-inv-xuat-kho.entity';
import { ApiposInvLogKho } from './entities/apipos-inv-log-kho.entity';
import { ApiposCostRecipeBtp } from './entities/apipos-cost-recipe-btp.entity';
import { ApiposCostRecipeMon } from './entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from './entities/apipos-cost-mon-cache.entity';
import { CostService } from './cost/cost.service';
import { CostController } from './cost/cost.controller';

// Sub-modules Sprint 3
import { OrderModule } from './order/order.module';
import { InventoryModule } from './inventory/inventory.module';
import { MenuModule } from './menu/menu.module';
import { PromotionModule } from './promotion/promotion.module';
import { PosCustomerModule } from './customer/pos-customer.module';

// Wave M-1 (10/5/2026)
import { ApiposPosStaff } from './entities/apipos-pos-staff.entity';
import { StaffModule } from './staff/staff.module';

// Wave M-2 (10/5/2026) — RBAC Matrix
import { ApiposPosPermission } from './entities/apipos-pos-permission.entity';
import { ApiposPosRolePermission } from './entities/apipos-pos-role-permission.entity';
import { ApiposPosUserOverride } from './entities/apipos-pos-user-override.entity';
import { PermissionsModule } from './permissions/permissions.module';

// Wave M-3 (10/5/2026) — Inventory Transfer 4 bước
import { ApiposInvTransfer } from './entities/apipos-inv-transfer.entity';
import { TransferModule } from './inventory/transfer/transfer.module';

// M-18.0 — POS Engine (logic CORE ẨN VPS, gọi từ Apps Script)
import { PosEngineModule } from './engine/pos-engine.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposPosCategories,
      ApiposPosMenuItems,
      ApiposPosMenuOptions,
      ApiposPosMenuOptionChoices,
      ApiposPosOrders,
      ApiposPosOrderItems,
      ApiposPosOrderItemOptions,
      ApiposPosPayments,
      ApiposPosPromotions,
      ApiposPosPromotionComboItems,
      ApiposPosPromotionGifts,
      ApiposPosCustomers,
      ApiposInvNguyenLieu,
      ApiposInvBtp,
      ApiposInvNhapKho,
      ApiposInvXuatKho,
      ApiposInvLogKho,
      ApiposCostRecipeBtp,
      ApiposCostRecipeMon,
      ApiposCostMonCache,
      ApiposPosStaff, // Wave M-1
      ApiposPosPermission, // Wave M-2
      ApiposPosRolePermission, // Wave M-2
      ApiposPosUserOverride, // Wave M-2
      ApiposInvTransfer, // Wave M-3
    ]),

    // Feature sub-modules Sprint 3
    OrderModule,
    InventoryModule,
    MenuModule,
    PromotionModule,
    PosCustomerModule,

    // Wave M-1, M-2, M-3
    StaffModule,
    PermissionsModule,
    TransferModule,

    // M-18.0
    PosEngineModule,
  ],
  controllers: [CostController],
  providers: [CostService],
  exports: [TypeOrmModule, CostService],
})
export class PosModule {}
