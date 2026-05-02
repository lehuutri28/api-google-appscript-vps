/**
 * Validation cho environment variables dùng plain TypeScript (không cần Joi).
 * Gán default và validate kiểu — nếu app boot thiếu required key → throw Error.
 *
 * Dùng trong ConfigModule.forRoot({ validate }) — chạy 1 lần khi boot.
 * Optional v1: SEPAY_*, SMTP_*, GOOGLE_SA_*, TELEGRAM_* — app vẫn boot khi chưa có.
 * Required: DB_HOST, DB_USER, DB_PASS, JWT_SECRET, ADMIN_JWT_SECRET, HMAC_SECRET.
 */
export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  const errors: string[] = [];

  // ── Required (must be set, non-empty, not placeholder) ──────────────────────
  // DB_PASS được phép RỖNG vì pg_hba.conf trust local cho phache_pos_user
  // (memory rule deploy 1/5/2026 — pg_hba.conf đã sửa local trust cho user app).
  const REQUIRED = ['DB_HOST', 'DB_USER', 'JWT_SECRET', 'ADMIN_JWT_SECRET', 'HMAC_SECRET'];
  for (const key of REQUIRED) {
    if (!config[key] || String(config[key]).startsWith('<')) {
      errors.push(`${key} is required and must not be a placeholder`);
    }
  }

  // DB_PASS phải tồn tại (có thể rỗng) — không được là placeholder '<...>'
  if (config['DB_PASS'] === undefined) {
    errors.push('DB_PASS phải được set trong .env (giá trị rỗng OK nếu pg_hba trust local)');
  } else if (String(config['DB_PASS']).startsWith('<')) {
    errors.push('DB_PASS không được là placeholder');
  }

  if (errors.length > 0) {
    throw new Error(`[ConfigValidation] Missing required env vars:\n  ${errors.join('\n  ')}`);
  }

  // ── Coerce numbers với defaults ───────────────────────────────────────────────
  const PORT = parseInt(String(config['PORT'] ?? '3110'), 10);
  if (isNaN(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error(`[ConfigValidation] PORT must be 1-65535, got: ${config['PORT']}`);
  }

  const TRIAL_DAYS = parseInt(String(config['TRIAL_DAYS'] ?? '30'), 10);
  if (isNaN(TRIAL_DAYS) || TRIAL_DAYS < 0) {
    throw new Error(`[ConfigValidation] TRIAL_DAYS must be >= 0, got: ${config['TRIAL_DAYS']}`);
  }

  const ORDER_TTL_HOURS = parseInt(String(config['ORDER_TTL_HOURS'] ?? '24'), 10);
  if (isNaN(ORDER_TTL_HOURS) || ORDER_TTL_HOURS < 1) {
    throw new Error(`[ConfigValidation] ORDER_TTL_HOURS must be >= 1, got: ${config['ORDER_TTL_HOURS']}`);
  }

  const THROTTLE_TTL = parseInt(String(config['THROTTLE_TTL'] ?? '60'), 10);
  const THROTTLE_LIMIT = parseInt(String(config['THROTTLE_LIMIT'] ?? '100'), 10);

  // BANK_BIN phải 6 chữ số nếu được set
  const BANK_BIN = config['BANK_BIN'] ? String(config['BANK_BIN']) : undefined;
  if (BANK_BIN && !/^\d{6}$/.test(BANK_BIN)) {
    throw new Error(`[ConfigValidation] BANK_BIN must be exactly 6 digits, got: ${BANK_BIN}`);
  }

  // LANDING_URL + PUBLIC_BASE_URL phải là URL hợp lệ nếu được set
  for (const urlKey of ['LANDING_URL', 'PUBLIC_BASE_URL']) {
    const val = config[urlKey] ? String(config[urlKey]) : undefined;
    if (val) {
      try {
        new URL(val);
      } catch {
        throw new Error(`[ConfigValidation] ${urlKey} must be a valid URL, got: ${val}`);
      }
    }
  }

  // ── Return config đã coerce (NestJS ConfigService dùng giá trị này) ───────────
  return {
    ...config,
    PORT,
    TRIAL_DAYS,
    ORDER_TTL_HOURS,
    THROTTLE_TTL,
    THROTTLE_LIMIT,
  };
}
