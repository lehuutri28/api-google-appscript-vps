/**
 * sepay.service.spec.ts — Unit tests for SepayService
 * Batch 5 — 2026-05-02
 *
 * Strategy:
 * - Mock DataSource.query cho INSERT ON CONFLICT + SELECT FOR UPDATE
 * - Mock Repository.findOne cho order lookup
 * - Mock ILicenseIssuer.issueFromOrder
 * - Verify idempotency, auth, transferType filter, memo parse, amount check
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SepayService } from './sepay.service';
import { ApiposBankTransactions } from './entities/apipos-bank-transactions.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { ApiposPosAudit } from '../orders/entities/apipos-pos-audit.entity';
import { VietqrService } from '../vietqr/vietqr.service';
import { LICENSE_ISSUER } from '../../common/interfaces/license-issuer.interface';
import { MailerService } from '../mailer/mailer.service';
import { NotificationsService } from '../notifications/notifications.service';
import { SepayWebhookDto } from './dto/sepay-webhook.dto';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const makeMockRepo = () => ({
  findOne: jest.fn(),
  create: jest.fn((d: object) => ({ ...d })),
  save: jest.fn(),
  update: jest.fn(),
});

const makeMockDataSource = () => ({
  query: jest.fn(),
  transaction: jest.fn(),
});

const makeMockConfig = (keyMap: Record<string, string> = {}) => ({
  get: jest.fn(<T>(key: string, def?: T): T => ((keyMap[key] ?? def) as T)),
});

const makeMockVietqr = () => ({
  parseMemoToken: jest.fn(),
});

const makeMockLicenseIssuer = () => ({
  issueFromOrder: jest.fn(),
});

const makeMockMailer = () => ({
  sendKeyEmail: jest.fn().mockResolvedValue(undefined),
});

const makeMockNotifications = () => ({
  notifyAdminOrderPaid: jest.fn().mockResolvedValue(undefined),
  notifyAdminBankWebhookError: jest.fn().mockResolvedValue(undefined),
});

// ─── Base webhook payload ─────────────────────────────────────────────────────

const basePayload = (overrides: Partial<SepayWebhookDto> = {}): SepayWebhookDto => ({
  id: 12345,
  gateway: 'VPB',
  transactionDate: '2026-05-02 10:00:00',
  accountNumber: '1152189999',
  amount: 250000,
  content: 'WECHA ABCD1234',
  transferType: 'in',
  referenceCode: 'FT26123456',
  ...overrides,
});

// ─── Order stub ───────────────────────────────────────────────────────────────

const makeOrderStub = (overrides: Partial<ApiposLicOrders> = {}): ApiposLicOrders =>
  ({
    id: 'order-uuid-001',
    orderToken: 'ABCD1234',
    email: 'test@wecha.vn',
    phone: '0909123456',
    shopName: 'Trà Sữa ABC',
    planCode: '6m' as any,
    baseAmount: 250000,
    finalAmount: 250000,
    promoCode: null,
    promoGrant: null,
    status: 'pending',
    paidAt: null,
    posKeyId: null,
    posKey: null,
    expiresAt: new Date('2026-05-03T10:00:00Z'),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as ApiposLicOrders);

// ─── Suite ────────────────────────────────────────────────────────────────────

describe('SepayService', () => {
  let service: SepayService;
  let configService: ReturnType<typeof makeMockConfig>;
  let dataSource: ReturnType<typeof makeMockDataSource>;
  let bankTxnRepo: ReturnType<typeof makeMockRepo>;
  let ordersRepo: ReturnType<typeof makeMockRepo>;
  let auditRepo: ReturnType<typeof makeMockRepo>;
  let vietqrService: ReturnType<typeof makeMockVietqr>;
  let licenseIssuer: ReturnType<typeof makeMockLicenseIssuer>;
  let mailerService: ReturnType<typeof makeMockMailer>;
  let notificationsService: ReturnType<typeof makeMockNotifications>;

  const VALID_API_KEY = 'test-sepay-key-abc123';

  beforeEach(async () => {
    configService = makeMockConfig({ SEPAY_API_KEY: VALID_API_KEY });
    dataSource = makeMockDataSource();
    bankTxnRepo = makeMockRepo();
    ordersRepo = makeMockRepo();
    auditRepo = makeMockRepo();
    vietqrService = makeMockVietqr();
    licenseIssuer = makeMockLicenseIssuer();
    mailerService = makeMockMailer();
    notificationsService = makeMockNotifications();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SepayService,
        { provide: ConfigService, useValue: configService },
        { provide: DataSource, useValue: dataSource },
        { provide: getRepositoryToken(ApiposBankTransactions), useValue: bankTxnRepo },
        { provide: getRepositoryToken(ApiposLicOrders), useValue: ordersRepo },
        { provide: getRepositoryToken(ApiposPosAudit), useValue: auditRepo },
        { provide: VietqrService, useValue: vietqrService },
        { provide: LICENSE_ISSUER, useValue: licenseIssuer },
        { provide: MailerService, useValue: mailerService },
        { provide: NotificationsService, useValue: notificationsService },
      ],
    }).compile();

    service = module.get<SepayService>(SepayService);
  });

  // ─── Auth ──────────────────────────────────────────────────────────────────

  it('auth header sai → throw UnauthorizedException', async () => {
    await expect(
      service.handleWebhook(basePayload(), 'Apikey wrong-key'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('auth header đúng format → pass', async () => {
    // INSERT trả về bankTxn id
    dataSource.query.mockResolvedValue([{ id: 'txn-uuid-1' }]);
    vietqrService.parseMemoToken.mockReturnValue(null);
    // markTxnProcessed update call
    dataSource.query.mockResolvedValue([]);

    // Không throw, return no_token_match
    const result = await service.handleWebhook(
      basePayload({ content: 'no token here' }),
      `Apikey ${VALID_API_KEY}`,
    );
    expect(result.status).toBe('ok');
  });

  // ─── Idempotency ──────────────────────────────────────────────────────────

  it('cùng external_id 2 lần → lần 2 return duplicate skipped', async () => {
    // Lần 1: INSERT thành công → trả về id
    // Lần 2: ON CONFLICT DO NOTHING → trả về [] (empty)
    dataSource.query
      .mockResolvedValueOnce([{ id: 'txn-uuid-1' }]) // INSERT trả kết quả → lần 1 insert ok
      .mockResolvedValueOnce([]) // parseMemoToken null path
      .mockResolvedValueOnce([]) // duplicate lần 2
      .mockResolvedValue([]); // rest

    vietqrService.parseMemoToken.mockReturnValue(null);

    // Lần 1 — no token, return no_token_match
    const r1 = await service.handleWebhook(
      basePayload({ content: 'nothing' }),
      `Apikey ${VALID_API_KEY}`,
    );
    expect(r1.status).toBe('ok');

    // Reset: lần 2 INSERT empty → duplicate
    dataSource.query.mockResolvedValueOnce([]); // INSERT ON CONFLICT → empty

    const r2 = await service.handleWebhook(
      basePayload({ content: 'nothing' }),
      `Apikey ${VALID_API_KEY}`,
    );
    expect(r2.message).toBe('duplicate, skipped');
  });

  // ─── transferType='out' → skip ────────────────────────────────────────────

  it('transferType=out → return transfer_out_skipped', async () => {
    dataSource.query.mockResolvedValue([{ id: 'txn-uuid-1' }]);

    const result = await service.handleWebhook(
      basePayload({ transferType: 'out' }),
      `Apikey ${VALID_API_KEY}`,
    );
    expect(result.message).toBe('transfer_out_skipped');
  });

  // ─── Memo no token ────────────────────────────────────────────────────────

  it('memo không có token → no_token_match', async () => {
    dataSource.query
      .mockResolvedValueOnce([{ id: 'txn-uuid-1' }]) // INSERT
      .mockResolvedValueOnce(undefined); // markTxnProcessed update

    vietqrService.parseMemoToken.mockReturnValue(null);

    const result = await service.handleWebhook(
      basePayload({ content: 'chuyentien thuong' }),
      `Apikey ${VALID_API_KEY}`,
    );
    expect(result.message).toBe('no_token_match');
  });

  // ─── Amount mismatch ─────────────────────────────────────────────────────

  it('amount mismatch → mark + warn, không cấp license', async () => {
    dataSource.query
      .mockResolvedValueOnce([{ id: 'txn-uuid-1' }]) // INSERT
      .mockResolvedValueOnce(undefined); // markTxnProcessed

    vietqrService.parseMemoToken.mockReturnValue('ABCD1234');

    const order = makeOrderStub({ finalAmount: 250000 });
    ordersRepo.findOne.mockResolvedValue(order);

    auditRepo.create.mockReturnValue({});
    auditRepo.save.mockResolvedValue({});

    const result = await service.handleWebhook(
      basePayload({ amount: 100000 }), // amount sai
      `Apikey ${VALID_API_KEY}`,
    );
    expect(result.message).toBe('amount_mismatch');
    expect(licenseIssuer.issueFromOrder).not.toHaveBeenCalled();
    expect(notificationsService.notifyAdminBankWebhookError).toHaveBeenCalled();
  });

  // ─── Happy path ───────────────────────────────────────────────────────────

  it('happy path: match memo + amount → order paid + license issued', async () => {
    // INSERT bank txn
    dataSource.query.mockResolvedValueOnce([{ id: 'txn-uuid-1' }]);

    vietqrService.parseMemoToken.mockReturnValue('ABCD1234');

    const order = makeOrderStub({ finalAmount: 250000 });
    ordersRepo.findOne
      .mockResolvedValueOnce(order)  // lookup by token+status=pending
      .mockResolvedValueOnce({ ...order, status: 'paid', bankTxnId: 'FT26123456' }); // reload after txn

    const issuedResult = {
      license_key: 'WECHA-2605-ABCDEF-GHIJKL',
      license_id: 'key-uuid-1',
      expire_date: new Date('2027-05-02'),
      duration_type: 'time_limited',
    };
    licenseIssuer.issueFromOrder.mockResolvedValue(issuedResult);

    // DataSource.transaction: simulate execution
    dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
      const em = {
        query: jest.fn().mockImplementation(async (sql: string) => {
          // SELECT FOR UPDATE
          if (sql.includes('FOR UPDATE')) {
            return [{ ...order, status: 'pending' }];
          }
          // UPDATE order / bank_transactions
          return undefined;
        }),
      };
      return cb(em);
    });

    const result = await service.handleWebhook(
      basePayload(),
      `Apikey ${VALID_API_KEY}`,
    );

    expect(result.status).toBe('ok');
    expect(result.matched).toBe(true);
    expect(result.license_key).toMatch(/WECHA/);
    expect(licenseIssuer.issueFromOrder).toHaveBeenCalledWith(order.id);
  });

  // ─── Race condition guard ─────────────────────────────────────────────────

  it('race condition: order đã paid khi vào transaction → skip, không cấp 2 key', async () => {
    dataSource.query.mockResolvedValueOnce([{ id: 'txn-uuid-2' }]);

    vietqrService.parseMemoToken.mockReturnValue('ABCD1234');

    const order = makeOrderStub({ finalAmount: 250000 });
    ordersRepo.findOne.mockResolvedValue(order);

    // Transaction: SELECT FOR UPDATE trả order đã paid (race condition)
    dataSource.transaction.mockImplementation(async (cb: (em: any) => Promise<any>) => {
      const em = {
        query: jest.fn().mockImplementation(async (sql: string) => {
          if (sql.includes('FOR UPDATE')) {
            // status đã là 'paid' → race condition
            return [{ ...order, status: 'paid' }];
          }
          return undefined;
        }),
      };
      return cb(em);
    });

    // Reload order after transaction
    ordersRepo.findOne.mockResolvedValue({ ...order, status: 'paid' });

    // Gọi xong nhưng licenseIssuer KHÔNG được gọi vì re-check status
    const result = await service.handleWebhook(
      basePayload(),
      `Apikey ${VALID_API_KEY}`,
    );

    // Return OK (không throw) nhưng issueFromOrder không được gọi vì guard bên trong transaction
    expect(result.status).toBe('ok');
    expect(licenseIssuer.issueFromOrder).not.toHaveBeenCalled();
  });
});
