import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { SepayPollService } from '../bank-webhooks/sepay-poll.service';

/**
 * Cron mỗi 10 phút — poll Sepay API để xử lý giao dịch bị miss webhook.
 * Skip nếu SEPAY_API_KEY chưa configure.
 */
@Injectable()
export class SepayPollBackupCron {
  private readonly logger = new Logger(SepayPollBackupCron.name);

  constructor(
    private readonly config: ConfigService,
    private readonly sepayPollService: SepayPollService,
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES)
  async run(): Promise<void> {
    const apiKey = this.config.get<string>('SEPAY_API_KEY', '');
    if (!apiKey) {
      // Skip silently — chưa config Sepay
      return;
    }

    this.logger.debug('[SepayPollBackup] Starting poll...');
    try {
      await this.sepayPollService.pollRecentTransactions();
    } catch (err) {
      // Không crash cron loop
      this.logger.error('[SepayPollBackup] Poll error:', err);
    }
  }
}
