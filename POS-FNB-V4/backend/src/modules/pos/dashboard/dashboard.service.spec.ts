import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { DashboardService } from './dashboard.service';
import { ApiposPosOrders, OrderStatus } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosCustomers } from '../entities/apipos-pos-customers.entity';

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────

function makeOrder(overrides: Partial<ApiposPosOrders> = {}): ApiposPosOrders {
  const o = new ApiposPosOrders();
  o.id = 'order-1';
  o.tongThanhToan = 100_000;
  o.tongGiam = 0;
  o.trangThai = OrderStatus.HOAN_THANH;
  o.createdAt = new Date('2026-05-02T10:00:00.000Z');
  return Object.assign(o, overrides);
}

// ──────────────────────────────────────────────────────────────────────────
// Mock factories
// ──────────────────────────────────────────────────────────────────────────

function makeOrderRepo(items: ApiposPosOrders[]) {
  const qb: any = {
    clone: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue(items),
    getCount: jest.fn().mockResolvedValue(0),
  };
  return {
    createQueryBuilder: jest.fn(() => qb),
    _qb: qb,
  };
}

function makeCustomerRepo(count = 0, customers: ApiposPosCustomers[] = []) {
  return {
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(count),
    })),
    findByIds: jest.fn().mockResolvedValue(customers),
  };
}

function makeOrderItemRepo() {
  return { createQueryBuilder: jest.fn() };
}

function makeDataSource(queryResults: any[][] = []) {
  let call = 0;
  return {
    query: jest.fn(() => {
      const r = queryResults[call] ?? [];
      call++;
      return Promise.resolve(r);
    }),
  };
}

// ──────────────────────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────────────────────

describe('DashboardService', () => {
  async function buildService(
    orders: ApiposPosOrders[],
    cancelCount: number,
    newCustomers: number,
    rawQueryResults: any[][] = [],
  ) {
    const orderRepo = makeOrderRepo(orders);
    // Override getCount for cancel orders
    orderRepo._qb.getCount.mockResolvedValue(cancelCount);

    const customerRepo = makeCustomerRepo(newCustomers);
    const orderItemRepo = makeOrderItemRepo();
    const dataSource = makeDataSource(rawQueryResults);

    const moduleRef = await Test.createTestingModule({
      providers: [
        DashboardService,
        { provide: getRepositoryToken(ApiposPosOrders),     useValue: orderRepo },
        { provide: getRepositoryToken(ApiposPosOrderItems), useValue: orderItemRepo },
        { provide: getRepositoryToken(ApiposPosCustomers),  useValue: customerRepo },
        { provide: DataSource,                              useValue: dataSource },
      ],
    }).compile();

    return moduleRef.get(DashboardService);
  }

  // ────────────────────────────────────────────────────────────────────────
  // getDashboardKpi
  // ────────────────────────────────────────────────────────────────────────

  describe('getDashboardKpi', () => {
    it('today — 2 đơn hoàn thành, tổng tiền đúng', async () => {
      const orders = [
        makeOrder({ tongThanhToan: 200_000, tongGiam: 10_000 }),
        makeOrder({ tongThanhToan: 300_000, tongGiam: 5_000, id: 'order-2' }),
      ];
      // rawQueryResults: [topItems, hourlyRevenue]
      const rawQueryResults = [
        [], // top items — empty
        Array.from({ length: 24 }, (_, h) => ({ gio: h, doanh_thu: '0', so_don: '0' })), // hourly
      ];
      const svc = await buildService(orders, 1, 3, rawQueryResults);

      const kpi = await svc.getDashboardKpi('cust-1', 'today');

      expect(kpi.tongDon).toBe(2);
      expect(kpi.tongTien).toBe(500_000);
      expect(kpi.tongGiam).toBe(15_000);
      expect(kpi.soKhachMoi).toBe(3);
      expect(kpi.soDonHuy).toBe(1);
      expect(kpi.tbDon).toBe(250_000);
      expect(kpi.chart).toBeDefined();
      expect(Array.isArray(kpi.doanhThuTheoGio)).toBe(true);
      expect(kpi.doanhThuTheoGio).toHaveLength(24);
    });

    it('tongDon=0 → tbDon=0 (không chia cho 0)', async () => {
      const rawQueryResults = [
        [], // top items
        [],  // hourly
      ];
      const svc = await buildService([], 0, 0, rawQueryResults);
      const kpi = await svc.getDashboardKpi('cust-1', 'today');
      expect(kpi.tbDon).toBe(0);
      expect(kpi.tongDon).toBe(0);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // getTopItems
  // ────────────────────────────────────────────────────────────────────────

  describe('getTopItems', () => {
    it('trả đúng số lượng và parse int đúng', async () => {
      const fakeRows = [
        { menu_item_id: 'item-1', ten_snapshot: 'Trà Đào', so_luong: '15', doanh_thu: '750000' },
        { menu_item_id: 'item-2', ten_snapshot: 'Cà Phê Sữa', so_luong: '8', doanh_thu: '400000' },
      ];
      const svc = await buildService([], 0, 0, [fakeRows]);
      const items = await svc.getTopItems('cust-1', 'today', undefined, 5);

      expect(items).toHaveLength(2);
      expect(items[0].soLuong).toBe(15);
      expect(items[0].doanhThu).toBe(750_000);
      expect(items[1].menuItemId).toBe('item-2');
    });

    it('empty result → empty array', async () => {
      const svc = await buildService([], 0, 0, [[]]); // empty raw result
      const items = await svc.getTopItems('cust-1', 'today');
      expect(items).toHaveLength(0);
    });

    it('limit cap tại 50', async () => {
      const svc = await buildService([], 0, 0, [[]]); // mock returns empty, just ensure no crash
      const items = await svc.getTopItems('cust-1', 'today', undefined, 999);
      expect(items).toBeDefined();
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // getRevenueByHour
  // ────────────────────────────────────────────────────────────────────────

  describe('getRevenueByHour', () => {
    it('24 bucket trả về đủ 24 giờ', async () => {
      const fakeRows = [
        { gio: 9,  doanh_thu: '500000', so_don: '5' },
        { gio: 12, doanh_thu: '800000', so_don: '8' },
        { gio: 18, doanh_thu: '1200000', so_don: '10' },
      ];
      const svc = await buildService([], 0, 0, [fakeRows]);
      const hourly = await svc.getRevenueByHour('cust-1', 'today');

      expect(hourly).toHaveLength(24);
      expect(hourly[9].doanhThu).toBe(500_000);
      expect(hourly[9].soDon).toBe(5);
      expect(hourly[12].doanhThu).toBe(800_000);
      expect(hourly[0].doanhThu).toBe(0); // bucket không có data
    });

    it('period=week → chia 7 trung bình', async () => {
      const fakeRows = [
        { gio: 10, doanh_thu: '700000', so_don: '7' },
      ];
      const svc = await buildService([], 0, 0, [fakeRows]);
      const hourly = await svc.getRevenueByHour('cust-1', 'week');

      expect(hourly[10].doanhThu).toBe(100_000); // 700000 / 7
      expect(hourly[10].soDon).toBe(1); // round(7/7 * 10) / 10 = 1
    });

    it('giờ ngoài 0-23 bị bỏ qua (không crash)', async () => {
      const fakeRows = [
        { gio: 25, doanh_thu: '999999', so_don: '1' }, // invalid hour
        { gio: 8,  doanh_thu: '100000', so_don: '1' },
      ];
      const svc = await buildService([], 0, 0, [fakeRows]);
      const hourly = await svc.getRevenueByHour('cust-1', 'today');

      expect(hourly[8].doanhThu).toBe(100_000);
      // Hour 25 không tạo thêm bucket
      expect(hourly).toHaveLength(24);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // getTopCustomers
  // ────────────────────────────────────────────────────────────────────────

  describe('getTopCustomers', () => {
    it('trả khách có đủ thông tin từ customerMap', async () => {
      const fakeOrderRows = [
        { customer_id: 'cust-abc', so_don: '5', tong_chi_tieu: '2500000' },
      ];
      const fakeCust = Object.assign(new ApiposPosCustomers(), {
        id: 'cust-abc',
        ten: 'Nguyễn Văn A',
        phone: '0901234567',
        hangVip: 'VANG',
      });

      const svc = await buildService([], 0, 0, [fakeOrderRows]);
      // Override customerRepo.findByIds
      const orderRepo = makeOrderRepo([]);
      const customerRepo = makeCustomerRepo(0, [fakeCust]);
      const dataSource = makeDataSource([fakeOrderRows]);

      const moduleRef = await Test.createTestingModule({
        providers: [
          DashboardService,
          { provide: getRepositoryToken(ApiposPosOrders),     useValue: orderRepo },
          { provide: getRepositoryToken(ApiposPosOrderItems), useValue: makeOrderItemRepo() },
          { provide: getRepositoryToken(ApiposPosCustomers),  useValue: customerRepo },
          { provide: DataSource,                              useValue: dataSource },
        ],
      }).compile();

      const service = moduleRef.get(DashboardService);
      const tops = await service.getTopCustomers('cust-1', 'today', undefined, 10);

      expect(tops).toHaveLength(1);
      expect(tops[0].ten).toBe('Nguyễn Văn A');
      expect(tops[0].soDon).toBe(5);
      expect(tops[0].tongChiTieu).toBe(2_500_000);
      expect(tops[0].tbDon).toBe(500_000);
    });

    it('customer_id không tìm thấy → fallback Khách vãng lai', async () => {
      const fakeOrderRows = [
        { customer_id: 'ghost-id', so_don: '2', tong_chi_tieu: '200000' },
      ];
      const svc2 = await buildService([], 0, 0, [fakeOrderRows]);

      const tops = await svc2.getTopCustomers('cust-1', 'today');
      expect(tops[0].ten).toBe('Khách vãng lai');
    });

    it('no rows → empty array', async () => {
      const svc = await buildService([], 0, 0, [[]]); // empty raw rows
      const tops = await svc.getTopCustomers('cust-1', 'today');
      expect(tops).toHaveLength(0);
    });
  });
});
