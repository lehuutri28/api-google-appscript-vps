import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CostService } from './cost.service';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposCostRecipeBtp } from '../entities/apipos-cost-recipe-btp.entity';
import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../entities/apipos-cost-mon-cache.entity';

/**
 * Mock repository pattern: dùng in-memory arrays để verify cost engine logic
 * không phụ thuộc PostgreSQL. Đủ để cover 8 test case bắt buộc + bench.
 */

interface MockData {
  nl: ApiposInvNguyenLieu[];
  btp: ApiposInvBtp[];
  menu: ApiposPosMenuItems[];
  choices: ApiposPosMenuOptionChoices[];
  recipeBtp: ApiposCostRecipeBtp[];
  recipeMon: ApiposCostRecipeMon[];
  cache: Map<string, ApiposCostMonCache>;
}

function makeRepo<T extends { id?: string; menuItemId?: string }>(
  list: T[] | Map<string, T>,
) {
  const isMap = list instanceof Map;
  return {
    find: jest.fn(async (opts?: any) => {
      const arr = isMap ? Array.from(list.values()) : list;
      if (opts?.where?.id?._type === 'in') {
        const ids: string[] = opts.where.id._value;
        return arr.filter((r: any) => ids.includes(r.id));
      }
      if (opts?.where?.isActive !== undefined) {
        return arr.filter((r: any) => r.isActive === opts.where.isActive);
      }
      return arr;
    }),
    findOne: jest.fn(async (opts: any) => {
      const arr = isMap ? Array.from(list.values()) : list;
      if (opts?.where?.menuItemId) {
        return isMap
          ? (list as Map<string, T>).get(opts.where.menuItemId)
          : arr.find((r: any) => r.menuItemId === opts.where.menuItemId);
      }
      return arr.find((r: any) => r.id === opts.where.id);
    }),
    count: jest.fn(async (opts?: any) => {
      const arr = isMap ? Array.from(list.values()) : list;
      if (opts?.where?.hasError !== undefined) {
        return arr.filter((r: any) => r.hasError === opts.where.hasError)
          .length;
      }
      if (opts?.where?.isActive !== undefined) {
        return arr.filter((r: any) => r.isActive === opts.where.isActive)
          .length;
      }
      return arr.length;
    }),
    update: jest.fn(async (id: any, patch: any) => {
      const arr = isMap ? Array.from(list.values()) : list;
      const row = arr.find((r: any) => r.id === id);
      if (row) Object.assign(row, patch);
      return { affected: row ? 1 : 0 };
    }),
    upsert: jest.fn(async (rows: any[]) => {
      if (isMap) {
        for (const r of rows) {
          (list as Map<string, T>).set(r.menuItemId, {
            ...r,
            calculatedAt: new Date(),
          } as T);
        }
      }
      return { identifiers: rows };
    }),
  };
}

// Patch In() helper to work với mock
jest.mock('typeorm', () => {
  const actual = jest.requireActual('typeorm');
  return {
    ...actual,
    In: (values: string[]) => ({ _type: 'in', _value: values }),
  };
});

async function buildModule(data: MockData) {
  const module: TestingModule = await Test.createTestingModule({
    providers: [
      CostService,
      { provide: getRepositoryToken(ApiposInvNguyenLieu), useValue: makeRepo(data.nl) },
      { provide: getRepositoryToken(ApiposInvBtp), useValue: makeRepo(data.btp) },
      { provide: getRepositoryToken(ApiposPosMenuItems), useValue: makeRepo(data.menu) },
      { provide: getRepositoryToken(ApiposPosMenuOptionChoices), useValue: makeRepo(data.choices) },
      { provide: getRepositoryToken(ApiposCostRecipeBtp), useValue: makeRepo(data.recipeBtp) },
      { provide: getRepositoryToken(ApiposCostRecipeMon), useValue: makeRepo(data.recipeMon) },
      { provide: getRepositoryToken(ApiposCostMonCache), useValue: makeRepo(data.cache) },
    ],
  }).compile();
  return module.get(CostService);
}

function nl(id: string, ten: string, donVi: string, donGia: number): ApiposInvNguyenLieu {
  return {
    id,
    code: id,
    ten,
    don_vi: donVi as any,
    tonKho: 9999,
    tonToiThieu: 0,
    donGiaTb: donGia,
    isActive: true,
    ghi_chu: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

function btp(
  id: string,
  ten: string,
  yieldQty: number,
  yieldUnit: string,
): ApiposInvBtp {
  return {
    id,
    code: id,
    ten,
    don_vi: yieldUnit,
    tonKho: 0,
    tonToiThieu: 0,
    chiPhiSx: 0,
    yieldQty: String(yieldQty),
    yieldUnit,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any;
}

function menu(id: string, ten: string, giaBan = 50000): ApiposPosMenuItems {
  return {
    id,
    categoryId: null,
    category: null,
    ten,
    mo_ta: null,
    image_url: null,
    giaBan,
    giaVon: 0,
    sortOrder: 0,
    isActive: true,
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as any;
}

function rBtp(
  id: string,
  parent: string,
  loai: 'NL' | 'BTP',
  ingId: string,
  qty: number,
  unit: string,
): ApiposCostRecipeBtp {
  return {
    id,
    btpId: parent,
    loai,
    ingredientId: ingId,
    so_luong: String(qty),
    don_vi: unit,
    createdAt: new Date(),
  };
}

function rMon(
  id: string,
  parent: string,
  loai: 'NL' | 'BTP',
  ingId: string,
  qty: number,
  unit: string,
): ApiposCostRecipeMon {
  return {
    id,
    menuItemId: parent,
    loai,
    ingredientId: ingId,
    so_luong: String(qty),
    don_vi: unit,
    createdAt: new Date(),
  };
}

describe('CostService', () => {
  // ──────────────────────────────────────────────
  // CASE 1: BTP đơn giản 1 NL
  // BTP có yield 100ml = 50ml NL_A × 1000đ/ml → cost/ml = 500đ
  // ──────────────────────────────────────────────
  it('case 1: BTP đơn giản 1 NL → cost/ml chính xác', async () => {
    const data: MockData = {
      nl: [nl('NL_A', 'Siro', 'ml', 1000)],
      btp: [btp('BTP_1', 'Siro pha sẵn', 100, 'ml')],
      menu: [],
      choices: [],
      recipeBtp: [rBtp('r1', 'BTP_1', 'NL', 'NL_A', 50, 'ml')],
      recipeMon: [],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const r = await svc.calculateBTPCost('BTP_1');
    expect(r.hasError).toBe(false);
    // 50 * 1000 / 100 = 500
    expect(r.costPerUnit.toString()).toBe('500');
    expect(r.unit).toBe('ml');
  });

  // ──────────────────────────────────────────────
  // CASE 2: BTP có 3 NL — tổng đúng đến 0.01đ
  // ──────────────────────────────────────────────
  it('case 2: BTP 3 NL → tổng cost chính xác đến đồng', async () => {
    const data: MockData = {
      nl: [
        nl('NL_T', 'Trà', 'g', 200), // 50g × 200 = 10.000
        nl('NL_S', 'Sữa', 'ml', 30), // 200ml × 30 = 6.000
        nl('NL_D', 'Đường', 'g', 25), // 80g × 25 = 2.000
      ],
      btp: [btp('BTP_TS', 'Trà sữa cốt', 1000, 'ml')],
      menu: [],
      choices: [],
      recipeBtp: [
        rBtp('r1', 'BTP_TS', 'NL', 'NL_T', 50, 'g'),
        rBtp('r2', 'BTP_TS', 'NL', 'NL_S', 200, 'ml'),
        rBtp('r3', 'BTP_TS', 'NL', 'NL_D', 80, 'g'),
      ],
      recipeMon: [],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const r = await svc.calculateBTPCost('BTP_TS');
    // total = 18.000 / 1000ml = 18 đ/ml
    expect(r.hasError).toBe(false);
    expect(r.costPerUnit.toFixed(2)).toBe('18.00');
  });

  // ──────────────────────────────────────────────
  // CASE 3: BTP nested 2 cấp
  // BTP_A (yield 1000ml) chứa 500ml BTP_B (yield 100ml = 50g NL_X × 200) + 100g NL_Y × 50
  // BTP_B cost/ml = 50*200/100 = 100đ
  // BTP_A total = 500*100 + 100*50 = 55.000 → /1000ml = 55đ/ml
  // ──────────────────────────────────────────────
  it('case 3: BTP nested 2 cấp', async () => {
    const data: MockData = {
      nl: [
        nl('NL_X', 'X', 'g', 200),
        nl('NL_Y', 'Y', 'g', 50),
      ],
      btp: [
        btp('BTP_B', 'Cấp con', 100, 'ml'),
        btp('BTP_A', 'Cấp cha', 1000, 'ml'),
      ],
      menu: [],
      choices: [],
      recipeBtp: [
        rBtp('rb1', 'BTP_B', 'NL', 'NL_X', 50, 'g'),
        rBtp('ra1', 'BTP_A', 'BTP', 'BTP_B', 500, 'ml'),
        rBtp('ra2', 'BTP_A', 'NL', 'NL_Y', 100, 'g'),
      ],
      recipeMon: [],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const r = await svc.calculateBTPCost('BTP_A');
    expect(r.hasError).toBe(false);
    expect(r.costPerUnit.toFixed(2)).toBe('55.00');
  });

  // ──────────────────────────────────────────────
  // CASE 4: BTP nested 3 cấp — decimal precision
  // C (100ml) = 30g NL_Z × 333.33đ/g  → 9999.9/100 = 99.999 đ/ml
  // B (1000ml) = 100ml C → 100*99.999 = 9999.9 → /1000 = 9.9999 đ/ml
  // A (10000ml) = 1000ml B → 1000*9.9999 = 9999.9 → /10000 = 0.99999 đ/ml
  // Verify precision không bị làm tròn quá sớm
  // ──────────────────────────────────────────────
  it('case 4: BTP nested 3 cấp — decimal precision không mất', async () => {
    const data: MockData = {
      nl: [nl('NL_Z', 'Z', 'g', 333.33)],
      btp: [
        btp('BTP_C', 'C', 100, 'ml'),
        btp('BTP_B2', 'B', 1000, 'ml'),
        btp('BTP_A3', 'A', 10000, 'ml'),
      ],
      menu: [],
      choices: [],
      recipeBtp: [
        rBtp('rc1', 'BTP_C', 'NL', 'NL_Z', 30, 'g'),
        rBtp('rb1', 'BTP_B2', 'BTP', 'BTP_C', 100, 'ml'),
        rBtp('ra1', 'BTP_A3', 'BTP', 'BTP_B2', 1000, 'ml'),
      ],
      recipeMon: [],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const r = await svc.calculateBTPCost('BTP_A3');
    expect(r.hasError).toBe(false);
    // 30 * 333.33 / 100 / 1000 / 10000 * 100 * 1000 ... = 333.33 * 30 / 10000 = 0.99999
    expect(r.costPerUnit.toFixed(5)).toBe('0.99999');
  });

  // ──────────────────────────────────────────────
  // CASE 5: Đổi giá NL → recalc all < 5s
  // Bench với 1000 menu thật ở case 7, ở đây verify update path
  // ──────────────────────────────────────────────
  it('case 5: đổi giá NL → recalc tất cả món chứa NL đó', async () => {
    const nlA = nl('NL001', 'NL gốc', 'g', 100);
    const data: MockData = {
      nl: [nlA],
      btp: [],
      menu: [menu('M1', 'Món 1'), menu('M2', 'Món 2')],
      choices: [],
      recipeBtp: [],
      recipeMon: [
        rMon('rm1', 'M1', 'NL', 'NL001', 10, 'g'),
        rMon('rm2', 'M2', 'NL', 'NL001', 20, 'g'),
      ],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    let r = await svc.updateAllCosts();
    expect(r.errors).toBe(0);
    expect(r.updated).toBe(2);
    expect(data.cache.get('M1')!.cost).toBe('1000');
    expect(data.cache.get('M2')!.cost).toBe('2000');

    // Đổi giá NL: 100 → 120
    nlA.donGiaTb = 120;
    r = await svc.updateAllCosts();
    expect(r.errors).toBe(0);
    expect(data.cache.get('M1')!.cost).toBe('1200');
    expect(data.cache.get('M2')!.cost).toBe('2400');
    expect(r.durationMs).toBeLessThan(5000);
  });

  // ──────────────────────────────────────────────
  // CASE 6: 1ml = 0.001 lít — chia rất nhỏ không bị 0
  // ──────────────────────────────────────────────
  it('case 6: chia đơn vị nhỏ 0.001 không mất số', async () => {
    const data: MockData = {
      nl: [nl('NL_L', 'NL lít', 'l', 100000)], // 100k đ/l
      btp: [btp('BTP_S', 'BTP small', 1, 'ml')],
      menu: [],
      choices: [],
      recipeBtp: [rBtp('r1', 'BTP_S', 'NL', 'NL_L', 0.001, 'l')], // 1ml = 0.001l
      recipeMon: [],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const r = await svc.calculateBTPCost('BTP_S');
    expect(r.hasError).toBe(false);
    // 0.001 l × 100000 đ/l = 100 đ → / 1ml yield = 100 đ/ml
    expect(r.costPerUnit.toString()).toBe('100');
  });

  // ──────────────────────────────────────────────
  // CASE 7: Cycle detection
  // BTP_X chứa BTP_Y, BTP_Y chứa BTP_X → throw
  // ──────────────────────────────────────────────
  it('case 7: cycle detection', async () => {
    const data: MockData = {
      nl: [],
      btp: [btp('BTP_X', 'X', 1, 'ml'), btp('BTP_Y', 'Y', 1, 'ml')],
      menu: [],
      choices: [],
      recipeBtp: [
        rBtp('r1', 'BTP_X', 'BTP', 'BTP_Y', 1, 'ml'),
        rBtp('r2', 'BTP_Y', 'BTP', 'BTP_X', 1, 'ml'),
      ],
      recipeMon: [],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const r = await svc.calculateBTPCost('BTP_X');
    expect(r.hasError).toBe(true);
    expect(r.errorMsg).toContain('Cycle detected');
    expect(r.errorMsg).toContain('BTP_X');
    expect(r.errorMsg).toContain('BTP_Y');
  });

  // ──────────────────────────────────────────────
  // CASE 8: Order item với topping
  // base cost 12.000 + topping 3.000 + 4.000 = 19.000
  // ──────────────────────────────────────────────
  it('case 8: order item với topping', async () => {
    const data: MockData = {
      nl: [nl('NL_T', 'Trà', 'g', 240)], // 50g × 240 = 12.000
      btp: [],
      menu: [menu('M_TS', 'Trà sữa')],
      choices: [
        {
          id: 'C_TC',
          optionId: 'op1',
          option: null as any,
          label: 'Trân châu',
          extraPrice: 10000,
          extraCost: 3000,
          stockCheck: true,
          stockItemId: null,
          isDefault: false,
          isActive: true,
          sortOrder: 0,
          createdAt: new Date(),
        } as any,
        {
          id: 'C_PD',
          optionId: 'op1',
          option: null as any,
          label: 'Pudding',
          extraPrice: 10000,
          extraCost: 4000,
          stockCheck: true,
          stockItemId: null,
          isDefault: false,
          isActive: true,
          sortOrder: 0,
          createdAt: new Date(),
        } as any,
      ],
      recipeBtp: [],
      recipeMon: [rMon('rm1', 'M_TS', 'NL', 'NL_T', 50, 'g')],
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const cost = await svc.calculateOrderItemCost('M_TS', ['C_TC', 'C_PD']);
    expect(cost).toBe(19000n);
  });

  // ──────────────────────────────────────────────
  // BENCH: 1000 món + 200 BTP + 500 NL — updateAllCosts < 5s
  // ──────────────────────────────────────────────
  it('bench: updateAllCosts 1000 món < 5s', async () => {
    const nlList: ApiposInvNguyenLieu[] = [];
    for (let i = 0; i < 500; i++) {
      nlList.push(nl(`NL_${i}`, `NL ${i}`, 'g', 100 + i));
    }
    const btpList: ApiposInvBtp[] = [];
    const recipeBtpList: ApiposCostRecipeBtp[] = [];
    for (let i = 0; i < 200; i++) {
      btpList.push(btp(`BTP_${i}`, `BTP ${i}`, 1000, 'ml'));
      // mỗi BTP dùng 3 NL random
      for (let k = 0; k < 3; k++) {
        recipeBtpList.push(
          rBtp(
            `rb_${i}_${k}`,
            `BTP_${i}`,
            'NL',
            `NL_${(i * 3 + k) % 500}`,
            10 + k,
            'g',
          ),
        );
      }
    }
    const menuList: ApiposPosMenuItems[] = [];
    const recipeMonList: ApiposCostRecipeMon[] = [];
    for (let i = 0; i < 1000; i++) {
      menuList.push(menu(`M_${i}`, `Món ${i}`));
      // mỗi món: 1 BTP + 1 NL
      recipeMonList.push(
        rMon(
          `rm_${i}_b`,
          `M_${i}`,
          'BTP',
          `BTP_${i % 200}`,
          50,
          'ml',
        ),
      );
      recipeMonList.push(
        rMon(`rm_${i}_n`, `M_${i}`, 'NL', `NL_${i % 500}`, 5, 'g'),
      );
    }
    const data: MockData = {
      nl: nlList,
      btp: btpList,
      menu: menuList,
      choices: [],
      recipeBtp: recipeBtpList,
      recipeMon: recipeMonList,
      cache: new Map(),
    };
    const svc = await buildModule(data);
    const start = Date.now();
    const r = await svc.updateAllCosts();
    const elapsed = Date.now() - start;
    expect(r.updated).toBe(1000);
    expect(r.errors).toBe(0);
    expect(elapsed).toBeLessThan(5000);
    // Log để CEO verify
    // eslint-disable-next-line no-console
    console.log(
      `[BENCH] updateAllCosts: ${elapsed}ms · ${r.updated} món · ${r.errors} errors`,
    );
  }, 15000);
});
