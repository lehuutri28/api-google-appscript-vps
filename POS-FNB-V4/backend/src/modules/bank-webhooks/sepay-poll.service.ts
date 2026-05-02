import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SepayService } from './sepay.service';
import { SepayWebhookDto } from './dto/sepay-webhook.dto';

/**
 * Cron backup: poll Sepay API lấy giao dịch mới nhất để xử lý
 * khi webhook miss (network down, restart, v.v.).
 *
 * last_processed_id lưu in-memory. Nếu restart server sẽ poll lại
 * từ đầu nhưng handleWebhook idempotent nên safe.
 *
 * TODO nâng cấp v2: lưu last_processed_id vào Redis hoặc bảng config.
 */
@Injectable()
export class SepayPollService {
  private readonly logger = new Logger(SepayPollService.name);
  private lastProcessedId = 0;

  constructor(
    private readonly config: ConfigService,
    private readonly sepayService: SepayService,
  ) {}

  /**
   * Poll giao dịch mới từ Sepay API, xử lý qua handleWebhook.
   * Được gọi bởi cron mỗi 10 phút và có thể gọi tay khi debug.
   */
  async pollRecentTransactions(): Promise<void> {
    const apiKey = this.config.get<string>('SEPAY_API_KEY', '');
    if (!apiKey) {
      this.logger.debug(
        '[SepayPoll] SEPAY_API_KEY not set — skipping poll',
      );
      return;
    }

    const apiBase = this.config.get<string>(
      'SEPAY_API_BASE',
      'https://my.sepay.vn/userapi',
    );

    const url =
      this.lastProcessedId > 0
        ? `${apiBase}/transactions/list?since_id=${this.lastProcessedId}&limit=50`
        : `${apiBase}/transactions/list?limit=50`;

    let transactions: SepayWebhookDto[];

    try {
      const res = await fetch(url, {
        headers: {
          Authorization: `Apikey ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        this.logger.warn(
          `[SepayPoll] API returned ${res.status}: ${await res.text()}`,
        );
        return;
      }

      const json = (await res.json()) as {
        status?: number;
        transactions?: SepayWebhookDto[];
        Messages?: string[];
      };

      transactions = json.transactions ?? [];
    } catch (err) {
      this.logger.error('[SepayPoll] fetch error:', err);
      return;
    }

    if (!transactions || transactions.length === 0) {
      this.logger.debug('[SepayPoll] No new transactions');
      return;
    }

    this.logger.log(`[SepayPoll] Found ${transactions.length} transactions to process`);

    // Xử lý từng giao dịch — sử dụng header với apiKey để handleWebhook verify
    const authHeader = `Apikey ${apiKey}`;
    let maxId = this.lastProcessedId;

    for (const txn of transactions) {
      try {
        await this.sepayService.handleWebhook(txn, authHeader);
        if (Number(txn.id) > maxId) {
          maxId = Number(txn.id);
        }
      } catch (err) {
        // Log nhưng tiếp tục xử lý các txn còn lại
        this.logger.error(
          `[SepayPoll] handleWebhook error for txn.id=${txn.id}:`,
          err,
        );
      }
    }

    // Cập nhật last_processed_id
    if (maxId > this.lastProcessedId) {
      this.lastProcessedId = maxId;
      this.logger.log(`[SepayPoll] Updated last_processed_id=${maxId}`);
    }
  }
}
