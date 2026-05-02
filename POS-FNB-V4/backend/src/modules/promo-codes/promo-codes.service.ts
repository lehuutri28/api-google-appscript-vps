import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposPromoCodes, GrantType } from './entities/apipos-promo-codes.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { VerifyPromoDto } from './dto/verify-promo.dto';

export interface PromoVerifySuccess {
  valid: true;
  promo_grant: GrantType | null;
  promo_discount: number;
  final_amount: number;
}

export interface PromoVerifyFail {
  valid: false;
  reason: string;
}

export type PromoVerifyResult = PromoVerifySuccess | PromoVerifyFail;

@Injectable()
export class PromoCodesService {
  constructor(
    @InjectRepository(ApiposPromoCodes)
    private readonly promoRepo: Repository<ApiposPromoCodes>,

    @InjectRepository(ApiposLicOrders)
    private readonly ordersRepo: Repository<ApiposLicOrders>,
  ) {}

  /**
   * Verify mã khuyến mãi.
   * Rules:
   * 1. Mã tồn tại, is_active=true, trong khoảng valid_from..valid_until
   * 2. used_count < max_uses (nếu có giới hạn)
   * 3. Email dùng mã này (với status='paid') < per_email_limit
   * 4. Tính discount + promo_grant
   */
  async verify(dto: VerifyPromoDto): Promise<PromoVerifyResult> {
    const { code, email, base_amount } = dto;
    const now = new Date();

    // 1. Tìm mã
    const promo = await this.promoRepo.findOne({
      where: { code: code.toUpperCase(), isActive: true },
    });

    if (!promo) {
      return { valid: false, reason: 'Mã khuyến mãi không tồn tại hoặc đã bị tắt' };
    }

    // Kiểm tra thời hạn
    if (promo.validFrom > now) {
      return { valid: false, reason: 'Mã khuyến mãi chưa có hiệu lực' };
    }
    if (promo.validUntil && promo.validUntil < now) {
      return { valid: false, reason: 'Mã khuyến mãi đã hết hạn' };
    }

    // 2. Kiểm tra giới hạn tổng số lần dùng
    if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
      return { valid: false, reason: 'Mã khuyến mãi đã hết lượt sử dụng' };
    }

    // 3. Kiểm tra per_email_limit: đếm đơn paid của email này có dùng mã này chưa
    const usedByEmail = await this.ordersRepo
      .createQueryBuilder('o')
      .where('o.email = :email', { email })
      .andWhere('o.promo_code = :code', { code: code.toUpperCase() })
      .andWhere("o.status = 'paid'")
      .getCount();

    if (usedByEmail >= promo.perEmailLimit) {
      return { valid: false, reason: 'Email này đã sử dụng mã khuyến mãi tối đa số lần cho phép' };
    }

    // 4. Tính discount
    let promo_discount = 0;
    let promo_grant: GrantType | null = null;

    switch (promo.grantType) {
      case 'percent': {
        const pct = Number(promo.grantValue ?? 0);
        promo_discount = Math.floor((base_amount * pct) / 100);
        promo_grant = 'percent';
        break;
      }
      case 'amount': {
        promo_discount = Math.min(Number(promo.grantValue ?? 0), base_amount);
        promo_grant = 'amount';
        break;
      }
      case 'free_1m':
      case 'free_6m':
      case 'free_1y':
      case 'free_lifetime':
        // Tặng toàn bộ — khách không cần trả
        promo_discount = base_amount;
        promo_grant = promo.grantType;
        break;
    }

    const final_amount = Math.max(0, base_amount - promo_discount);

    return {
      valid: true,
      promo_grant,
      promo_discount,
      final_amount,
    };
  }

  /**
   * Tăng used_count atomically.
   * Gọi sau khi order chính thức paid hoặc promo free cấp key.
   */
  async incrementUsed(code: string): Promise<void> {
    await this.promoRepo
      .createQueryBuilder()
      .update(ApiposPromoCodes)
      .set({ usedCount: () => 'used_count + 1' })
      .where('code = :code', { code: code.toUpperCase() })
      .execute();
  }

  /** Admin: tạo mã mới */
  async create(data: Partial<ApiposPromoCodes>): Promise<ApiposPromoCodes> {
    const entity = this.promoRepo.create({
      ...data,
      code: (data.code ?? '').toUpperCase(),
    });
    return this.promoRepo.save(entity);
  }

  /** Admin: list có filter */
  async findAll(filter: { is_active?: boolean; grant_type?: string }): Promise<ApiposPromoCodes[]> {
    const qb = this.promoRepo.createQueryBuilder('p').orderBy('p.createdAt', 'DESC');
    if (filter.is_active !== undefined) {
      qb.andWhere('p.is_active = :is_active', { is_active: filter.is_active });
    }
    if (filter.grant_type) {
      qb.andWhere('p.grant_type = :grant_type', { grant_type: filter.grant_type });
    }
    return qb.getMany();
  }

  async findByCode(code: string): Promise<ApiposPromoCodes | null> {
    return this.promoRepo.findOne({ where: { code: code.toUpperCase() } });
  }

  async update(id: string, data: Partial<ApiposPromoCodes>): Promise<ApiposPromoCodes> {
    await this.promoRepo.update(id, data);
    return this.promoRepo.findOneOrFail({ where: { id } });
  }

  /** Soft delete = tắt is_active */
  async softDelete(id: string): Promise<void> {
    await this.promoRepo.update(id, { isActive: false });
  }
}
