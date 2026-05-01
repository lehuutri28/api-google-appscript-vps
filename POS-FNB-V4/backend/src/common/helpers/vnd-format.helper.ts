/**
 * Format số tiền VND cho hiển thị (không dùng trong tính toán).
 * Ví dụ: 1500000 → "1.500.000đ"
 */
export function formatVnd(amount: number, includeSymbol = true): string {
  const formatted = new Intl.NumberFormat('vi-VN').format(amount);
  return includeSymbol ? `${formatted}đ` : formatted;
}

/** Format tỷ lệ phần trăm thuế */
export function formatTaxRate(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}
