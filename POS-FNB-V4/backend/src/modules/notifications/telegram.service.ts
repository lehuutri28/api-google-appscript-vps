import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Gửi message tới Telegram Bot.
 * Fail silently — không throw, chỉ log error.
 *
 * ENV: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
 */
@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private readonly config: ConfigService) {}

  /**
   * Gửi message Markdown tới Telegram chat.
   * @param message — Markdown format (hỗ trợ *bold*, `code`, v.v.)
   */
  async send(message: string): Promise<void> {
    const token = this.config.get<string>('TELEGRAM_BOT_TOKEN', '');
    const chatId = this.config.get<string>('TELEGRAM_CHAT_ID', '');

    if (!token || !chatId) {
      this.logger.warn(
        '[Telegram] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured — skip',
      );
      return;
    }

    const url = `https://api.telegram.org/bot${token}/sendMessage`;

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'Markdown',
        }),
        // Signal timeout 8s
        signal: AbortSignal.timeout(8_000),
      });

      if (!res.ok) {
        const body = await res.text();
        this.logger.warn(`[Telegram] API error ${res.status}: ${body}`);
        return;
      }

      this.logger.debug('[Telegram] Message sent OK');
    } catch (err) {
      // Fail silently — Telegram down không được phá flow chính
      this.logger.error('[Telegram] Failed to send message:', err);
    }
  }
}
