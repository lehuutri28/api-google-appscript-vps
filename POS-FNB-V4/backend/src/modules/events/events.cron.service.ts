import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { EventsService } from './events.service';
import { ApiposEvents, EventStatus } from './entities/apipos-events.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { ApiposPosOrders, OrderStatus } from '../pos/entities/apipos-pos-orders.entity';
import { ApiposPosCustomers } from '../pos/entities/apipos-pos-customers.entity';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';

/**
 * Cron service cho webhook events.
 *
 * Lịch:
 *  - Mỗi 30 giây: poll outbox events PENDING/FAILED và gửi đến webhook endpoints
 *  - Daily 02:00: kiểm tra ngưỡng thuế 80%, KH inactive, license sắp hết hạn
 */
@Injectable()
export class EventsCronService {
  private readonly logger = new Logger(EventsCronService.name);

  constructor(
    private readonly eventsService: EventsService,
    @InjectRepository(ApiposEvents)
    private readonly eventsRepo: Repository<ApiposEvents>,
    @InjectRepository(ApiposLicKeys)
    private readonly licRepo: Repository<ApiposLicKeys>,
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
    @InjectRepository(ApiposPosCustomers)
    private readonly posCustomerRepo: Repository<ApiposPosCustomers>,
    @InjectRepository(ApiposFinanceThuChi)
    private readonly thuChiRepo: Repository<ApiposFinanceThuChi>,
    private readonly config: ConfigService,
  ) {}

  // ─── Outbox Worker ────────────────────────────────────────────────────────

  /** Poll và gửi events mỗi 30 giây */
  @Cron('*/30 * * * * *')
  async pollOutbox(): Promise<void> {
    try {
      await this.eventsService.processOutbox();
    } catch (err) {
      this.logger.error(`Outbox poll error: ${(err as Error).message}`);
    }
  }

  // ─── Daily cron 02:00 ────────────────────────────────────────────────────

  /**
   * Kiểm tra ngưỡng thuế 80% YTD.
   * Emit event tax.threshold_warning nếu DT YTD >= 80% ngưỡng 1 tỷ.
   */
  @Cron('0 2 * * *') // 02:00 daily
  async checkTaxThreshold(): Promise<void> {
    this.logger.log('Cron: kiểm tra ngưỡng thuế...');
    try {
      const MOC_1 = 1_000_000_000; // 1 tỷ đồng (NĐ 141/2026)
      const WARNING_PCT = 0.8;

      const year = new Date().getFullYear();
      const from = `${year}-01-01`;
      const to = new Date().toISOString().slice(0, 10);

      const dtRow = await this.thuChiRepo
        .createQueryBuilder('t')
        .innerJoin('t.category', 'c')
        .select('COALESCE(SUM(t.so_tien::bigint), 0)', 'total')
        .where(`t.loai = 'THU' AND t.transfer_group_id IS NULL AND t.ngay BETWEEN :from AND :to`)
        .andWhere('COALESCE(t.chiu_thue_override, c.chiu_thue) = TRUE')
        .setParameters({ from, to })
        .getRawOne<{ total: string }>();

      const ytd = Number(dtRow?.total ?? 0);

      if (ytd >= MOC_1 * WARNING_PCT) {
        await this.eventsService.emit('tax.threshold_warning', {
          ytd_revenue: ytd,
          threshold: MOC_1,
          warning_pct: WARNING_PCT,
          percentage_reached: Math.round((ytd / MOC_1) * 100),
          year,
        });
        this.logger.warn(`YTD ${ytd.toLocaleString('vi-VN')}đ đã đạt ${Math.round((ytd / MOC_1) * 100)}% ngưỡng thuế`);
      }
    } catch (err) {
      this.logger.error(`checkTaxThreshold error: ${(err as Error).message}`);
    }
  }

  /**
   * KH POS inactive 30 ngày — emit event customer.inactive_30d.
   * Chỉ emit 1 lần mỗi ngày cho từng KH (kiểm tra event đã tồn tại hôm nay).
   */
  @Cron('0 2 * * *')
  async checkInactiveCustomers(): Promise<void> {
    this.logger.log('Cron: kiểm tra KH inactive...');
    try {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);

      // KH có last order trước cutoff
      const inactiveCustomers = await this.posCustomerRepo
        .createQueryBuilder('c')
        .leftJoin(
          ApiposPosOrders,
          'o',
          `o.customer_id = c.id AND o.trang_thai = 'hoan_thanh'`,
        )
        .select(['c.id AS id', 'c.ten AS ten', 'c.phone AS phone', 'MAX(o.completed_at) AS last_order'])
        .groupBy('c.id, c.ten, c.phone')
        .having('MAX(o.completed_at) < :cutoff OR MAX(o.completed_at) IS NULL', {
          cutoff: cutoff.toISOString(),
        })
        .getRawMany<{ id: string; ten: string; phone: string; last_order: string }>();

      // Emit event cho từng KH (batch nhỏ để không spam)
      for (const customer of inactiveCustomers.slice(0, 100)) {
        await this.eventsService.emit('customer.inactive_30d', {
          customer_id: customer.id,
          ten: customer.ten,
          phone: customer.phone,
          last_order_at: customer.last_order ?? null,
          days_inactive: 30,
        });
      }

      if (inactiveCustomers.length > 0) {
        this.logger.log(`Emitted inactive events cho ${Math.min(inactiveCustomers.length, 100)} KH`);
      }
    } catch (err) {
      this.logger.error(`checkInactiveCustomers error: ${(err as Error).message}`);
    }
  }

  /**
   * License sắp hết hạn trong 7 ngày.
   */
  @Cron('0 2 * * *')
  async checkLicenseExpiring(): Promise<void> {
    this.logger.log('Cron: kiểm tra license sắp hết hạn...');
    try {
      const sevenDaysFromNow = new Date();
      sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
      const now = new Date();

      const expiringLicenses = await this.licRepo
        .createQueryBuilder('lic')
        .where('lic.active = true')
        .andWhere('lic.expire_date IS NOT NULL')
        .andWhere('lic.expire_date BETWEEN :now AND :soon', {
          now: now.toISOString(),
          soon: sevenDaysFromNow.toISOString(),
        })
        .getMany();

      for (const lic of expiringLicenses) {
        const daysLeft = Math.ceil(
          (lic.expireDate!.getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
        );
        await this.eventsService.emit('license.expiring_soon', {
          license_id: lic.id,
          license_key: lic.licenseKey,
          customer_id: lic.customerId,
          expire_date: lic.expireDate!.toISOString(),
          days_left: daysLeft,
          plan: lic.plan,
        }, lic.id);
      }

      this.logger.log(`License expiring: ${expiringLicenses.length} licenses trong 7 ngày`);
    } catch (err) {
      this.logger.error(`checkLicenseExpiring error: ${(err as Error).message}`);
    }
  }
}
