import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';

export interface VietqrInfo {
  qr_url: string;
  amount: number;
  content: string;
  account: string;
}

@Injectable()
export class VietqrService {
  constructor(private readonly config: ConfigService) {}

  /**
   * Sinh URL ảnh QR VietQR dùng API công khai img.vietqr.io.
   * Env cần: BANK_BIN, BANK_ACCOUNT_NUMBER, BANK_ACCOUNT_NAME, VIETQR_TEMPLATE (default: qr_only)
   */
  generateQrUrl(order: ApiposLicOrders): VietqrInfo {
    const bin = this.config.get<string>('BANK_BIN', '');
    const account = this.config.get<string>('BANK_ACCOUNT_NUMBER', '');
    const accountName = this.config.get<string>('BANK_ACCOUNT_NAME', 'WECHA');
    const template = this.config.get<string>('VIETQR_TEMPLATE', 'qr_only');

    // Memo: "WECHA <8-char-token>" — backend parse lại khi nhận webhook
    const content = `WECHA ${order.orderToken}`;

    const params = new URLSearchParams({
      amount: String(order.finalAmount),
      addInfo: content,
      accountName,
    });

    const qr_url = `https://img.vietqr.io/image/${bin}-${account}-${template}.png?${params.toString()}`;

    return {
      qr_url,
      amount: Number(order.finalAmount),
      content,
      account,
    };
  }

  /**
   * Parse memo chuyển khoản để lấy order_token 8 ký tự.
   * Pattern: "WECHA <TOKEN8>" — case-insensitive.
   * Return null nếu không match.
   */
  parseMemoToken(memo: string): string | null {
    const match = /WECHA\s+([A-Z0-9]{8})/i.exec(memo);
    return match ? match[1].toUpperCase() : null;
  }
}
