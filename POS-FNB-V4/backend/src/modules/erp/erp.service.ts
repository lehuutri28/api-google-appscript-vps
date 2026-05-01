import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';
import { ApiposPosOrders, OrderStatus } from '../pos/entities/apipos-pos-orders.entity';
import { ApiposPosCustomers } from '../pos/entities/apipos-pos-customers.entity';
import { LoaiThuChi } from '../finance/entities/apipos-finance-categories.entity';
import {
  ErpCustomerQueryDto,
  ErpTaxStatsQueryDto,
  ErpOrdersAggregateQueryDto,
  ErpInactiveCustomersQueryDto,
  ErpHeavyUsersQueryDto,
  ErpExpenseTrendQueryDto,
} from './dto/erp.dto';

@Injectable()
export class ErpService {
  private readonly logger = new Logger(ErpService.name);

  constructor(
    @InjectRepository(ApiposCustomers)
    private readonly customerRepo: Repository<ApiposCustomers>,
    @InjectRepository(ApiposLicKeys)
    private readonly licRepo: Repository<ApiposLicKeys>,
    @InjectRepository(ApiposFinanceThuChi)
    private readonly thuChiRepo: Repository<ApiposFinanceThuChi>,
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
    @InjectRepository(ApiposPosCustomers)
    private readonly posCustomerRepo: Repository<ApiposPosCustomers>,
    private readonly dataSource: DataSource,
  ) {}

  // ──────────────────────────────────────────────────────────────────────────
  // B1. Customers
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * List KH POS-FNB đăng ký.
   * status: active = có license đang active | inactive = không có hoặc expired.
   */
  async listCustomers(q: ErpCustomerQueryDto) {
    const qb = this.customerRepo
      .createQueryBuilder('c')
      .leftJoin(
        ApiposLicKeys,
        'lic',
        'lic.customer_id = c.id AND lic.active = true AND (lic.expire_date IS NULL OR lic.expire_date > NOW())',
      )
      .select([
        'c.id AS id',
        'c.name AS name',
        'c.phone AS phone',
        'c.email AS email',
        'c.business_name AS business_name',
        'c.business_type AS business_type',
        'c.registered_at AS registered_at',
        'c.updated_at AS updated_at',
        "CASE WHEN lic.id IS NOT NULL THEN 'active' ELSE 'inactive' END AS status",
        'lic.plan AS plan',
        'lic.expire_date AS expire_date',
      ]);

    if (q.status === 'active') {
      qb.where('lic.id IS NOT NULL');
    } else if (q.status === 'inactive') {
      qb.where('lic.id IS NULL');
    }

    if (q.since) qb.andWhere('c.registered_at >= :since', { since: q.since });

    const page = q.page ?? 1;
    const limit = q.limit ?? 50;

    // Count total
    const total = await qb.getCount();

    const items = await qb
      .orderBy('c.registered_at', 'DESC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getRawMany();

    return { items, total, page, limit };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // B2. Tax Stats
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Thống kê thuế: DT chịu thuế, thuế ước tính, theo tháng/quý.
   * Dùng finance_thuchi aggregate với effective chiu_thue = true.
   */
  async taxStats(q: ErpTaxStatsQueryDto) {
    const year = q.year ?? new Date().getFullYear();
    const aggregate = q.aggregate ?? 'monthly';

    const groupExpr = aggregate === 'quarterly'
      ? `CONCAT(EXTRACT(YEAR FROM t.ngay::date)::text, '-Q', CEIL(EXTRACT(MONTH FROM t.ngay::date)/3.0)::text)`
      : `TO_CHAR(t.ngay::date, 'YYYY-MM')`;

    const rows = await this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoin('t.category', 'c')
      .select([
        `${groupExpr} AS ky`,
        'SUM(t.so_tien::bigint) AS doanh_thu',
        // Thuế ước tính = 1% GTGT + 0.5% TNCN (nhóm III F&B TT 40) — placeholder
        'ROUND(SUM(t.so_tien::bigint) * 0.01) AS thue_gtgt_uoc',
        'ROUND(SUM(t.so_tien::bigint) * 0.005) AS thue_tncn_uoc',
      ])
      .where(`t.loai = 'THU' AND t.transfer_group_id IS NULL`)
      .andWhere('COALESCE(t.chiu_thue_override, c.chiu_thue) = TRUE')
      .andWhere(`EXTRACT(YEAR FROM t.ngay::date) = :year`, { year })
      .groupBy('ky')
      .orderBy('ky', 'ASC')
      .getRawMany<{
        ky: string;
        doanh_thu: string;
        thue_gtgt_uoc: string;
        thue_tncn_uoc: string;
      }>();

    // Lũy kế YTD
    let ytd = 0;
    const result = rows.map((r) => {
      const dt = Number(r.doanh_thu);
      ytd += dt;
      return {
        ky: r.ky,
        doanh_thu: dt,
        doanh_thu_ytd: ytd,
        thue_gtgt_uoc: Number(r.thue_gtgt_uoc),
        thue_tncn_uoc: Number(r.thue_tncn_uoc),
        tong_thue_uoc: Number(r.thue_gtgt_uoc) + Number(r.thue_tncn_uoc),
      };
    });

    return { year, aggregate, rows: result, ytd_total: ytd };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // B3. Orders Aggregate
  // ──────────────────────────────────────────────────────────────────────────

  async ordersAggregate(q: ErpOrdersAggregateQueryDto) {
    const qb = this.orderRepo
      .createQueryBuilder('o')
      .select([
        'o.branch_id AS branch_id',
        'COUNT(*) AS total_orders',
        'SUM(o.tong_thanh_toan) AS tong_doanh_thu',
        'ROUND(AVG(o.tong_thanh_toan)) AS avg_order_value',
        `COUNT(*) FILTER (WHERE o.trang_thai = 'hoan_thanh') AS completed`,
        `COUNT(*) FILTER (WHERE o.trang_thai = 'da_huy') AS cancelled`,
      ])
      .where('1=1');

    if (q.branch_id) qb.andWhere('o.branch_id = :bid', { bid: q.branch_id });
    if (q.from && q.to)
      qb.andWhere('o.created_at BETWEEN :from AND :to', { from: q.from, to: q.to });
    else if (q.from) qb.andWhere('o.created_at >= :from', { from: q.from });
    else if (q.to) qb.andWhere('o.created_at <= :to', { to: q.to });

    const rows = await qb.groupBy('o.branch_id').getRawMany();

    const totals = rows.reduce(
      (acc, r) => ({
        total_orders: acc.total_orders + Number(r.total_orders),
        tong_doanh_thu: acc.tong_doanh_thu + Number(r.tong_doanh_thu),
      }),
      { total_orders: 0, tong_doanh_thu: 0 },
    );

    return { branches: rows, totals };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // B4. Inactive Customers
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * KH inactive > X ngày không có đơn hàng hoàn thành.
   * Dùng apipos_pos_customers (KH POS) + last order date.
   */
  async inactiveCustomers(q: ErpInactiveCustomersQueryDto) {
    const days = q.days ?? 30;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString();

    const page = q.page ?? 1;
    const limit = q.limit ?? 50;

    // KH POS có đơn hàng nhưng đơn cuối trước cutoff
    const qb = this.posCustomerRepo
      .createQueryBuilder('c')
      .leftJoin(
        ApiposPosOrders,
        'o',
        `o.customer_id = c.id AND o.trang_thai = 'hoan_thanh'`,
      )
      .select([
        'c.id AS id',
        'c.ten AS ten',
        'c.phone AS phone',
        'MAX(o.completed_at) AS last_order_at',
        'COUNT(o.id) AS total_orders',
      ])
      .groupBy('c.id, c.ten, c.phone')
      .having(
        'MAX(o.completed_at) < :cutoff OR MAX(o.completed_at) IS NULL',
        { cutoff: cutoffStr },
      )
      .orderBy('last_order_at', 'ASC', 'NULLS FIRST');

    const total = await qb.getCount();
    const items = await qb.offset((page - 1) * limit).limit(limit).getRawMany();

    return { days, items, total, page, limit };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // B5. Heavy Users
  // ──────────────────────────────────────────────────────────────────────────

  async heavyUsers(q: ErpHeavyUsersQueryDto) {
    const limit = q.limit ?? 10;

    const rows = await this.posCustomerRepo
      .createQueryBuilder('c')
      .innerJoin(
        ApiposPosOrders,
        'o',
        `o.customer_id = c.id AND o.trang_thai = 'hoan_thanh'`,
      )
      .select([
        'c.id AS id',
        'c.ten AS ten',
        'c.phone AS phone',
        'SUM(o.tong_thanh_toan) AS tong_chi_tieu',
        'COUNT(o.id) AS so_don',
        'ROUND(AVG(o.tong_thanh_toan)) AS avg_don',
        'MAX(o.completed_at) AS last_order_at',
      ])
      .groupBy('c.id, c.ten, c.phone')
      .orderBy('tong_chi_tieu', 'DESC')
      .limit(limit)
      .getRawMany();

    return {
      top: rows.map((r) => ({
        ...r,
        tong_chi_tieu: Number(r.tong_chi_tieu),
        so_don: Number(r.so_don),
        avg_don: Number(r.avg_don),
      })),
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // B6. Expense Trend
  // ──────────────────────────────────────────────────────────────────────────

  async expenseTrend(q: ErpExpenseTrendQueryDto) {
    const period = q.period ?? 'this_year';
    let year: number;

    if (period === 'last_year') {
      year = new Date().getFullYear() - 1;
    } else if (/^\d{4}$/.test(period)) {
      year = parseInt(period, 10);
    } else {
      year = new Date().getFullYear();
    }

    const rows = await this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoin('t.category', 'c')
      .select([
        `TO_CHAR(t.ngay::date, 'YYYY-MM') AS ky`,
        'c.code AS category_code',
        'c.name AS category_name',
        'SUM(t.so_tien::bigint) AS tong',
      ])
      .where(`t.loai = 'CHI' AND t.transfer_group_id IS NULL`)
      .andWhere(`EXTRACT(YEAR FROM t.ngay::date) = :year`, { year })
      .groupBy('ky, c.code, c.name')
      .orderBy('ky', 'ASC')
      .addOrderBy('tong', 'DESC')
      .getRawMany<{
        ky: string;
        category_code: string;
        category_name: string;
        tong: string;
      }>();

    // Pivot theo tháng → {ky, by_category}
    const byKy: Record<string, { tong_chi: number; categories: Record<string, number> }> = {};
    for (const r of rows) {
      if (!byKy[r.ky]) byKy[r.ky] = { tong_chi: 0, categories: {} };
      const val = Number(r.tong);
      byKy[r.ky].tong_chi += val;
      byKy[r.ky].categories[r.category_code] = val;
    }

    return {
      year,
      months: Object.entries(byKy).map(([ky, data]) => ({ ky, ...data })),
    };
  }
}
