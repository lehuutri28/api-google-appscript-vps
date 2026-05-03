import {
  Injectable,
  NotFoundException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ApiposLicKeys } from './entities/apipos-lic-keys.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { AuditService } from '../../common/audit/audit.service';
import { ILicenseIssuer } from '../../common/interfaces/license-issuer.interface';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import {
  addDays,
  generateLicenseKey,
  normalizePlan,
} from '../../common/helpers/license.helper';

/** Kết quả trả về khi cấp key */
export interface IssueResult {
  license_key: string;
  license_id: string;
  expire_date: Date | null;
  duration_type: 'time_limited' | 'lifetime';
}

@Injectable()
export class LicenseService implements ILicenseIssuer {
  private readonly logger = new Logger(LicenseService.name);

  constructor(
    @InjectRepository(ApiposLicKeys)
    private readonly licKeys: Repository<ApiposLicKeys>,

    @InjectRepository(ApiposLicOrders)
    private readonly ordersRepo: Repository<ApiposLicOrders>,

    @InjectRepository(ApiposCustomers)
    private readonly customersRepo: Repository<ApiposCustomers>,

    @InjectDataSource()
    private readonly dataSource: DataSource,

    private readonly auditService: AuditService,

    private readonly config: ConfigService,
  ) {}

  // ─── ILicenseIssuer implementation ──────────────────────────────────────────

  /**
   * Cấp license key từ đơn hàng đã thanh toán (hoặc promo free).
   * Idempotent: nếu order đã có pos_key_id → return key cũ.
   * Atomic: INSERT key + UPDATE order.pos_key_id trong 1 transaction (FOR UPDATE).
   *
   * @throws NotFoundException nếu order không tồn tại
   * @throws ConflictException nếu order chưa thanh toán và không phải promo free
   */
  async issueFromOrder(orderId: string): Promise<IssueResult> {
    return this.dataSource.transaction(async (em) => {
      // Lock row để tránh race condition cấp 2 key cho 1 order
      const order = await em
        .getRepository(ApiposLicOrders)
        .createQueryBuilder('o')
        .setLock('pessimistic_write')
        .where('o.id = :id', { id: orderId })
        .getOne();

      if (!order) {
        throw new NotFoundException(`Order ${orderId} không tồn tại`);
      }

      // ── Idempotent check ──────────────────────────────────────────────────────
      if (order.posKeyId) {
        const existing = await em.getRepository(ApiposLicKeys).findOne({
          where: { id: order.posKeyId },
        });
        if (existing) {
          this.logger.log(`[issueFromOrder] Idempotent — order ${orderId} đã có key ${existing.licenseKey}`);
          return {
            license_key: existing.licenseKey,
            license_id: existing.id,
            expire_date: existing.expireDate,
            duration_type: existing.durationType,
          };
        }
      }

      // ── Validate trạng thái order ─────────────────────────────────────────────
      const isPromoFree =
        order.promoGrant === 'free_lifetime' ||
        order.promoGrant === 'free_1m' ||
        order.promoGrant === 'free_6m' ||
        order.promoGrant === 'free_1y';

      if (order.status !== 'paid' && !isPromoFree) {
        throw new ConflictException(
          `Order ${orderId} chưa thanh toán (status=${order.status}). Không thể cấp key.`,
        );
      }

      // ── Upsert customer ────────────────────────────────────────────────────────
      const customerId = await this._upsertCustomer(em, order);

      // ── Tính thời hạn ─────────────────────────────────────────────────────────
      const { expire_date, duration_type } = this._calcExpiry(order);

      // ── Sinh license key (retry 3 lần nếu UNIQUE conflict) ────────────────────
      const licenseKey = await this._generateUniqueKey(em);

      // ── Xác định source ───────────────────────────────────────────────────────
      const source: string = isPromoFree ? 'order_promo_free' : 'order_paid';

      // ── INSERT key ────────────────────────────────────────────────────────────
      const keyEntity = em.getRepository(ApiposLicKeys).create({
        licenseKey,
        customerId,
        orderId: order.id,
        source,
        plan: normalizePlan(order.planCode),
        durationType: duration_type,
        paidAmount: Number(order.finalAmount) ?? 0,
        active: true,
        expireDate: expire_date,
        sheetUrl: null,
        maxDailyCalls: 10000, // paid default — cron sẽ hạ trial xuống 1000 sau
      });

      const savedKey = await em.getRepository(ApiposLicKeys).save(keyEntity);

      // ── UPDATE order.pos_key_id ───────────────────────────────────────────────
      await em
        .getRepository(ApiposLicOrders)
        .update(order.id, { posKeyId: savedKey.id });

      // ── Audit log (fire-and-forget ngoài transaction OK) ──────────────────────
      void this.auditService.log(
        'key',
        savedKey.id,
        'issued',
        {
          license_key: licenseKey,
          plan_code: order.planCode,
          expire_date,
          duration_type,
          source,
          order_id: order.id,
        },
        'system',
      );

      this.logger.log(
        `[issueFromOrder] Issued key ${licenseKey} for order ${orderId} plan=${order.planCode} expires=${expire_date?.toISOString() ?? 'lifetime'}`,
      );

      return {
        license_key: licenseKey,
        license_id: savedKey.id,
        expire_date,
        duration_type,
      };
    });
  }

  // ─── Private helpers ─────────────────────────────────────────────────────────

  /**
   * Tính expire_date và duration_type theo logic plan §4.
   * Promo override trước, sau đó theo plan_code.
   */
  private _calcExpiry(order: ApiposLicOrders): {
    expire_date: Date | null;
    duration_type: 'time_limited' | 'lifetime';
  } {
    const now = new Date();

    // Promo override trước
    if (order.promoGrant === 'free_lifetime') {
      return { expire_date: null, duration_type: 'lifetime' };
    }
    if (order.promoGrant === 'free_1m') {
      return { expire_date: addDays(now, 30), duration_type: 'time_limited' };
    }
    if (order.promoGrant === 'free_6m') {
      return { expire_date: addDays(now, 180), duration_type: 'time_limited' };
    }
    if (order.promoGrant === 'free_1y') {
      return { expire_date: addDays(now, 365), duration_type: 'time_limited' };
    }

    // Theo plan_code (normalize trước)
    const plan = normalizePlan(order.planCode);
    const trialDays = Number(this.config.get<string>('TRIAL_DAYS') ?? '30');

    switch (plan) {
      case 'lifetime':
        return { expire_date: null, duration_type: 'lifetime' };
      case '1y':
        return { expire_date: addDays(now, 365), duration_type: 'time_limited' };
      case '6m':
        return { expire_date: addDays(now, 180), duration_type: 'time_limited' };
      case '1m':
        return { expire_date: addDays(now, 30), duration_type: 'time_limited' };
      case 'trial':
      default:
        return { expire_date: addDays(now, trialDays), duration_type: 'time_limited' };
    }
  }

  /**
   * Upsert customer từ thông tin trong order.
   * Return customer id.
   */
  private async _upsertCustomer(
    em: EntityManager,
    order: ApiposLicOrders,
  ): Promise<string> {
    const customerRepo = em.getRepository(ApiposCustomers);
    let customer = await customerRepo.findOne({ where: { email: order.email } });

    if (!customer) {
      customer = customerRepo.create({
        email: order.email,
        phone: order.phone,
        name: order.ownerName ?? order.shopName,
        businessName: order.shopName,
      });
    } else {
      customer.phone = order.phone;
      customer.businessName = order.shopName;
      if (order.ownerName) customer.name = order.ownerName;
    }

    const saved = await customerRepo.save(customer);
    return saved.id;
  }

  /**
   * Sinh license key unique — retry tối đa 3 lần nếu gặp UNIQUE conflict.
   * Trường hợp collision cực kỳ hiếm (charset 32^6 = ~1 tỷ per segment).
   */
  private async _generateUniqueKey(
    em: EntityManager,
  ): Promise<string> {
    const keyRepo = em.getRepository(ApiposLicKeys);
    for (let attempt = 0; attempt < 3; attempt++) {
      const candidate = generateLicenseKey();
      const existing = await keyRepo.findOne({ where: { licenseKey: candidate } });
      if (!existing) return candidate;
      this.logger.warn(`[_generateUniqueKey] Collision attempt ${attempt + 1}: ${candidate}`);
    }
    // Fallback vô cùng hiếm — thêm timestamp để thoát
    return `${generateLicenseKey()}-${Date.now().toString(36).toUpperCase()}`;
  }

  // ─── CRUD methods (giữ nguyên từ trước) ─────────────────────────────────────

  async create(dto: CreateLicenseDto): Promise<ApiposLicKeys> {
    const existing = await this.licKeys.findOne({ where: { licenseKey: dto.licenseKey } });
    if (existing) {
      throw new ConflictException(`License key "${dto.licenseKey}" đã tồn tại`);
    }

    const entity = this.licKeys.create({
      ...dto,
      expireDate: dto.expireDate ? new Date(dto.expireDate) : null,
    });
    return this.licKeys.save(entity);
  }

  async findAll(): Promise<ApiposLicKeys[]> {
    return this.licKeys.find({
      relations: ['customer'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ApiposLicKeys> {
    const license = await this.licKeys.findOne({
      where: { id },
      relations: ['customer', 'sheetBindings'],
    });
    if (!license) throw new NotFoundException(`License ${id} không tồn tại`);
    return license;
  }

  async update(id: string, dto: UpdateLicenseDto): Promise<ApiposLicKeys> {
    const license = await this.findOne(id);
    const updated = this.licKeys.merge(license, {
      ...dto,
      expireDate: dto.expireDate ? new Date(dto.expireDate) : license.expireDate,
    });
    return this.licKeys.save(updated);
  }

  async deactivate(id: string): Promise<void> {
    await this.findOne(id);
    await this.licKeys.update(id, { active: false });
  }

  /**
   * Public — Apps Script Wizard kích hoạt license + bind sheet.
   *
   * Validate license → tồn tại + active + chưa hết hạn → upsert sheet binding
   * → update last_used_at → return {plan, expiry_date}.
   *
   * Throws:
   *   - NotFoundException nếu license_key không tồn tại
   *   - ForbiddenException nếu license bị khóa hoặc hết hạn
   */
  async activate(
    licenseKey: string,
    sheetId: string,
  ): Promise<{ plan: string; expiry_date: string | null; license_key: string; bound_at: string }> {
    const license = await this.licKeys.findOne({ where: { licenseKey } });
    if (!license) {
      throw new NotFoundException(
        'License key không tồn tại. Vui lòng kiểm tra lại hoặc liên hệ Wecha.',
      );
    }
    if (!license.active) {
      throw new ConflictException('License đã bị tạm khóa. Liên hệ Wecha để kích hoạt lại.');
    }
    if (
      license.durationType === 'time_limited' &&
      license.expireDate &&
      license.expireDate.getTime() < Date.now()
    ) {
      throw new ConflictException(
        `License đã hết hạn ngày ${license.expireDate.toISOString().slice(0, 10)}. Vui lòng gia hạn.`,
      );
    }

    // Upsert sheet binding (1 license có thể bind nhiều sheet — nhiều chi nhánh)
    const boundAt = new Date();
    await this.dataSource.query(
      `INSERT INTO apipos_lic_sheet_bindings (license_id, sheet_id, bound_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (license_id, sheet_id) DO UPDATE SET bound_at = EXCLUDED.bound_at`,
      [license.id, sheetId, boundAt],
    );

    // Update last_used_at
    await this.licKeys.update(license.id, { lastUsedAt: boundAt });

    // Audit log fire-and-forget
    this.auditService
      .log('key', license.id, 'verified', { action_detail: 'activate', sheet_id: sheetId, license_key: licenseKey })
      .catch(() => {});

    this.logger.log(
      `License activated: ${licenseKey} → sheet ${sheetId.slice(0, 12)}... (plan=${license.plan})`,
    );

    return {
      license_key: license.licenseKey,
      plan: license.plan,
      expiry_date: license.expireDate ? license.expireDate.toISOString() : null,
      bound_at: boundAt.toISOString(),
    };
  }
}
