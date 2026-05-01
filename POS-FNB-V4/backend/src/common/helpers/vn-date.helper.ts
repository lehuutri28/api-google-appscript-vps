/**
 * Helpers ngày tháng theo múi giờ Việt Nam (UTC+7).
 * Tránh bug ngày bị lệch khi server chạy UTC.
 */

const VN_TZ_OFFSET = 7 * 60 * 60 * 1000; // UTC+7 in ms

/** Ngày hiện tại theo giờ Việt Nam, format YYYY-MM-DD */
export function todayVn(): string {
  const vnNow = new Date(Date.now() + VN_TZ_OFFSET);
  return vnNow.toISOString().slice(0, 10);
}

/** Năm hiện tại theo giờ Việt Nam */
export function currentYearVn(): number {
  return new Date(Date.now() + VN_TZ_OFFSET).getUTCFullYear();
}

/** Quý hiện tại (1-4) theo giờ Việt Nam */
export function currentQuarterVn(): number {
  const month = new Date(Date.now() + VN_TZ_OFFSET).getUTCMonth(); // 0-11
  return Math.floor(month / 3) + 1;
}

/** Đầu năm theo giờ Việt Nam (cho filter từ đầu năm đến nay) */
export function startOfYearVn(year?: number): Date {
  const y = year ?? currentYearVn();
  return new Date(`${y}-01-01T00:00:00+07:00`);
}

/** Cuối năm theo giờ Việt Nam */
export function endOfYearVn(year?: number): Date {
  const y = year ?? currentYearVn();
  return new Date(`${y}-12-31T23:59:59+07:00`);
}

/** Format timestamp thành chuỗi tiếng Việt "HH:mm DD/MM/YYYY" */
export function formatVnDateTime(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
