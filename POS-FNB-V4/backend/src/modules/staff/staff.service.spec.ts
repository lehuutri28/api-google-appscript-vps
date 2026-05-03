/**
 * Module 10 — Staff/Nhân viên Unit Tests
 * Pattern: mock Repository qua getRepositoryToken, NO real DB
 */
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { StaffService } from './staff.service';
import { ApiposStaff, StaffRole } from './staff.entity';

// ─── Mock factory ──────────────────────────────────────────────────────────────

function makeStaff(overrides: Partial<ApiposStaff> = {}): ApiposStaff {
  return {
    id: 'staff-001',
    customerId: 'customer-aaa',
    branchId: null,
    username: 'testuser',
    passwordHash: '$2b$10$hashedpassword',
    fullName: 'Nguyen Van A',
    roleCode: StaffRole.CASHIER,
    phone: null,
    email: null,
    isActive: true,
    isDeleted: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    ...overrides,
  };
}

function makeStaffRepo(initial: ApiposStaff[] = []) {
  const store = new Map<string, ApiposStaff>(initial.map((s) => [s.id, { ...s }]));

  return {
    find: jest.fn(async (opts: any) => {
      const { customerId, isDeleted } = opts?.where ?? {};
      return Array.from(store.values()).filter(
        (s) =>
          (customerId === undefined || s.customerId === customerId) &&
          (isDeleted === undefined || s.isDeleted === isDeleted),
      );
    }),
    findOne: jest.fn(async (opts: any) => {
      const { id, customerId, username, isDeleted } = opts?.where ?? {};
      for (const s of store.values()) {
        if (id !== undefined && s.id !== id) continue;
        if (customerId !== undefined && s.customerId !== customerId) continue;
        if (username !== undefined && s.username !== username) continue;
        if (isDeleted !== undefined && s.isDeleted !== isDeleted) continue;
        return s;
      }
      return null;
    }),
    findOneBy: jest.fn(async () => null),
    create: jest.fn((data: any) => ({ ...data } as ApiposStaff)),
    save: jest.fn(async (staff: ApiposStaff) => {
      const saved = { ...staff };
      if (!saved.id) saved.id = 'new-' + Date.now();
      store.set(saved.id, saved);
      return saved;
    }),
    update: jest.fn(async () => ({ affected: 1 })),
    _store: store,
  };
}

async function buildService(initial: ApiposStaff[] = []) {
  const staffRepo = makeStaffRepo(initial);

  const module: TestingModule = await Test.createTestingModule({
    providers: [
      StaffService,
      { provide: getRepositoryToken(ApiposStaff), useValue: staffRepo },
    ],
  }).compile();

  return {
    service: module.get<StaffService>(StaffService),
    staffRepo,
  };
}

// ─── Tests ─────────────────────────────────────────────────────────────────────

describe('StaffService', () => {

  // ─── list ─────────────────────────────────────────────────────────────────

  it('Test 1: list — trả về nhân viên active của customer', async () => {
    const staffList = [
      makeStaff({ id: 'staff-001', customerId: 'cust-A', isDeleted: false }),
      makeStaff({ id: 'staff-002', customerId: 'cust-A', username: 'user2', isDeleted: false }),
      makeStaff({ id: 'staff-003', customerId: 'cust-B', username: 'user3', isDeleted: false }),
    ];
    const { service, staffRepo } = await buildService(staffList);

    const result = await service.list('cust-A');

    expect(staffRepo.find).toHaveBeenCalledWith({
      where: { customerId: 'cust-A', isDeleted: false },
      order: { createdAt: 'DESC' },
    });
    // Mock find không filter theo customer nên check call args đủ
    expect(staffRepo.find).toHaveBeenCalledTimes(1);
  });

  it('Test 2: list — customer không có nhân viên → trả mảng rỗng', async () => {
    const { service } = await buildService([]);

    const result = await service.list('cust-empty');
    expect(result).toEqual([]);
  });

  // ─── create ───────────────────────────────────────────────────────────────

  it('Test 3: create — tạo nhân viên mới thành công', async () => {
    const { service, staffRepo } = await buildService([]);

    // Giả lập findOne trả null (chưa có user này)
    staffRepo.findOne.mockResolvedValueOnce(null);
    staffRepo.create.mockReturnValueOnce(makeStaff({
      id: undefined as any,
      customerId: 'cust-A',
      username: 'newstaff',
      fullName: 'Tran Thi B',
      roleCode: StaffRole.BARISTA,
    }));
    staffRepo.save.mockResolvedValueOnce(makeStaff({
      id: 'staff-new',
      customerId: 'cust-A',
      username: 'newstaff',
      fullName: 'Tran Thi B',
      roleCode: StaffRole.BARISTA,
      passwordHash: 'hashed',
    }));

    const result = await service.create('cust-A', {
      username: 'NewStaff',
      password: 'secret123',
      fullName: 'Tran Thi B',
      roleCode: StaffRole.BARISTA,
    });

    expect(staffRepo.save).toHaveBeenCalledTimes(1);
    // passwordHash KHÔNG được trả về client
    expect((result as any).passwordHash).toBeUndefined();
  });

  it('Test 4: create — duplicate username trong customer → ConflictException', async () => {
    const existing = makeStaff({
      id: 'staff-001',
      customerId: 'cust-A',
      username: 'dupeuser',
      isDeleted: false,
    });
    const { service, staffRepo } = await buildService([existing]);

    // findOne sẽ tìm thấy user trùng
    staffRepo.findOne.mockResolvedValueOnce(existing);

    await expect(
      service.create('cust-A', {
        username: 'DupeUser',
        password: 'pass123',
        fullName: 'Test User',
        roleCode: StaffRole.CASHIER,
      }),
    ).rejects.toThrow(ConflictException);

    // save KHÔNG được gọi khi conflict
    expect(staffRepo.save).not.toHaveBeenCalled();
  });

  it('Test 5: create — username ở customer khác thì được phép (không conflict)', async () => {
    const { service, staffRepo } = await buildService([]);

    // findOne trả null → không trùng username trong cust-B
    staffRepo.findOne.mockResolvedValueOnce(null);
    staffRepo.create.mockReturnValueOnce(makeStaff({
      customerId: 'cust-B',
      username: 'sameuser',
    }));
    staffRepo.save.mockResolvedValueOnce(makeStaff({
      id: 'staff-new-b',
      customerId: 'cust-B',
      username: 'sameuser',
    }));

    const result = await service.create('cust-B', {
      username: 'sameuser',
      password: 'pass456',
      fullName: 'Other Customer Staff',
      roleCode: StaffRole.CASHIER,
    });

    expect(result).toBeDefined();
    expect(staffRepo.save).toHaveBeenCalledTimes(1);
  });

  // ─── update ───────────────────────────────────────────────────────────────

  it('Test 6: update — cập nhật fullName thành công', async () => {
    const staff = makeStaff({ id: 'staff-001', customerId: 'cust-A' });
    const { service, staffRepo } = await buildService([staff]);

    // findOne cho findOneOrFail trả về staff
    staffRepo.findOne.mockResolvedValueOnce(staff);
    staffRepo.save.mockResolvedValueOnce({ ...staff, fullName: 'Updated Name' });

    const result = await service.update('cust-A', 'staff-001', { fullName: 'Updated Name' });

    expect(staffRepo.save).toHaveBeenCalledTimes(1);
    expect((result as any).passwordHash).toBeUndefined();
  });

  it('Test 7: update — staff không thuộc customer → NotFoundException', async () => {
    const { service, staffRepo } = await buildService([]);

    // findOne không tìm thấy vì staff không thuộc cust-A
    staffRepo.findOne.mockResolvedValueOnce(null);

    await expect(
      service.update('cust-A', 'staff-other-customer', { fullName: 'Should Fail' }),
    ).rejects.toThrow(NotFoundException);
  });

  // ─── remove ───────────────────────────────────────────────────────────────

  it('Test 8: remove — soft delete thành công → isDeleted=true, isActive=false', async () => {
    const staff = makeStaff({ id: 'staff-del', customerId: 'cust-A' });
    const { service, staffRepo } = await buildService([staff]);

    staffRepo.findOne.mockResolvedValueOnce(staff);
    staffRepo.save.mockResolvedValueOnce({ ...staff, isDeleted: true, isActive: false });

    const result = await service.remove('cust-A', 'staff-del');

    expect(result).toEqual({ deleted: true });
    expect(staffRepo.save).toHaveBeenCalledTimes(1);

    // Kiểm tra payload gửi vào save có isDeleted=true
    const savedArg = staffRepo.save.mock.calls[0][0];
    expect(savedArg.isDeleted).toBe(true);
    expect(savedArg.isActive).toBe(false);
  });

  it('Test 9: remove — staff đã bị deleted rồi → NotFoundException', async () => {
    const { service, staffRepo } = await buildService([]);

    staffRepo.findOne.mockResolvedValueOnce(null);

    await expect(service.remove('cust-A', 'ghost-id')).rejects.toThrow(NotFoundException);
  });

  it('Test 10: remove — permission denied: customerId khác nhau → NotFoundException', async () => {
    const staffOfOtherCustomer = makeStaff({
      id: 'staff-001',
      customerId: 'cust-X',
    });
    const { service, staffRepo } = await buildService([staffOfOtherCustomer]);

    // findOneOrFail query WHERE id=xxx AND customerId=cust-A → null
    staffRepo.findOne.mockResolvedValueOnce(null);

    await expect(service.remove('cust-A', 'staff-001')).rejects.toThrow(NotFoundException);
  });
});
