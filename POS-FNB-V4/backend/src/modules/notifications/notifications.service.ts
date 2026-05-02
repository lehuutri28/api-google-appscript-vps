import { Injectable, Logger } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';

/**
 * Service gửi thông báo admin qua Telegram.
 * Fail silently — mọi method catch error và log only.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly telegram: TelegramService) {}

  /** Thông báo khi có đơn thanh toán thành công */
  async notifyAdminOrderPaid(order: ApiposLicOrders): Promise<void> {
    const msg =
      `💰 *Đơn paid:* ${escMd(order.shopName)}\n` +
      `Gói: \`${order.planCode}\`\n` +
      `Số tiền: \`${Number(order.finalAmount).toLocaleString('vi-VN')}đ\`\n` +
      `Email: ${escMd(order.email)}\n` +
      `Token: \`${order.orderToken}\``;
    await this.sendSafe(msg);
  }

  /** Thông báo khi promo free_* cấp key (không cần thanh toán) */
  async notifyAdminPromoFree(order: ApiposLicOrders): Promise<void> {
    const msg =
      `🎁 *Promo cấp free:* \`${escMd(order.promoCode ?? 'N/A')}\`\n` +
      `Email: ${escMd(order.email)}\n` +
      `Quán: ${escMd(order.shopName)}\n` +
      `Gói tặng: \`${order.promoGrant ?? order.planCode}\``;
    await this.sendSafe(msg);
  }

  /** Thông báo khi cron cancel đơn pending hết hạn */
  async notifyAdminOrderExpired(count: number): Promise<void> {
    const msg = `🕐 *${count} đơn pending* đã bị cancel (quá 24h không thanh toán)`;
    await this.sendSafe(msg);
  }

  /** Thông báo lỗi bank webhook */
  async notifyAdminBankWebhookError(reason: string): Promise<void> {
    const msg = `❌ *Bank webhook cảnh báo:*\n${escMd(reason)}`;
    await this.sendSafe(msg);
  }

  /** Thông báo key expired batch (daily cron) */
  async notifyAdminKeysExpired(count: number): Promise<void> {
    const msg = `🔑 *${count} key* đã được mark expired (daily cron)`;
    await this.sendSafe(msg);
  }

  /** Thông báo expiry reminder batch */
  async notifyAdminExpiryReminderSent(count: number): Promise<void> {
    const msg = `📧 *${count} email nhắc gia hạn* đã được gửi (daily 9h)`;
    await this.sendSafe(msg);
  }

  // ─── Helper ───────────────────────────────────────────────────────────────

  private async sendSafe(message: string): Promise<void> {
    try {
      await this.telegram.send(message);
    } catch (err) {
      this.logger.error('[Notifications] sendSafe error:', err);
    }
  }
}

/** Escape ký tự đặc biệt Telegram Markdown */
function escMd(str: string): string {
  return str.replace(/[_*[\]()~`>#+\-=|{}.!]/g, (c) => `\\${c}`);
}
