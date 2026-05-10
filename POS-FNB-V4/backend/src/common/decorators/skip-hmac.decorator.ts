import { SetMetadata } from '@nestjs/common';

/**
 * Đánh dấu route KHÔNG cần verify HMAC.
 * Dùng cho /health, /v1/admin/login (chưa có license/sheet để sign),
 * /v1/license/activate (cấp key lần đầu).
 *
 * KHÔNG dùng cho route nội bộ POS — mọi call từ Apps Script PHẢI sign.
 */
export const SKIP_HMAC_KEY = 'skipHmac';
export const SkipHmac = () => SetMetadata(SKIP_HMAC_KEY, true);
