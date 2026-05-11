import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';

/**
 * M-18.0: POS Engine — logic CORE ẨN VPS.
 * Apps Script khách clone code chỉ thấy "apiPost('/v1/pos/engine/...', payload)".
 * Toàn bộ công thức tính giảm giá / hash / cost / total ẨN trong file này.
 */

interface HashRequest { plain: string }
interface VerifyRequest { plain: string; stored: string }
interface PromoCalcRequest {
  promo: { loai: string; gia_tri: number; min_order?: number; max_discount?: number };
  subtotal: number;
}
interface OrderCalcRequest {
  items: Array<{ price: number; qty: number; toppings?: Array<{ gia: number; qty?: number }> }>;
  discount?: number;
  diem_discount?: number;
  tax_rate?: number;
}
interface RecipeCostRequest {
  lines: Array<{ ingredient_id: string; so_luong: number; loai?: 'NL' | 'BTP' }>;
  ingredients: Array<{ id: string; gia: number; ten?: string; don_vi?: string }>;
}

@ApiTags('POS Engine (Core Logic Hidden)')
@Controller('v1/pos/engine')
export class PosEngineController {
  // ─── AUTH HASH/VERIFY ─────────────────────────────────────────
  @Post('auth/hash-password')
  @ApiOperation({ summary: 'Hash password SHA-256 + salt random' })
  hashPassword(@Body() body: HashRequest): { hash: string } {
    if (!body || !body.plain) throw new BadRequestException('plain required');
    const salt = randomBytes(16).toString('hex');
    const hash = createHash('sha256').update(salt + ':' + body.plain).digest('hex');
    return { hash: '$sha256$' + salt + '$' + hash };
  }

  @Post('auth/verify-password')
  @ApiOperation({ summary: 'Verify password hash + needRehash flag nếu plain' })
  verifyPassword(@Body() body: VerifyRequest): { ok: boolean; needRehash?: boolean } {
    if (!body || !body.plain || !body.stored) return { ok: false };
    const stored = String(body.stored);
    if (stored.startsWith('$sha256$')) {
      const parts = stored.split('$');
      if (parts.length < 4) return { ok: false };
      const salt = parts[2];
      const expected = parts[3];
      const computed = createHash('sha256').update(salt + ':' + body.plain).digest('hex');
      if (computed.length !== expected.length) return { ok: false };
      const ok = timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(expected, 'hex'));
      return { ok };
    }
    // Backward-compat plain compare (sheet cũ)
    if (stored === String(body.plain)) return { ok: true, needRehash: true };
    return { ok: false };
  }

  // ─── PROMO DISCOUNT ───────────────────────────────────────────
  @Post('promo/calc-discount')
  @ApiOperation({ summary: 'Tính discount theo loại promo (percent/amount/combo) + cap min/max' })
  calcPromoDiscount(@Body() body: PromoCalcRequest): {
    discount: number;
    valid: boolean;
    error?: string;
    final_total?: number;
  } {
    if (!body || !body.promo) return { discount: 0, valid: false, error: 'Thiếu promo data' };
    const subtotal = Number(body.subtotal) || 0;
    const p = body.promo;
    const minOrder = Number(p.min_order) || 0;
    if (subtotal < minOrder) {
      return {
        discount: 0,
        valid: false,
        error: `Đơn chưa đạt tối thiểu ${minOrder.toLocaleString('vi-VN')}đ (hiện ${subtotal.toLocaleString('vi-VN')}đ)`,
      };
    }
    const loai = String(p.loai || '').toLowerCase();
    const giaTri = Number(p.gia_tri) || 0;
    let discount = 0;
    if (loai === 'percent' || loai === '%') {
      discount = Math.floor((subtotal * giaTri) / 100);
    } else if (loai === 'amount' || loai === 'fixed' || loai === 'vnd') {
      discount = giaTri;
    } else if (loai === 'combo' || loai === 'gift') {
      discount = giaTri;
    } else {
      // Auto-detect: <100 = percent, >=100 = amount
      discount = giaTri < 100 ? Math.floor((subtotal * giaTri) / 100) : giaTri;
    }
    const maxDisc = Number(p.max_discount) || 0;
    if (maxDisc > 0 && discount > maxDisc) discount = maxDisc;
    if (discount > subtotal) discount = subtotal;
    if (discount < 0) discount = 0;
    return { discount, valid: true, final_total: subtotal - discount };
  }

  // ─── ORDER TOTAL ──────────────────────────────────────────────
  @Post('order/calc-total')
  @ApiOperation({ summary: 'Tổng tiền đơn (subtotal + topping per line × qty − discount − điểm + thuế)' })
  calcOrderTotal(@Body() body: OrderCalcRequest): {
    subtotal: number;
    topping_total: number;
    discount: number;
    diem_discount: number;
    tax: number;
    total: number;
  } {
    if (!body || !Array.isArray(body.items)) {
      throw new BadRequestException('items required (array)');
    }
    let subtotal = 0;
    let toppingTotal = 0;
    body.items.forEach((it) => {
      const qty = Number(it.qty) || 1;
      const price = Number(it.price) || 0;
      const base = price * qty;
      subtotal += base;
      const toppingPerOne = (it.toppings || []).reduce(
        (s, t) => s + (Number(t.gia) || 0) * (Number(t.qty) || 1),
        0,
      );
      toppingTotal += toppingPerOne * qty;
    });
    const grossSubtotal = subtotal + toppingTotal;
    const discount = Math.max(0, Number(body.discount) || 0);
    const diemDiscount = Math.max(0, Number(body.diem_discount) || 0);
    const afterDiscount = Math.max(0, grossSubtotal - discount - diemDiscount);
    const taxRate = Number(body.tax_rate) || 0;
    const tax = Math.floor((afterDiscount * taxRate) / 100);
    const total = afterDiscount + tax;
    return {
      subtotal: grossSubtotal,
      topping_total: toppingTotal,
      discount,
      diem_discount: diemDiscount,
      tax,
      total,
    };
  }

  // ─── RECIPE COST ──────────────────────────────────────────────
  @Post('cost/calc-recipe')
  @ApiOperation({ summary: 'Giá vốn món = sum(line.so_luong × ingredient.gia)' })
  calcRecipeCost(@Body() body: RecipeCostRequest): {
    cost_total: number;
    breakdown: Array<{ ingredient_id: string; ten: string; so_luong: number; gia_per_unit: number; thanh_tien: number; loai: string }>;
  } {
    if (!body || !Array.isArray(body.lines)) {
      throw new BadRequestException('lines required (array)');
    }
    const ingMap: Record<string, { gia: number; ten: string; don_vi: string }> = {};
    (body.ingredients || []).forEach((ing) => {
      ingMap[String(ing.id)] = {
        gia: Number(ing.gia) || 0,
        ten: String(ing.ten || ''),
        don_vi: String(ing.don_vi || ''),
      };
    });
    let costTotal = 0;
    const breakdown = body.lines.map((line) => {
      const ing = ingMap[String(line.ingredient_id)] || { gia: 0, ten: '', don_vi: '' };
      const sl = Number(line.so_luong) || 0;
      const thanhTien = sl * ing.gia;
      costTotal += thanhTien;
      return {
        ingredient_id: String(line.ingredient_id),
        ten: ing.ten,
        so_luong: sl,
        gia_per_unit: ing.gia,
        thanh_tien: thanhTien,
        loai: String(line.loai || 'NL').toUpperCase(),
      };
    });
    return { cost_total: costTotal, breakdown };
  }
}
