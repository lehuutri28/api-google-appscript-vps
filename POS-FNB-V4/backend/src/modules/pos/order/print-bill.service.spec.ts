/**
 * Module 11 — In hoá đơn (PrintBillService) Unit Tests
 * Test renderHtml: HTML 72mm thermal printer
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { PrintBillService } from './print-bill.service';
import { ApiposPosOrders, OrderStatus, OrderKenh } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosPayments, PaymentStatus } from '../entities/apipos-pos-payments.entity';

// ─── Factory helpers ─────────────────────────────────────────────────────────

function makeOrder(overrides: Partial<ApiposPosOrders> = {}): ApiposPosOrders {
  return {
    id: 'order-001',
    maDon: 'ORD-20240101-0001',
    branchId: 'branch-001',
    customerId: 'cust-001',
    kenh: OrderKenh.POS,
    trangThai: OrderStatus.HOAN_THANH,
    tongTruocGiam: 60000,
    tongGiam: 0,
    tongThanhToan: 60000,
    ghi_chu: null,
    createdAt: new Date('2024-01-15T08:30:00'),
    updatedAt: new Date('2024-01-15T08:31:00'),
    completedAt: new Date('2024-01-15T08:31:00'),
    ...overrides,
  };
}

function makeOrderItem(overrides: Partial<ApiposPosOrderItems> = {}): ApiposPosOrderItems {
  return {
    id: 'item-001',
    orderId: 'order-001',
    order: null as any,
    menuItemId: 'menu-001',
    menuItem: null as any,
    tenSnapshot: 'Trà Sữa Wecha',
    qty: 2,
    giaBan: 30000,
    giaVon: 0,
    tongTien: 60000,
    isGift: false,
    createdAt: new Date('2024-01-15T08:30:00'),
    ...overrides,
  };
}

function makePayment(overrides: Partial<ApiposPosPayments> = {}): ApiposPosPayments {
  return {
    id: 'pay-001',
    orderId: 'order-001',
    order: null as any,
    walletId: 'wallet-tien-mat',
    soTien: 60000,
    status: PaymentStatus.SUCCESS,
    refCode: null,
    createdAt: new Date('2024-01-15T08:31:00'),
    ...overrides,
  };
}

function makeMockRepo(overrides: any = {}) {
  return {
    findOneBy: jest.fn(async () => null),
    find: jest.fn(async () => []),
    ...overrides,
  };
}

async function buildService(
  order: ApiposPosOrders | null,
  items: ApiposPosOrderItems[],
  payments: ApiposPosPayments[],
) {
  const orderRepo = makeMockRepo({
    findOneBy: jest.fn(async () => order),
  });
  const itemRepo = makeMockRepo({
    find: jest.fn(async () => items),
  });
  const payRepo = makeMockRepo({
    find: jest.fn(async () => payments),
  });

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      PrintBillService,
      { provide: getRepositoryToken(ApiposPosOrders), useValue: orderRepo },
      { provide: getRepositoryToken(ApiposPosOrderItems), useValue: itemRepo },
      { provide: getRepositoryToken(ApiposPosPayments), useValue: payRepo },
    ],
  }).compile();

  return {
    service: module.get<PrintBillService>(PrintBillService),
    orderRepo,
    itemRepo,
    payRepo,
  };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('PrintBillService.renderHtml', () => {

  it('Test 1: happy path — render HTML đầy đủ với 1 item đã thanh toán', async () => {
    const order = makeOrder();
    const items = [makeOrderItem()];
    const payments = [makePayment({ status: PaymentStatus.SUCCESS })];

    const { service } = await buildService(order, items, payments);

    const html = await service.renderHtml('order-001', 'Wecha CT', '123 Nguyễn Huệ', '0901234567');

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('Wecha CT');
    expect(html).toContain('123 Nguyễn Huệ');
    expect(html).toContain('SĐT: 0901234567');
    expect(html).toContain('ORD-20240101-0001');
    expect(html).toContain('Trà Sữa Wecha');
    expect(html).toContain('x2');
    expect(html).toContain('60.000đ');
    // Đã thanh toán → không có QR note
    expect(html).not.toContain('Quét mã QR để thanh toán');
    // Có status đã thanh toán
    expect(html).toContain('Đã thanh toán');
  });

  it('Test 2: order không tồn tại → NotFoundException', async () => {
    const { service } = await buildService(null, [], []);

    await expect(service.renderHtml('non-existent-id')).rejects.toThrow(NotFoundException);
  });

  it('Test 3: chưa thanh toán → hiện QR note + trạng thái chờ', async () => {
    const order = makeOrder({ id: 'order-unpaid', maDon: 'ORD-20240101-0002' });
    const items = [makeOrderItem({ orderId: 'order-unpaid', tongTien: 30000, qty: 1 })];
    const payments: ApiposPosPayments[] = []; // Chưa thanh toán

    const { service } = await buildService(order, items, payments);

    const html = await service.renderHtml('order-unpaid');

    expect(html).toContain('Quét mã QR để thanh toán');
    expect(html).toContain('Chờ thanh toán');
    expect(html).not.toContain('Đã thanh toán');
  });

  it('Test 4: có giảm giá + thuế → hiển thị đúng section', async () => {
    const order = makeOrder({
      tongTruocGiam: 100000,
      tongGiam: 10000,
      tongThanhToan: 93000,
    });
    // Gắn giamGia và thue vào order (cast any vì field dynamic)
    (order as any).giamGia = 10000;
    (order as any).thue = 3000;

    const items = [makeOrderItem({ tongTien: 100000 })];
    const payments = [makePayment({ status: PaymentStatus.SUCCESS, soTien: 93000 })];

    const { service } = await buildService(order, items, payments);
    const html = await service.renderHtml('order-001');

    expect(html).toContain('Giảm giá');
    expect(html).toContain('-10.000đ');
    expect(html).toContain('Thuế VAT');
    expect(html).toContain('3.000đ');
  });

  it('Test 5: shopName/shopAddr/shopPhone để trống → dùng default Wecha', async () => {
    const order = makeOrder();
    const { service } = await buildService(order, [], []);

    const html = await service.renderHtml('order-001');

    // Default shopName
    expect(html).toContain('Wecha');
    // Không hiện địa chỉ / SĐT nếu empty
    expect(html).not.toContain('SĐT:');
  });

  it('Test 6: width 72mm in CSS', async () => {
    const order = makeOrder();
    const { service } = await buildService(order, [], []);

    const html = await service.renderHtml('order-001');

    expect(html).toContain('72mm');
  });

  it('Test 7: nhiều items → render đúng số dòng', async () => {
    const order = makeOrder();
    const items = [
      makeOrderItem({ id: 'i1', tenSnapshot: 'Trà Sữa', tongTien: 30000 }),
      makeOrderItem({ id: 'i2', tenSnapshot: 'Cà Phê Đen', tongTien: 25000 }),
      makeOrderItem({ id: 'i3', tenSnapshot: 'Nước Chanh', tongTien: 20000 }),
    ];
    const { service } = await buildService(order, items, []);

    const html = await service.renderHtml('order-001');

    expect(html).toContain('Trà Sữa');
    expect(html).toContain('Cà Phê Đen');
    expect(html).toContain('Nước Chanh');
  });
});
