/**
 * vietqr.service.spec.ts — Unit tests for VietqrService
 * Batch 5 — 2026-05-02
 */

import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { VietqrService } from './vietqr.service';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';

// ─── Mock order factory ───────────────────────────────────────────────────────

const makeOrder = (overrides: Partial<ApiposLicOrders> = {}): ApiposLicOrders =>
  ({
    id: 'order-uuid-001',
    orderToken: 'ABCD1234',
    email: 'test@wecha.vn',
    phone: '0909123456',
    shopName: 'Trà Sữa ABC',
    planCode: '6m' as any,
    baseAmount: 250000,
    finalAmount: 250000,
    status: 'pending' as any,
    expiresAt: new Date('2026-05-03T10:00:00Z'),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as ApiposLicOrders);

// ─── Suite ────────────────────────────────────────────────────────────────────

describe('VietqrService', () => {
  let service: VietqrService;
  let configService: Partial<ConfigService>;

  const CONFIG = {
    BANK_BIN: '970436',
    BANK_ACCOUNT_NUMBER: '1152189999',
    BANK_ACCOUNT_NAME: 'WECHA TRADING',
    VIETQR_TEMPLATE: 'compact2',
  };

  beforeEach(async () => {
    configService = {
      get: jest.fn(<T>(key: string, defaultVal?: T): T => {
        return (CONFIG[key as keyof typeof CONFIG] ?? defaultVal) as T;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VietqrService,
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<VietqrService>(VietqrService);
  });

  // ─── generateQrUrl ────────────────────────────────────────────────────────

  describe('generateQrUrl', () => {
    it('sinh URL đúng pattern img.vietqr.io', () => {
      const order = makeOrder({ finalAmount: 250000, orderToken: 'ABCD1234' });
      const { qr_url } = service.generateQrUrl(order);

      expect(qr_url).toMatch(/^https:\/\/img\.vietqr\.io\/image\//);
      expect(qr_url).toContain('970436-1152189999-compact2.png');
      expect(qr_url).toContain('amount=250000');
    });

    it('memo addInfo chứa WECHA + token 8 ký tự', () => {
      const order = makeOrder({ orderToken: 'ABCD1234' });
      const { qr_url, content } = service.generateQrUrl(order);

      expect(content).toBe('WECHA ABCD1234');
      // addInfo phải được encode trong URL
      expect(qr_url).toContain('addInfo=');
      expect(qr_url).toContain('ABCD1234');
    });

    it('account trả về đúng từ config', () => {
      const order = makeOrder();
      const { account } = service.generateQrUrl(order);
      expect(account).toBe('1152189999');
    });

    it('amount trong VietqrInfo = finalAmount của order', () => {
      const order = makeOrder({ finalAmount: 100000 });
      const info = service.generateQrUrl(order);
      expect(info.amount).toBe(100000);
    });

    it('finalAmount=0 (promo free) → amount=0 trong URL', () => {
      const order = makeOrder({ finalAmount: 0 });
      const { qr_url } = service.generateQrUrl(order);
      expect(qr_url).toContain('amount=0');
    });
  });

  // ─── parseMemoToken ───────────────────────────────────────────────────────

  describe('parseMemoToken', () => {
    const CASES: Array<[string, string | null]> = [
      ['WECHA ABCD1234', 'ABCD1234'],
      ['wecha xyz12345 chuyen tien', 'XYZ12345'],
      ['noise WECHA AAAAAAAA noise', 'AAAAAAAA'],
      ['no token here at all', null],
      ['WECHA SHORT', null], // < 8 ký tự
    ];

    test.each(CASES)('memo="%s" → token=%s', (memo, expected) => {
      const result = service.parseMemoToken(memo);
      expect(result).toBe(expected);
    });

    it('case-insensitive: "wecha abcd1234" → "ABCD1234"', () => {
      expect(service.parseMemoToken('wecha abcd1234')).toBe('ABCD1234');
    });

    it('khoảng trắng nhiều hơn 1: "WECHA  ABCD1234" → ABCD1234', () => {
      // \s+ match multiple spaces
      const result = service.parseMemoToken('WECHA  ABCD1234');
      expect(result).toBe('ABCD1234');
    });

    it('token đầu tiên trong memo có 2 match → lấy đúng match đầu', () => {
      // Nếu memo có 2 WECHA token, regex lấy cái đầu tiên
      const result = service.parseMemoToken('WECHA AAAABBBB stuff WECHA CCCCDDDD');
      expect(result).toBe('AAAABBBB');
    });
  });
});
