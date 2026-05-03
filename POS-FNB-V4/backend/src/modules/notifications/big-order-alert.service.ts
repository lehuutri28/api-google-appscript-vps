import { Injectable, Logger } from '@nestjs/common';
import { ZaloOaSendService } from './zalo-oa-send.service';
import { TelegramService } from './telegram.service';

export interface BigOrderPayload {
  orderId: string;
  branchId: string;
  customerId?: string | null;
  tenKhach: string;
  soDienThoai?: string | null;
  tongThanhToan: number;
}

/**
 * BigOrderAlertService — Module 9C
 * Gửi cảnh báo realtime khi đơn hàng vượt ngưỡng BIG_ORDER.
 * Được gọi từ OrderService sau khi đơn thanh toán thành công (HOAN_THANH).
 *
 * Dedup: mỗi order_id chỉ alert 1 lần (key = 'BIG_ORDER_<orderId>').
 */
@Injectable()
export class BigOrderAlertService {
  private readonly logger = new Logger(BigOrderAlertService.name);
  private readonly NGUONG_DON_LON = 500_000; // 500.000 đ

  constructor(
    private readonly zaloOaSendService: ZaloOaSendService,
    private readonly telegramService: TelegramService,
  ) {}

  /**
   * Gọi fire-and-forget sau khi order hoàn thành.
   * Không throw — lỗi được log và bỏ qua, không phá flow chính.
   */
  async notifyBigOrder(order: BigOrderPayload): Promise<void> {
    if (order.tongThanhToan < this.NGUONG_DON_LON) return;

    const dedupKey = `BIG_ORDER_${order.orderId}`;

    try {
      // Không dedup theo TTL — mỗi order chỉ gửi 1 lần mãi mãi
      const isDup = await this.zaloOaSendService.isDuplicate(
        null,
        dedupKey,
        24 * 365 * 10, // 10 năm = vĩnh cửu
      );
      if (isDup) return;

      const fmtVnd = (n: number) => n.toLocaleString('vi-VN') + ' đ';
      const tenKhach = order.tenKhach || 'Khách vãng lai';
      const soDT = order.soDienThoai ? ` (${order.soDienThoai})` : '';

      // Telegram
      await this.telegramService.send(
        `*Đơn lớn vừa thanh toán*\nĐơn: ${order.orderId}\nChi nhánh: ${order.branchId}\nKhách: ${tenKhach}${soDT}\nGiá trị: ${fmtVnd(order.tongThanhToan)}`,
      );

      // Zalo OA cho owner branch
      const cfg = await this.zaloOaSendService.getConfig();
      const ownerZaloId = await this.zaloOaSendService.getOwnerZaloId(order.branchId);
      if (ownerZaloId && cfg.templateBigOrder) {
        await this.zaloOaSendService.sendOaMessage(
          ownerZaloId,
          cfg.templateBigOrder,
          {
            order_id: order.orderId,
            chi_nhanh: order.branchId,
            khach: tenKhach,
            gia_tri: fmtVnd(order.tongThanhToan),
          },
        );
      }

      await this.zaloOaSendService.writeLog({
        customerId: order.customerId ?? null,
        branchId: order.branchId,
        loai: 'BIG_ORDER',
        dedupKey,
        sentTo: ownerZaloId ? 'both' : 'telegram',
        payload: { orderId: order.orderId, total: order.tongThanhToan },
      });

      this.logger.log(`[BigOrderAlert] Gửi OK orderId=${order.orderId} total=${order.tongThanhToan}`);
    } catch (err) {
      // Fail silently — không phá flow chính
      this.logger.error('[BigOrderAlert] Lỗi:', err);
    }
  }
}
