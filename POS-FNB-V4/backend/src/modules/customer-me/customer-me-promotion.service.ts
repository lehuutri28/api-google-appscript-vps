import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  ApiposPosPromotions,
  PromotionLoai,
  PromotionTrangThai,
} from '../pos/entities/apipos-pos-promotions.entity';
import { CustomerCreatePromotionDto, CustomerUpdatePromotionDto } from './dto/customer-promotion.dto';

/**
 * CustomerMePromotionService — chủ quán tự quản lý KM của quán mình
 * via Apps Script (X-License-Key, không cần admin JWT).
 *
 * Mỗi KM gắn vào customerId (từ license.customerId).
 * customerId lưu vào branchIds[0] dưới dạng "CUSTOMER:<uuid>" để phân tách.
 *
 * NOTE: Entity apipos_pos_promotions không có cột customer_id.
 * Workaround: branchIds JSONB chứa ["CUSTOMER:<customerId>"] cho KM của quán.
 * Khi admin query tất cả, filter out các KM có branchIds bắt đầu "CUSTOMER:".
 */
@Injectable()
export class CustomerMePromotionService {
  private readonly logger = new Logger(CustomerMePromotionService.name);

  constructor(
    @InjectRepository(ApiposPosPromotions)
    private readonly promoRepo: Repository<ApiposPosPromotions>,
  ) {}

  private customerMarker(customerId: string): string {
    return 'CUSTOMER:' + customerId;
  }

  /**
   * Lấy danh sách KM của quán theo customerId
   */
  async listPromotions(customerId: string): Promise<{ data: ApiposPosPromotions[]; total: number }> {
    const marker = this.customerMarker(customerId);

    // branch_ids là JSONB array. Dùng `?` operator để check chứa text.
    // (`= ANY(...)` chỉ hoạt động với array text, KHÔNG hoạt động với JSONB)
    const [data, total] = await this.promoRepo
      .createQueryBuilder('p')
      .where('p.branch_ids ? :marker', { marker })
      .orderBy('p.created_at', 'DESC')
      .getManyAndCount();

    return { data, total };
  }

  /**
   * Tạo KM mới cho quán
   */
  async createPromotion(dto: CustomerCreatePromotionDto, customerId: string): Promise<ApiposPosPromotions> {
    // Auto-gen code nếu không truyền
    let code = dto.code;
    if (!code) {
      const prefix = dto.loai.toUpperCase().slice(0, 4);
      code = prefix + '-' + Date.now().toString(36).toUpperCase();
    }

    // Kiểm tra code duy nhất
    const existing = await this.promoRepo.findOneBy({ code });
    if (existing) {
      throw new BadRequestException('Mã KM đã tồn tại. Vui lòng chọn mã khác.');
    }

    // Xác định ngày mặc định
    const now = new Date();
    const oneYearLater = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());

    const promo = this.promoRepo.create({
      code,
      tenKm: dto.ten_km,
      loai: dto.loai,
      nganhApDung: ['fnb'],
      minOrder: dto.min_order ?? 0,
      maxDiscount: dto.max_discount ?? 0,
      triggerQty: null,
      triggerAmount: null,
      valuePct: dto.gia_tri ?? null,
      valueAmount: dto.value_amount ?? null,
      comboPrice: null,
      ngayBatDau: dto.ngay_bat_dau ? new Date(dto.ngay_bat_dau) : now,
      ngayKetThuc: dto.ngay_ket_thuc ? new Date(dto.ngay_ket_thuc) : oneYearLater,
      soLanToiDa: dto.so_lan_toi_da ?? 0,
      // Gắn marker customerId vào branchIds để phân quyền
      branchIds: [this.customerMarker(customerId)],
      kenhApDung: dto.kenh_ap_dung ?? ['pos'],
      trangThai: PromotionTrangThai.ACTIVE,
    });

    const saved = await this.promoRepo.save(promo);
    this.logger.log(`Tạo KM "${saved.tenKm}" (${saved.code}) cho customer=${customerId}`);
    return saved;
  }

  /**
   * Sửa KM — chỉ được sửa KM của chính quán mình
   */
  async updatePromotion(
    id: string,
    dto: CustomerUpdatePromotionDto,
    customerId: string,
  ): Promise<ApiposPosPromotions> {
    const promo = await this._findOwnPromo(id, customerId);

    if (dto.ten_km !== undefined) promo.tenKm = dto.ten_km;
    if (dto.gia_tri !== undefined) promo.valuePct = dto.gia_tri;
    if (dto.value_amount !== undefined) promo.valueAmount = dto.value_amount;
    if (dto.min_order !== undefined) promo.minOrder = dto.min_order;
    if (dto.max_discount !== undefined) promo.maxDiscount = dto.max_discount;
    if (dto.ngay_bat_dau !== undefined) promo.ngayBatDau = new Date(dto.ngay_bat_dau);
    if (dto.ngay_ket_thuc !== undefined) promo.ngayKetThuc = new Date(dto.ngay_ket_thuc);
    if (dto.so_lan_toi_da !== undefined) promo.soLanToiDa = dto.so_lan_toi_da;
    if (dto.kenh_ap_dung !== undefined) promo.kenhApDung = dto.kenh_ap_dung;

    return this.promoRepo.save(promo);
  }

  /**
   * Soft delete — set trangThai=EXPIRED
   */
  async deletePromotion(id: string, customerId: string): Promise<{ success: boolean }> {
    const promo = await this._findOwnPromo(id, customerId);
    promo.trangThai = PromotionTrangThai.EXPIRED;
    await this.promoRepo.save(promo);
    return { success: true };
  }

  /**
   * Tìm KM thuộc sở hữu customerId — throw 404/403 nếu không phải
   */
  private async _findOwnPromo(id: string, customerId: string): Promise<ApiposPosPromotions> {
    const promo = await this.promoRepo.findOneBy({ id });
    if (!promo) throw new NotFoundException('Khuyến mãi không tồn tại');

    const marker = this.customerMarker(customerId);
    if (!promo.branchIds?.includes(marker)) {
      throw new BadRequestException('Bạn không có quyền chỉnh sửa khuyến mãi này');
    }
    return promo;
  }
}
