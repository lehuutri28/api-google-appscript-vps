import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, LessThan } from 'typeorm';
import { ApiposInvNguyenLieu } from '../pos/entities/apipos-inv-nguyen-lieu.entity';
import { ZaloOaSendService } from '../notifications/zalo-oa-send.service';
import { TelegramService } from '../notifications/telegram.service';

/**
 * LowStockAlertCron — Module 9B
 * Chạy 20:00 hàng ngày. Quét NVL tồn < tonToiThieu.
 * Dedup: 1 lần/ngày/branch.
 */
@Injectable()
export class LowStockAlertCron {
  private readonly logger = new Logger(LowStockAlertCron.name);

  constructor(
    @InjectRepository(ApiposInvNguyenLieu)
    private readonly nlRepo: Repository<ApiposInvNguyenLieu>,
    private readonly dataSource: DataSource,
    private readonly zaloOaSendService: ZaloOaSendService,
    private readonly telegramService: TelegramService,
  ) {}

  @Cron('0 20 * * *', { timeZone: 'Asia/Ho_Chi_Minh' })
  async runLowStockAlert(): Promise<void> {
    this.logger.log('[LowStockAlert] Bắt đầu quét tồn kho thấp...');

    try {
      const now = new Date();
      const todayStr = now.toLocaleDateString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        year: 'numeric', month: '2-digit', day: '2-digit',
      }).split('/').reverse().join('-');

      // Lấy danh sách branches
      const branches = (await this.dataSource.query(
        `SELECT id, ten_chi_nhanh FROM apipos_branches WHERE is_active = true`,
      )) as any[];

      for (const branch of branches) {
        try {
          const dedupKey = `LOW_STOCK_${todayStr}_${branch.id}`;

          const isDup = await this.zaloOaSendService.isDuplicate(null, dedupKey, 24);
          if (isDup) continue;

          // NVL tồn < tonToiThieu (branch filter dựa trên thiết lập kho — simplified query)
          const lowStockItems = await this.nlRepo.find({
            where: { isActive: true },
          });
          const alerts = lowStockItems.filter(nl => nl.tonKho < nl.tonToiThieu && nl.tonToiThieu > 0);

          if (alerts.length === 0) continue;

          const danhSach = alerts
            .slice(0, 10)
            .map(nl => `• ${nl.ten}: ${nl.tonKho} ${nl.don_vi} (ngưỡng: ${nl.tonToiThieu})`)
            .join('\n');

          const text = `*Cảnh báo Tồn kho*\nChi nhánh: ${branch.ten_chi_nhanh}\nNgày: ${todayStr}\n${alerts.length} nguyên liệu dưới ngưỡng:\n${danhSach}`;

          // Telegram
          await this.telegramService.send(text);

          // Zalo OA
          const cfg = await this.zaloOaSendService.getConfig();
          const ownerZaloId = await this.zaloOaSendService.getOwnerZaloId(branch.id);
          if (ownerZaloId && cfg.templateLowStock) {
            await this.zaloOaSendService.sendOaMessage(
              ownerZaloId,
              cfg.templateLowStock,
              {
                chi_nhanh: branch.ten_chi_nhanh,
                so_nl: String(alerts.length),
                danh_sach: danhSach.substring(0, 200),
              },
            );
          }

          await this.zaloOaSendService.writeLog({
            customerId: null,
            branchId: branch.id,
            loai: 'LOW_STOCK',
            dedupKey,
            sentTo: ownerZaloId ? 'both' : 'telegram',
            payload: { so_nl: alerts.length, items: alerts.slice(0, 5).map(n => n.id) },
          });

        } catch (branchErr) {
          this.logger.error(`[LowStockAlert] Lỗi branch ${branch.id}:`, branchErr);
        }
      }

      this.logger.log('[LowStockAlert] Xong');
    } catch (err) {
      this.logger.error('[LowStockAlert] Lỗi toàn cục:', err);
    }
  }
}
