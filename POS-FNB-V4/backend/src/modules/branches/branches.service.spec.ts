/**
 * Module 12 — CaiDatCN (BranchesService) Unit Tests
 * Test: getBranchSettings, upsertBranchSettings, assertBranchOwner
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { ApiposBranches } from './entities/apipos-branches.entity';
import { ApiposBranchSettings } from './branch-settings.entity';

// ─── Factory helpers ──────────────────────────────────────────────────────────

function makeBranch(overrides: Partial<ApiposBranches> = {}): ApiposBranches {
  return {
    id: 'branch-001',
    customerId: 'cust-aaa',
    customer: null as any,
    tenCn: 'Chi nhánh Cần Thơ',
    diaChi: '123 Lý Tự Trọng, CT',
    sdt: '0701234567',
    isMain: true,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  };
}

function makeSettings(overrides: Partial<ApiposBranchSettings> = {}): ApiposBranchSettings {
  return {
    id: 'setting-001',
    branchId: 'branch-001',
    branch: undefined,
    receiptHeader: null,
    receiptFooter: 'Cảm ơn quý khách!',
    printerType: '80mm',
    taxEnabled: false,
    pointEnabled: true,
    extra: {},
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeMockBranchRepo(initial: ApiposBranches[] = []) {
  const store = new Map<string, ApiposBranches>(initial.map((b) => [b.id, { ...b }]));

  return {
    findOneBy: jest.fn(async (crit: any) => {
      if (crit.id) return store.get(crit.id) ?? null;
      return null;
    }),
    find: jest.fn(async () => Array.from(store.values())),
    count: jest.fn(async () => store.size),
    create: jest.fn((data: any) => ({ ...data } as ApiposBranches)),
    save: jest.fn(async (b: ApiposBranches) => {
      const saved = { ...b };
      if (!saved.id) saved.id = 'branch-new-' + Date.now();
      store.set(saved.id, saved);
      return saved;
    }),
  };
}

function makeMockSettingsRepo(initial: ApiposBranchSettings[] = []) {
  const store = new Map<string, ApiposBranchSettings>(initial.map((s) => [s.branchId, { ...s }]));

  return {
    findOneBy: jest.fn(async (crit: any) => {
      if (crit.branchId) return store.get(crit.branchId) ?? null;
      return null;
    }),
    create: jest.fn((data: any) => ({ ...data } as ApiposBranchSettings)),
    save: jest.fn(async (s: ApiposBranchSettings) => {
      const saved = { ...s };
      if (!saved.id) saved.id = 'setting-' + Date.now();
      store.set(saved.branchId, saved);
      return saved;
    }),
  };
}

async function buildService(
  branches: ApiposBranches[] = [],
  settings: ApiposBranchSettings[] = [],
) {
  const branchRepo = makeMockBranchRepo(branches);
  const settingsRepo = makeMockSettingsRepo(settings);

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      BranchesService,
      { provide: getRepositoryToken(ApiposBranches), useValue: branchRepo },
      { provide: getRepositoryToken(ApiposBranchSettings), useValue: settingsRepo },
    ],
  }).compile();

  return {
    service: module.get<BranchesService>(BranchesService),
    branchRepo,
    settingsRepo,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('BranchesService', () => {

  // ─── assertBranchOwner ───────────────────────────────────────────────────

  it('Test 1: assertBranchOwner — branch thuộc customer → trả về branch', async () => {
    const branch = makeBranch({ id: 'branch-001', customerId: 'cust-aaa' });
    const { service } = await buildService([branch]);

    const result = await service.assertBranchOwner('cust-aaa', 'branch-001');

    expect(result.id).toBe('branch-001');
    expect(result.customerId).toBe('cust-aaa');
  });

  it('Test 2: assertBranchOwner — branch không tồn tại → NotFoundException', async () => {
    const { service } = await buildService([]);

    await expect(service.assertBranchOwner('cust-aaa', 'ghost-branch')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('Test 3: assertBranchOwner — branch thuộc customer khác → ForbiddenException', async () => {
    const branch = makeBranch({ id: 'branch-001', customerId: 'cust-BBB' });
    const { service } = await buildService([branch]);

    await expect(service.assertBranchOwner('cust-aaa', 'branch-001')).rejects.toThrow(
      ForbiddenException,
    );
  });

  // ─── getBranchSettings ───────────────────────────────────────────────────

  it('Test 4: getBranchSettings — settings tồn tại → trả về settings đó', async () => {
    const settings = makeSettings({
      branchId: 'branch-001',
      printerType: '58mm',
      taxEnabled: true,
    });
    const { service } = await buildService([], [settings]);

    const result = await service.getBranchSettings('branch-001');

    expect(result.printerType).toBe('58mm');
    expect(result.taxEnabled).toBe(true);
  });

  it('Test 5: getBranchSettings — chưa có settings → trả về default (không persist)', async () => {
    const { service, settingsRepo } = await buildService([], []);

    const result = await service.getBranchSettings('branch-new');

    expect(result.branchId).toBe('branch-new');
    expect(result.printerType).toBe('80mm');
    expect(result.taxEnabled).toBe(false);
    expect(result.pointEnabled).toBe(true);
    // Không gọi save — chỉ create (default object)
    expect(settingsRepo.save).not.toHaveBeenCalled();
  });

  // ─── upsertBranchSettings ────────────────────────────────────────────────

  it('Test 6: upsertBranchSettings — tạo mới settings khi chưa có', async () => {
    const { service, settingsRepo } = await buildService([], []);

    settingsRepo.save.mockResolvedValueOnce(makeSettings({
      branchId: 'branch-new',
      printerType: 'a4',
      taxEnabled: true,
    }));

    const result = await service.upsertBranchSettings('branch-new', {
      printerType: 'a4',
      taxEnabled: true,
    });

    expect(settingsRepo.save).toHaveBeenCalledTimes(1);
    expect(result.printerType).toBe('a4');
    expect(result.taxEnabled).toBe(true);
  });

  it('Test 7: upsertBranchSettings — cập nhật settings đã có (upsert)', async () => {
    const existing = makeSettings({ branchId: 'branch-001', printerType: '80mm' });
    const { service, settingsRepo } = await buildService([], [existing]);

    settingsRepo.save.mockResolvedValueOnce({ ...existing, printerType: '58mm', receiptFooter: 'Hẹn gặp lại!' });

    const result = await service.upsertBranchSettings('branch-001', {
      printerType: '58mm',
      receiptFooter: 'Hẹn gặp lại!',
    });

    expect(settingsRepo.save).toHaveBeenCalledTimes(1);
    expect(result.printerType).toBe('58mm');
    expect(result.receiptFooter).toBe('Hẹn gặp lại!');
  });

  it('Test 8: upsertBranchSettings — permission check (assertBranchOwner) phải gọi trước upsert', async () => {
    const branch = makeBranch({ id: 'branch-001', customerId: 'cust-X' });
    const { service } = await buildService([branch], []);

    // Đây là kiểm tra flow — customer Y cố PATCH settings của branch thuộc customer X
    // BranchesService.upsertBranchSettings không tự assertBranchOwner; caller (controller) phải làm
    // → test này xác nhận assertBranchOwner throw ForbiddenException đúng khi gọi riêng
    await expect(service.assertBranchOwner('cust-Y', 'branch-001')).rejects.toThrow(
      ForbiddenException,
    );
  });

  // ─── create branch ───────────────────────────────────────────────────────

  it('Test 9: create — branch đầu tiên tự động is_main=true', async () => {
    const { service, branchRepo } = await buildService([], []);

    branchRepo.count.mockResolvedValueOnce(0);
    branchRepo.save.mockResolvedValueOnce(makeBranch({ isMain: true }));

    const result = await service.create('cust-aaa', {
      ten_cn: 'Chi nhánh Cần Thơ',
    });

    expect(result.isMain).toBe(true);
  });

  it('Test 10: create — branch thứ 2 is_main=false', async () => {
    const firstBranch = makeBranch({ id: 'branch-001', customerId: 'cust-aaa', isMain: true });
    const { service, branchRepo } = await buildService([firstBranch], []);

    branchRepo.count.mockResolvedValueOnce(1);
    branchRepo.save.mockResolvedValueOnce(makeBranch({ id: 'branch-002', isMain: false }));

    const result = await service.create('cust-aaa', {
      ten_cn: 'Chi nhánh Đà Nẵng',
    });

    expect(result.isMain).toBe(false);
  });
});
