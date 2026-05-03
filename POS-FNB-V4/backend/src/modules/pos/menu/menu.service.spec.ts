import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { MenuService } from './menu.service';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosCategories } from '../entities/apipos-pos-categories.entity';
import { ApiposPosMenuOptions } from '../entities/apipos-pos-menu-options.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../entities/apipos-cost-mon-cache.entity';
import { DataSource } from 'typeorm';

// ─── Mock factory ─────────────────────────────────────────────────────────────

function makeItem(overrides: Partial<ApiposPosMenuItems> = {}): ApiposPosMenuItems {
  return {
    id: 'item-001',
    categoryId: null,
    category: null,
    ten: 'Trà Sữa Test',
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

function makeMenuItemRepo(initial: ApiposPosMenuItems[] = []) {
  const store = new Map<string, ApiposPosMenuItems>(initial.map((i) => [i.id, { ...i }]));

  return {
    find: jest.fn(async () => Array.from(store.values())),
    findOne: jest.fn(async (opts: any) => {
      const id = opts?.where?.id;
      return id ? store.get(id) ?? null : null;
    }),
    findOneBy: jest.fn(async (crit: any) => {
      if (crit.id) return store.get(crit.id) ?? null;
      return null;
    }),
    save: jest.fn(async (item: ApiposPosMenuItems) => {
      const saved = { ...item } as ApiposPosMenuItems;
      if (!saved.id) saved.id = 'new-' + Date.now();
      store.set(saved.id, saved);
      return saved;
    }),
    create: jest.fn((data: any) => ({ ...data } as ApiposPosMenuItems)),
    update: jest.fn(async (crit: any, patch: Partial<ApiposPosMenuItems>) => {
      const id = typeof crit === 'string' ? crit : crit.id;
      const item = store.get(id);
      if (item) {
        Object.assign(item, patch);
        store.set(id, item);
      }
      return { affected: item ? 1 : 0 };
    }),
    createQueryBuilder: jest.fn(() => {
      const ret: any = {};
      ret.leftJoinAndSelect = jest.fn(() => ret);
      ret.orderBy = jest.fn(() => ret);
      ret.addOrderBy = jest.fn(() => ret);
      ret.andWhere = jest.fn(() => ret);
      ret.where = jest.fn(() => ret);
      ret.getMany = jest.fn(async () => Array.from(store.values()));
      return ret;
    }),
    _store: store,
  };
}

function makeMockRepo() {
  return {
    find: jest.fn(async () => []),
    findOneBy: jest.fn(async () => null),
    save: jest.fn(async (x: any) => x),
    create: jest.fn((x: any) => x),
    update: jest.fn(async () => ({ affected: 1 })),
    delete: jest.fn(async () => ({ affected: 1 })),
    decrement: jest.fn(async () => ({ affected: 1 })),
    createQueryBuilder: jest.fn(() => ({
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn(async () => []),
    })),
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

async function buildService(items: ApiposPosMenuItems[] = []) {
  const menuItemRepo = makeMenuItemRepo(items);

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      MenuService,
      { provide: getRepositoryToken(ApiposPosMenuItems), useValue: menuItemRepo },
      { provide: getRepositoryToken(ApiposPosCategories), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposPosMenuOptions), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposPosMenuOptionChoices), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposCostRecipeMon), useValue: makeMockRepo() },
      { provide: getRepositoryToken(ApiposCostMonCache), useValue: makeMockRepo() },
      // Module 13 GiaBanCN — Worker D thêm vào MenuService constructor
      {
        provide: getRepositoryToken(
          require('../entities/apipos-pos-menu-branch-prices.entity').ApiposPosMenuBranchPrices,
        ),
        useValue: makeMockRepo(),
      },
      { provide: DataSource, useValue: mockDataSource },
    ],
  }).compile();

  return {
    service: module.get<MenuService>(MenuService),
    menuItemRepo,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('MenuService', () => {
  // ─── deleteMenuItem ───────────────────────────────────────────────────────

  it('Test 1: deleteMenuItem — soft delete (isActive=false, isAvailable=false)', async () => {
    const items = [makeItem({ id: 'del-001', ten: 'Món cần xoá', isActive: true, isAvailable: true })];
    const { service, menuItemRepo } = await buildService(items);

    const result = await service.deleteMenuItem('del-001');

    expect(result).toEqual({ id: 'del-001', deleted: true });

    // update phải được gọi với isActive=false + isAvailable=false
    expect(menuItemRepo.update).toHaveBeenCalledWith(
      { id: 'del-001' },
      { isActive: false, isAvailable: false },
    );
  });

  it('Test 2: deleteMenuItem — item không tồn tại → throw NotFoundException', async () => {
    const { service } = await buildService([]);

    await expect(service.deleteMenuItem('non-existent-id')).rejects.toThrow(NotFoundException);
  });

  // ─── createMenuItem ───────────────────────────────────────────────────────

  it('Test 3: createMenuItem — tạo mới với field vi (ten, giaBan)', async () => {
    const { service, menuItemRepo } = await buildService();

    const result = await service.createMenuItem({
      ten: 'Cà Phê Sữa',
      giaBan: 25000,
    });

    expect(result.ten).toBe('Cà Phê Sữa');
    expect(result.giaBan).toBe(25000);
    expect(result.isActive).toBe(true);
    expect(menuItemRepo.save).toHaveBeenCalledTimes(1);
  });

  it('Test 4: createMenuItem — tạo mới với field en (name, price) — alias', async () => {
    const { service } = await buildService();

    const result = await service.createMenuItem({
      name: 'Matcha Latte',
      price: 45000,
    });

    expect(result.ten).toBe('Matcha Latte');
    expect(result.giaBan).toBe(45000);
  });

  it('Test 5: createMenuItem — thiếu tên → throw BadRequestException', async () => {
    const { service } = await buildService();

    await expect(service.createMenuItem({ giaBan: 30000 })).rejects.toThrow(BadRequestException);
  });

  it('Test 6: createMenuItem — thiếu giá → throw BadRequestException', async () => {
    const { service } = await buildService();

    await expect(service.createMenuItem({ ten: 'Không giá' })).rejects.toThrow(BadRequestException);
  });

  // ─── updateMenuItem ───────────────────────────────────────────────────────

  it('Test 7: updateMenuItem — cập nhật giaBan thành công', async () => {
    const items = [makeItem({ id: 'upd-001', ten: 'Trà Sữa', giaBan: 30000 })];
    const { service, menuItemRepo } = await buildService(items);

    const result = await service.updateMenuItem('upd-001', { giaBan: 35000 });

    expect(result.giaBan).toBe(35000);
    expect(menuItemRepo.save).toHaveBeenCalledTimes(1);
  });

  it('Test 8: updateMenuItem — item không tồn tại → throw NotFoundException', async () => {
    const { service } = await buildService([]);

    await expect(
      service.updateMenuItem('ghost-id', { giaBan: 999 }),
    ).rejects.toThrow(NotFoundException);
  });
});
