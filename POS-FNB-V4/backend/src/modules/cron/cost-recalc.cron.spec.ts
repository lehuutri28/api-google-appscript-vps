/**
 * Module 15 — CostRecalcCron Unit Tests
 * Test: run() cron logic
 * Key constraints:
 *   - Skip nếu cache mới hơn recipe.createdAt
 *   - Gọi CostService.calculateItemCost khi cần tính lại
 *   - Skip toàn bộ nếu không có recipe nào
 *   - Bắt lỗi từng item, không fail toàn batch
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CostRecalcCron } from './cost-recalc.cron';
import { ApiposCostRecipeMon } from '../pos/entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../pos/entities/apipos-cost-mon-cache.entity';
import { CostService } from '../pos/cost/cost.service';

// ─── Factory helpers ──────────────────────────────────────────────────────────

function makeRecipeRow(menuItemId: string, createdAt: Date = new Date()): ApiposCostRecipeMon {
  return {
    id: 'recipe-' + menuItemId,
    menuItemId,
    loai: 'NL',
    ingredientId: 'nl-001',
    so_luong: '250',
    don_vi: 'ml',
    createdAt,
  };
}

function makeCache(menuItemId: string, calculatedAt: Date = new Date()): ApiposCostMonCache {
  return {
    menuItemId,
    cost: '15000',
    costBreakdown: null,
    hasError: false,
    errorMsg: null,
    calculatedAt,
  };
}

/**
 * Build cron with mocked repos + CostService
 */
async function buildCron(
  rawIds: { menuItemId: string }[],
  cacheMap: Map<string, ApiposCostMonCache>,
  recipeMap: Map<string, ApiposCostRecipeMon>,
  calculateItemCostImpl: (id: string) => Promise<any> = jest.fn(async () => undefined),
) {
  // QueryBuilder mock cho recipeRepo.createQueryBuilder
  const qb = {
    select: jest.fn().mockReturnThis(),
    getRawMany: jest.fn(async () => rawIds),
  };

  const recipeRepo = {
    createQueryBuilder: jest.fn(() => qb),
    findOne: jest.fn(async (opts: any) => {
      const { menuItemId } = opts?.where ?? {};
      return recipeMap.get(menuItemId) ?? null;
    }),
  };

  const cacheRepo = {
    findOneBy: jest.fn(async (crit: any) => {
      return cacheMap.get(crit.menuItemId) ?? null;
    }),
  };

  const mockCostService = {
    calculateItemCost: jest.fn(calculateItemCostImpl),
  };

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      CostRecalcCron,
      { provide: getRepositoryToken(ApiposCostRecipeMon), useValue: recipeRepo },
      { provide: getRepositoryToken(ApiposCostMonCache), useValue: cacheRepo },
      { provide: CostService, useValue: mockCostService },
    ],
  }).compile();

  return {
    cron: module.get<CostRecalcCron>(CostRecalcCron),
    recipeRepo,
    cacheRepo,
    mockCostService,
  };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('CostRecalcCron.run()', () => {

  it('Test 1: không có recipe nào → skip, không gọi calculateItemCost', async () => {
    const { cron, mockCostService } = await buildCron([], new Map(), new Map());

    await cron.run();

    expect(mockCostService.calculateItemCost).not.toHaveBeenCalled();
  });

  it('Test 2: happy path — cache rỗng → tính lại tất cả', async () => {
    const menuIds = ['menu-001', 'menu-002'];
    const rawIds = menuIds.map((id) => ({ menuItemId: id }));
    const cacheMap = new Map<string, ApiposCostMonCache>(); // rỗng
    const recipeMap = new Map<string, ApiposCostRecipeMon>(
      menuIds.map((id) => [id, makeRecipeRow(id, new Date('2024-01-02'))]),
    );

    const calculateImpl = jest.fn(async () => undefined);
    const { cron, mockCostService } = await buildCron(rawIds, cacheMap, recipeMap, calculateImpl);

    await cron.run();

    // Cả 2 món phải được tính lại
    expect(mockCostService.calculateItemCost).toHaveBeenCalledTimes(2);
    expect(mockCostService.calculateItemCost).toHaveBeenCalledWith('menu-001');
    expect(mockCostService.calculateItemCost).toHaveBeenCalledWith('menu-002');
  });

  it('Test 3: cache MỚI HƠN recipe → skip (không tính lại)', async () => {
    const menuId = 'menu-001';
    const rawIds = [{ menuItemId: menuId }];

    // recipe createdAt cũ hơn cache calculatedAt → skip
    const oldRecipeDate = new Date('2024-01-01T10:00:00');
    const newCacheDate = new Date('2024-01-02T10:00:00');

    const recipeMap = new Map([[menuId, makeRecipeRow(menuId, oldRecipeDate)]]);
    const cacheMap = new Map([[menuId, makeCache(menuId, newCacheDate)]]);

    const { cron, mockCostService } = await buildCron(rawIds, cacheMap, recipeMap);

    await cron.run();

    // Cache mới hơn recipe → skip
    expect(mockCostService.calculateItemCost).not.toHaveBeenCalled();
  });

  it('Test 4: recipe MỚI HƠN cache → phải tính lại', async () => {
    const menuId = 'menu-stale';
    const rawIds = [{ menuItemId: menuId }];

    const newRecipeDate = new Date('2024-01-05T15:00:00');
    const oldCacheDate = new Date('2024-01-01T10:00:00');

    const recipeMap = new Map([[menuId, makeRecipeRow(menuId, newRecipeDate)]]);
    const cacheMap = new Map([[menuId, makeCache(menuId, oldCacheDate)]]);

    const { cron, mockCostService } = await buildCron(rawIds, cacheMap, recipeMap);

    await cron.run();

    expect(mockCostService.calculateItemCost).toHaveBeenCalledWith(menuId);
    expect(mockCostService.calculateItemCost).toHaveBeenCalledTimes(1);
  });

  it('Test 5: cache có hasError=true → tính lại dù cache mới hơn recipe', async () => {
    const menuId = 'menu-err';
    const rawIds = [{ menuItemId: menuId }];

    const oldRecipeDate = new Date('2024-01-01');
    const newCacheDate = new Date('2024-01-10');

    const recipeMap = new Map([[menuId, makeRecipeRow(menuId, oldRecipeDate)]]);
    // cache mới hơn nhưng có lỗi → phải tính lại
    const errorCache: ApiposCostMonCache = {
      ...makeCache(menuId, newCacheDate),
      hasError: true,
      errorMsg: 'NL không có giá',
    };
    const cacheMap = new Map([[menuId, errorCache]]);

    const { cron, mockCostService } = await buildCron(rawIds, cacheMap, recipeMap);

    await cron.run();

    expect(mockCostService.calculateItemCost).toHaveBeenCalledWith(menuId);
  });

  it('Test 6: calculateItemCost throw lỗi → bắt exception, không fail cả batch', async () => {
    const rawIds = [
      { menuItemId: 'menu-ok' },
      { menuItemId: 'menu-fail' },
    ];
    const cacheMap = new Map<string, ApiposCostMonCache>(); // rỗng → tất cả cần tính
    const recipeMap = new Map([
      ['menu-ok', makeRecipeRow('menu-ok')],
      ['menu-fail', makeRecipeRow('menu-fail')],
    ]);

    let callCount = 0;
    const { cron, mockCostService } = await buildCron(rawIds, cacheMap, recipeMap, async (id) => {
      callCount++;
      if (id === 'menu-fail') throw new Error('Lỗi tính cost');
    });

    // Không throw — catch từng item
    await expect(cron.run()).resolves.toBeUndefined();

    // Cả 2 đều được cố gắng gọi
    expect(mockCostService.calculateItemCost).toHaveBeenCalledTimes(2);
  });

  it('Test 7: nhiều món — mix giữa cần tính lại và skip', async () => {
    const rawIds = [
      { menuItemId: 'menu-fresh' },   // cache mới hơn → skip
      { menuItemId: 'menu-stale' },   // cache cũ hơn → tính
      { menuItemId: 'menu-nocache' }, // không có cache → tính
    ];

    const now = new Date();
    const past = new Date(Date.now() - 3600_000); // 1 giờ trước

    const recipeMap = new Map([
      ['menu-fresh', makeRecipeRow('menu-fresh', past)],
      ['menu-stale', makeRecipeRow('menu-stale', now)],
      ['menu-nocache', makeRecipeRow('menu-nocache', now)],
    ]);

    const cacheMap = new Map([
      ['menu-fresh', makeCache('menu-fresh', now)],    // cache mới → skip
      ['menu-stale', makeCache('menu-stale', past)],   // cache cũ → recalc
      // menu-nocache: không có cache → recalc
    ]);

    const { cron, mockCostService } = await buildCron(rawIds, cacheMap, recipeMap);

    await cron.run();

    // Chỉ menu-stale và menu-nocache được tính lại
    expect(mockCostService.calculateItemCost).toHaveBeenCalledTimes(2);
    expect(mockCostService.calculateItemCost).toHaveBeenCalledWith('menu-stale');
    expect(mockCostService.calculateItemCost).toHaveBeenCalledWith('menu-nocache');
    expect(mockCostService.calculateItemCost).not.toHaveBeenCalledWith('menu-fresh');
  });
});
