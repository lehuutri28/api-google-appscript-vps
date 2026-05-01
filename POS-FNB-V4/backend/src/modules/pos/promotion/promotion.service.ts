import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, Between } from 'typeorm';
import Decimal from 'decimal.js';
import {
  ApiposPosPromotions,
  PromotionLoai,
  PromotionTrangThai,
} from '../entities/apipos-pos-promotions.entity';
import { ApiposPosPromotionComboItems } from '../entities/apipos-pos-promotion-combo-items.entity';
import { ApiposPosPromotionGifts } from '../entities/apipos-pos-promotion-gifts.entity';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';
import {
  CreatePromotionDto,
  UpdatePromotionDto,
  GiftDto,
  PromotionFiltersDto,
  PeriodDto,
} from './promotion.dto';

/** Snapshot món trong đơn để engine tính KM */
export interface OrderItemSnapshot {
  menuItemId: string;
  ten: string;
  giaBan: number;
  giaVon: number;
  qty: number;
  tongTien: number;
  options: any[];
  categoryId?: string;
}

export interface OrderDraft {
  items: OrderItemSnapshot[];
  tongTruocGiam: number;
  customerId?: string;
  kenh: string;
  branchId: string | null;
  promoCode?: string;
}

export interface DiscountResult {
  tongGiam: number;
  promotionIds: string[];
  giftItems: { menuItemId: string; qty: number }[];
}

@Injectable()
export class PromotionService {
  private readonly logger = new Logger(PromotionService.name);

  constructor(
    @InjectRepository(ApiposPosPromotions)
    private readonly promoRepo: Repository<ApiposPosPromotions>,
    @InjectRepository(ApiposPosPromotionComboItems)
    private readonly comboItemRepo: Repository<ApiposPosPromotionComboItems>,
    @InjectRepository(ApiposPosPromotionGifts)
    private readonly giftRepo: Repository<ApiposPosPromotionGifts>,
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
    private readonly dataSource: DataSource,
  ) {}

  // ─── CRUD ────────────────────────────────────────────────────────────────

  async listPromotions(filters: PromotionFiltersDto): Promise<{ data: ApiposPosPromotions[]; total: number }> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const qb = this.promoRepo.createQueryBuilder('p').orderBy('p.created_at', 'DESC').skip(skip).take(limit);

    if (filters.trangThai) qb.andWhere('p.trang_thai = :ts', { ts: filters.trangThai });
    if (filters.loai) qb.andWhere('p.loai = :loai', { loai: filters.loai });

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async createPromotion(dto: CreatePromotionDto): Promise<ApiposPosPromotions> {
    const existing = await this.promoRepo.findOneBy({ code: dto.code });
    if (existing) throw new BadRequestException(`Mã KM "${dto.code}" đã tồn tại`);

    const promo = this.promoRepo.create({
      code: dto.code,
      tenKm: dto.tenKm,
      loai: dto.loai,
      nganhApDung: dto.nganhApDung ?? ['all'],
      minOrder: dto.minOrder ?? 0,
      maxDiscount: dto.maxDiscount ?? 0,
      triggerQty: dto.triggerQty ?? null,
      triggerAmount: dto.triggerAmount ?? null,
      valuePct: dto.valuePct ?? null,
      valueAmount: dto.valueAmount ?? null,
      comboPrice: dto.comboPrice ?? null,
      ngayBatDau: new Date(dto.ngayBatDau),
      ngayKetThuc: new Date(dto.ngayKetThuc),
      soLanToiDa: dto.soLanToiDa ?? 0,
      branchIds: dto.branchIds ?? ['ALL'],
      kenhApDung: dto.kenhApDung ?? ['pos'],
      trangThai: PromotionTrangThai.ACTIVE,
    });

    return this.promoRepo.save(promo);
  }

  async updatePromotion(id: string, dto: UpdatePromotionDto): Promise<ApiposPosPromotions> {
    const promo = await this.promoRepo.findOneBy({ id });
    if (!promo) throw new NotFoundException('Khuyến mãi không tồn tại');

    Object.assign(promo, {
      tenKm: dto.tenKm,
      loai: dto.loai,
      nganhApDung: dto.nganhApDung ?? promo.nganhApDung,
      minOrder: dto.minOrder ?? promo.minOrder,
      maxDiscount: dto.maxDiscount ?? promo.maxDiscount,
      triggerQty: dto.triggerQty ?? promo.triggerQty,
      triggerAmount: dto.triggerAmount ?? promo.triggerAmount,
      valuePct: dto.valuePct ?? promo.valuePct,
      valueAmount: dto.valueAmount ?? promo.valueAmount,
      comboPrice: dto.comboPrice ?? promo.comboPrice,
      ngayBatDau: new Date(dto.ngayBatDau),
      ngayKetThuc: new Date(dto.ngayKetThuc),
      soLanToiDa: dto.soLanToiDa ?? promo.soLanToiDa,
      branchIds: dto.branchIds ?? promo.branchIds,
      kenhApDung: dto.kenhApDung ?? promo.kenhApDung,
    });

    return this.promoRepo.save(promo);
  }

  async pausePromotion(id: string): Promise<void> {
    const promo = await this.promoRepo.findOneBy({ id });
    if (!promo) throw new NotFoundException('Khuyến mãi không tồn tại');
    await this.promoRepo.update({ id }, { trangThai: PromotionTrangThai.PAUSED });
  }

  async resumePromotion(id: string): Promise<void> {
    const promo = await this.promoRepo.findOneBy({ id });
    if (!promo) throw new NotFoundException('Khuyến mãi không tồn tại');
    await this.promoRepo.update({ id }, { trangThai: PromotionTrangThai.ACTIVE });
  }

  // ─── Gift Management ─────────────────────────────────────────────────────

  async addPromotionGift(promotionId: string, dto: GiftDto): Promise<void> {
    const promo = await this.promoRepo.findOneBy({ id: promotionId });
    if (!promo) throw new NotFoundException('Khuyến mãi không tồn tại');

    await this.giftRepo.save(
      this.giftRepo.create({
        promotionId,
        giftType: dto.giftType,
        menuItemId: dto.menuItemId ?? null,
        physicalName: dto.physicalName ?? null,
        physicalValue: dto.physicalValue ?? 0,
        stockTotal: dto.stockTotal,
        stockRemaining: dto.stockTotal,
        lowStockAlert: dto.lowStockAlert ?? 5,
        qtyPerUse: dto.qtyPerUse ?? 1,
      }),
    );
  }

  async deductGiftStock(promotionId: string, qty: number): Promise<void> {
    const gift = await this.giftRepo.findOneBy({ promotionId });
    if (!gift) throw new NotFoundException('Không tìm thấy quà tặng của KM này');
    if (gift.stockRemaining < qty) {
      throw new BadRequestException(`Kho quà tặng không đủ (còn ${gift.stockRemaining})`);
    }
    await this.giftRepo.update({ id: gift.id }, { stockRemaining: gift.stockRemaining - qty });
  }

  // ─── Engine chính ─────────────────────────────────────────────────────────

  /**
   * Tìm các KM đang áp dụng cho đơn hàng
   */
  async findEligible(items: OrderItemSnapshot[], customerId?: string): Promise<ApiposPosPromotions[]> {
    const now = new Date();
    return this.promoRepo
      .createQueryBuilder('p')
      .where('p.trang_thai = :active', { active: PromotionTrangThai.ACTIVE })
      .andWhere('p.ngay_bat_dau <= :now', { now })
      .andWhere('p.ngay_ket_thuc >= :now', { now })
      .getMany();
  }

  /**
   * Engine áp KM theo quy tắc ưu tiên:
   * - percent/amount/combo: KHÔNG chồng — chọn KM giảm nhiều nhất
   * - gift_by_*: CÓ thể chồng (vừa giảm vừa quà)
   * - points: áp riêng
   * - Mã thủ công (promoCode) ưu tiên hơn auto
   */
  async applyPromotions(order: OrderDraft): Promise<DiscountResult> {
    const now = new Date();
    const promos = await this.findEligible(order.items, order.customerId);

    // Filter theo branch + kenh
    const eligible = promos.filter((p) => {
      const branchOk =
        p.branchIds.includes('ALL') || !order.branchId || p.branchIds.includes(order.branchId);
      const kenhOk = p.kenhApDung.includes(order.kenh) || p.kenhApDung.includes('pos');
      const quotaOk = p.soLanToiDa === 0 || p.daSuDung < p.soLanToiDa;
      const minOk = order.tongTruocGiam >= p.minOrder;
      return branchOk && kenhOk && quotaOk && minOk;
    });

    // Nếu có promoCode thủ công — ưu tiên
    let manualPromo: ApiposPosPromotions | undefined;
    if (order.promoCode) {
      manualPromo = eligible.find((p) => p.code === order.promoCode);
      if (!manualPromo) {
        throw new BadRequestException(`Mã KM "${order.promoCode}" không hợp lệ hoặc hết hạn`);
      }
    }

    const result: DiscountResult = { tongGiam: 0, promotionIds: [], giftItems: [] };
    let bestDiscount = 0;
    let bestPromoId: string | undefined;

    // Tính discount cho từng loại percent/amount/combo
    for (const p of eligible) {
      const d = this.calcDiscount(p, order);
      if (d > bestDiscount) {
        bestDiscount = d;
        bestPromoId = p.id;
      }
    }

    // Nếu có mã thủ công — override best
    if (manualPromo) {
      bestDiscount = this.calcDiscount(manualPromo, order);
      bestPromoId = manualPromo.id;
    }

    if (bestDiscount > 0 && bestPromoId) {
      result.tongGiam += bestDiscount;
      result.promotionIds.push(bestPromoId);
      // Tăng counter da_su_dung
      await this.promoRepo.increment({ id: bestPromoId }, 'da_su_dung', 1);
    }

    // Áp gift_by_qty / gift_by_amount (có thể chồng với discount)
    for (const p of eligible) {
      if (
        p.loai === PromotionLoai.GIFT_BY_QTY ||
        p.loai === PromotionLoai.GIFT_BY_AMOUNT
      ) {
        const triggered = this.checkGiftTrigger(p, order);
        if (triggered) {
          const gift = await this.giftRepo.findOneBy({ promotionId: p.id });
          if (gift && gift.stockRemaining >= gift.qtyPerUse) {
            // Trừ kho quà
            await this.giftRepo.update(
              { id: gift.id },
              { stockRemaining: gift.stockRemaining - gift.qtyPerUse },
            );
            await this.promoRepo.increment({ id: p.id }, 'da_su_dung', 1);
            result.promotionIds.push(p.id);

            if (gift.menuItemId) {
              result.giftItems.push({ menuItemId: gift.menuItemId, qty: gift.qtyPerUse });
            }
          }
        }
      }

      // buy_x_get_y: tặng 1 món miễn phí
      if (p.loai === PromotionLoai.BUY_X_GET_Y && p.triggerQty) {
        const totalQty = order.items.reduce((s, i) => s + i.qty, 0);
        if (totalQty >= p.triggerQty) {
          const gift = await this.giftRepo.findOneBy({ promotionId: p.id });
          if (gift?.menuItemId && gift.stockRemaining > 0) {
            await this.giftRepo.update(
              { id: gift.id },
              { stockRemaining: gift.stockRemaining - gift.qtyPerUse },
            );
            await this.promoRepo.increment({ id: p.id }, 'da_su_dung', 1);
            result.promotionIds.push(p.id);
            result.giftItems.push({ menuItemId: gift.menuItemId, qty: gift.qtyPerUse });
          }
        }
      }
    }

    this.logger.debug(`KM áp dụng: giảm ${result.tongGiam}đ, quà: ${result.giftItems.length} món`);
    return result;
  }

  /**
   * Tính số tiền giảm cho 1 KM loại percent/amount/combo
   */
  private calcDiscount(p: ApiposPosPromotions, order: OrderDraft): number {
    switch (p.loai) {
      case PromotionLoai.PERCENT: {
        if (!p.valuePct) return 0;
        const raw = new Decimal(order.tongTruocGiam).mul(p.valuePct).div(100).toDecimalPlaces(0).toNumber();
        return p.maxDiscount > 0 ? Math.min(raw, p.maxDiscount) : raw;
      }
      case PromotionLoai.AMOUNT: {
        return p.valueAmount ?? 0;
      }
      case PromotionLoai.COMBO: {
        if (!p.comboPrice) return 0;
        // Kiểm tra đơn có đủ combo items không
        // Đơn giản hoá: nếu tổng tiền >= combo_price thì giảm (tổng - comboPrice)
        // Thực tế sẽ check từng item trong combo_items
        const comboDiscount = order.tongTruocGiam - p.comboPrice;
        return comboDiscount > 0 ? comboDiscount : 0;
      }
      default:
        return 0;
    }
  }

  /**
   * Kiểm tra trigger cho gift_by_qty / gift_by_amount
   */
  private checkGiftTrigger(p: ApiposPosPromotions, order: OrderDraft): boolean {
    if (p.loai === PromotionLoai.GIFT_BY_QTY && p.triggerQty) {
      const totalQty = order.items.reduce((s, i) => s + i.qty, 0);
      return totalQty >= p.triggerQty;
    }
    if (p.loai === PromotionLoai.GIFT_BY_AMOUNT && p.triggerAmount) {
      return order.tongTruocGiam >= p.triggerAmount;
    }
    return false;
  }

  // ─── Analytics ────────────────────────────────────────────────────────────

  /**
   * Thống kê hiệu quả KM trong khoảng thời gian
   */
  async getPromotionStats(
    promotionId: string,
    period: PeriodDto,
  ): Promise<{
    promotionId: string;
    tenKm: string;
    soLuotAp: number;
    tongGiam: number;
    roiPct: number;
  }> {
    const promo = await this.promoRepo.findOneBy({ id: promotionId });
    if (!promo) throw new NotFoundException('Khuyến mãi không tồn tại');

    // Tạm thời trả về số liệu từ da_su_dung
    // Sprint 4 sẽ join với bảng order_promotions chi tiết hơn
    return {
      promotionId,
      tenKm: promo.tenKm,
      soLuotAp: promo.daSuDung,
      tongGiam: 0, // cần join order detail — defer Sprint 4
      roiPct: 0,
    };
  }

  async getTopPromotions(
    period: PeriodDto,
    limit: number,
  ): Promise<ApiposPosPromotions[]> {
    return this.promoRepo
      .createQueryBuilder('p')
      .orderBy('p.da_su_dung', 'DESC')
      .take(limit)
      .getMany();
  }
}
