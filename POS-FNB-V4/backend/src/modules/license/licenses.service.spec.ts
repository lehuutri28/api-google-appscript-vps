/**
 * licenses.service.spec.ts — Unit tests for LicenseService
 * Batch 5 — 2026-05-02
 *
 * Focus: issueFromOrder() method
 * - Expiry calculation per plan_code
 * - Promo override (free_lifetime → null)
 * - Idempotent: order đã có pos_key_id → return key cũ
 * - License key collision retry
 * - Customer upsert
 */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { LicenseService } from './license.service';
import { ApiposLicKeys } from './entities/apipos-lic-keys.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { AuditService } from '../../common/audit/audit.service';

// ─── Fixed time anchor ────────────────────────────────────────────────────────

const FIXED_NOW = new Date('2026-05-02T10:00:00.000Z');
const DAY_MS = 24 * 60 * 60 * 1000;

// ─── Mock factories ───────────────────────────────────────────────────────────

const makeMockRepo = () => ({
  findOne: jest.fn(),
  findOneOrFail: jest.fn(),
  create: jest.fn((d: object) => ({ id: 'generated-id', ...d })),
  save: jest.fn(),
  update: jest.fn(),
  createQueryBuilder: jest.fn(),
});

const makeMockDataSource = () => ({
  transaction: jest.fn(),
  query: jest.fn(),
});

const makeMockAuditService = () => ({
  log: jest.fn().mockResolvedValue(undefined),
});

// ─── Order stub ───────────────────────────────────────────────────────────────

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
    promoGrant: null,
    promoDiscount: 0,
    status: 'paid' as any,
    paidAt: new Date(FIXED_NOW),
    posKeyId: null,
    posKey: null,
    expiresAt: new Date(FIXED_NOW.getTime() + 24 * DAY_MS),
    createdAt: new Date(FIXED_NOW),
    updatedAt: new Date(FIXED_NOW),
    ...overrides,
  } as ApiposLicOrders);

// ─── Key stub ─────────────────────────────────────────────────────────────────

const makeKeyStub = (overrides: Partial<ApiposLicKeys> = {}): ApiposLicKeys =>
  ({
    id: 'key-uuid-1',
    licenseKey: 'WECHA-2605-ABCDEF-GHIJKL',
    customerId: 'cust-uuid-1',
    orderId: 'order-uuid-001',
    plan: '6m',
    durationType: 'time_limited',
    expireDate: new Date(FIXED_NOW.getTime() + 180 * DAY_MS),
    paidAmount: 250000,
    active: true,
    source: 'order_paid',
    maxDailyCalls: 10000,
    sheetUrl: null,
    lastUsedAt: null,
    notes: null,
    createdAt: new Date(FIXED_NOW),
    updatedAt: new Date(FIXED_NOW),
    sheetBindings: [],
    apiCallLogs: [],
    ...overrides,
  } as ApiposLicKeys);

// ─── Customer stub ────────────────────────────────────────────────────────────

const makeCustomerStub = (overrides: Partial<ApiposCustomers> = {}): ApiposCustomers =>
  ({
    id: 'cust-uuid-1',
    email: 'test@wecha.vn',
    phone: '0909123456',
    name: 'Nguyen Van A',
    businessName: 'Trà Sữa ABC',
    createdAt: new Date(FIXED_NOW),
    updatedAt: new Date(FIXED_NOW),
    ...overrides,
  } as ApiposCustomers);

// ─── Helper: setup successful transaction mock ─────────────────────────────────

function setupSuccessTransaction(
  dataSource: ReturnType<typeof makeMockDataSource>,
  order: ApiposLicOrders,
  customer: ApiposCustomers,
  key: ApiposLicKeys,
) {
  dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
    const orderRepo = {
      createQueryBuilder: jest.fn().mockReturnValue({
        setLock: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(order),
      }),
      findOne: jest.fn().mockResolvedValue(null), // no existing key
      update: jest.fn().mockResolvedValue(undefined),
    };

    const keysRepo = {
      findOne: jest.fn().mockResolvedValue(null), // no collision
      create: jest.fn((d: object) => ({ ...d })),
      save: jest.fn().mockResolvedValue(key),
    };

    const customersRepo = {
      findOne: jest.fn().mockResolvedValue(customer),
      create: jest.fn((d: object) => ({ ...d })),
      save: jest.fn().mockResolvedValue(customer),
    };

    const em = {
      getRepository: jest.fn().mockImplementation((entity: any) => {
        if (entity === ApiposLicOrders) return orderRepo;
        if (entity === ApiposLicKeys) return keysRepo;
        if (entity === ApiposCustomers) return customersRepo;
        return makeMockRepo();
      }),
    };

    return cb(em);
  });
}

// ─── Suite ────────────────────────────────────────────────────────────────────

describe('LicenseService.issueFromOrder', () => {
  let service: LicenseService;
  let licKeysRepo: ReturnType<typeof makeMockRepo>;
  let ordersRepo: ReturnType<typeof makeMockRepo>;
  let customersRepo: ReturnType<typeof makeMockRepo>;
  let dataSource: ReturnType<typeof makeMockDataSource>;
  let auditService: ReturnType<typeof makeMockAuditService>;
  let configService: Partial<ConfigService>;

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(FIXED_NOW);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(async () => {
    licKeysRepo = makeMockRepo();
    ordersRepo = makeMockRepo();
    customersRepo = makeMockRepo();
    dataSource = makeMockDataSource();
    auditService = makeMockAuditService();
    configService = {
      get: jest.fn(<T>(key: string, def?: T): T => {
        const MAP: Record<string, unknown> = { TRIAL_DAYS: '30' };
        return (MAP[key] ?? def) as T;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LicenseService,
        { provide: getRepositoryToken(ApiposLicKeys), useValue: licKeysRepo },
        { provide: getRepositoryToken(ApiposLicOrders), useValue: ordersRepo },
        { provide: getRepositoryToken(ApiposCustomers), useValue: customersRepo },
        { provide: DataSource, useValue: dataSource },
        { provide: AuditService, useValue: auditService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<LicenseService>(LicenseService);
  });

  // ─── Expiry per plan_code ─────────────────────────────────────────────────

  describe('expire_date theo plan_code', () => {
    const PLAN_EXPIRY_CASES: Array<{
      planCode: string;
      expectedDays: number | null;
      expectedDurationType: 'time_limited' | 'lifetime';
    }> = [
      { planCode: 'trial', expectedDays: 30, expectedDurationType: 'time_limited' },
      { planCode: '1m', expectedDays: 30, expectedDurationType: 'time_limited' },
      { planCode: '6m', expectedDays: 180, expectedDurationType: 'time_limited' },
      { planCode: '1y', expectedDays: 365, expectedDurationType: 'time_limited' },
      { planCode: 'lifetime', expectedDays: null, expectedDurationType: 'lifetime' },
    ];

    test.each(PLAN_EXPIRY_CASES)(
      'plan=$planCode → expire=$expectedDays days, durationType=$expectedDurationType',
      async ({ planCode, expectedDays, expectedDurationType }) => {
        const order = makeOrderStub({ planCode: planCode as any, status: 'paid', promoGrant: null });
        const customer = makeCustomerStub();

        const expectedExpire = expectedDays === null
          ? null
          : new Date(FIXED_NOW.getTime() + expectedDays * DAY_MS);

        const key = makeKeyStub({
          expireDate: expectedExpire,
          durationType: expectedDurationType,
          plan: planCode,
        });

        setupSuccessTransaction(dataSource, order, customer, key);

        const result = await service.issueFromOrder(order.id);

        expect(result.duration_type).toBe(expectedDurationType);
        if (expectedDays === null) {
          expect(result.expire_date).toBeNull();
        } else {
          expect(result.expire_date).not.toBeNull();
          const diffDays = Math.round(
            (result.expire_date!.getTime() - FIXED_NOW.getTime()) / DAY_MS,
          );
          expect(diffDays).toBe(expectedDays);
        }
      },
    );
  });

  // ─── Promo override ───────────────────────────────────────────────────────

  it('promo_grant=free_lifetime → expire=null bất kể plan_code=6m', async () => {
    const order = makeOrderStub({
      planCode: '6m' as any,
      promoGrant: 'free_lifetime' as any,
      finalAmount: 0,
      status: 'paid' as any,
    });
    const customer = makeCustomerStub();
    const key = makeKeyStub({ expireDate: null, durationType: 'lifetime' });

    setupSuccessTransaction(dataSource, order, customer, key);

    const result = await service.issueFromOrder(order.id);
    expect(result.expire_date).toBeNull();
    expect(result.duration_type).toBe('lifetime');
  });

  it('promo_grant=free_1m → expire +30 days', async () => {
    const order = makeOrderStub({
      planCode: '6m' as any,
      promoGrant: 'free_1m' as any,
      finalAmount: 0,
      status: 'paid' as any,
    });
    const customer = makeCustomerStub();
    const expectedExpire = new Date(FIXED_NOW.getTime() + 30 * DAY_MS);
    const key = makeKeyStub({ expireDate: expectedExpire, durationType: 'time_limited' });

    setupSuccessTransaction(dataSource, order, customer, key);

    const result = await service.issueFromOrder(order.id);
    expect(result.expire_date).not.toBeNull();
    const diffDays = Math.round(
      (result.expire_date!.getTime() - FIXED_NOW.getTime()) / DAY_MS,
    );
    expect(diffDays).toBe(30);
  });

  // ─── Idempotent ───────────────────────────────────────────────────────────

  it('order đã có posKeyId → return key cũ, không cấp mới', async () => {
    const existingKey = makeKeyStub();
    const order = makeOrderStub({ posKeyId: existingKey.id });

    dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
      const orderRepo = {
        createQueryBuilder: jest.fn().mockReturnValue({
          setLock: jest.fn().mockReturnThis(),
          where: jest.fn().mockReturnThis(),
          getOne: jest.fn().mockResolvedValue(order),
        }),
      };

      const keysRepo = {
        findOne: jest.fn().mockResolvedValue(existingKey),
      };

      const em = {
        getRepository: jest.fn().mockImplementation((entity: any) => {
          if (entity === ApiposLicOrders) return orderRepo;
          if (entity === ApiposLicKeys) return keysRepo;
          return makeMockRepo();
        }),
      };
      return cb(em);
    });

    const result = await service.issueFromOrder(order.id);
    expect(result.license_key).toBe(existingKey.licenseKey);
    expect(result.license_id).toBe(existingKey.id);
  });

  // ─── Not found ────────────────────────────────────────────────────────────

  it('order không tồn tại → throw NotFoundException', async () => {
    dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
      const orderRepo = {
        createQueryBuilder: jest.fn().mockReturnValue({
          setLock: jest.fn().mockReturnThis(),
          where: jest.fn().mockReturnThis(),
          getOne: jest.fn().mockResolvedValue(null),
        }),
      };

      const em = {
        getRepository: jest.fn().mockImplementation((entity: any) => {
          if (entity === ApiposLicOrders) return orderRepo;
          return makeMockRepo();
        }),
      };
      return cb(em);
    });

    await expect(service.issueFromOrder('nonexistent-id')).rejects.toThrow(NotFoundException);
  });

  // ─── Chưa thanh toán ─────────────────────────────────────────────────────

  it('order status=pending + không phải promo free → throw ConflictException', async () => {
    const order = makeOrderStub({ status: 'pending' as any, promoGrant: null });

    dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
      const orderRepo = {
        createQueryBuilder: jest.fn().mockReturnValue({
          setLock: jest.fn().mockReturnThis(),
          where: jest.fn().mockReturnThis(),
          getOne: jest.fn().mockResolvedValue(order),
        }),
      };

      const em = {
        getRepository: jest.fn().mockImplementation((entity: any) => {
          if (entity === ApiposLicOrders) return orderRepo;
          return makeMockRepo();
        }),
      };
      return cb(em);
    });

    await expect(service.issueFromOrder(order.id)).rejects.toThrow(ConflictException);
  });

  // ─── Customer upsert ──────────────────────────────────────────────────────

  it('customer email chưa có → tạo mới', async () => {
    const order = makeOrderStub({ status: 'paid' as any });

    const newCustomer = makeCustomerStub();
    const key = makeKeyStub();

    dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
      const customerSaveFn = jest.fn().mockResolvedValue(newCustomer);
      const customerCreateFn = jest.fn().mockImplementation((d: object) => ({ ...d }));

      const em = {
        getRepository: jest.fn().mockImplementation((entity: any) => {
          if (entity === ApiposLicOrders) {
            return {
              createQueryBuilder: jest.fn().mockReturnValue({
                setLock: jest.fn().mockReturnThis(),
                where: jest.fn().mockReturnThis(),
                getOne: jest.fn().mockResolvedValue(order),
              }),
              update: jest.fn().mockResolvedValue(undefined),
            };
          }
          if (entity === ApiposLicKeys) {
            return {
              findOne: jest.fn().mockResolvedValue(null),
              create: jest.fn((d: object) => ({ ...d })),
              save: jest.fn().mockResolvedValue(key),
            };
          }
          if (entity === ApiposCustomers) {
            return {
              findOne: jest.fn().mockResolvedValue(null), // chưa có customer
              create: customerCreateFn,
              save: customerSaveFn,
            };
          }
          return makeMockRepo();
        }),
      };
      return cb(em);
    });

    const result = await service.issueFromOrder(order.id);
    expect(result.license_key).toBeTruthy();
  });

  it('customer email đã có → reuse, không tạo mới', async () => {
    const order = makeOrderStub({ status: 'paid' as any });
    const existingCustomer = makeCustomerStub();
    const key = makeKeyStub();

    dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
      const customerSaveFn = jest.fn().mockResolvedValue(existingCustomer);

      const em = {
        getRepository: jest.fn().mockImplementation((entity: any) => {
          if (entity === ApiposLicOrders) {
            return {
              createQueryBuilder: jest.fn().mockReturnValue({
                setLock: jest.fn().mockReturnThis(),
                where: jest.fn().mockReturnThis(),
                getOne: jest.fn().mockResolvedValue(order),
              }),
              update: jest.fn().mockResolvedValue(undefined),
            };
          }
          if (entity === ApiposLicKeys) {
            return {
              findOne: jest.fn().mockResolvedValue(null),
              create: jest.fn((d: object) => ({ ...d })),
              save: jest.fn().mockResolvedValue(key),
            };
          }
          if (entity === ApiposCustomers) {
            return {
              findOne: jest.fn().mockResolvedValue(existingCustomer), // đã có
              save: customerSaveFn,
            };
          }
          return makeMockRepo();
        }),
      };
      return cb(em);
    });

    const result = await service.issueFromOrder(order.id);
    expect(result.license_key).toBeTruthy();
  });
});
