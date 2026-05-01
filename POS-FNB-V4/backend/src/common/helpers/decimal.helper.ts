import Decimal from 'decimal.js';

/**
 * Wrapper decimal.js cho cost engine, thuế và mọi phép tính tiền VND.
 *
 * NGUYÊN TẮC SỐ TIỀN VND TRONG HỆ THỐNG:
 * - Lưu DB: BIGINT (đồng) — string khi đi qua TypeORM bigint column.
 * - Tính trung gian: Decimal (precision 30) để tránh floating point.
 * - Output API: bigint (đồng) — chỉ làm tròn ở STEP CUỐI bằng ROUND_HALF_UP.
 * - KHÔNG dùng JS number cho số tiền vì 0.1 + 0.2 = 0.30000000000000004.
 *
 * Reference: NĐ 141/2026, TT 40/2021, TT 200/2014.
 */

Decimal.set({ precision: 30, rounding: Decimal.ROUND_HALF_UP });

/** Tạo Decimal từ bất kỳ loại số (number | string | bigint | Decimal) */
export function D(n: number | string | bigint | Decimal): Decimal {
  if (n instanceof Decimal) return n;
  if (typeof n === 'bigint') return new Decimal(n.toString());
  return new Decimal(n);
}

/** Decimal → bigint (đồng), làm tròn HALF_UP */
export function toBigInt(d: Decimal | number | string | bigint): bigint {
  const dec = D(d).toDecimalPlaces(0, Decimal.ROUND_HALF_UP);
  return BigInt(dec.toFixed(0));
}

/** bigint/Decimal/number → string "1.500.000đ" để hiển thị */
export function fmtVND(n: bigint | number | string | Decimal, includeSymbol = true): string {
  const asNum = typeof n === 'bigint' ? n.toString() : D(n).toFixed(0);
  // dùng Intl với BigInt-safe path
  const formatted = new Intl.NumberFormat('vi-VN').format(BigInt(asNum));
  return includeSymbol ? `${formatted}đ` : formatted;
}

/** MAX(0, x) cho Decimal — dùng khi tính TNCN phần vượt mốc */
export function maxZero(x: Decimal): Decimal {
  return x.lessThan(0) ? new Decimal(0) : x;
}

// ===== Legacy helpers (giữ để các module khác không break) =====

/** Cộng nhiều số (VND) — trả về integer */
export function addVnd(...amounts: number[]): number {
  return amounts.reduce((acc, n) => new Decimal(acc).plus(n).toNumber(), 0);
}

/** Nhân số tiền với tỷ lệ phần trăm — làm tròn về integer */
export function multiplyRate(amount: number, rate: number): number {
  return new Decimal(amount).times(rate).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber();
}

/** Tính thuế GTGT theo tỷ lệ nhóm ngành */
export function calcVat(doanhThu: number, vatRate: number): number {
  return multiplyRate(doanhThu, vatRate);
}

/**
 * Tính thuế TNCN theo phần vượt ngưỡng miễn thuế.
 * Mốc 1 (NĐ 141) = 1.000.000.000 đồng.
 */
export function calcTncnMoc2(doanhThu: number, nguongMien: number, tncnRate: number): number {
  if (doanhThu <= nguongMien) return 0;
  return multiplyRate(doanhThu - nguongMien, tncnRate);
}

/** Tính lợi nhuận TNCN Mốc 3 — TNCN = LN × 20% */
export function calcTncnMoc3(loiNhuan: number): number {
  return multiplyRate(loiNhuan, 0.2);
}

/** Format số tiền về integer an toàn (bỏ phần thập phân nếu có) */
export function toVndInt(value: number | string): number {
  return new Decimal(value).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber();
}
