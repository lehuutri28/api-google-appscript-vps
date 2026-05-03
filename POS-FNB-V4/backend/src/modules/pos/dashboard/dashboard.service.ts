import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ApiposPosOrders, OrderStatus } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosCustomers } from '../entities/apipos-pos-customers.entity';
import {
  DashboardKpi,
  TopCustomer,
  TopItem,
  HourlyRevenue,
  DailyRevenue,
} from './dashboard.dto';

/** Helper: VN timezone ISO date string 'YYYY-MM-DD' */
function toVnDate(d: Date): string {
  return d.toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).split('/').reverse().join('-');
}

/** Helper: trả về [from, to] theo period tính từ VN midnight */
function getPeriodRange(period: string): { from: Date; to: Date } {
  const now = new Date();
  // Midnight VN time
  const vnNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
  const today = new Date(Date.UTC(vnNow.getFullYear(), vnNow.getMonth(), vnNow.getDate()));
  // End of today VN = start of tomorrow UTC
  const endToday = new Date(today.getTime() + 24 * 3600 * 1000 - 1);

  switch (period) {
    case 'week': {
      const from = new Date(today.getTime() - 6 * 24 * 3600 * 1000);
      return { from, to: endToday };
    }
    case 'month': {
      const from = new Date(Date.UTC(vnNow.getFullYear(), vnNow.getMonth(), 1));
      return { from, to: endToday };
    }
    case 'today':
    default:
      return { from: today, to: endToday };
  }
}

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
    @InjectRepository(ApiposPosOrderItems)
    private readonly orderItemRepo: Repository<ApiposPosOrderItems>,
    @InjectRepository(ApiposPosCustomers)
    private readonly customerRepo: Repository<ApiposPosCustomers>,
    private readonly dataSource: DataSource,
  ) {}

  // =========================================================================
  // GET /pos/dashboard/today|week|month
  // =========================================================================

  async getDashboardKpi(
    customerId: string,
    period: string,
    branchId?: string,
  ): Promise<DashboardKpi> {
    const { from, to } = getPeriodRange(period);

    // Base query — filter theo customerId qua license (branchId optional)
    const baseQb = this.orderRepo.createQueryBuilder('o')
      // V4 không có customerId trên order (orders thuộc về license/branch)
      // Filter theo branchId nếu có
      .where('o.created_at BETWEEN :from AND :to', { from, to });

    if (branchId && branchId !== 'ALL') {
      baseQb.andWhere('o.branch_id = :branchId', { branchId });
    }

    // ── Đơn hoàn thành ──
    const completedOrders = await baseQb
      .clone()
      .andWhere('o.trang_thai = :status', { status: OrderStatus.HOAN_THANH })
      .getMany();

    const tongDon = completedOrders.length;
    const tongTien = completedOrders.reduce((s, o) => s + o.tongThanhToan, 0);
    const tongGiam = completedOrders.reduce((s, o) => s + o.tongGiam, 0);

    // ── Đơn huỷ ──
    const soDonHuy = await baseQb.clone()
      .andWhere('o.trang_thai = :status', { status: OrderStatus.DA_HUY })
      .getCount();

    // ── Khách mới tạo trong period ──
    const soKhachMoi = await this.customerRepo.createQueryBuilder('c')
      .where('c.created_at BETWEEN :from AND :to', { from, to })
      .getCount();

    const tbDon = tongDon > 0 ? Math.round(tongTien / tongDon) : 0;

    // ── Top 5 món ──
    const top5Mon = await this.getTopItems(customerId, period, branchId, 5);

    // ── Doanh thu theo giờ ──
    const doanhThuTheoGio = await this.getRevenueByHour(customerId, period, branchId);

    // ── Chart: doanh thu theo ngày (7 ngày hoặc kỳ) ──
    const chart = await this.buildChartData(completedOrders, period, from, to);

    return {
      tongDon,
      tongTien,
      tongGiam,
      soKhachMoi,
      soDonHuy,
      tbDon,
      top5Mon,
      doanhThuTheoGio,
      chart,
    };
  }

  // =========================================================================
  // GET /pos/dashboard/top-customers
  // =========================================================================

  async getTopCustomers(
    customerId: string,
    period: string,
    branchId?: string,
    limit = 10,
  ): Promise<TopCustomer[]> {
    const { from, to } = getPeriodRange(period);
    const safeLimit = Math.min(50, Math.max(1, limit));

    // GROUP BY customer_id từ orders hoàn thành
    const rows = (await this.dataSource.query(
      `SELECT o.customer_id,
              COUNT(*)::text AS so_don,
              SUM(o.tong_thanh_toan)::text AS tong_chi_tieu
       FROM apipos_pos_orders o
       WHERE o.trang_thai = $1
         AND o.created_at BETWEEN $2 AND $3
         AND o.customer_id IS NOT NULL
         ${branchId && branchId !== 'ALL' ? 'AND o.branch_id = $5' : ''}
       GROUP BY o.customer_id
       ORDER BY tong_chi_tieu DESC
       LIMIT $4`,
      branchId && branchId !== 'ALL'
        ? [OrderStatus.HOAN_THANH, from, to, safeLimit, branchId]
        : [OrderStatus.HOAN_THANH, from, to, safeLimit],
    )) as any[];

    if (!rows.length) return [];

    // Lấy thông tin khách hàng
    const customerIds = rows.map((r: any) => r.customer_id);
    const customers = await this.customerRepo.findByIds(customerIds);
    const customerMap = new Map(customers.map(c => [c.id, c]));

    return rows.map((r: any) => {
      const c = customerMap.get(r.customer_id);
      const soDon = parseInt(r.so_don, 10);
      const tongChiTieu = parseInt(r.tong_chi_tieu, 10);
      return {
        customerId: r.customer_id,
        ten: c?.ten ?? 'Khách vãng lai',
        phone: c?.phone ?? null,
        hangVip: c?.hangVip ?? 'THUONG',
        soDon,
        tongChiTieu,
        tbDon: soDon > 0 ? Math.round(tongChiTieu / soDon) : 0,
      };
    });
  }

  // =========================================================================
  // GET /pos/dashboard/revenue-by-hour
  // =========================================================================

  async getRevenueByHour(
    customerId: string,
    period: string,
    branchId?: string,
  ): Promise<HourlyRevenue[]> {
    const { from, to } = getPeriodRange(period);

    const rows = (await this.dataSource.query(
      `SELECT EXTRACT(HOUR FROM o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::int AS gio,
              SUM(o.tong_thanh_toan)::text AS doanh_thu,
              COUNT(*)::text AS so_don
       FROM apipos_pos_orders o
       WHERE o.trang_thai = $1
         AND o.created_at BETWEEN $2 AND $3
         ${branchId && branchId !== 'ALL' ? 'AND o.branch_id = $4' : ''}
       GROUP BY gio
       ORDER BY gio`,
      branchId && branchId !== 'ALL'
        ? [OrderStatus.HOAN_THANH, from, to, branchId]
        : [OrderStatus.HOAN_THANH, from, to],
    )) as any[];

    // Khởi tạo 24 bucket
    const hourly: HourlyRevenue[] = Array.from({ length: 24 }, (_, h) => ({
      gio: h,
      doanhThu: 0,
      soDon: 0,
    }));

    for (const r of rows) {
      const h = parseInt(r.gio, 10);
      if (h >= 0 && h < 24) {
        hourly[h].doanhThu = parseInt(r.doanh_thu, 10);
        hourly[h].soDon = parseInt(r.so_don, 10);
      }
    }

    // Nếu period = week/month: chia trung bình theo ngày
    if (period === 'week') {
      hourly.forEach(h => {
        h.doanhThu = Math.round(h.doanhThu / 7);
        h.soDon = Math.round((h.soDon / 7) * 10) / 10;
      });
    } else if (period === 'month') {
      const vnNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
      const ngayDaQua = vnNow.getDate();
      if (ngayDaQua > 0) {
        hourly.forEach(h => {
          h.doanhThu = Math.round(h.doanhThu / ngayDaQua);
          h.soDon = Math.round((h.soDon / ngayDaQua) * 10) / 10;
        });
      }
    }

    return hourly;
  }

  // =========================================================================
  // GET /pos/dashboard/top-items (dùng nội bộ + expose qua endpoint riêng)
  // =========================================================================

  async getTopItems(
    customerId: string,
    period: string,
    branchId?: string,
    limit = 10,
  ): Promise<TopItem[]> {
    const { from, to } = getPeriodRange(period);
    const safeLimit = Math.min(50, Math.max(1, limit));

    const rows = (await this.dataSource.query(
      `SELECT oi.menu_item_id,
              oi.ten_snapshot,
              SUM(oi.qty)::text AS so_luong,
              SUM(oi.tong_tien)::text AS doanh_thu
       FROM apipos_pos_order_items oi
       INNER JOIN apipos_pos_orders o ON o.id = oi.order_id
       WHERE o.trang_thai = $1
         AND o.created_at BETWEEN $2 AND $3
         ${branchId && branchId !== 'ALL' ? 'AND o.branch_id = $5' : ''}
         AND oi.is_gift = false
       GROUP BY oi.menu_item_id, oi.ten_snapshot
       ORDER BY so_luong DESC
       LIMIT $4`,
      branchId && branchId !== 'ALL'
        ? [OrderStatus.HOAN_THANH, from, to, safeLimit, branchId]
        : [OrderStatus.HOAN_THANH, from, to, safeLimit],
    )) as any[];

    return rows.map((r: any) => ({
      menuItemId: r.menu_item_id,
      tenSnapshot: r.ten_snapshot,
      soLuong: parseInt(r.so_luong, 10),
      doanhThu: parseInt(r.doanh_thu, 10),
    }));
  }

  // =========================================================================
  // PRIVATE: Build chart data (group by day)
  // =========================================================================

  private buildChartData(
    orders: ApiposPosOrders[],
    period: string,
    from: Date,
    to: Date,
  ): DailyRevenue[] {
    const dayMap = new Map<string, { doanhThu: number; soDon: number }>();

    for (const o of orders) {
      const ngay = toVnDate(o.createdAt);
      const existing = dayMap.get(ngay) ?? { doanhThu: 0, soDon: 0 };
      existing.doanhThu += o.tongThanhToan;
      existing.soDon += 1;
      dayMap.set(ngay, existing);
    }

    // Tạo array đầy đủ các ngày trong khoảng (kể cả ngày 0 đơn)
    const result: DailyRevenue[] = [];
    const cursor = new Date(from);
    while (cursor <= to) {
      const ngay = toVnDate(cursor);
      const data = dayMap.get(ngay) ?? { doanhThu: 0, soDon: 0 };
      result.push({ ngay, doanhThu: data.doanhThu, soDon: data.soDon });
      cursor.setDate(cursor.getDate() + 1);
    }

    return result;
  }
}
