/**
 * Script test 4 template email khách hàng thật của Wecha POS Mailer.
 *
 * Chạy:
 *   pnpm ts-node scripts/test-mailer-templates.ts vuaantoan@gmail.com
 *
 * Sẽ gửi 4 email đến recipient (mock data — Phở Hà Nội Cô Mai):
 *   1. 🎉 Mã kích hoạt (sendKeyEmail) — sau khi thanh toán xong
 *   2. 📋 Xác nhận đơn (sendOrderConfirmation) — kèm QR thanh toán
 *   3. 🎁 Mã kích hoạt FREE từ promo (sendPromoFreeKey) — promo WELCOME1M
 *   4. ⏰ Nhắc gia hạn 7 ngày (sendExpiryReminder)
 *
 * Không tạo data rác trong DB — chỉ render template + gửi qua nodemailer.
 */
import * as dotenv from 'dotenv';
import { homedir } from 'os';
import { join } from 'path';
import { existsSync } from 'fs';

const SECRET_PATH = join(homedir(), '.claude/secrets/google_mail.env');
const FALLBACK_PATH = join(__dirname, '../.env');

if (existsSync(FALLBACK_PATH)) {
  dotenv.config({ path: FALLBACK_PATH });
  console.log(`[test-templates] Loaded env from ${FALLBACK_PATH}`);
}
if (existsSync(SECRET_PATH)) {
  dotenv.config({ path: SECRET_PATH, override: true });
  console.log(`[test-templates] Override secrets from ${SECRET_PATH}`);
}

// Import sau khi load env để ConfigService đọc đúng
import { ConfigService } from '@nestjs/config';
import { MailerService } from '../src/modules/mailer/mailer.service';

const recipient = process.argv[2] || process.env.SMTP_USER || 'vuaantoan@gmail.com';

const config = new ConfigService();
const mailer = new MailerService(config);

// Mock data — 1 quán phở giả lập
const mockOrder: any = {
  shopName: 'Phở Hà Nội Cô Mai',
  email: recipient,
  ownerName: 'Cô Nguyễn Thị Mai',
  planCode: '1y',
  finalAmount: '500000',
  orderToken: 'WC-DEMO-2605',
  expiresAt: new Date(Date.now() + 24 * 3600 * 1000),
  promoCode: 'WELCOME1M',
  posKey: { expireDate: new Date('2027-05-03') },
  _issuedLicenseKey: 'WECHA-2605-A1B2C3-D4E5F6',
  _sheetUrl: `https://docs.google.com/spreadsheets/d/${process.env.SHEET_TEMPLATE_ID || '1ztzBm3_8aP9RnbHnjODhjtMU_BHSE5exyiyhDd8bomk'}/copy`,
};

const mockLicense: any = {
  customer: { businessName: 'Phở Hà Nội Cô Mai' },
  licenseKey: 'WECHA-2605-A1B2C3-D4E5F6',
  expireDate: new Date(Date.now() + 7 * 24 * 3600 * 1000),
};

const mockQrUrl = 'https://api.vietqr.io/image/970422-0123456789-compact2.png?amount=500000&addInfo=WECHA%20WC-DEMO-2605&accountName=WECHA%20POS';

(async () => {
  console.log(`[test-templates] Recipient: ${recipient}`);
  console.log('[test-templates] Sending 4 customer-facing emails...\n');

  try {
    console.log('[1/4] 🎉 Mã kích hoạt (sau thanh toán)...');
    await mailer.sendKeyEmail(mockOrder);
    console.log('     ✅ Sent\n');

    await new Promise(r => setTimeout(r, 1500));

    console.log('[2/4] 📋 Xác nhận đơn + QR thanh toán...');
    await mailer.sendOrderConfirmation(mockOrder, mockQrUrl);
    console.log('     ✅ Sent\n');

    await new Promise(r => setTimeout(r, 1500));

    console.log('[3/4] 🎁 Mã kích hoạt FREE từ promo WELCOME1M...');
    await mailer.sendPromoFreeKey(mockOrder);
    console.log('     ✅ Sent\n');

    await new Promise(r => setTimeout(r, 1500));

    console.log('[4/4] ⏰ Nhắc gia hạn 7 ngày trước hết hạn...');
    await mailer.sendExpiryReminder(mockLicense, recipient, 7);
    console.log('     ✅ Sent\n');

    console.log(`✅ TẤT CẢ 4 EMAIL ĐÃ GỬI tới ${recipient}`);
    console.log('   Letri check inbox để xem trải nghiệm khách hàng thật.');
    console.log('   Note: Mailer service fail-silently → nếu có lỗi SMTP, log sẽ in ở console phía trên.');
    process.exit(0);
  } catch (err: any) {
    console.error(`❌ FAILED: ${err.message}`);
    if (err.stack) console.error(err.stack);
    process.exit(1);
  }
})();
