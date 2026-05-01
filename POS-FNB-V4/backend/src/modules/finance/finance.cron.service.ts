import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { FinanceService } from './finance.service';

/**
 * Cron job tài chính — chạy theo lịch cố định.
 *
 * @nestjs/schedule sẽ được khởi động từ ScheduleModule.forRoot() trong AppModule.
 */
@Injectable()
export class FinanceCronService {
  private readonly logger = new Logger(FinanceCronService.name);

  constructor(private readonly financeService: FinanceService) {}

  /**
   * Cron daily 01:00 — tính khấu hao TSCĐ.
   * Tạo phiếu chi category=KHAU_HAO_TSCD cho mỗi TSCĐ đang dùng.
   * Idempotent: skip nếu đã tạo phiếu hôm nay cho TSCĐ đó.
   */
  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async handleKhauHaoDaily(): Promise<void> {
    this.logger.log('Bắt đầu cron khấu hao TSCĐ daily...');
    try {
      const result = await this.financeService.runKhauHaoDaily();
      this.logger.log(`Khấu hao hoàn thành: processed=${result.processed}, skipped=${result.skipped}`);
    } catch (err) {
      this.logger.error(`Cron khấu hao lỗi: ${(err as Error).message}`, (err as Error).stack);
    }
  }
}
