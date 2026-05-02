/**
 * Utility helpers dùng trong LicenseService.
 * Tách ra để dễ unit-test độc lập.
 */

/** Cộng thêm N ngày vào date — KHÔNG dùng thư viện ngoài */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/**
 * Sinh license key format WECHA-YYMM-XXXXXX-XXXXXX.
 * Charset: A-Z + 2-9 (bỏ O, I, 0, 1 để tránh nhầm khi đọc/nhập tay).
 */
export function generateLicenseKey(): string {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const seg1 = randomSegment(6);
  const seg2 = randomSegment(6);
  return `WECHA-${yy}${mm}-${seg1}-${seg2}`;
}

/** Sinh chuỗi random N ký tự từ charset an toàn (không O/0/I/1/l) */
function randomSegment(len: number): string {
  // Loại O(79), I(73), 0(48), 1(49), l(108) — dùng uppercase nên bỏ l không cần
  const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  // crypto không available ở đây nên dùng Math.random — key uniqueness đảm bảo bởi UNIQUE constraint DB
  // Nếu cần crypto-grade: inject crypto module vào caller
  for (let i = 0; i < len; i++) {
    result += CHARSET[Math.floor(Math.random() * CHARSET.length)];
  }
  return result;
}

/**
 * Map plan cũ (data trước 2/5/2026) sang plan code mới.
 * Backward-compat: data cũ 'basic'|'pro'|'enterprise' không vỡ.
 *
 * basic     → 1m   (gói cơ bản 1 tháng)
 * pro       → 1y   (gói pro 1 năm)
 * enterprise→ lifetime
 * trial     → trial (giữ nguyên)
 * 1m/6m/1y/lifetime → giữ nguyên
 */
export function normalizePlan(plan: string): 'trial' | '1m' | '6m' | '1y' | 'lifetime' {
  const MAP: Record<string, 'trial' | '1m' | '6m' | '1y' | 'lifetime'> = {
    basic: '1m',
    pro: '1y',
    enterprise: 'lifetime',
    trial: 'trial',
    '1m': '1m',
    '6m': '6m',
    '1y': '1y',
    lifetime: 'lifetime',
  };
  return MAP[plan] ?? 'trial';
}
