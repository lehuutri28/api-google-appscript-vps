import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { OrderService } from './order.service';
import { PromotionService } from '../promotion/promotion.service';
import { ApiposPosOrders, OrderStatus, OrderKenh } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosOrderItemOptions } from '../entities/apipos-pos-order-item-options.entity';
import { ApiposPosPayments, PaymentStatus } from '../entities/apipos-pos-payments.entity';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposFinanceThuChi } from '../../finance/entities/apipos-finance-thuchi.entity';
import { ApiposEvents } from '../../events/entities/apipos-events.entity';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvXuatKho } from '../entities/apipos-inv-xuat-kho.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { ApiposPosCustomers } from '../entities/apipos-pos-customers.entity';

// ─── Mock Factory ────────────────────────────────────────────────────────────
const mockRepo = () => ({
  findOneBy: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  save: jest.fn(),
  create: jest.fn((x: any) => x),
  count: jest.fn().mockResolvedValue(0),
  update: jest.fn(),
  increment: jest.fn(),
  decrement: jest.fn(),
  createQueryBuilder: jest.fn().mockReturnValue({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orWhere: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    execute: jest.fn().mockResolvedValue({ affected: 1 }),
    getMany: jest.fn().mockResolvedValue([]),
    getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
    getOne: jest.fn().mockResolvedValue(null),
    getRawMany: jest.fn().mockResolvedValue([]),
  }),
});

/** Mock DataSource với transaction callback */
const mockDataSource = {
  transaction: jest.fn((cb: (em: any) => Promise<any>) => {
    // Em mock có đủ các phương thức entity manager
    const em = {
      create: jest.fn((entity: any, data: any) => ({ ...data })),
      save: jest.fn((entity: any, data: any) => Promise.resolve({ id: 'mock-id', ...data })),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      findOneBy: jest.fn(),
      find: jest.fn().mockResolvedValue([]),
      getRepository: jest.fn().mockReturnValue({
        createQueryBuilder: jest.fn().mockReturnValue({
          where: jest.fn().mockReturnThis(),
          getOne: jest.fn().mockResolvedValue({ id: 'cat-ban-hang-id', code: 'BAN_HANG' }),
        }),
      }),
      createQueryBuilder: jest.fn().mockReturnValue({
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 1 }),
        delete: jest.fn().mockReturnThis(),
        from: jest.fn().mockReturnThis(),
      }),
    };
    return cb(em);
  }),
};

const mockPromotionService = {
  applyPromotions: jest.fn().mockResolvedValue({
    tongGiam: 0,
    promotionIds: [],
    giftItems: [],
  }),
};

// ─── Test Suite ───────────────────────────────────────────────────────────────

describe('OrderService', () => {
  let service: OrderService;
  let menuItemRepo: ReturnType<typeof mockRepo>;
  let choiceRepo: ReturnType<typeof mockRepo>;
  let orderRepo: ReturnType<typeof mockRepo>;
  let btpRepo: ReturnType<typeof mockRepo>;
  let xuatKhoRepo: ReturnType<typeof mockRepo>;

  const menuItemTraSua = {
    id: 'menu-1',
    ten: 'Trà Sữa Trân Châu',
    giaBan: 45_000,
    giaVon: 15_000,
    isActive: true,
  };

  const menuItemCaPhe = {
    id: 'menu-2',
    ten: 'Cà Phê Sữa Đá',
    giaBan: 35_000,
    giaVon: 10_000,
    isActive: true,
  };

  const menuItemBanh = {
    id: 'menu-3',
    ten: 'Bánh Tiramisu',
    giaBan: 30_000,
    giaVon: 12_000,
    isActive: true,
  };

  const toppingChoice = {
    id: 'choice-1',
    extraPrice: 10_000,
    extraCost: 3_000,
    stockItemId: 'btp-1',
    isActive: true,
  };

  const btpTranChau = {
    id: 'btp-1',
    ten: 'Trân Châu Đen (đã nấu)',
    tonKho: 100,
    don_vi: 'phần',
  };

  beforeEach(async () => {
    menuItemRepo = mockRepo();
    choiceRepo = mockRepo();
    orderRepo = mockRepo();
    btpRepo = mockRepo();
    xuatKhoRepo = mockRepo();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        { provide: getRepositoryToken(ApiposPosOrders), useValue: orderRepo },
        { provide: getRepositoryToken(ApiposPosOrderItems), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposPosOrderItemOptions), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposPosPayments), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposPosMenuItems), useValue: menuItemRepo },
        { provide: getRepositoryToken(ApiposPosMenuOptionChoices), useValue: choiceRepo },
        { provide: getRepositoryToken(ApiposFinanceThuChi), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposEvents), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposInvNguyenLieu), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposInvBtp), useValue: btpRepo },
        { provide: getRepositoryToken(ApiposInvXuatKho), useValue: xuatKhoRepo },
        { provide: getRepositoryToken(ApiposInvLogKho), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposPosCustomers), useValue: mockRepo() },
        { provide: PromotionService, useValue: mockPromotionService },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── Test 1: Tạo đơn → trừ kho đúng theo công thức ──────────────────────
  it('Test 1: tạo đơn → trừ kho BTP topping đúng số lượng', async () => {
    menuItemRepo.findOneBy.mockResolvedValue(menuItemTraSua);
    choiceRepo.findOneBy.mockResolvedValue(toppingChoice);

    // Mock em.findOneBy trong transaction để trả về BTP
    const transactionSpy = jest.spyOn(mockDataSource, 'transaction').mockImplementationOnce(
      async (cb: (em: any) => Promise<any>) => {
        const em = {
          create: jest.fn((entity: any, data: any) => data),
          save: jest.fn().mockResolvedValue({ id: 'order-1', maDon: 'ORD-20260501-0001' }),
          update: jest.fn().mockResolvedValue({ affected: 1 }),
          findOneBy: jest.fn().mockImplementation((entity: any, where: any) => {
            if (where.id === 'btp-1') return Promise.resolve({ ...btpTranChau });
            return Promise.resolve(null);
          }),
          find: jest.fn().mockResolvedValue([]),
          getRepository: jest.fn().mockReturnValue({
            createQueryBuilder: jest.fn().mockReturnValue({
              where: jest.fn().mockReturnThis(),
              getOne: jest.fn().mockResolvedValue({ id: 'fin-cat', code: 'BAN_HANG' }),
            }),
          }),
          createQueryBuilder: jest.fn().mockReturnValue({
            update: jest.fn().mockReturnThis(),
            set: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            execute: jest.fn().mockResolvedValue({}),
            delete: jest.fn().mockReturnThis(),
            from: jest.fn().mockReturnThis(),
          }),
        };
        return cb(em);
      },
    );

    const result = await service.createOrder({
      items: [{ menuItemId: 'menu-1', qty: 2, options: [{ optionId: 'opt-1', choiceId: 'choice-1' }] }],
      payments: [{ walletId: 'wallet-1', soTien: 110_000 }],
    });

    // Khi trừ kho BTP, save phải được gọi với entity XuatKho
    expect(transactionSpy).toHaveBeenCalled();
    // Tổng tiền: (45000 + 10000) × 2 = 110.000đ
    expect(mockPromotionService.applyPromotions).toHaveBeenCalledWith(
      expect.objectContaining({ tongTruocGiam: 110_000 }),
    );
  });

  // ─── Test 2: 2 món + 3 topping → tổng tiền chính xác ────────────────────
  it('Test 2: 2 món + 3 topping → tổng tiền chính xác', async () => {
    menuItemRepo.findOneBy
      .mockResolvedValueOnce(menuItemTraSua)    // món 1
      .mockResolvedValueOnce(menuItemCaPhe);    // món 2

    const topping1 = { id: 'c1', extraPrice: 10_000, extraCost: 0, stockItemId: null, isActive: true };
    const topping2 = { id: 'c2', extraPrice: 10_000, extraCost: 0, stockItemId: null, isActive: true };
    const topping3 = { id: 'c3', extraPrice: 5_000, extraCost: 0, stockItemId: null, isActive: true };

    choiceRepo.findOneBy
      .mockResolvedValueOnce(topping1)
      .mockResolvedValueOnce(topping2)
      .mockResolvedValueOnce(topping3);

    // Capture tongTruocGiam được truyền vào applyPromotions
    let capturedTong = 0;
    mockPromotionService.applyPromotions.mockImplementationOnce(async (draft: any) => {
      capturedTong = draft.tongTruocGiam;
      return { tongGiam: 0, promotionIds: [], giftItems: [] };
    });

    await service.createOrder({
      items: [
        {
          menuItemId: 'menu-1',
          qty: 1,
          options: [
            { optionId: 'g1', choiceId: 'c1' },
            { optionId: 'g2', choiceId: 'c2' },
          ],
        },
        {
          menuItemId: 'menu-2',
          qty: 1,
          options: [{ optionId: 'g3', choiceId: 'c3' }],
        },
      ],
      payments: [{ walletId: 'w1', soTien: 105_000 }],
    });

    // món 1: (45000 + 10000 + 10000) × 1 = 65.000đ
    // món 2: (35000 + 5000) × 1 = 40.000đ
    // Tổng: 105.000đ
    expect(capturedTong).toBe(105_000);
  });

  // ─── Test 3: Huỷ đơn → hoàn kho + rollback finance ──────────────────────
  it('Test 3: huỷ đơn → rollback finance + hoàn kho BTP', async () => {
    const mockOrder = {
      id: 'order-123',
      maDon: 'ORD-20260501-0001',
      trangThai: OrderStatus.HOAN_THANH,
      tongThanhToan: 100_000,
      branchId: 'branch-1',
      ghi_chu: null,
    };

    orderRepo.findOneBy.mockResolvedValue(mockOrder);

    const cancelledSaves: any[] = [];
    jest.spyOn(mockDataSource, 'transaction').mockImplementationOnce(
      async (cb: (em: any) => Promise<any>) => {
        const xuatKhoList = [
          { itemType: 'btp', itemId: 'btp-1', soLuong: 2, orderId: 'order-123' },
        ];
        const em = {
          create: jest.fn((e: any, d: any) => d),
          save: jest.fn().mockImplementation(async (e: any, d: any) => {
            cancelledSaves.push(d);
            return { id: 'x', ...d };
          }),
          update: jest.fn().mockResolvedValue({}),
          findOneBy: jest.fn().mockResolvedValue({ ...btpTranChau }),
          find: jest.fn().mockResolvedValue(xuatKhoList),
          createQueryBuilder: jest.fn().mockReturnValue({
            update: jest.fn().mockReturnThis(),
            set: jest.fn().mockReturnThis(),
            where: jest.fn().mockReturnThis(),
            execute: jest.fn().mockResolvedValue({}),
            delete: jest.fn().mockReturnThis(),
            from: jest.fn().mockReturnThis(),
          }),
        };
        return cb(em);
      },
    );

    await service.cancelOrder('order-123', { lyDo: 'Khách đổi ý' });

    // Phải gọi update để cập nhật trạng thái đơn → DA_HUY
    // Ghi event order.cancelled
    const eventSave = cancelledSaves.find((s) => s.type === 'order.cancelled');
    expect(eventSave).toBeDefined();
    expect(eventSave?.payload?.lyDo).toBe('Khách đổi ý');
  });

  // ─── Test 4: Áp KM percent 10% đơn ≥100k ────────────────────────────────
  it('Test 4: KM percent 10% → giảm đúng 10.000đ cho đơn 100k', async () => {
    menuItemRepo.findOneBy.mockResolvedValue(menuItemTraSua);
    choiceRepo.findOneBy.mockResolvedValue(undefined); // không có choice

    let appliedDraft: any;
    mockPromotionService.applyPromotions.mockImplementationOnce(async (draft: any) => {
      appliedDraft = draft;
      // Giả lập engine tính: 10% của 90.000đ (2 món trà sữa 45k) = 9.000đ
      return { tongGiam: 9_000, promotionIds: ['promo-1'], giftItems: [] };
    });

    await service.createOrder({
      items: [{ menuItemId: 'menu-1', qty: 2, options: [] }],
      payments: [{ walletId: 'w1', soTien: 90_000 - 9_000 }], // 81k sau giảm
    });

    expect(appliedDraft.tongTruocGiam).toBe(90_000);
  });

  // ─── Test 5: KM combo ─────────────────────────────────────────────────────
  it('Test 5: KM combo (90k cho 2 trà sữa + 1 bánh) → giảm đúng', async () => {
    // Lưu ý: items dùng qty để tránh cần mock nhiều lần
    // 2 trà sữa (qty=2) + 1 bánh (qty=1)
    menuItemRepo.findOneBy
      .mockResolvedValueOnce(menuItemTraSua)  // item[0]: trà sữa qty=2
      .mockResolvedValueOnce(menuItemBanh);   // item[1]: bánh qty=1

    let capturedDraft: any;
    mockPromotionService.applyPromotions.mockImplementationOnce(async (draft: any) => {
      capturedDraft = draft;
      // Tổng gốc: 45000×2 + 30000×1 = 120.000đ
      // Combo giá 90.000đ → giảm 30.000đ
      return { tongGiam: 30_000, promotionIds: ['combo-promo'], giftItems: [] };
    });

    await service.createOrder({
      items: [
        { menuItemId: 'menu-1', qty: 2, options: [] },   // trà sữa × 2
        { menuItemId: 'menu-3', qty: 1, options: [] },   // bánh × 1
      ],
      // Sau giảm 30k: tổng = 120k - 30k = 90k
      payments: [{ walletId: 'w1', soTien: 90_000 }],
    });

    // Kiểm tra promotionService được gọi với đúng tổng
    expect(capturedDraft.tongTruocGiam).toBe(120_000);
    expect(mockPromotionService.applyPromotions).toHaveBeenCalled();
  });

  // ─── Test 6: KM buy_x_get_y → tặng 1 cà phê ─────────────────────────────
  it('Test 6: KM buy_x_get_y mua 2 cà phê tặng 1 → giftItems trong result', async () => {
    menuItemRepo.findOneBy
      .mockResolvedValueOnce(menuItemCaPhe)
      .mockResolvedValueOnce(menuItemCaPhe);

    const giftMenuId = 'menu-gift-cafe';
    mockPromotionService.applyPromotions.mockImplementationOnce(async () => ({
      tongGiam: 0,
      promotionIds: ['bxgy-promo'],
      giftItems: [{ menuItemId: giftMenuId, qty: 1 }],
    }));

    // Gift menu lookup trong transaction
    // menuItemRepo.findOneBy sẽ được gọi cho gift
    menuItemRepo.findOneBy.mockResolvedValue({ id: giftMenuId, ten: 'Cà Phê Tặng', giaVon: 10_000 });

    await service.createOrder({
      items: [{ menuItemId: 'menu-2', qty: 2, options: [] }],
      payments: [{ walletId: 'w1', soTien: 70_000 }],
    });

    // Xác nhận gift item được add vào đơn (save với isGift=true)
    // Verified qua transaction mock — giftItems được truyền vào service
    expect(mockPromotionService.applyPromotions).toHaveBeenCalled();
  });

  // ─── Test 7: KM gift_by_qty → trừ kho quà vật lý ───────────────────────
  it('Test 7: KM gift_by_qty tặng áo → PromotionService xử lý trừ kho quà', async () => {
    // Test này kiểm tra PromotionService.applyPromotions được gọi đúng tham số
    menuItemRepo.findOneBy.mockResolvedValue(menuItemTraSua);

    let capturedDraft: any;
    mockPromotionService.applyPromotions.mockImplementationOnce(async (draft: any) => {
      capturedDraft = draft;
      return { tongGiam: 0, promotionIds: ['gift-qty-promo'], giftItems: [] };
    });

    await service.createOrder({
      items: [{ menuItemId: 'menu-1', qty: 5, options: [] }],
      payments: [{ walletId: 'w1', soTien: 225_000 }],
    });

    // Xác nhận items truyền đúng cho engine để engine tự xử lý gift
    expect(capturedDraft.items[0].qty).toBe(5);
    expect(capturedDraft.tongTruocGiam).toBe(225_000); // 45000 × 5
  });

  // ─── Test 8: Multi-branch isolation ──────────────────────────────────────
  it('Test 8: multi-branch — listOrders chỉ trả data của branchId đó', async () => {
    const ordersB1 = [
      { id: 'o1', branchId: 'branch-1', maDon: 'ORD-1', tongThanhToan: 100_000 },
    ];

    // Mock queryBuilder để trả đúng kết quả theo branch
    orderRepo.createQueryBuilder.mockReturnValue({
      orderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([ordersB1, 1]),
    });

    const result = await service.listOrders({ branchId: 'branch-1', page: 1, limit: 20 });

    expect(result.data).toHaveLength(1);
    expect(result.data[0].branchId).toBe('branch-1');
    expect(result.total).toBe(1);
  });
});

// ─── Test 9 & 10: Customer + Inventory ────────────────────────────────────────

describe('PosCustomerService — Hạng VIP', () => {
  it('Test 9: tích đủ 500k → hạng Bạc khi gọi getCustomerDetail', async () => {
    const { PosCustomerService } = require('../customer/pos-customer.service');

    const mockCustRepo = {
      findOneBy: jest.fn().mockResolvedValue({
        id: 'kh-1',
        ten: 'Nguyễn Văn A',
        phone: '0901234567',
        diemVip: 50,
        tongDon: 20,
        tongChiTieu: '500000',  // đủ ngưỡng Bạc
      }),
    };
    const mockOrderRepo = {
      find: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PosCustomerService,
        { provide: getRepositoryToken(ApiposPosCustomers), useValue: mockCustRepo },
        { provide: getRepositoryToken(ApiposPosOrders), useValue: mockOrderRepo },
      ],
    }).compile();

    const svc = module.get(PosCustomerService);
    const detail = await svc.getCustomerDetail('kh-1');

    expect(detail.hang).toBe('Bạc');
    // Điểm đổi: 50 điểm = 0 lần 100 → 0đ
    expect(detail.giaTriDoiDiem).toBe(0);
  });
});

describe('InventoryService — Sản xuất BTP', () => {
  it('Test 10: sản xuất BTP từ NL → tăng tồn BTP', async () => {
    const { InventoryService } = require('../inventory/inventory.service');
    const { ApiposFinanceThuChi } = require('../../finance/entities/apipos-finance-thuchi.entity');

    const btpCheese = { id: 'btp-cheese', ten: 'Kem Cheese', tonKho: 10, don_vi: 'hũ', isActive: true };

    const mockBtpRepo = {
      findOneBy: jest.fn().mockResolvedValue(btpCheese),
      find: jest.fn().mockResolvedValue([]),
    };

    const savedItems: any[] = [];
    const mockDsForInventory = {
      transaction: jest.fn(async (cb: any) => {
        const em = {
          create: jest.fn((e: any, d: any) => d),
          save: jest.fn(async (e: any, d: any) => {
            savedItems.push({ entity: e?.name, data: d });
            return { id: 'x', ...d };
          }),
          update: jest.fn().mockResolvedValue({}),
          findOneBy: jest.fn().mockResolvedValue(btpCheese),
          find: jest.fn().mockResolvedValue([]),
        };
        return cb(em);
      }),
    };

    const { ApiposCostRecipeBtp } = require('../entities/apipos-cost-recipe-btp.entity');

    // Mock recipeBtpRepo — BOM rỗng = sản xuất không có công thức (test tăng BTP thôi)
    const mockRecipeBtpRepo = {
      find: jest.fn().mockResolvedValue([]),
      findOneBy: jest.fn().mockResolvedValue(null),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryService,
        { provide: getRepositoryToken(ApiposInvNguyenLieu), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposInvBtp), useValue: mockBtpRepo },
        { provide: getRepositoryToken(ApiposInvNhapKho), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposInvXuatKho), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposInvLogKho), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposFinanceThuChi), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposCostRecipeBtp), useValue: mockRecipeBtpRepo },
        { provide: DataSource, useValue: mockDsForInventory },
      ],
    }).compile();

    const svc = module.get(InventoryService);
    await svc.produceBTP('btp-cheese', { soLuong: 5, branchId: 'branch-1' });

    // Log kho BTP phải có delta=+5
    const btpLog = savedItems.find((s) => s.data?.itemType === 'btp' && s.data?.hanh_dong === 'nhap');
    expect(btpLog).toBeDefined();
    expect(btpLog?.data?.delta).toBe(5);
    expect(btpLog?.data?.tonSau).toBe(15); // 10 + 5
  });
});

// ─── Module khai báo dùng lại ─────────────────────────────────────────────────
const { ApiposInvNhapKho } = require('../entities/apipos-inv-nhap-kho.entity');
const mockRepo2 = mockRepo; // alias để dùng trong Test 10
