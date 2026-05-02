/**
 * orders.service.spec.ts — Unit tests for OrdersService
 * Batch 5 — 2026-05-02
 *
 * Strategy: Mock TypeORM Repository + DataSource + all dependencies.
 * Date: Fixed to deterministic anchor via jest.spyOn(Date, 'now').
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { OrdersService } from './orders.service';
import { ApiposLicOrders } from './entities/apipos-lic-orders.entity';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { PromoCodesService } from '../promo-codes/promo-codes.service';
import { AuditService } from '../../common/audit/audit.service';
import { LICENSE_ISSUER } from '../../common/interfaces/license-issuer.interface';
import { CreateOrderDto } from './dto/create-order.dto';

// ─── Constants ────────────────────────────────────────────────────────────────

const FIXED_NOW = new Date('2026-05-02T10:00:00Z').getTime();
const FIXED_EXPIRES = new Date(FIXED_NOW + 24 * 60 * 60 * 1000);

// ─── Mock factories ───────────────────────────────────────────────────────────

const makeMockRepo = () => ({
  findOne: jest.fn(),
  findOneOrFail: jest.fn(),
  find: jest.fn(),
  create: jest.fn((data: object) => ({ ...data })),
  save: jest.fn(),
  update: jest.fn(),
  createQueryBuilder: jest.fn(),
});

const makeMockDataSource = () => ({
  transaction: jest.fn(),
  query: jest.fn(),
});

const makeMockPromoService = () => ({
  verify: jest.fn(),
  incrementUsed: jest.fn().mockResolvedValue(undefined),
});

const makeMockAuditService = () => ({
  log: jest.fn().mockResolvedValue(undefined),
});

const makeMockLicenseIssuer = () => ({
  issueFromOrder: jest.fn(),
});

// ─── Helper: base CreateOrderDto ─────────────────────────────────────────────

const baseDto = (planCode = '6m'): CreateOrderDto => ({
  email: 'test@wecha.vn',
  phone: '0909123456',
  shop_name: 'Trà Sữa ABC',
  owner_name: 'Nguyen Van A',
  plan_code: planCode as any,
});

// ─── Helpers to build order stub ─────────────────────────────────────────────

const makeOrderStub = (overrides: Partial<ApiposLicOrders> = {}): ApiposLicOrders =>
  ({
    id: 'order-uuid-001',
    orderToken: 'ABCD1234',
    email: 'test@wecha.vn',
    phone: '0909123456',
    shopName: 'Trà Sữa ABC',
    ownerName: 'Nguyen Van A',
    planCode: '6m' as any,
    baseAmount: 250000,
    finalAmount: 250000,
    promoCode: null,
    promoDiscount: 0,
    promoGrant: null,
    status: 'pending',
    paidAt: null,
    posKeyId: null,
    posKey: null,
    expiresAt: FIXED_EXPIRES,
    createdAt: new Date(FIXED_NOW),
    updatedAt: new Date(FIXED_NOW),
    address: null,
    zaloPhone: null,
    industry: null,
    bankTxnId: null,
    bankTxnRaw: null,
    rawFormJson: null,
    ...overrides,
  } as ApiposLicOrders);

// ─── Test suite ───────────────────────────────────────────────────────────────

describe('OrdersService', () => {
  let service: OrdersService;
  let ordersRepo: ReturnType<typeof makeMockRepo>;
  let customersRepo: ReturnType<typeof makeMockRepo>;
  let promoService: ReturnType<typeof makeMockPromoService>;
  let auditService: ReturnType<typeof makeMockAuditService>;
  let dataSource: ReturnType<typeof makeMockDataSource>;
  let licenseIssuer: ReturnType<typeof makeMockLicenseIssuer>;

  beforeAll(() => {
    jest.spyOn(Date, 'now').mockReturnValue(FIXED_NOW);
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  beforeEach(async () => {
    ordersRepo = makeMockRepo();
    customersRepo = makeMockRepo();
    promoService = makeMockPromoService();
    auditService = makeMockAuditService();
    dataSource = makeMockDataSource();
    licenseIssuer = makeMockLicenseIssuer();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: getRepositoryToken(ApiposLicOrders), useValue: ordersRepo },
        { provide: getRepositoryToken(ApiposCustomers), useValue: customersRepo },
        { provide: PromoCodesService, useValue: promoService },
        { provide: AuditService, useValue: auditService },
        { provide: DataSource, useValue: dataSource },
        { provide: LICENSE_ISSUER, useValue: licenseIssuer },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  // ─── createOrder ──────────────────────────────────────────────────────────

  describe('createOrder', () => {
    const PLAN_CASES: Array<[string, number]> = [
      ['trial', 0],
      ['6m', 250000],
      ['1y', 500000],
      ['lifetime', 2500000],
    ];

    test.each(PLAN_CASES)(
      'plan_code=%s → base_amount=%i',
      async (planCode, expectedAmount) => {
        const customer = { id: 'cust-1', email: 'test@wecha.vn' };
        customersRepo.findOne.mockResolvedValue(null);
        customersRepo.save.mockResolvedValue(customer);

        const savedOrder = makeOrderStub({
          planCode: planCode as any,
          baseAmount: expectedAmount,
          finalAmount: expectedAmount,
        });
        ordersRepo.create.mockReturnValue(savedOrder);
        ordersRepo.save.mockResolvedValue(savedOrder);

        const result = await service.createOrder(baseDto(planCode));

        expect(result.planCode).toBe(planCode);
        expect(Number(result.baseAmount)).toBe(expectedAmount);
        expect(Number(result.finalAmount)).toBe(expectedAmount);
        expect(result.status).toBe('pending');
        // expires_at phải đúng +24h
        expect(result.expiresAt.getTime()).toBe(FIXED_EXPIRES.getTime());
      },
    );

    it('trả về order có order_token 8 ký tự', async () => {
      customersRepo.findOne.mockResolvedValue(null);
      customersRepo.save.mockResolvedValue({ id: 'cust-1' });
      const savedOrder = makeOrderStub();
      ordersRepo.create.mockReturnValue(savedOrder);
      ordersRepo.save.mockResolvedValue(savedOrder);

      const result = await service.createOrder(baseDto());
      expect(result.orderToken).toMatch(/^[A-Z0-9]{8}$/);
    });

    it('ghi audit log sau khi tạo order', async () => {
      customersRepo.findOne.mockResolvedValue(null);
      customersRepo.save.mockResolvedValue({ id: 'cust-1' });
      const savedOrder = makeOrderStub();
      ordersRepo.create.mockReturnValue(savedOrder);
      ordersRepo.save.mockResolvedValue(savedOrder);

      await service.createOrder(baseDto());

      expect(auditService.log).toHaveBeenCalledWith(
        'order',
        savedOrder.id,
        'created',
        expect.objectContaining({ email: savedOrder.email, plan_code: savedOrder.planCode }),
      );
    });

    it('retry token 1 lần nếu UNIQUE_VIOLATION → trả về order OK', async () => {
      customersRepo.findOne.mockResolvedValue(null);
      customersRepo.save.mockResolvedValue({ id: 'cust-1' });

      const savedOrder = makeOrderStub();
      ordersRepo.create.mockReturnValue(savedOrder);

      // Lần đầu throw UNIQUE error, lần 2 success
      const uniqueErr = Object.assign(new Error('dup'), { code: '23505' });
      ordersRepo.save
        .mockRejectedValueOnce(uniqueErr)
        .mockResolvedValueOnce(savedOrder);

      const result = await service.createOrder(baseDto());
      expect(result.id).toBe(savedOrder.id);
      expect(ordersRepo.save).toHaveBeenCalledTimes(2);
    });

    it('throw sau 3 lần UNIQUE_VIOLATION liên tiếp', async () => {
      customersRepo.findOne.mockResolvedValue(null);
      customersRepo.save.mockResolvedValue({ id: 'cust-1' });

      const uniqueErr = Object.assign(new Error('dup'), { code: '23505' });
      ordersRepo.create.mockReturnValue(makeOrderStub());
      ordersRepo.save.mockRejectedValue(uniqueErr);

      await expect(service.createOrder(baseDto())).rejects.toThrow();
    });
  });

  // ─── getStatus ────────────────────────────────────────────────────────────

  describe('getStatus', () => {
    it('pending → trả về status + expires_at, không có pos_key', async () => {
      const order = makeOrderStub({ status: 'pending' });
      ordersRepo.findOne.mockResolvedValue(order);

      const result = await service.getStatus('ABCD1234');
      expect(result.status).toBe('pending');
      expect(result.pos_key).toBeUndefined();
    });

    it('paid + posKey → trả về pos_key + sheet_url', async () => {
      const posKey = { id: 'key-1', licenseKey: 'WECHA-2605-ABCDEF-GHIJKL', sheetUrl: 'https://docs.google.com/spreadsheets/d/test' };
      const order = makeOrderStub({ status: 'paid', posKey: posKey as any, posKeyId: posKey.id });
      ordersRepo.findOne.mockResolvedValue(order);

      const result = await service.getStatus('ABCD1234');
      expect(result.status).toBe('paid');
      expect(result.pos_key).toBe(posKey.licenseKey);
      expect(result.sheet_url).toBe(posKey.sheetUrl);
    });

    it('expired → trả về status expired, không có pos_key', async () => {
      const order = makeOrderStub({ status: 'expired' });
      ordersRepo.findOne.mockResolvedValue(order);

      const result = await service.getStatus('ABCD1234');
      expect(result.status).toBe('expired');
      expect(result.pos_key).toBeUndefined();
    });

    it('cancelled → trả về status cancelled', async () => {
      const order = makeOrderStub({ status: 'cancelled' });
      ordersRepo.findOne.mockResolvedValue(order);

      const result = await service.getStatus('ABCD1234');
      expect(result.status).toBe('cancelled');
    });

    it('token không tồn tại → NotFoundException', async () => {
      ordersRepo.findOne.mockResolvedValue(null);
      await expect(service.getStatus('NOTEXIST')).rejects.toThrow(NotFoundException);
    });
  });

  // ─── applyPromo ───────────────────────────────────────────────────────────

  describe('applyPromo', () => {
    const PROMO_CASES: Array<{
      desc: string;
      promo_grant: string;
      promo_discount: number;
      final_amount: number;
      base: number;
    }> = [
      { desc: 'percent 20%', promo_grant: 'percent', promo_discount: 50000, final_amount: 200000, base: 250000 },
      { desc: 'amount 100k', promo_grant: 'amount', promo_discount: 100000, final_amount: 150000, base: 250000 },
      { desc: 'free_1m', promo_grant: 'free_1m', promo_discount: 250000, final_amount: 0, base: 250000 },
      { desc: 'free_6m', promo_grant: 'free_6m', promo_discount: 250000, final_amount: 0, base: 250000 },
      { desc: 'free_lifetime', promo_grant: 'free_lifetime', promo_discount: 250000, final_amount: 0, base: 250000 },
    ];

    test.each(PROMO_CASES)(
      'grant_type=$desc → final_amount đúng',
      async ({ promo_grant, promo_discount, final_amount, base }) => {
        const isFree = promo_grant.startsWith('free_') || final_amount === 0;

        // Setup order pending
        const order = makeOrderStub({ baseAmount: base, finalAmount: base });
        ordersRepo.findOne.mockResolvedValue(order);

        // PromoService returns success
        promoService.verify.mockResolvedValue({
          valid: true,
          promo_grant,
          promo_discount,
          final_amount,
        });

        // DataSource.transaction
        const updatedOrder = makeOrderStub({
          promoCode: 'TESTCODE',
          promoGrant: promo_grant as any,
          promoDiscount: promo_discount,
          finalAmount: final_amount,
          status: isFree ? 'paid' : 'pending',
          paidAt: isFree ? new Date() : null,
        });
        dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
          const em = {
            update: jest.fn().mockResolvedValue(undefined),
            findOneOrFail: jest.fn().mockResolvedValue(updatedOrder),
          };
          return cb(em);
        });

        // If free → licenseIssuer is called
        if (isFree) {
          licenseIssuer.issueFromOrder.mockResolvedValue({
            license_key: 'WECHA-2605-ABCDEF-GHIJKL',
            license_id: 'key-uuid-1',
            expire_date: null,
            duration_type: 'lifetime',
          });
        }

        // findOneOrFail for final return
        ordersRepo.findOneOrFail.mockResolvedValue(updatedOrder);

        const result = await service.applyPromo('ABCD1234', { code: 'TESTCODE' });

        expect(Number(result.finalAmount)).toBe(final_amount);
        expect(result.promoGrant).toBe(promo_grant);
        if (isFree) {
          expect(result.status).toBe('paid');
        }
      },
    );

    it('applyPromo trên đơn đã paid → throw BadRequestException', async () => {
      const order = makeOrderStub({ status: 'paid' });
      ordersRepo.findOne.mockResolvedValue(order);

      await expect(service.applyPromo('ABCD1234', { code: 'TEST' })).rejects.toThrow(BadRequestException);
    });

    it('applyPromo đơn đã có promoCode → throw BadRequestException', async () => {
      const order = makeOrderStub({ status: 'pending', promoCode: 'OLDCODE' });
      ordersRepo.findOne.mockResolvedValue(order);

      await expect(service.applyPromo('ABCD1234', { code: 'NEWCODE' })).rejects.toThrow(BadRequestException);
    });

    it('applyPromo mã không hợp lệ → throw BadRequestException', async () => {
      const order = makeOrderStub({ status: 'pending' });
      ordersRepo.findOne.mockResolvedValue(order);

      promoService.verify.mockResolvedValue({
        valid: false,
        reason: 'Mã khuyến mãi không tồn tại hoặc đã bị tắt',
      });

      await expect(service.applyPromo('ABCD1234', { code: 'BADCODE' })).rejects.toThrow(BadRequestException);
    });

    it('applyPromo đơn hết hạn → throw BadRequestException', async () => {
      // expiresAt xa trong quá khứ (năm 2020) để chắc chắn < new Date() thực tế
      const expiredOrder = makeOrderStub({
        status: 'pending',
        expiresAt: new Date('2020-01-01T00:00:00Z'),
      });
      ordersRepo.findOne.mockResolvedValue(expiredOrder);

      await expect(service.applyPromo('ABCD1234', { code: 'TESTCODE' })).rejects.toThrow(BadRequestException);
    });
  });

  // ─── cancelExpired ────────────────────────────────────────────────────────

  describe('cancelExpired', () => {
    it('update các đơn pending quá hạn và trả về count', async () => {
      const qb = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 3 }),
      };
      ordersRepo.createQueryBuilder.mockReturnValue(qb);

      const count = await service.cancelExpired();
      expect(count).toBe(3);
      expect(qb.set).toHaveBeenCalledWith({ status: 'cancelled' });
    });

    it('trả về 0 nếu không có đơn hết hạn', async () => {
      const qb = {
        update: jest.fn().mockReturnThis(),
        set: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue({ affected: 0 }),
      };
      ordersRepo.createQueryBuilder.mockReturnValue(qb);

      const count = await service.cancelExpired();
      expect(count).toBe(0);
    });
  });
});
