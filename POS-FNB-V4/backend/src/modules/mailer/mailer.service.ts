import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';

/**
 * Service gửi email qua SMTP (nodemailer).
 * Fail silently — log error nhưng KHÔNG throw để không phá flow bank webhook.
 *
 * ENV cần: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM_NAME, SMTP_FROM_EMAIL
 */
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private transporter: Transporter | null = null;

  constructor(private readonly config: ConfigService) {
    this.initTransporter();
  }

  private initTransporter(): void {
    const host = this.config.get<string>('SMTP_HOST', '');
    const port = this.config.get<number>('SMTP_PORT', 587);
    const user = this.config.get<string>('SMTP_USER', '');
    const pass = this.config.get<string>('SMTP_PASS', '');

    if (!host || !user || !pass) {
      this.logger.warn('[Mailer] SMTP not configured — emails will be skipped');
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      // Timeout 10s để tránh block webhook
      connectionTimeout: 10_000,
      greetingTimeout: 5_000,
      socketTimeout: 10_000,
    });
  }

  /** Gửi email key POS sau khi thanh toán thành công */
  async sendKeyEmail(order: ApiposLicOrders): Promise<void> {
    // licenseKey có thể được gắn tạm vào object từ SepayService
    const licenseKey =
      (order as any)._issuedLicenseKey ?? '(Liên hệ hỗ trợ để lấy key)';
    const sheetUrl = (order as any)._sheetUrl ?? '';

    const expireText =
      order.planCode === 'lifetime'
        ? 'Vĩnh viễn'
        : order.posKey?.expireDate
          ? formatVNDate(order.posKey.expireDate)
          : 'Xem trong phần mềm';

    const html = this.buildKeyEmailHtml({
      shopName: order.shopName,
      ownerName: order.ownerName ?? order.email,
      planCode: order.planCode,
      licenseKey,
      sheetUrl,
      expireText,
    });

    await this.sendSafe({
      to: order.email,
      subject: '🎉 Wecha POS — Mã kích hoạt của bạn',
      html,
    });
  }

  /** Gửi nhắc gia hạn 7/3/1 ngày trước khi hết hạn */
  async sendExpiryReminder(
    license: ApiposLicKeys,
    customerEmail: string,
    daysLeft: number,
  ): Promise<void> {
    const html = this.buildExpiryReminderHtml({
      shopName: license.customer?.businessName ?? customerEmail,
      daysLeft,
      licenseKey: license.licenseKey,
      expireDate: license.expireDate ? formatVNDate(license.expireDate) : 'N/A',
    });

    await this.sendSafe({
      to: customerEmail,
      subject: `⏰ Wecha POS — Key của bạn sắp hết hạn (còn ${daysLeft} ngày)`,
      html,
    });
  }

  /** Gửi xác nhận tạo order (chưa thanh toán) kèm QR */
  async sendOrderConfirmation(
    order: ApiposLicOrders,
    qrUrl: string,
  ): Promise<void> {
    const html = this.buildOrderConfirmationHtml({
      shopName: order.shopName,
      ownerName: order.ownerName ?? order.email,
      planCode: order.planCode,
      finalAmount: Number(order.finalAmount),
      orderToken: order.orderToken,
      qrUrl,
      expiresAt: formatVNDate(order.expiresAt),
    });

    await this.sendSafe({
      to: order.email,
      subject: `📋 Wecha POS — Xác nhận đơn đăng ký gói ${planLabel(order.planCode)}`,
      html,
    });
  }

  /** Gửi key khi promo free_* (không cần thanh toán) */
  async sendPromoFreeKey(order: ApiposLicOrders): Promise<void> {
    const licenseKey =
      (order as any)._issuedLicenseKey ?? '(Liên hệ hỗ trợ để lấy key)';
    const sheetUrl = (order as any)._sheetUrl ?? '';

    const html = this.buildKeyEmailHtml({
      shopName: order.shopName,
      ownerName: order.ownerName ?? order.email,
      planCode: order.planCode,
      licenseKey,
      sheetUrl,
      expireText: 'Xem trong phần mềm',
      isPromo: true,
      promoCode: order.promoCode ?? undefined,
    });

    await this.sendSafe({
      to: order.email,
      subject: '🎁 Wecha POS — Mã kích hoạt miễn phí từ khuyến mãi',
      html,
    });
  }

  // ─── Send helper ──────────────────────────────────────────────────────────

  private async sendSafe(opts: {
    to: string;
    subject: string;
    html: string;
  }): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(
        `[Mailer] No transporter — skip email to ${opts.to}: ${opts.subject}`,
      );
      return;
    }
    try {
      const fromName = this.config.get<string>('SMTP_FROM_NAME', 'Wecha POS');
      const fromEmail = this.config.get<string>(
        'SMTP_FROM_EMAIL',
        this.config.get<string>('SMTP_USER', ''),
      );
      const info = await this.transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
      });
      this.logger.log(
        `[Mailer] Sent "${opts.subject}" to ${opts.to} — messageId=${info.messageId}`,
      );
    } catch (err) {
      // Fail silently — KHÔNG throw
      this.logger.error(
        `[Mailer] Failed to send "${opts.subject}" to ${opts.to}:`,
        err,
      );
    }
  }

  // ─── Email templates ──────────────────────────────────────────────────────

  private buildKeyEmailHtml(opts: {
    shopName: string;
    ownerName: string;
    planCode: string;
    licenseKey: string;
    sheetUrl: string;
    expireText: string;
    isPromo?: boolean;
    promoCode?: string;
  }): string {
    const landingUrl =
      this.config.get<string>('LANDING_URL', 'https://phache.com.vn/dang-ky/pos-app');

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Wecha POS — Mã kích hoạt</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Be Vietnam Pro',Lexend,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <!-- Header -->
        <tr>
          <td style="background:#4CAF50;padding:28px 40px;text-align:center;">
            <h1 style="margin:0;color:#fff;font-size:24px;letter-spacing:1px;">☕ Wecha POS</h1>
            <p style="margin:6px 0 0;color:#e8f5e9;font-size:14px;">Phần mềm POS cho quán F&B</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            <p style="margin:0 0 16px;color:#333;font-size:16px;">Xin chào <strong>${escapeHtml(opts.ownerName)}</strong>,</p>
            ${opts.isPromo
              ? `<p style="margin:0 0 16px;color:#333;">Mã khuyến mãi <strong>${escapeHtml(opts.promoCode ?? '')}</strong> đã được áp dụng thành công cho quán <strong>${escapeHtml(opts.shopName)}</strong>! 🎉</p>`
              : `<p style="margin:0 0 16px;color:#333;">Thanh toán cho quán <strong>${escapeHtml(opts.shopName)}</strong> đã được xác nhận! 🎉</p>`
            }
            <p style="margin:0 0 24px;color:#333;">Đây là mã kích hoạt Wecha POS của bạn:</p>
            <!-- Key box -->
            <div style="background:#f0fdf4;border:2px dashed #4CAF50;border-radius:8px;padding:20px;text-align:center;margin-bottom:24px;">
              <p style="margin:0 0 8px;color:#666;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Mã kích hoạt (License Key)</p>
              <p style="margin:0;font-family:monospace;font-size:22px;font-weight:bold;color:#2e7d32;letter-spacing:2px;">${escapeHtml(opts.licenseKey)}</p>
            </div>
            <!-- Details -->
            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
              <tr>
                <td style="padding:8px 0;color:#666;font-size:14px;border-bottom:1px solid #f0f0f0;width:140px;">Gói đăng ký</td>
                <td style="padding:8px 0;color:#333;font-size:14px;font-weight:600;border-bottom:1px solid #f0f0f0;">${escapeHtml(planLabel(opts.planCode))}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#666;font-size:14px;border-bottom:1px solid #f0f0f0;">Thời hạn</td>
                <td style="padding:8px 0;color:#333;font-size:14px;border-bottom:1px solid #f0f0f0;">${escapeHtml(opts.expireText)}</td>
              </tr>
              ${opts.sheetUrl
                ? `<tr>
                <td style="padding:8px 0;color:#666;font-size:14px;">Google Sheet POS</td>
                <td style="padding:8px 0;font-size:14px;"><a href="${escapeHtml(opts.sheetUrl)}" style="color:#4CAF50;">Mở Sheet ↗</a></td>
              </tr>`
                : ''
              }
            </table>
            <!-- CTA -->
            <div style="text-align:center;margin-bottom:28px;">
              <a href="${escapeHtml(landingUrl)}" style="display:inline-block;background:#4CAF50;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-size:16px;font-weight:600;">Mở phần mềm POS ↗</a>
            </div>
            <p style="margin:0;color:#888;font-size:13px;line-height:1.6;">Nếu cần hỗ trợ, liên hệ: <a href="https://phache.com.vn" style="color:#4CAF50;">phache.com.vn</a> hoặc Zalo/Messenger của Wecha.</p>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f9f9f9;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
            <p style="margin:0;color:#aaa;font-size:12px;">© 2026 Wecha · phache.com.vn · Hệ thống POS F&B tự động</p>
            <p style="margin:4px 0 0;color:#aaa;font-size:11px;">Email này được gửi tự động — vui lòng không reply trực tiếp.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }

  private buildExpiryReminderHtml(opts: {
    shopName: string;
    daysLeft: number;
    licenseKey: string;
    expireDate: string;
  }): string {
    const landingUrl = this.config.get<string>('LANDING_URL', 'https://phache.com.vn/dang-ky/pos-app');
    const urgencyColor = opts.daysLeft <= 1 ? '#f44336' : opts.daysLeft <= 3 ? '#ff9800' : '#ff9800';

    return `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Wecha POS — Nhắc gia hạn</title></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Be Vietnam Pro',Lexend,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:${urgencyColor};padding:28px 40px;text-align:center;">
            <h1 style="margin:0;color:#fff;font-size:22px;">⏰ Key sắp hết hạn — còn ${opts.daysLeft} ngày</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px;">
            <p style="margin:0 0 16px;color:#333;">Xin chào quán <strong>${escapeHtml(opts.shopName)}</strong>,</p>
            <p style="margin:0 0 16px;color:#333;">License key Wecha POS của bạn sẽ hết hạn vào ngày <strong>${escapeHtml(opts.expireDate)}</strong> (còn <strong style="color:${urgencyColor};">${opts.daysLeft} ngày</strong>).</p>
            <p style="margin:0 0 24px;color:#333;">Gia hạn ngay để không bị gián đoạn sử dụng phần mềm POS:</p>
            <div style="text-align:center;margin-bottom:24px;">
              <a href="${escapeHtml(landingUrl)}" style="display:inline-block;background:#4CAF50;color:#fff;text-decoration:none;padding:14px 32px;border-radius:8px;font-size:16px;font-weight:600;">Gia hạn ngay ↗</a>
            </div>
            <p style="margin:0;color:#888;font-size:13px;">Cần hỗ trợ: <a href="https://phache.com.vn" style="color:#4CAF50;">phache.com.vn</a></p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9f9f9;padding:16px 40px;text-align:center;border-top:1px solid #eee;">
            <p style="margin:0;color:#aaa;font-size:12px;">© 2026 Wecha · phache.com.vn</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }

  private buildOrderConfirmationHtml(opts: {
    shopName: string;
    ownerName: string;
    planCode: string;
    finalAmount: number;
    orderToken: string;
    qrUrl: string;
    expiresAt: string;
  }): string {
    const statusUrl = this.config.get<string>(
      'PUBLIC_BASE_URL',
      'https://api.phache.com.vn',
    );

    return `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Wecha POS — Xác nhận đơn</title></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Be Vietnam Pro',Lexend,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:#4CAF50;padding:28px 40px;text-align:center;">
            <h1 style="margin:0;color:#fff;font-size:24px;">☕ Wecha POS — Xác nhận đơn</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px;">
            <p style="margin:0 0 16px;color:#333;">Xin chào <strong>${escapeHtml(opts.ownerName)}</strong>,</p>
            <p style="margin:0 0 16px;color:#333;">Đơn đăng ký gói <strong>${escapeHtml(planLabel(opts.planCode))}</strong> cho quán <strong>${escapeHtml(opts.shopName)}</strong> đã được tạo thành công.</p>
            <!-- QR -->
            <div style="text-align:center;margin:24px 0;">
              <img src="${escapeHtml(opts.qrUrl)}" alt="VietQR" width="220" height="220" style="border:1px solid #eee;border-radius:8px;">
              <p style="margin:12px 0 0;color:#333;font-weight:600;font-size:18px;">${opts.finalAmount.toLocaleString('vi-VN')}đ</p>
              <p style="margin:4px 0 0;color:#666;font-size:13px;">Nội dung: <strong>WECHA ${opts.orderToken}</strong></p>
            </div>
            <p style="margin:0 0 8px;color:#888;font-size:13px;text-align:center;">Quét QR bằng app ngân hàng để thanh toán. Đơn hết hạn: ${escapeHtml(opts.expiresAt)}.</p>
            <div style="text-align:center;margin-top:20px;">
              <a href="${statusUrl}/v1/public/orders/${opts.orderToken}/status" style="color:#4CAF50;font-size:13px;">Kiểm tra trạng thái thanh toán ↗</a>
            </div>
          </td>
        </tr>
        <tr>
          <td style="background:#f9f9f9;padding:16px 40px;text-align:center;border-top:1px solid #eee;">
            <p style="margin:0;color:#aaa;font-size:12px;">© 2026 Wecha · phache.com.vn</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }
}

// ─── Pure helpers (module scope, không export) ────────────────────────────────

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatVNDate(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

function planLabel(code: string): string {
  const map: Record<string, string> = {
    trial: 'Dùng thử 1 tháng',
    '1m': '1 tháng',
    '6m': '6 tháng (250.000đ)',
    '1y': '1 năm (500.000đ)',
    lifetime: 'Vĩnh viễn',
  };
  return map[code] ?? code;
}
