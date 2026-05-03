/**
 * Module 14 — TransferKho (TransferService) Unit Tests
 * Test: createTransfer, listTransfers, getTransfer
 * Key constraints:
 *   - fromBranchId === toBranchId → BadRequestException
 *   - Transaction: trừ from + cộng to + insert log + insert DieuChuyen + CTDieuChuyen
 *   - NL/BTP không tồn tại → NotFoundException
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TransferService } from './transfer.service';
import { ApiposInvTransfer, TransferStatus } from '../entities/apipos-inv-transfer.entity';
import { ApiposInvTransferItems } from '../entities/apipos-inv-transfer-items.entity';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { CreateTransferDto } from './transfer.dto';

// ─── Factory helpers ──────────────────────────────────────────────────────────

function makeNL(overrides: any = {}) {
  return {
    id: 'nl-001',
    ten: 'Trà Xanh',
    donViTinh: 'kg',
    tonKho: 10,
    isActive: true,
    ...overrides,
  };
}

function makeBtp(overrides: any = {}) {
  return {
    id: 'btp-001',
    ten: 'Trà Sữa Cốt',
    donViTinh: 'L',
    tonKho: 5,
    isActive: true,
    ...overrides,
  };
}

function makeTransfer(overrides: Partial<ApiposInvTransfer> = {}): ApiposInvTransfer {
  return {
    id: 'transfer-001',
    customerId: 'cust-aaa',
    maPhieu: 'DC-20240101-0001',
    fromBranchId: 'branch-from',
    toBranchId: 'branch-to',
    trangThai: TransferStatus.HOAN_THANH,
    ghi_chu: null,
    createdBy: null,
    createdAt: new Date('2024-01-01'),
    ...overrides,
  };
}

/**
 * EntityManager mock cho DataSource.transaction
 * Tự quản lý NL/BTP state để test trừ/cộng tồn kho
 */
function buildEmMock(nlMap: Map<string, any>, btpMap: Map<string, any>) {
  return {
    create: jest.fn((Entity: any, data: any) => ({ ...data, id: 'mock-' + Date.now() })),
    save: jest.fn(async (Entity: any, data: any) => ({ ...data, id: data.id ?? 'saved-' + Date.now() })),
    update: jest.fn(async (Entity: any, crit: any, patch: any) => {
      if (Entity === ApiposInvNguyenLieu) {
        const nl = nlMap.get(crit.id);
        if (nl) Object.assign(nl, patch);
      }
      if (Entity === ApiposInvBtp) {
        const btp = btpMap.get(crit.id);
        if (btp) Object.assign(btp, patch);
      }
      return { affected: 1 };
    }),
    findOneBy: jest.fn(async (Entity: any, crit: any) => {
      if (Entity === ApiposInvNguyenLieu) return nlMap.get(crit.id) ?? null;
      if (Entity === ApiposInvBtp) return btpMap.get(crit.id) ?? null;
      return null;
    }),
  };
}

function makeMockRepo(overrides: any = {}) {
  return {
    findAndCount: jest.fn(async () => [[], 0]),
    findOneBy: jest.fn(async () => null),
    find: jest.fn(async () => []),
    ...overrides,
  };
}

async function buildService(
  nlEntities: any[] = [],
  btpEntities: any[] = [],
  transfers: ApiposInvTransfer[] = [],
) {
  const nlMap = new Map<string, any>(nlEntities.map((nl) => [nl.id, { ...nl }]));
  const btpMap = new Map<string, any>(btpEntities.map((btp) => [btp.id, { ...btp }]));
  const emMock = buildEmMock(nlMap, btpMap);

  const mockDataSource = {
    transaction: jest.fn(async (cb: (em: any) => Promise<any>) => {
      return cb(emMock);
    }),
  };

  const transferStore = new Map<string, ApiposInvTransfer>(transfers.map((t) => [t.id, { ...t }]));

  const transferRepo = {
    findAndCount: jest.fn(async (opts: any) => {
      const { customerId } = opts?.where ?? {};
      const filtered = Array.from(transferStore.values()).filter(
        (t) => !customerId || t.customerId === customerId,
      );
      return [filtered, filtered.length];
    }),
    findOneBy: jest.fn(async (crit: any) => {
      for (const t of transferStore.values()) {
        if (crit.id && t.id !== crit.id) continue;
        if (crit.customerId && t.customerId !== crit.customerId) continue;
        return t;
      }
      return null;
    }),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      TransferService,
      { provide: getRepositoryToken(ApiposInvTransfer), useValue: transferRepo },
      { provide: getRepositoryToken(ApiposInvTransferItems), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposInvNguyenLieu), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposInvBtp), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposInvLogKho), useValue: makeMockRepo() },
      { provide: DataSource, useValue: mockDataSource },
    ],
  }).compile();

  return {
    service: module.get<TransferService>(TransferService),
    nlMap,
    btpMap,
    emMock,
    mockDataSource,
    transferRepo,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('TransferService', () => {

  // ─── createTransfer ──────────────────────────────────────────────────────

  it('Test 1: createTransfer — happy path với NL', async () => {
    const nl = makeNL({ id: 'nl-001', tonKho: 10 });
    const { service, emMock, mockDataSource } = await buildService([nl], []);

    const dto: CreateTransferDto = {
      fromBranchId: 'branch-A',
      toBranchId: 'branch-B',
      items: [{ itemId: 'nl-001', itemType: 'nguyen_lieu', soLuong: 3, donVi: 'kg' }],
    };

    const result = await service.createTransfer('cust-aaa', dto);

    expect(mockDataSource.transaction).toHaveBeenCalledTimes(1);
    // Header phiếu được tạo
    expect(emMock.save).toHaveBeenCalledWith(ApiposInvTransfer, expect.objectContaining({
      fromBranchId: 'branch-A',
      toBranchId: 'branch-B',
      customerId: 'cust-aaa',
    }));
    // 2 log kho (xuat + nhap) + 1 transfer item = 3 lần save sau header
    expect(emMock.save).toHaveBeenCalledTimes(4); // 1 transfer + 2 log + 1 item
    expect(result.items).toHaveLength(1);
  });

  it('Test 2: createTransfer — fromBranch === toBranch → BadRequestException', async () => {
    const { service } = await buildService([], []);

    const dto: CreateTransferDto = {
      fromBranchId: 'branch-SAME',
      toBranchId: 'branch-SAME',
      items: [{ itemId: 'nl-001', itemType: 'nguyen_lieu', soLuong: 1, donVi: 'kg' }],
    };

    await expect(service.createTransfer('cust-aaa', dto)).rejects.toThrow(BadRequestException);
  });

  it('Test 3: createTransfer — NL không tồn tại → NotFoundException', async () => {
    const { service } = await buildService([], []); // nlMap rỗng

    const dto: CreateTransferDto = {
      fromBranchId: 'branch-A',
      toBranchId: 'branch-B',
      items: [{ itemId: 'ghost-nl', itemType: 'nguyen_lieu', soLuong: 1, donVi: 'kg' }],
    };

    await expect(service.createTransfer('cust-aaa', dto)).rejects.toThrow(NotFoundException);
  });

  it('Test 4: createTransfer — BTP không tồn tại → NotFoundException', async () => {
    const { service } = await buildService([], []); // btpMap rỗng

    const dto: CreateTransferDto = {
      fromBranchId: 'branch-A',
      toBranchId: 'branch-B',
      items: [{ itemId: 'ghost-btp', itemType: 'btp', soLuong: 2, donVi: 'L' }],
    };

    await expect(service.createTransfer('cust-aaa', dto)).rejects.toThrow(NotFoundException);
  });

  it('Test 5: createTransfer — itemType không hợp lệ → BadRequestException', async () => {
    const { service } = await buildService([], []);

    const dto: CreateTransferDto = {
      fromBranchId: 'branch-A',
      toBranchId: 'branch-B',
      items: [{ itemId: 'item-001', itemType: 'invalid_type' as any, soLuong: 1, donVi: 'kg' }],
    };

    await expect(service.createTransfer('cust-aaa', dto)).rejects.toThrow(BadRequestException);
  });

  it('Test 6: createTransfer — tồn kho âm vẫn cho phép (hành vi xuất kho)', async () => {
    const nl = makeNL({ id: 'nl-low', tonKho: 1 }); // chỉ có 1 kg
    const { service, emMock } = await buildService([nl], []);

    const dto: CreateTransferDto = {
      fromBranchId: 'branch-A',
      toBranchId: 'branch-B',
      items: [{ itemId: 'nl-low', itemType: 'nguyen_lieu', soLuong: 5, donVi: 'kg' }], // xuất 5, chỉ có 1
    };

    // Không throw — âm kho được phép
    const result = await service.createTransfer('cust-aaa', dto);
    expect(result.transfer).toBeDefined();

    // tonKho sau = 1 - 5 = -4
    expect(emMock.update).toHaveBeenCalledWith(
      ApiposInvNguyenLieu,
      { id: 'nl-low' },
      { tonKho: -4 },
    );
  });

  it('Test 7: createTransfer — BTP happy path', async () => {
    const btp = makeBtp({ id: 'btp-001', tonKho: 10 });
    const { service, emMock } = await buildService([], [btp]);

    const dto: CreateTransferDto = {
      fromBranchId: 'branch-A',
      toBranchId: 'branch-B',
      items: [{ itemId: 'btp-001', itemType: 'btp', soLuong: 2, donVi: 'L' }],
    };

    const result = await service.createTransfer('cust-aaa', dto);

    expect(result.items).toHaveLength(1);
    // tonKho btp = 10 - 2 = 8
    expect(emMock.update).toHaveBeenCalledWith(
      ApiposInvBtp,
      { id: 'btp-001' },
      { tonKho: 8 },
    );
  });

  // ─── listTransfers ────────────────────────────────────────────────────────

  it('Test 8: listTransfers — phân trang đúng', async () => {
    const transfers = Array.from({ length: 5 }, (_, i) =>
      makeTransfer({ id: `transfer-00${i + 1}`, customerId: 'cust-aaa' }),
    );
    const { service } = await buildService([], [], transfers);

    const result = await service.listTransfers('cust-aaa', 1, 20);

    expect(result.total).toBe(5);
    expect(result.data).toHaveLength(5);
  });

  // ─── getTransfer ──────────────────────────────────────────────────────────

  it('Test 9: getTransfer — tìm phiếu theo customerId + transferId', async () => {
    const transfer = makeTransfer({ id: 'transfer-001', customerId: 'cust-aaa' });
    const { service } = await buildService([], [], [transfer]);

    const result = await service.getTransfer('cust-aaa', 'transfer-001');

    expect(result.transfer.id).toBe('transfer-001');
    expect(result.items).toEqual([]);
  });

  it('Test 10: getTransfer — phiếu không tồn tại → NotFoundException', async () => {
    const { service } = await buildService([], [], []);

    await expect(service.getTransfer('cust-aaa', 'ghost-transfer')).rejects.toThrow(
      NotFoundException,
    );
  });
});
