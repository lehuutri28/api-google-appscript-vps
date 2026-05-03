/**
 * Module 13 — GiaBanCN (MenuService.getBranchPrices / setBranchPrice) Unit Tests
 * Tách riêng để test nhanh, không load toàn bộ MenuService nếu không cần.
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { MenuService } from './menu.service';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosCategories } from '../entities/apipos-pos-categories.entity';
import { ApiposPosMenuOptions } from '../entities/apipos-pos-menu-options.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../entities/apipos-cost-mon-cache.entity';
import { ApiposPosMenuBranchPrices } from '../entities/apipos-pos-menu-branch-prices.entity';

// ─── Factory helpers ─────────────────────────────────────────────────────────

function makeMenuItem(overrides: Partial<ApiposPosMenuItems> = {}): ApiposPosMenuItems {
  return {
    id: 'menu-001',
    categoryId: null,
    category: null,
    ten: 'Trà Sữa Wecha',
    mo_ta: null,
    image_url: null,
    giaBan: 30000,
    giaVon: 0,
    sortOrder: 0,
    isActive: true,
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeBranchPrice(overrides: Partial<ApiposPosMenuBranchPrices> = {}): ApiposPosMenuBranchPrices {
  return {
    id: 'price-001',
    menuItemId: 'menu-001',
    menuItem: undefined,
    branchId: 'branch-001',
    giaBanOverride: 35000,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function makeMockRepo(overrides: any = {}) {
  return {
    find: jest.fn(async () => []),
    findOne: jest.fn(async () => null),
    findOneBy: jest.fn(async () => null),
    findOneByOrFail: jest.fn(async () => { throw new Error('Not found'); }),
    save: jest.fn(async (x: any) => x),
    create: jest.fn((x: any) => x),
    update: jest.fn(async () => ({ affected: 1 })),
    delete: jest.fn(async () => ({ affected: 1 })),
    decrement: jest.fn(async () => ({ affected: 1 })),
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      getMany: jest.fn(async () => []),
    })),
    ...overrides,
  };
}

const mockDataSource = {
  transaction: jest.fn(async (cb: (em: any) => Promise<any>) => {
    const em = {
      createQueryBuilder: jest.fn(() => ({
        delete: jest.fn().mockReturnThis(),
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        execute: jest.fn(async () => ({ affected: 0 })),
      })),
      save: jest.fn(async (Entity: any, data: any) => ({ ...data, id: 'mock-id-' + Date.now() })),
      delete: jest.fn(async () => ({ affected: 1 })),
      create: jest.fn((Entity: any, data: any) => ({ ...data })),
    };
    return cb(em);
  }),
};

async function buildService(
  menuItem: ApiposPosMenuItems | null,
  branchPrices: ApiposPosMenuBranchPrices[] = [],
) {
  const menuItemRepo = makeMockRepo({
    findOneByOrFail: jest.fn(async () => {
      if (!menuItem) throw new Error('Not found');
      return menuItem;
    }),
    findOneBy: jest.fn(async () => menuItem),
  });

  const branchPriceStore = new Map<string, ApiposPosMenuBranchPrices>(
    branchPrices.map((p) => [`${p.menuItemId}:${p.branchId}`, { ...p }]),
  );

  const branchPriceRepo = makeMockRepo({
    find: jest.fn(async (opts: any) => {
      const { menuItemId } = opts?.where ?? {};
      if (!menuItemId) return [];
      return Array.from(branchPriceStore.values()).filter((p) => p.menuItemId === menuItemId);
    }),
    findOneBy: jest.fn(async (crit: any) => {
      const key = `${crit.menuItemId}:${crit.branchId}`;
      return branchPriceStore.get(key) ?? null;
    }),
    create: jest.fn((data: any) => ({ ...data } as ApiposPosMenuBranchPrices)),
    save: jest.fn(async (data: any) => {
      const saved = { ...data };
      if (!saved.id) saved.id = 'price-new-' + Date.now();
      branchPriceStore.set(`${saved.menuItemId}:${saved.branchId}`, saved);
      return saved;
    }),
    delete: jest.fn(async (crit: any) => {
      const key = `${crit.menuItemId}:${crit.branchId}`;
      const existed = branchPriceStore.has(key);
      branchPriceStore.delete(key);
      return { affected: existed ? 1 : 0 };
    }),
  });

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      MenuService,
      { provide: getRepositoryToken(ApiposPosMenuItems), useValue: menuItemRepo },
      { provide: getRepositoryToken(ApiposPosCategories), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposPosMenuOptions), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposPosMenuOptionChoices), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposCostRecipeMon), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposCostMonCache), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposPosMenuBranchPrices), useValue: branchPriceRepo },
      { provide: DataSource, useValue: mockDataSource },
    ],
  }).compile();

  return {
    service: module.get<MenuService>(MenuService),
    branchPriceRepo,
    menuItemRepo,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('MenuService — GiaBanCN (Module 13)', () => {

  // ─── getBranchPrices ─────────────────────────────────────────────────────

  it('Test 1: getBranchPrices — happy path trả về danh sách giá theo chi nhánh', async () => {
    const menuItem = makeMenuItem({ id: 'menu-001' });
    const prices = [
      makeBranchPrice({ menuItemId: 'menu-001', branchId: 'branch-001', giaBanOverride: 35000 }),
      makeBranchPrice({ id: 'price-002', menuItemId: 'menu-001', branchId: 'branch-002', giaBanOverride: 32000 }),
    ];
    const { service } = await buildService(menuItem, prices);

    const result = await service.getBranchPrices('menu-001');

    expect(result).toHaveLength(2);
    expect(result[0].giaBanOverride).toBe(35000);
  });

  it('Test 2: getBranchPrices — menu không tồn tại → NotFoundException', async () => {
    const { service } = await buildService(null, []);

    await expect(service.getBranchPrices('ghost-menu')).rejects.toThrow(NotFoundException);
  });

  it('Test 3: getBranchPrices — menu tồn tại nhưng chưa có override nào → mảng rỗng', async () => {
    const menuItem = makeMenuItem({ id: 'menu-nooverride' });
    const { service } = await buildService(menuItem, []);

    const result = await service.getBranchPrices('menu-nooverride');

    expect(result).toEqual([]);
  });

  // ─── setBranchPrice ──────────────────────────────────────────────────────

  it('Test 4: setBranchPrice — set giá override mới', async () => {
    const menuItem = makeMenuItem({ id: 'menu-001' });
    const { service, branchPriceRepo } = await buildService(menuItem, []);

    // Chưa có row → create new
    branchPriceRepo.findOneBy.mockResolvedValueOnce(null);
    branchPriceRepo.save.mockResolvedValueOnce(makeBranchPrice({
      menuItemId: 'menu-001',
      branchId: 'branch-001',
      giaBanOverride: 38000,
    }));

    const result = await service.setBranchPrice('menu-001', 'branch-001', 38000);

    expect(branchPriceRepo.save).toHaveBeenCalledTimes(1);
    expect((result as ApiposPosMenuBranchPrices).giaBanOverride).toBe(38000);
  });

  it('Test 5: setBranchPrice — giaBanOverride = 0 → xoá override (returned {deleted: true})', async () => {
    const menuItem = makeMenuItem({ id: 'menu-001' });
    const prices = [makeBranchPrice({ menuItemId: 'menu-001', branchId: 'branch-001' })];
    const { service, branchPriceRepo } = await buildService(menuItem, prices);

    const result = await service.setBranchPrice('menu-001', 'branch-001', 0);

    expect(result).toEqual({ deleted: true });
    expect(branchPriceRepo.delete).toHaveBeenCalledWith({
      menuItemId: 'menu-001',
      branchId: 'branch-001',
    });
  });

  it('Test 6: setBranchPrice — giaBanOverride âm → xoá override (coi như = 0)', async () => {
    const menuItem = makeMenuItem({ id: 'menu-001' });
    const { service, branchPriceRepo } = await buildService(menuItem, []);

    const result = await service.setBranchPrice('menu-001', 'branch-001', -100);

    expect(result).toEqual({ deleted: true });
    expect(branchPriceRepo.delete).toHaveBeenCalledTimes(1);
  });

  it('Test 7: setBranchPrice — cập nhật override đã tồn tại (upsert)', async () => {
    const menuItem = makeMenuItem({ id: 'menu-001' });
    const existingPrice = makeBranchPrice({
      menuItemId: 'menu-001',
      branchId: 'branch-001',
      giaBanOverride: 30000,
    });
    const { service, branchPriceRepo } = await buildService(menuItem, [existingPrice]);

    branchPriceRepo.findOneBy.mockResolvedValueOnce(existingPrice);
    branchPriceRepo.save.mockResolvedValueOnce({ ...existingPrice, giaBanOverride: 42000 });

    const result = await service.setBranchPrice('menu-001', 'branch-001', 42000);

    expect((result as ApiposPosMenuBranchPrices).giaBanOverride).toBe(42000);
    expect(branchPriceRepo.save).toHaveBeenCalledTimes(1);
  });

  it('Test 8: setBranchPrice — menu không tồn tại → NotFoundException', async () => {
    const { service } = await buildService(null, []);

    await expect(service.setBranchPrice('ghost-menu', 'branch-001', 30000)).rejects.toThrow(
      NotFoundException,
    );
  });
});
