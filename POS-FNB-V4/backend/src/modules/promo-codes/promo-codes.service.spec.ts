/**
 * promo-codes.service.spec.ts — Unit tests for PromoCodesService
 * Batch 5 — 2026-05-02
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PromoCodesService } from './promo-codes.service';
import { ApiposPromoCodes, GrantType } from './entities/apipos-promo-codes.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';

// ─── Fixed time anchor ────────────────────────────────────────────────────────

const FIXED_NOW = new Date('2026-05-02T10:00:00Z');

// ─── Mock repo factory ────────────────────────────────────────────────────────

const makeMockRepo = () => ({
  findOne: jest.fn(),
  findOneOrFail: jest.fn(),
  find: jest.fn(),
  create: jest.fn((data: object) => ({ ...data })),
  save: jest.fn(),
  update: jest.fn(),
  createQueryBuilder: jest.fn(),
});

// ─── Promo stub factory ───────────────────────────────────────────────────────

const makePromo = (overrides: Partial<ApiposPromoCodes> = {}): ApiposPromoCodes =>
  ({
    id: 'promo-uuid-1',
    code: 'TESTCODE',
    grantType: 'percent' as GrantType,
    grantValue: 20,
    maxUses: null,
    usedCount: 0,
    perEmailLimit: 1,
    validFrom: new Date('2026-01-01T00:00:00Z'),
    validUntil: null,
    isActive: true,
    notes: null,
    createdBy: 'admin',
    createdAt: new Date('2026-01-01'),
    ...overrides,
  } as ApiposPromoCodes);

// ─── Base verify DTO ──────────────────────────────────────────────────────────

const baseVerifyDto = (overrides: Partial<{ code: string; email: string; base_amount: number; plan_code: string }> = {}) => ({
  code: 'TESTCODE',
  email: 'customer@test.vn',
  base_amount: 250000,
  plan_code: '6m',
  ...overrides,
});

// ─── Suite ────────────────────────────────────────────────────────────────────

describe('PromoCodesService', () => {
  let service: PromoCodesService;
  let promoRepo: ReturnType<typeof makeMockRepo>;
  let ordersRepo: ReturnType<typeof makeMockRepo>;

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(FIXED_NOW);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(async () => {
    promoRepo = makeMockRepo();
    ordersRepo = makeMockRepo();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromoCodesService,
        { provide: getRepositoryToken(ApiposPromoCodes), useValue: promoRepo },
        { provide: getRepositoryToken(ApiposLicOrders), useValue: ordersRepo },
      ],
    }).compile();

    service = module.get<PromoCodesService>(PromoCodesService);
  });

  // ─── verify: 5 grant_type ─────────────────────────────────────────────────

  describe('verify — grant types', () => {
    const GRANT_CASES: Array<{
      grantType: GrantType;
      grantValue: number | null;
      base: number;
      expectedDiscount: number;
      expectedFinal: number;
    }> = [
      { grantType: 'percent', grantValue: 20, base: 250000, expectedDiscount: 50000, expectedFinal: 200000 },
      { grantType: 'amount', grantValue: 100000, base: 250000, expectedDiscount: 100000, expectedFinal: 150000 },
      { grantType: 'free_1m', grantValue: null, base: 250000, expectedDiscount: 250000, expectedFinal: 0 },
      { grantType: 'free_6m', grantValue: null, base: 250000, expectedDiscount: 250000, expectedFinal: 0 },
      { grantType: 'free_lifetime', grantValue: null, base: 250000, expectedDiscount: 250000, expectedFinal: 0 },
    ];

    test.each(GRANT_CASES)(
      'grant_type=$grantType → discount=$expectedDiscount final=$expectedFinal',
      async ({ grantType, grantValue, base, expectedDiscount, expectedFinal }) => {
        const promo = makePromo({ grantType, grantValue });
        promoRepo.findOne.mockResolvedValue(promo);

        const qb = {
          where: jest.fn().mockReturnThis(),
          andWhere: jest.fn().mockReturnThis(),
          getCount: jest.fn().mockResolvedValue(0),
        };
        ordersRepo.createQueryBuilder.mockReturnValue(qb);

        const result = await service.verify(baseVerifyDto({ base_amount: base }));

        expect(result.valid).toBe(true);
        if (result.valid) {
          expect(result.promo_discount).toBe(expectedDiscount);
          expect(result.final_amount).toBe(expectedFinal);
          expect(result.promo_grant).toBe(grantType);
        }
      },
    );
  });

  // ─── verify: amount > base_amount → cap discount ─────────────────────────

  it('amount grant lớn hơn base_amount → discount = base_amount, final = 0', async () => {
    const promo = makePromo({ grantType: 'amount', grantValue: 999999 });
    promoRepo.findOne.mockResolvedValue(promo);

    const qb = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(0),
    };
    ordersRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.verify(baseVerifyDto({ base_amount: 250000 }));
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.promo_discount).toBe(250000);
      expect(result.final_amount).toBe(0);
    }
  });

  // ─── verify: invalid cases ────────────────────────────────────────────────

  it('mã không tồn tại → invalid', async () => {
    promoRepo.findOne.mockResolvedValue(null);
    const result = await service.verify(baseVerifyDto({ code: 'NONEXIST' }));
    expect(result.valid).toBe(false);
  });

  it('is_active=false → invalid (findOne trả null vì where isActive=true)', async () => {
    // PromoCodesService query với where: { code, isActive: true }
    // Nên nếu inactive → findOne trả null
    promoRepo.findOne.mockResolvedValue(null);
    const result = await service.verify(baseVerifyDto());
    expect(result.valid).toBe(false);
  });

  it('valid_until đã qua → invalid', async () => {
    const promo = makePromo({
      validUntil: new Date('2026-01-01T00:00:00Z'), // đã qua FIXED_NOW
    });
    promoRepo.findOne.mockResolvedValue(promo);

    const result = await service.verify(baseVerifyDto());
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toMatch(/hết hạn/i);
    }
  });

  it('valid_from chưa tới → invalid', async () => {
    const promo = makePromo({
      validFrom: new Date('2027-01-01T00:00:00Z'), // chưa tới
    });
    promoRepo.findOne.mockResolvedValue(promo);

    const result = await service.verify(baseVerifyDto());
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toMatch(/chưa có hiệu lực/i);
    }
  });

  it('max_uses đã đạt giới hạn → invalid', async () => {
    const promo = makePromo({ maxUses: 10, usedCount: 10 });
    promoRepo.findOne.mockResolvedValue(promo);

    const result = await service.verify(baseVerifyDto());
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toMatch(/hết lượt/i);
    }
  });

  it('max_uses=null → không giới hạn tổng → valid', async () => {
    const promo = makePromo({ maxUses: null, usedCount: 9999 });
    promoRepo.findOne.mockResolvedValue(promo);

    const qb = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(0),
    };
    ordersRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.verify(baseVerifyDto());
    expect(result.valid).toBe(true);
  });

  it('per_email_limit=1 đã dùng 1 lần → invalid', async () => {
    const promo = makePromo({ perEmailLimit: 1 });
    promoRepo.findOne.mockResolvedValue(promo);

    const qb = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(1), // đã dùng 1 lần
    };
    ordersRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.verify(baseVerifyDto());
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toMatch(/tối đa số lần/i);
    }
  });

  it('per_email_limit=3 dùng 2 lần → vẫn valid', async () => {
    const promo = makePromo({ perEmailLimit: 3, grantType: 'amount', grantValue: 50000 });
    promoRepo.findOne.mockResolvedValue(promo);

    const qb = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(2),
    };
    ordersRepo.createQueryBuilder.mockReturnValue(qb);

    const result = await service.verify(baseVerifyDto());
    expect(result.valid).toBe(true);
  });
});
