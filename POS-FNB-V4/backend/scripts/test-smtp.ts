/**
 * Script test SMTP độc lập — gửi 1 email test để verify Gmail App Password.
 *
 * Cách chạy:
 *   pnpm ts-node scripts/test-smtp.ts vuaantoan@gmail.com
 *
 * Env cần (ưu tiên đọc từ ~/.claude/secrets/google_mail.env):
 *   SMTP_HOST=smtp.gmail.com
 *   SMTP_PORT=587
 *   SMTP_USER=vuaantoan@gmail.com
 *   SMTP_PASS=<16-char App Password>
 *   SMTP_FROM_NAME=Wecha POS
 *   SMTP_FROM_EMAIL=vuaantoan@gmail.com
 */
import * as nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';
import { homedir } from 'os';
import { join } from 'path';
import { existsSync } from 'fs';

const SECRET_PATH = join(homedir(), '.claude/secrets/google_mail.env');
const FALLBACK_PATH = join(__dirname, '../.env');

if (existsSync(SECRET_PATH)) {
  dotenv.config({ path: SECRET_PATH });
  console.log(`[test-smtp] Loaded env from ${SECRET_PATH}`);
} else if (existsSync(FALLBACK_PATH)) {
  dotenv.config({ path: FALLBACK_PATH });
  console.log(`[test-smtp] Loaded env from ${FALLBACK_PATH}`);
} else {
  console.error('[test-smtp] No env file found. Tried:', SECRET_PATH, FALLBACK_PATH);
  process.exit(1);
}

const recipient = process.argv[2] || process.env.SMTP_USER;
if (!recipient) {
  console.error('[test-smtp] Usage: pnpm ts-node scripts/test-smtp.ts <recipient-email>');
  process.exit(1);
}

const host = process.env.SMTP_HOST || '';
const port = Number(process.env.SMTP_PORT || 587);
const user = process.env.SMTP_USER || '';
const pass = process.env.SMTP_PASS || '';
const fromName = process.env.SMTP_FROM_NAME || 'Wecha POS';
const fromEmail = process.env.SMTP_FROM_EMAIL || user;

if (!host || !user || !pass) {
  console.error('[test-smtp] Missing required env: SMTP_HOST / SMTP_USER / SMTP_PASS');
  console.error('[test-smtp] Got:', {
    host: host || '(empty)',
    port,
    user: user || '(empty)',
    passLen: pass ? pass.length : 0,
    fromEmail,
  });
  process.exit(1);
}

console.log(`[test-smtp] Sending from "${fromName}" <${fromEmail}> via ${host}:${port}`);
console.log(`[test-smtp] Recipient: ${recipient}`);
console.log(`[test-smtp] App Password length: ${pass.length} chars (Gmail App Password = 16)`);

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: { user, pass },
  connectionTimeout: 10_000,
  greetingTimeout: 5_000,
  socketTimeout: 10_000,
});

const html = `<!DOCTYPE html>
<html lang="vi">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Be Vietnam Pro',Lexend,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:#4CAF50;padding:28px 40px;text-align:center;">
            <h1 style="margin:0;color:#fff;font-size:24px;letter-spacing:1px;">☕ Wecha POS — Mailer LIVE</h1>
            <p style="margin:6px 0 0;color:#e8f5e9;font-size:14px;">C13 test SMTP — 3/5/2026</p>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 40px;">
            <p style="margin:0 0 16px;color:#333;font-size:16px;">Xin chào Letri,</p>
            <p style="margin:0 0 16px;color:#333;">Đây là email test từ <strong>script test-smtp.ts</strong> của C13.</p>
            <p style="margin:0 0 16px;color:#333;">Nếu Letri đọc được email này, có nghĩa:</p>
            <ul style="color:#333;margin:0 0 24px;padding-left:24px;line-height:1.8;">
              <li>✅ Gmail App Password hoạt động đúng</li>
              <li>✅ Nodemailer connect SMTP smtp.gmail.com:${port} OK</li>
              <li>✅ Mailer service sẵn sàng gửi mail license cho khách thật</li>
            </ul>
            <div style="background:#f0fdf4;border-left:4px solid #4CAF50;padding:16px;border-radius:4px;margin-bottom:24px;">
              <p style="margin:0;color:#2e7d32;font-size:14px;"><strong>Bước tiếp:</strong> Em sẽ đẩy 6 dòng SMTP lên VPS .env + reload pm2 phache-api để production cũng gửi mail thật.</p>
            </div>
            <p style="margin:0;color:#888;font-size:13px;">Brand check: nền matcha green #4CAF50 + font Be Vietnam Pro = đúng Crystal Glass.</p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9f9f9;padding:20px 40px;text-align:center;border-top:1px solid #eee;">
            <p style="margin:0;color:#aaa;font-size:12px;">© 2026 Wecha · phache.com.vn · CEO C13 test</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

(async () => {
  try {
    console.log('[test-smtp] Verifying transporter...');
    await transporter.verify();
    console.log('[test-smtp] ✅ Transporter verified — SMTP credentials OK');

    console.log('[test-smtp] Sending email...');
    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: recipient,
      subject: '🎉 Wecha POS Mailer LIVE — C13 test 3/5/2026',
      html,
      text: 'Wecha POS Mailer LIVE — C13 test 3/5/2026. Nếu Letri đọc được email này, App Password Gmail hoạt động đúng.',
    });

    console.log('[test-smtp] ✅ SUCCESS');
    console.log(`[test-smtp] messageId: ${info.messageId}`);
    console.log(`[test-smtp] response: ${info.response}`);
    console.log(`[test-smtp] accepted: ${info.accepted.join(', ')}`);
    if (info.rejected.length > 0) {
      console.log(`[test-smtp] ⚠️ rejected: ${info.rejected.join(', ')}`);
    }
    process.exit(0);
  } catch (err: any) {
    console.error('[test-smtp] ❌ FAILED');
    console.error(`[test-smtp] error: ${err.message}`);
    if (err.code) console.error(`[test-smtp] code: ${err.code}`);
    if (err.response) console.error(`[test-smtp] response: ${err.response}`);
    if (err.responseCode) console.error(`[test-smtp] responseCode: ${err.responseCode}`);
    if (err.command) console.error(`[test-smtp] command: ${err.command}`);
    console.error('');
    console.error('[test-smtp] Common errors:');
    console.error('  - EAUTH 535-5.7.8: App Password sai hoặc 2-Step Verification chưa bật');
    console.error('  - ETIMEDOUT: VPS không cho outbound port 587/465');
    console.error('  - ECONNECTION: smtp.gmail.com unreachable');
    process.exit(1);
  }
})();
