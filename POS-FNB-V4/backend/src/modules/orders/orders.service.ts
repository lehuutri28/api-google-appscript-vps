import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as crypto from 'crypto';
import { ApiposLicOrders, LicPlanCode } from './entities/apipos-lic-orders.entity';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { PromoCodesService } from '../promo-codes/promo-codes.service';
import { AuditService } from '../../common/audit/audit.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ApplyPromoDto } from './dto/apply-promo.dto';
import { ListOrdersDto } from './dto/list-orders.dto';
import { ILicenseIssuer, LICENSE_ISSUER } from '../../common/interfaces/license-issuer.interface';

/** Giá gốc theo plan_code (VND) */
const PLAN_PRICES: Record<string, number> = {
  trial: 0,
  '1m': 99000,
  '6m': 250000,
  '1y': 500000,
  lifetime: 2500000,
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(ApiposLicOrders)
    private readonly ordersRepo: Repository<ApiposLicOrders>,

    @InjectRepository(ApiposCustomers)
    private readonly customersRepo: Repository<ApiposCustomers>,

    private readonly promoService: PromoCodesService,
    private readonly auditService: AuditService,

    @InjectDataSource()
    private readonly dataSource: DataSource,

    @Inject(LICENSE_ISSUER)
    private readonly licenseIssuer: ILicenseIssuer,
  ) {}

  // ─── helpers ────────────────────────────────────────────────────────────────

  /**
   * Sinh token 8 ký tự A-Z0-9.
   * crypto.randomBytes(6) → base64url 8 char → uppercase → strip non-alphanum → slice 8.
   */
  private generateToken(): string {
    return crypto
      .randomBytes(6)
      .toString('base64url')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .padEnd(8, 'X')
      .slice(0, 8);
  }

  /** Upsert customer theo email. Phone/name cập nhật nếu đã có. */
  private async upsertCustomer(
    email: string,
    phone: string,
    shopName: string,
    ownerName?: string,
  ): Promise<ApiposCustomers> {
    let customer = await this.customersRepo.findOne({ where: { email } });
    if (!customer) {
      customer = this.customersRepo.create({
        email,
        phone,
        name: ownerName ?? shopName,
        businessName: shopName,
      });
    } else {
      // Cập nhật thông tin mới nhất
      customer.phone = phone;
      customer.businessName = shopName;
      if (ownerName) customer.name = ownerName;
    }
    return this.customersRepo.save(customer);
  }

  // ─── public operations ───────────────────────────────────────────────────────

  /**
   * Tạo đơn đăng ký license mới.
   * - Upsert customer
   * - Tính base_amount từ plan_code
   * - Sinh token unique (retry tối đa 3 lần nếu trùng UNIQUE constraint)
   * - expires_at = now + 24h
   */
  async createOrder(dto: CreateOrderDto): Promise<ApiposLicOrders> {
    // Upsert customer trước
    await this.upsertCustomer(
      dto.email,
      dto.phone,
      dto.shop_name,
      dto.owner_name,
    );

    const baseAmount = PLAN_PRICES[dto.plan_code] ?? 0;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // +24h

    let order: ApiposLicOrders | null = null;
    let attempt = 0;

    // Retry tối đa 3 lần nếu token trùng (UNIQUE constraint)
    while (attempt < 3) {
      attempt++;
      const token = this.generateToken();

      try {
        const entity = this.ordersRepo.create({
          orderToken: token,
          email: dto.email,
          phone: dto.phone,
          shopName: dto.shop_name,
          ownerName: dto.owner_name ?? null,
          address: dto.address ?? null,
          zaloPhone: dto.zalo_phone ?? null,
          industry: dto.industry ?? null,
          planCode: dto.plan_code as LicPlanCode,
          baseAmount,
          finalAmount: baseAmount,
          status: 'pending',
          expiresAt,
          rawFormJson: dto as object,
        });
        order = await this.ordersRepo.save(entity);
        break;
      } catch (err: unknown) {
        // PostgreSQL unique_violation = code '23505'
        const pg = err as { code?: string };
        if (pg.code === '23505' && attempt < 3) {
          continue; // retry với token mới
        }
        throw err;
      }
    }

    if (!order) throw new BadRequestException('Không thể tạo đơn hàng, vui lòng thử lại');

    // Audit log: order created
    await this.auditService.log('order', order.id, 'created', {
      email: order.email,
      plan_code: order.planCode,
      base_amount: order.baseAmount,
    });

    return order;
  }

  /** Lookup đơn hàng theo token */
  async findByToken(token: string): Promise<ApiposLicOrders> {
    const order = await this.ordersRepo.findOne({
      where: { orderToken: token.toUpperCase() },
      relations: ['posKey'],
    });
    if (!order) throw new NotFoundException('Không tìm thấy đơn hàng');
    return order;
  }

  /**
   * Polling status endpoint.
   * Trả về pos_key + sheet_url chỉ khi status='paid'.
   */
  async getStatus(token: string): Promise<{
    status: string;
    pos_key?: string;
    sheet_url?: string;
    expires_at: Date;
  }> {
    const order = await this.findByToken(token);

    if (order.status === 'paid' && order.posKey) {
      return {
        status: 'paid',
        pos_key: order.posKey.licenseKey,
        sheet_url: order.posKey.sheetUrl ?? undefined,
        expires_at: order.expiresAt,
      };
    }

    return {
      status: order.status,
      expires_at: order.expiresAt,
    };
  }

  /**
   * Áp dụng mã khuyến mãi cho đơn.
   * - Nếu free_* → finalAmount=0 → gọi issueFromOrder ngay (không chờ bank).
   * - Dùng DataSource transaction để đảm bảo atomic.
   */
  async applyPromo(token: string, dto: ApplyPromoDto): Promise<ApiposLicOrders> {
    const order = await this.findByToken(token);

    if (order.status !== 'pending') {
      throw new BadRequestException('Chỉ có thể áp dụng mã cho đơn hàng đang chờ thanh toán');
    }
    if (order.expiresAt < new Date()) {
      throw new BadRequestException('Đơn hàng đã hết hạn');
    }
    if (order.promoCode) {
      throw new BadRequestException('Đơn hàng đã được áp mã khuyến mãi');
    }

    // Verify promo
    const result = await this.promoService.verify({
      code: dto.code,
      email: order.email,
      plan_code: order.planCode,
      base_amount: Number(order.baseAmount),
    });

    if (!result.valid) {
      throw new BadRequestException(result.reason);
    }

    const { promo_grant, promo_discount, final_amount } = result;
    const isFree = promo_grant?.startsWith('free_') || final_amount === 0;

    // Transaction: update order + cấp key nếu free
    const updatedOrder = await this.dataSource.transaction(async (em) => {
      // Cập nhật order
      await em.update(ApiposLicOrders, { id: order.id }, {
        promoCode: dto.code.toUpperCase(),
        promoDiscount: promo_discount,
        promoGrant: promo_grant,
        finalAmount: final_amount,
        status: isFree ? 'paid' : 'pending',
        paidAt: isFree ? new Date() : null,
      });

      const updated = await em.findOneOrFail(ApiposLicOrders, {
        where: { id: order.id },
      });

      return updated;
    });

    // Tăng used_count promo
    await this.promoService.incrementUsed(dto.code);

    // Audit: promo verified
    await this.auditService.log('order', updatedOrder.id, 'verified', {
      promo_code: dto.code,
      promo_grant,
      promo_discount,
      final_amount,
    });

    // Nếu free → cấp key ngay (ngoài transaction DB để tránh lock)
    if (isFree) {
      try {
        await this.licenseIssuer.issueFromOrder(updatedOrder.id);
        await this.auditService.log('order', updatedOrder.id, 'paid', {
          source: 'promo_free',
          promo_grant,
        });
      } catch (err) {
        // Ghi log nhưng không throw — order đã paid, key sẽ retry sau
        console.error('[OrdersService] issueFromOrder failed for promo free:', err);
      }
    }

    // Return fresh order
    return this.ordersRepo.findOneOrFail({
      where: { id: updatedOrder.id },
      relations: ['posKey'],
    });
  }

  /**
   * Cron helper: cancel các đơn pending đã quá expires_at.
   * Return số đơn đã cancel.
   */
  async cancelExpired(): Promise<number> {
    const result = await this.ordersRepo
      .createQueryBuilder()
      .update(ApiposLicOrders)
      .set({ status: 'cancelled' })
      .where("status = 'pending'")
      .andWhere('expires_at < now()')
      .execute();

    const count = result.affected ?? 0;
    if (count > 0) {
      console.log(`[OrdersService] cancelExpired: cancelled ${count} orders`);
    }
    return count;
  }

  /** Admin: list đơn có filter + pagination */
  async findAll(dto: ListOrdersDto): Promise<{ data: ApiposLicOrders[]; total: number; page: number; limit: number }> {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 20;

    const qb = this.ordersRepo
      .createQueryBuilder('o')
      .leftJoinAndSelect('o.posKey', 'posKey')
      .orderBy('o.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (dto.status) qb.andWhere("o.status = :status", { status: dto.status });
    if (dto.email) qb.andWhere("o.email = :email", { email: dto.email });
    if (dto.paid_from) qb.andWhere("o.paid_at >= :paid_from", { paid_from: new Date(dto.paid_from) });
    if (dto.paid_to) qb.andWhere("o.paid_at <= :paid_to", { paid_to: new Date(dto.paid_to) });

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  /** Admin: detail theo id */
  async findById(id: string): Promise<ApiposLicOrders> {
    const order = await this.ordersRepo.findOne({
      where: { id },
      relations: ['posKey'],
    });
    if (!order) throw new NotFoundException('Không tìm thấy đơn hàng');
    return order;
  }

  /** Admin: cancel thủ công */
  async adminCancel(id: string, actor?: string): Promise<ApiposLicOrders> {
    const order = await this.findById(id);
    if (order.status === 'paid') {
      throw new BadRequestException('Không thể hủy đơn hàng đã thanh toán');
    }
    await this.ordersRepo.update(id, { status: 'cancelled' });

    await this.auditService.log('order', id, 'cancelled', {
      previous_status: order.status,
    }, actor);

    return this.findById(id);
  }
}
