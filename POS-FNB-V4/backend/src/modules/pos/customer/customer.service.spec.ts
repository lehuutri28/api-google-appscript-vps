import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PosCustomerService } from './pos-customer.service';
import { ApiposPosCustomers, HangVip } from '../entities/apipos-pos-customers.entity';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';

/**
 * Test suite cho PosCustomerService — Sprint 3.5
 *
 * 5 test case:
 *  1. Insert customer có birthday → getBirthdayCustomers(month) trả về đúng
 *  2. addPoints 1.000.000đ → totalSpent tăng + hangVip lên Bạc
 *  3. addPoints 10.000.000đ → hangVip lên Kim Cương
 *  4. checkAndUpgradeRank ghi DB khi hạng thay đổi
 *  5. redeemPoints đổi điểm thành công
 */

// ─── Mock helpers ────────────────────────────────────────────────────────────

function makeCustomer(overrides: Partial<ApiposPosCustomers> = {}): ApiposPosCustomers {
  return {
    id: 'cust-001',
    ten: 'Nguyễn Văn A',
    phone: '0909000111',
    birthday: null,
    hangVip: HangVip.THUONG,
    totalSpent: '0',
    points: 0,
    diemVip: 0,
    tongDon: 0,
    tongChiTieu: '0',
    ghiChu: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

/**
 * Tạo mock repository kiểu in-memory với state có thể thay đổi.
 * Dùng customers array chia sẻ để kiểm tra update được ghi lại.
 */
function makeCustomerRepo(initial: ApiposPosCustomers[]) {
  const store: Map<string, ApiposPosCustomers> = new Map(
    initial.map((c) => [c.id, { ...c }]),
  );

  return {
    findOneBy: jest.fn(async (crit: any) => {
      if (crit.id) return store.get(crit.id) ?? null;
      if (crit.phone) {
        return (
          Array.from(store.values()).find((c) => c.phone === crit.phone) ?? null
        );
      }
      return null;
    }),
    findOne: jest.fn(async (opts: any) => {
      if (opts?.where?.id) return store.get(opts.where.id) ?? null;
      return null;
    }),
    find: jest.fn(async () => Array.from(store.values())),
    save: jest.fn(async (c: ApiposPosCustomers) => {
      const saved = { ...c };
      store.set(saved.id, saved);
      return saved;
    }),
    create: jest.fn((data: Partial<ApiposPosCustomers>) => data as ApiposPosCustomers),
    update: jest.fn(async (crit: any, patch: Partial<ApiposPosCustomers>) => {
      const id = typeof crit === 'string' ? crit : crit.id;
      const c = store.get(id);
      if (c) {
        Object.assign(c, patch);
        store.set(id, c);
      }
      return { affected: c ? 1 : 0 };
    }),
    decrement: jest.fn(async (crit: any, field: string, val: number) => {
      const id = crit.id;
      const c = store.get(id);
      if (c) {
        (c as any)[field] = ((c as any)[field] ?? 0) - val;
        store.set(id, c);
      }
      return { affected: c ? 1 : 0 };
    }),
    // createQueryBuilder trả về object dùng closure với explicit any
    createQueryBuilder: jest.fn((): any => {
      let _month: number | null = null;
      let _whereId: string | null = null;
      let _setter: Record<string, any> | null = null;

      const ret: any = {};
      ret.update = jest.fn(() => ret);
      ret.set = jest.fn((setter: Record<string, any>) => { _setter = setter; return ret; });
      ret.where = jest.fn((cond: string, params?: any) => {
        if (cond.includes('EXTRACT(MONTH') && params?.month !== undefined) _month = params.month;
        if (params?.id) _whereId = params.id;
        return ret;
      });
      ret.andWhere = jest.fn((cond: string, params?: any) => {
        if (cond.includes('EXTRACT(MONTH') && params?.month !== undefined) _month = params.month;
        if (params?.id) _whereId = params.id;
        return ret;
      });
      ret.orderBy = jest.fn(() => ret);
      ret.execute = jest.fn(() => {
        // Áp dụng setter vào store khi execute (phục vụ addPoints)
        if (_setter && _whereId) {
          const c = store.get(_whereId);
          if (c) {
            const setter = _setter;
            if (typeof setter['totalSpent'] === 'function') {
              const expr: string = setter['totalSpent']();
              const match = expr.match(/total_spent \+ (\d+)/);
              if (match) c.totalSpent = String(parseInt(c.totalSpent, 10) + parseInt(match[1], 10));
            }
            if (typeof setter['points'] === 'function') {
              const expr: string = setter['points']();
              const match = expr.match(/points \+ (\d+)/);
              if (match) c.points = (c.points ?? 0) + parseInt(match[1], 10);
            }
            if (typeof setter['diemVip'] === 'function') {
              const expr: string = setter['diemVip']();
              const match = expr.match(/diem_vip \+ (\d+)/);
              if (match) c.diemVip = (c.diemVip ?? 0) + parseInt(match[1], 10);
            }
            if (typeof setter['tongDon'] === 'function') {
              c.tongDon = (c.tongDon ?? 0) + 1;
            }
            if (typeof setter['tongChiTieu'] === 'function') {
              const expr: string = setter['tongChiTieu']();
              const match = expr.match(/tong_chi_tieu \+ (\d+)/);
              if (match) c.tongChiTieu = String(parseInt(c.tongChiTieu, 10) + parseInt(match[1], 10));
            }
            store.set(_whereId, c);
          }
        }
        return Promise.resolve({ affected: 1 });
      });
      ret.getMany = jest.fn(() => {
        const allCustomers = Array.from(store.values());
        if (_month !== null) {
          const m = _month;
          return Promise.resolve(
            allCustomers.filter((c: ApiposPosCustomers) => {
              if (!c.birthday) return false;
              const d = new Date(c.birthday as any);
              return d.getMonth() + 1 === m;
            }),
          );
        }
        return Promise.resolve(allCustomers);
      });
      return ret;
    }),
    // Expose store để test assertions
    _store: store,
  };
}

function makeOrderRepo() {
  return {
    find: jest.fn(async () => []),
    createQueryBuilder: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawMany: jest.fn(async () => []),
    })),
  };
}

async function buildService(customers: ApiposPosCustomers[]) {
  const customerRepo = makeCustomerRepo(customers);
  const orderRepo = makeOrderRepo();

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      PosCustomerService,
      { provide: getRepositoryToken(ApiposPosCustomers), useValue: customerRepo },
      { provide: getRepositoryToken(ApiposPosOrders), useValue: orderRepo },
    ],
  }).compile();

  return {
    service: module.get<PosCustomerService>(PosCustomerService),
    customerRepo,
    orderRepo,
  };
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('PosCustomerService — Sprint 3.5', () => {
  // ─── Test 1: getBirthdayCustomers ────────────────────────────────────────
  it('Test 1: getBirthdayCustomers(5) trả về KH có birthday tháng 5', async () => {
    const customers = [
      makeCustomer({
        id: 'cust-bd-1',
        ten: 'Trần Thị B',
        birthday: new Date('1990-05-15'), // tháng 5
      }),
      makeCustomer({
        id: 'cust-bd-2',
        ten: 'Lê Văn C',
        birthday: new Date('1985-05-20'), // tháng 5
      }),
      makeCustomer({
        id: 'cust-bd-3',
        ten: 'Phạm Thị D',
        birthday: new Date('1995-08-10'), // tháng 8 — KHÔNG trả về
      }),
      makeCustomer({
        id: 'cust-no-bd',
        ten: 'Khách không có birthday',
        birthday: null, // KHÔNG trả về
      }),
    ];

    const { service } = await buildService(customers);
    const result = await service.getBirthdayCustomers(5);

    expect(result).toHaveLength(2);
    const ids = result.map((c) => c.id);
    expect(ids).toContain('cust-bd-1');
    expect(ids).toContain('cust-bd-2');
    expect(ids).not.toContain('cust-bd-3');
    expect(ids).not.toContain('cust-no-bd');
  });

  // ─── Test 2: addPoints 1.000.000đ → BAC ──────────────────────────────────
  it('Test 2: addPoints 1.000.000đ → totalSpent tăng + hangVip nâng lên BAC', async () => {
    const customers = [
      makeCustomer({
        id: 'cust-rank-1',
        totalSpent: '0',
        points: 0,
        diemVip: 0,
        tongChiTieu: '0',
        hangVip: HangVip.THUONG,
      }),
    ];

    const { service, customerRepo } = await buildService(customers);

    // Mua đơn 1.000.000đ
    await service.addPoints('cust-rank-1', 1_000_000);

    // Kiểm tra totalSpent tăng lên
    const updated = customerRepo._store.get('cust-rank-1')!;
    expect(Number(updated.totalSpent)).toBe(1_000_000);

    // Kiểm tra điểm tích: 1.000.000 / 10.000 = 100 điểm
    expect(updated.points).toBe(100);

    // Kiểm tra hangVip nâng lên BAC (>= 500.000đ)
    expect(updated.hangVip).toBe(HangVip.BAC);
  });

  // ─── Test 3: addPoints 10.000.000đ → KIM_CUONG ───────────────────────────
  it('Test 3: addPoints 10.000.000đ → hangVip nâng lên KIM_CUONG', async () => {
    const customers = [
      makeCustomer({
        id: 'cust-diamond',
        totalSpent: '0',
        points: 0,
        diemVip: 0,
        tongChiTieu: '0',
        hangVip: HangVip.THUONG,
      }),
    ];

    const { service, customerRepo } = await buildService(customers);

    // Mua đơn 10.000.000đ (một đơn lớn)
    await service.addPoints('cust-diamond', 10_000_000);

    const updated = customerRepo._store.get('cust-diamond')!;
    expect(Number(updated.totalSpent)).toBe(10_000_000);

    // 10.000.000 / 10.000 = 1.000 điểm
    expect(updated.points).toBe(1_000);

    // Hạng phải là KIM_CUONG
    expect(updated.hangVip).toBe(HangVip.KIM_CUONG);
  });

  // ─── Test 4: checkAndUpgradeRank ghi DB khi hạng thay đổi ───────────────
  it('Test 4: checkAndUpgradeRank ghi DB và trả về {from, to} khi hạng thay đổi', async () => {
    const customers = [
      makeCustomer({
        id: 'cust-upgrade',
        totalSpent: '2500000', // 2.5 triệu → VANG
        hangVip: HangVip.BAC,  // Hạng cũ sai → cần nâng
      }),
    ];

    const { service, customerRepo } = await buildService(customers);
    const result = await service.checkAndUpgradeRank('cust-upgrade');

    // Phải trả về from=BAC, to=VANG
    expect(result.from).toBe(HangVip.BAC);
    expect(result.to).toBe(HangVip.VANG);

    // Phải ghi DB — customerRepo.update phải được gọi
    expect(customerRepo.update).toHaveBeenCalledWith(
      { id: 'cust-upgrade' },
      { hangVip: HangVip.VANG },
    );
  });

  // ─── Test 5: redeemPoints đổi điểm thành công ────────────────────────────
  it('Test 5: redeemPoints 200 điểm → soTienGiam = 40.000đ + diemVip giảm', async () => {
    const customers = [
      makeCustomer({
        id: 'cust-redeem',
        diemVip: 500, // đủ điểm
        hangVip: HangVip.VANG,
      }),
    ];

    const { service, customerRepo } = await buildService(customers);
    const result = await service.redeemPoints('cust-redeem', { points: 200 });

    // 200 điểm / 100 × 20.000đ = 40.000đ
    expect(result.soTienGiam).toBe(40_000);

    // diemVip phải giảm 200
    expect(customerRepo.decrement).toHaveBeenCalledWith(
      { id: 'cust-redeem' },
      'diemVip',
      200,
    );
  });

  // ─── Test 6: redeemPoints thiếu điểm → throw BadRequestException ─────────
  it('Test 6: redeemPoints khi thiếu điểm → throw BadRequestException', async () => {
    const customers = [
      makeCustomer({
        id: 'cust-broke',
        diemVip: 50, // không đủ
      }),
    ];

    const { service } = await buildService(customers);

    await expect(
      service.redeemPoints('cust-broke', { points: 200 }),
    ).rejects.toThrow(BadRequestException);
  });

  // ─── Test 7: getBirthdayCustomers khi không có ai → trả rỗng ─────────────
  it('Test 7: getBirthdayCustomers tháng không có ai → trả mảng rỗng', async () => {
    const customers = [
      makeCustomer({ id: 'cust-a', birthday: new Date('1990-03-15') }), // tháng 3
    ];

    const { service } = await buildService(customers);
    const result = await service.getBirthdayCustomers(12); // tháng 12 — không có ai

    expect(result).toHaveLength(0);
  });

  // ─── Test 8: checkAndUpgradeRank không ghi DB khi không đổi hạng ─────────
  it('Test 8: checkAndUpgradeRank không gọi update khi hạng không thay đổi', async () => {
    const customers = [
      makeCustomer({
        id: 'cust-stable',
        totalSpent: '800000', // BAC
        hangVip: HangVip.BAC,
      }),
    ];

    const { service, customerRepo } = await buildService(customers);
    const result = await service.checkAndUpgradeRank('cust-stable');

    expect(result.from).toBe(HangVip.BAC);
    expect(result.to).toBe(HangVip.BAC);

    // update KHÔNG được gọi
    expect(customerRepo.update).not.toHaveBeenCalled();
  });
});
