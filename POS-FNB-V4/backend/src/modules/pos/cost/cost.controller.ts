import { Controller, Get, Param, Post } from '@nestjs/common';
import { CostService } from './cost.service';

@Controller('v1/pos')
export class CostController {
  constructor(private readonly costService: CostService) {}

  /**
   * Trả cost breakdown tree cho 1 món (real-time, không qua cache).
   */
  @Get('menu/:id/cost')
  async getMenuCost(@Param('id') id: string) {
    await this.costService.assertMenuExists(id);
    const result = await this.costService.calculateItemCost(id);
    return {
      menu_item_id: id,
      cost_per_cup: result.costPerCup.toString(),
      breakdown: result.breakdown,
      has_error: result.hasError,
      error_msg: result.errorMsg ?? null,
    };
  }

  /**
   * Admin: tính lại tất cả cost. Dùng khi giá NL đổi.
   */
  @Post('cost/recalculate-all')
  async recalcAll() {
    const r = await this.costService.updateAllCosts();
    return {
      success: true,
      ...r,
    };
  }

  @Get('cost/cache-status')
  async cacheStatus() {
    return this.costService.getCacheStatus();
  }
}
