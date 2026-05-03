import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { ZaloOaSendService } from './zalo-oa-send.service';
import { ApiposZaloOaConfig } from './zalo-oa.entity';
import { ApiposCanhBaoLog } from './canh-bao-log.entity';

// ──────────────────────────────────────────────────────────────────────────
// Fake config data
// ──────────────────────────────────────────────────────────────────────────

const FAKE_CONFIG_ROWS = [
  { khoa: 'access_token',    gia_tri: 'fake-token-123', customerId: 'cust-1' },
  { khoa: 'oa_id',           gia_tri: 'oa-12345',        customerId: 'cust-1' },
  { khoa: 'template_tax',    gia_tri: 'tmpl-tax-001',    customerId: 'cust-1' },
  { khoa: 'template_low_stock', gia_tri: 'tmpl-low-002', customerId: 'cust-1' },
  { khoa: 'template_big_order', gia_tri: 'tmpl-big-003', customerId: 'cust-1' },
];

function makeConfigRepo(rows = FAKE_CONFIG_ROWS) {
  return {
    find: jest.fn().mockResolvedValue(rows),
    findOne: jest.fn().mockResolvedValue(null),
  };
}

function makeLogRepo(existingLog: any = null) {
  const qb: any = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(existingLog),
  };
  return {
    createQueryBuilder: jest.fn(() => qb),
    createQueryBuilder2: jest.fn(() => ({
      insert: jest.fn().mockReturnThis(),
      into: jest.fn().mockReturnThis(),
      values: jest.fn().mockReturnThis(),
      orIgnore: jest.fn().mockReturnThis(),
      execute: jest.fn().mockResolvedValue(undefined),
    })),
    _qb: qb,
  };
}

async function buildService(configRows = FAKE_CONFIG_ROWS, existingLog: any = null) {
  const logRepo = makeLogRepo(existingLog);
  // Patch createQueryBuilder for insert pattern
  (logRepo as any).createQueryBuilder = jest.fn((alias?: string) => {
    if (!alias) {
      // insert path
      return {
        insert: jest.fn().mockReturnThis(),
        into: jest.fn().mockReturnThis(),
        values: jest.fn().mockReturnThis(),
        orIgnore: jest.fn().mockReturnThis(),
        execute: jest.fn().mockResolvedValue(undefined),
      };
    }
    // select path (for isDuplicate)
    return logRepo._qb;
  });

  const moduleRef = await Test.createTestingModule({
    providers: [
      ZaloOaSendService,
      { provide: getRepositoryToken(ApiposZaloOaConfig), useValue: makeConfigRepo(configRows) },
      { provide: getRepositoryToken(ApiposCanhBaoLog),   useValue: logRepo },
    ],
  }).compile();

  return { svc: moduleRef.get(ZaloOaSendService), logRepo };
}

// ──────────────────────────────────────────────────────────────────────────
// Tests
// ──────────────────────────────────────────────────────────────────────────

describe('ZaloOaSendService', () => {
  // ────────────────────────────────────────────────────────────────────────
  // getConfig
  // ────────────────────────────────────────────────────────────────────────

  describe('getConfig', () => {
    it('đọc đúng 5 key từ DB', async () => {
      const { svc } = await buildService();
      const cfg = await svc.getConfig('cust-1');

      expect(cfg.accessToken).toBe('fake-token-123');
      expect(cfg.oaId).toBe('oa-12345');
      expect(cfg.templateTax).toBe('tmpl-tax-001');
      expect(cfg.templateLowStock).toBe('tmpl-low-002');
      expect(cfg.templateBigOrder).toBe('tmpl-big-003');
    });

    it('key thiếu → trả chuỗi rỗng', async () => {
      const { svc } = await buildService([]); // no config rows
      const cfg = await svc.getConfig('cust-1');

      expect(cfg.accessToken).toBe('');
      expect(cfg.templateTax).toBe('');
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // sendOaMessage
  // ────────────────────────────────────────────────────────────────────────

  describe('sendOaMessage', () => {
    it('chưa cấu hình access_token → trả {success:false, channel:none}', async () => {
      const { svc } = await buildService([]); // empty config
      const result = await svc.sendOaMessage('zalo-uid', 'tmpl-id', { key: 'val' });

      expect(result.success).toBe(false);
      expect(result.channel).toBe('none');
      expect(result.error).toBeDefined();
    });

    it('chưa cấu hình templateId → trả {success:false}', async () => {
      const { svc } = await buildService();
      // templateId = '' (empty string)
      const result = await svc.sendOaMessage('zalo-uid', '', { key: 'val' }, 'cust-1');

      expect(result.success).toBe(false);
      expect(result.channel).toBe('none');
    });

    it('fetch success (error=0) → trả {success:true, channel:zalo}', async () => {
      const { svc } = await buildService();
      // Mock global fetch
      const mockFetch = jest.fn().mockResolvedValue({
        json: jest.fn().mockResolvedValue({ error: 0, data: { message_id: 'msg-123' } }),
      });
      global.fetch = mockFetch as any;

      const result = await svc.sendOaMessage('zalo-uid', 'tmpl-id', { amount: '100000' }, 'cust-1');

      expect(result.success).toBe(true);
      expect(result.channel).toBe('zalo');
      expect(result.messageId).toBe('msg-123');
    });

    it('fetch API error (error=-216 token hết hạn) → trả {success:false}', async () => {
      const { svc } = await buildService();
      global.fetch = jest.fn().mockResolvedValue({
        json: jest.fn().mockResolvedValue({ error: -216, message: 'Token expired' }),
      }) as any;

      const result = await svc.sendOaMessage('zalo-uid', 'tmpl-id', {}, 'cust-1');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Token expired');
    });

    it('fetch throw exception → trả {success:false, error message}', async () => {
      const { svc } = await buildService();
      global.fetch = jest.fn().mockRejectedValue(new Error('Network timeout')) as any;

      const result = await svc.sendOaMessage('zalo-uid', 'tmpl-id', {}, 'cust-1');

      expect(result.success).toBe(false);
      expect(result.error).toContain('Network timeout');
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // isDuplicate
  // ────────────────────────────────────────────────────────────────────────

  describe('isDuplicate', () => {
    it('tồn tại log trong TTL → true (duplicate)', async () => {
      const existingLog = { id: '1', dedupKey: 'tax-2026-05', sentAt: new Date() };
      const { svc } = await buildService(FAKE_CONFIG_ROWS, existingLog);

      const isDup = await svc.isDuplicate('cust-1', 'tax-2026-05', 720);
      expect(isDup).toBe(true);
    });

    it('không có log → false (không duplicate)', async () => {
      const { svc } = await buildService(FAKE_CONFIG_ROWS, null);

      const isDup = await svc.isDuplicate('cust-1', 'new-key-xyz', 24);
      expect(isDup).toBe(false);
    });

    it('customerId=null → vẫn query được (không crash)', async () => {
      const { svc } = await buildService(FAKE_CONFIG_ROWS, null);

      const isDup = await svc.isDuplicate(null, 'global-key', 48);
      expect(isDup).toBe(false);
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // writeLog
  // ────────────────────────────────────────────────────────────────────────

  describe('writeLog', () => {
    it('gọi thành công (idempotent — không throw)', async () => {
      const { svc } = await buildService();

      await expect(
        svc.writeLog({
          customerId: 'cust-1',
          branchId: 'branch-1',
          loai: 'TAX_THRESHOLD' as const,
          dedupKey: 'tax-warn-2026-05',
          sentTo: 'zalo-uid-123',
          payload: { level: 2 },
        }),
      ).resolves.not.toThrow();
    });

    it('lỗi insert → không throw (fire-and-forget, chỉ log)', async () => {
      const { svc, logRepo } = await buildService();
      // Override để throw
      (logRepo as any).createQueryBuilder = jest.fn(() => ({
        insert: jest.fn().mockReturnThis(),
        into: jest.fn().mockReturnThis(),
        values: jest.fn().mockReturnThis(),
        orIgnore: jest.fn().mockReturnThis(),
        execute: jest.fn().mockRejectedValue(new Error('DB error')),
      }));

      // Không ném lỗi ra ngoài
      await expect(
        svc.writeLog({
          customerId: 'cust-1',
          branchId: null,
          loai: 'LOW_STOCK' as const,
          dedupKey: 'low-stock-key',
          sentTo: 'zalo-uid',
        }),
      ).resolves.not.toThrow();
    });
  });

  // ────────────────────────────────────────────────────────────────────────
  // getOwnerZaloId
  // ────────────────────────────────────────────────────────────────────────

  describe('getOwnerZaloId', () => {
    it('tìm thấy owner theo branchId → trả zalo_id', async () => {
      const configRepo = makeConfigRepo();
      configRepo.findOne = jest.fn().mockResolvedValue({ gia_tri: 'owner-zalo-99' });

      const moduleRef = await Test.createTestingModule({
        providers: [
          ZaloOaSendService,
          { provide: getRepositoryToken(ApiposZaloOaConfig), useValue: configRepo },
          {
            provide: getRepositoryToken(ApiposCanhBaoLog),
            useValue: makeLogRepo(),
          },
        ],
      }).compile();
      const svc = moduleRef.get(ZaloOaSendService);

      const zaloId = await svc.getOwnerZaloId('branch-abc', 'cust-1');
      expect(zaloId).toBe('owner-zalo-99');
    });

    it('không tìm thấy → trả chuỗi rỗng', async () => {
      const configRepo = makeConfigRepo();
      configRepo.findOne = jest.fn().mockResolvedValue(null);

      const moduleRef = await Test.createTestingModule({
        providers: [
          ZaloOaSendService,
          { provide: getRepositoryToken(ApiposZaloOaConfig), useValue: configRepo },
          { provide: getRepositoryToken(ApiposCanhBaoLog),   useValue: makeLogRepo() },
        ],
      }).compile();
      const svc = moduleRef.get(ZaloOaSendService);

      const zaloId = await svc.getOwnerZaloId('branch-xyz');
      expect(zaloId).toBe('');
    });
  });
});
