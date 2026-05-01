import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { PromotionService } from './promotion.service';
import {
  ApiposPosPromotions,
  PromotionLoai,
  PromotionTrangThai,
} from '../entities/apipos-pos-promotions.entity';
import { ApiposPosPromotionComboItems } from '../entities/apipos-pos-promotion-combo-items.entity';
import { ApiposPosPromotionGifts } from '../entities/apipos-pos-promotion-gifts.entity';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';

const mockRepo = () => ({
  findOneBy: jest.fn(),
  find: jest.fn(),
  save: jest.fn(),
  create: jest.fn((x: any) => x),
  count: jest.fn().mockResolvedValue(0),
  update: jest.fn(),
  increment: jest.fn().mockResolvedValue({}),
  createQueryBuilder: jest.fn().mockReturnValue({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue([]),
    getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
    getOne: jest.fn().mockResolvedValue(null),
  }),
});

const promoPercent: Partial<ApiposPosPromotions> = {
  id: 'promo-percent',
  code: 'SUMMER10',
  tenKm: 'Giảm 10%',
  loai: PromotionLoai.PERCENT,
  trangThai: PromotionTrangThai.ACTIVE,
  ngayBatDau: new Date('2026-01-01'),
  ngayKetThuc: new Date('2026-12-31'),
  minOrder: 100_000,
  maxDiscount: 0,
  valuePct: 10,
  soLanToiDa: 0,
  daSuDung: 0,
  branchIds: ['ALL'],
  kenhApDung: ['pos'],
};

const promoCombo: Partial<ApiposPosPromotions> = {
  id: 'promo-combo',
  code: 'COMBO90K',
  tenKm: '2 Trà Sữa + 1 Bánh = 90k',
  loai: PromotionLoai.COMBO,
  trangThai: PromotionTrangThai.ACTIVE,
  ngayBatDau: new Date('2026-01-01'),
  ngayKetThuc: new Date('2026-12-31'),
  minOrder: 0,
  maxDiscount: 0,
  comboPrice: 90_000,
  soLanToiDa: 0,
  daSuDung: 0,
  branchIds: ['ALL'],
  kenhApDung: ['pos'],
};

describe('PromotionService — engine 6 loại', () => {
  let service: PromotionService;
  let promoRepo: ReturnType<typeof mockRepo>;
  let giftRepo: ReturnType<typeof mockRepo>;

  beforeEach(async () => {
    promoRepo = mockRepo();
    giftRepo = mockRepo();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromotionService,
        { provide: getRepositoryToken(ApiposPosPromotions), useValue: promoRepo },
        { provide: getRepositoryToken(ApiposPosPromotionComboItems), useValue: mockRepo() },
        { provide: getRepositoryToken(ApiposPosPromotionGifts), useValue: giftRepo },
        { provide: getRepositoryToken(ApiposPosOrders), useValue: mockRepo() },
        { provide: DataSource, useValue: {} },
      ],
    }).compile();

    service = module.get<PromotionService>(PromotionService);
  });

  afterEach(() => jest.clearAllMocks());

  // ─── Test 4: KM percent ────────────────────────────────────────────────────
  it('Test 4: áp KM percent 10% đơn 100k → giảm 10.000đ', async () => {
    promoRepo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([promoPercent]),
    });

    giftRepo.findOneBy.mockResolvedValue(null);

    const result = await service.applyPromotions({
      items: [{ menuItemId: 'm1', ten: 'Trà Sữa', giaBan: 50_000, giaVon: 0, qty: 2, tongTien: 100_000, options: [] }],
      tongTruocGiam: 100_000,
      kenh: 'pos',
      branchId: 'CN001',
    });

    expect(result.tongGiam).toBe(10_000); // 10% của 100k
    expect(result.promotionIds).toContain('promo-percent');
  });

  // ─── Test 5: KM combo ─────────────────────────────────────────────────────
  it('Test 5: áp KM combo 90k → giảm 30.000đ từ tổng 120k', async () => {
    promoRepo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([promoCombo]),
    });

    giftRepo.findOneBy.mockResolvedValue(null);

    const result = await service.applyPromotions({
      items: [
        { menuItemId: 'm1', ten: 'Trà Sữa', giaBan: 45_000, giaVon: 0, qty: 2, tongTien: 90_000, options: [] },
        { menuItemId: 'm2', ten: 'Bánh', giaBan: 30_000, giaVon: 0, qty: 1, tongTien: 30_000, options: [] },
      ],
      tongTruocGiam: 120_000,
      kenh: 'pos',
      branchId: 'CN001',
    });

    // comboPrice=90k, tổng gốc=120k → giảm=30k
    expect(result.tongGiam).toBe(30_000);
    expect(result.promotionIds).toContain('promo-combo');
  });

  // ─── Test 6: KM buy_x_get_y ────────────────────────────────────────────────
  it('Test 6: KM buy_x_get_y mua 2 cà phê tặng 1 → giftItems có 1 món', async () => {
    const promoBxGy: Partial<ApiposPosPromotions> = {
      id: 'promo-bxgy',
      code: 'BXGY-CAFE',
      loai: PromotionLoai.BUY_X_GET_Y,
      trangThai: PromotionTrangThai.ACTIVE,
      ngayBatDau: new Date('2026-01-01'),
      ngayKetThuc: new Date('2026-12-31'),
      minOrder: 0,
      maxDiscount: 0,
      triggerQty: 2,
      soLanToiDa: 0,
      daSuDung: 0,
      branchIds: ['ALL'],
      kenhApDung: ['pos'],
    };

    promoRepo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([promoBxGy]),
    });

    giftRepo.findOneBy.mockResolvedValue({
      id: 'gift-1',
      promotionId: 'promo-bxgy',
      menuItemId: 'menu-cafe-gift',
      stockRemaining: 10,
      qtyPerUse: 1,
    });
    giftRepo.update.mockResolvedValue({});

    const result = await service.applyPromotions({
      items: [
        { menuItemId: 'menu-cafe', ten: 'Cà Phê', giaBan: 35_000, giaVon: 0, qty: 2, tongTien: 70_000, options: [] },
      ],
      tongTruocGiam: 70_000,
      kenh: 'pos',
      branchId: 'CN001',
    });

    expect(result.giftItems).toHaveLength(1);
    expect(result.giftItems[0].menuItemId).toBe('menu-cafe-gift');
  });

  // ─── Test 7: KM gift_by_qty ────────────────────────────────────────────────
  it('Test 7: KM gift_by_qty mua 5 ly tặng áo → trừ kho quà vật lý', async () => {
    const promoGiftQty: Partial<ApiposPosPromotions> = {
      id: 'promo-gift-qty',
      code: 'MUA5TANG',
      loai: PromotionLoai.GIFT_BY_QTY,
      trangThai: PromotionTrangThai.ACTIVE,
      ngayBatDau: new Date('2026-01-01'),
      ngayKetThuc: new Date('2026-12-31'),
      minOrder: 0,
      maxDiscount: 0,
      triggerQty: 5,
      soLanToiDa: 0,
      daSuDung: 0,
      branchIds: ['ALL'],
      kenhApDung: ['pos'],
    };

    promoRepo.createQueryBuilder.mockReturnValue({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([promoGiftQty]),
    });

    const giftRecord = {
      id: 'gift-ao',
      promotionId: 'promo-gift-qty',
      menuItemId: null,
      physicalName: 'Áo thun Wecha',
      stockRemaining: 20,
      qtyPerUse: 1,
    };
    giftRepo.findOneBy.mockResolvedValue(giftRecord);
    giftRepo.update.mockResolvedValue({});

    const result = await service.applyPromotions({
      items: [
        { menuItemId: 'menu-tra', ten: 'Trà Sữa', giaBan: 45_000, giaVon: 0, qty: 5, tongTien: 225_000, options: [] },
      ],
      tongTruocGiam: 225_000,
      kenh: 'pos',
      branchId: null,
    });

    // giftItems rỗng vì là quà vật lý (không có menuItemId)
    expect(result.giftItems).toHaveLength(0);
    // Nhưng promotionId được ghi nhận
    expect(result.promotionIds).toContain('promo-gift-qty');
    // Kho quà bị trừ
    expect(giftRepo.update).toHaveBeenCalledWith(
      { id: 'gift-ao' },
      { stockRemaining: 19 },
    );
  });
});
