import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';
import { ApiposPosCategories } from '../entities/apipos-pos-categories.entity';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptions } from '../entities/apipos-pos-menu-options.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../entities/apipos-cost-mon-cache.entity';
import { ApiposPosMenuBranchPrices } from '../entities/apipos-pos-menu-branch-prices.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposPosCategories,
      ApiposPosMenuItems,
      ApiposPosMenuOptions,
      ApiposPosMenuOptionChoices,
      ApiposCostRecipeMon,
      ApiposCostMonCache,
      ApiposPosMenuBranchPrices,
    ]),
  ],
  controllers: [MenuController],
  providers: [MenuService],
  exports: [MenuService],
})
export class MenuModule {}
