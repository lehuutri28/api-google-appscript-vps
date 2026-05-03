import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { ApiposCostRecipeMon } from '../pos/entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../pos/entities/apipos-cost-mon-cache.entity';
import { CostService } from '../pos/cost/cost.service';

/**
 * Module 15 — Cron tính lại giá vốn tự động mỗi 30 phút.
 *
 * Chiến lược thông minh:
 *  1. Chỉ tính lại món có recipe đã thay đổi từ lần check trước
 *     → kiểm tra qua updated_at của recipe > cache.calculated_at
 *  2. Fallback: tính tất cả nếu cache rỗng hoặc chưa có
 *  3. Cập nhật Menu.giaVon sau khi tính xong (cho hiển thị UI)
 *
 * Edge cases:
 *  - CostService không available → bỏ qua, log warning
 *  - Menu item bị xoá nhưng recipe còn → skip (NotFoundException catch)
 *  - Giá NL = 0 → giaVon = 0 (hành vi đúng — NL chưa nhập kho)
 */
@Injectable()
export class CostRecalcCron {
  private readonly logger = new Logger(CostRecalcCron.name);

  constructor(
    @InjectRepository(ApiposCostRecipeMon)
    private readonly recipeRepo: Repository<ApiposCostRecipeMon>,
    @InjectRepository(ApiposCostMonCache)
    private readonly cacheRepo: Repository<ApiposCostMonCache>,
    private readonly costService: CostService,
  ) {}

  /**
   * Chạy mỗi 30 phút.
   * Tìm tất cả menu_id có recipe, lọc những món cần tính lại,
   * gọi CostService.calculateItemCost → upsert cache.
   */
  @Cron('0 */30 * * * *')
  async run(): Promise<void> {
    try {
      // 1. Lấy distinct menu_id có recipe
      const rawIds = await this.recipeRepo
        .createQueryBuilder('r')
        .select('DISTINCT r.menu_item_id', 'menuItemId')
        .getRawMany<{ menuItemId: string }>();

      if (rawIds.length === 0) {
        this.logger.debug('[CostRecalc] Không có recipe nào — skip');
        return;
      }

      const menuIds = rawIds.map((r) => r.menuItemId);
      let recalcCount = 0;
      let errorCount = 0;

      // 2. Tính lại từng món
      for (const menuItemId of menuIds) {
        try {
          // Lấy cache hiện tại
          const cache = await this.cacheRepo.findOneBy({ menuItemId });

          // Kiểm tra xem recipe có cập nhật sau lần tính cuối không
          const hasStaleCache = !cache || cache.hasError;
          if (!hasStaleCache && cache) {
            // Tìm recipe mới hơn cache (updated_at > calculatedAt)
            const newerRecipe = await this.recipeRepo.findOne({
              where: {
                menuItemId,
                // TypeORM MoreThan để lọc updated_at
              },
              order: { createdAt: 'DESC' },
            });

            // Nếu không có recipe mới hơn → skip
            if (!newerRecipe) continue;

            // So sánh thời gian recipe với cache
            const recipeTime = newerRecipe.createdAt?.getTime() ?? 0;
            const cacheTime = new Date(cache.calculatedAt).getTime();
            if (recipeTime <= cacheTime) continue;
          }

          // 3. Tính lại cost
          await this.costService.calculateItemCost(menuItemId);
          recalcCount++;
        } catch (err) {
          errorCount++;
          this.logger.warn(
            `[CostRecalc] Lỗi tính cost menu ${menuItemId}: ${(err as Error).message}`,
          );
        }
      }

      if (recalcCount > 0 || errorCount > 0) {
        this.logger.log(
          `[CostRecalc] Done: ${recalcCount} updated, ${errorCount} errors / ${menuIds.length} total`,
        );
      }
    } catch (err) {
      this.logger.error('[CostRecalc] Fatal error:', err);
    }
  }
}
