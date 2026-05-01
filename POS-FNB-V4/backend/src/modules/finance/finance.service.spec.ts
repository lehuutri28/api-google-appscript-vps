import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { FinanceService } from './finance.service';
import { ApiposFinanceCategories, LoaiThuChi, ThueLoai } from './entities/apipos-finance-categories.entity';
import { ApiposFinanceThuChi } from './entities/apipos-finance-thuchi.entity';
import { ApiposFinanceWallets, WalletLoai } from './entities/apipos-finance-wallets.entity';
import { ApiposFinanceAssets, AssetTrangThai } from './entities/apipos-finance-assets.entity';

// ─── Helpers tạo mock object ─────────────────────────────────────────────────

const mockCat = (
  code: string,
  loai: LoaiThuChi,
  chiuThue = false,
  thueLoai: ThueLoai | null = null,
): ApiposFinanceCategories =>
  ({
    id: `cat-${code}`,
    code,
    name: code,
    loai,
    chiuThue,
    thueLoai,
    isActive: true,
    isDefault: false,
    sortOrder: 0,
    icon: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ApiposFinanceCategories);

const mockWallet = (code = 'TIEN_MAT'): ApiposFinanceWallets =>
  ({
    id: `wallet-${code}`,
    code,
    name: code,
    loai: WalletLoai.CASH,
    soDuBanDau: '0',
    isActive: true,
    branchId: null,
    icon: null,
    accountNo: null,
    owner: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ApiposFinanceWallets);

const mockThuChi = (overrides: Partial<ApiposFinanceThuChi> = {}): ApiposFinanceThuChi =>
  ({
    id: 'tc-1',
    ngay: '2026-05-01',
    loai: LoaiThuChi.THU,
    categoryId: 'cat-BAN_HANG',
    walletId: 'wallet-TIEN_MAT',
    soTien: '100000',
    mo_ta: null,
    chiuThueOverride: null,
    orderId: null,
    transferGroupId: null,
    branchId: null,
    createdBy: null,
    createdAt: new Date(),
    category: mockCat('BAN_HANG', LoaiThuChi.THU, true),
    wallet: mockWallet(),
    ...overrides,
  } as ApiposFinanceThuChi);

// ─── Mock query builder ───────────────────────────────────────────────────────

const createMockQb = (rawResult: unknown[] = [], countResult = 0) => ({
  innerJoin: jest.fn().mockReturnThis(),
  innerJoinAndSelect: jest.fn().mockReturnThis(),
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  addSelect: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orWhere: jest.fn().mockReturnThis(),
  groupBy: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  addOrderBy: jest.fn().mockReturnThis(),
  having: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  setParameters: jest.fn().mockReturnThis(),
  getRawMany: jest.fn().mockResolvedValue(rawResult),
  getRawOne: jest.fn().mockResolvedValue(rawResult[0] ?? null),
  getManyAndCount: jest.fn().mockResolvedValue([rawResult, countResult]),
  getCount: jest.fn().mockResolvedValue(countResult),
  getMany: jest.fn().mockResolvedValue(rawResult),
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mockRepo = <T extends object>(overrides: Partial<Repository<T>> = {}): jest.Mocked<Repository<T>> =>
  ({
    findOne: jest.fn(),
    find: jest.fn(),
    save: jest.fn(),
    create: jest.fn((data: any) => data),
    update: jest.fn(),
    createQueryBuilder: jest.fn().mockReturnValue(createMockQb()),
    count: jest.fn(),
    ...overrides,
  } as unknown as jest.Mocked<Repository<T>>);

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('FinanceService', () => {
  let service: FinanceService;
  let catRepo: jest.Mocked<Repository<ApiposFinanceCategories>>;
  let thuChiRepo: jest.Mocked<Repository<ApiposFinanceThuChi>>;
  let walletRepo: jest.Mocked<Repository<ApiposFinanceWallets>>;
  let assetRepo: jest.Mocked<Repository<ApiposFinanceAssets>>;

  const mockDataSource = {
    getRepository: jest.fn(),
    transaction: jest.fn(),
  };

  beforeEach(async () => {
    catRepo = mockRepo<ApiposFinanceCategories>();
    thuChiRepo = mockRepo<ApiposFinanceThuChi>();
    walletRepo = mockRepo<ApiposFinanceWallets>();
    assetRepo = mockRepo<ApiposFinanceAssets>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FinanceService,
        { provide: getRepositoryToken(ApiposFinanceCategories), useValue: catRepo },
        { provide: getRepositoryToken(ApiposFinanceThuChi), useValue: thuChiRepo },
        { provide: getRepositoryToken(ApiposFinanceWallets), useValue: walletRepo },
        { provide: getRepositoryToken(ApiposFinanceAssets), useValue: assetRepo },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<FinanceService>(FinanceService);
  });

  // ─── Test 1: Phiếu thu BAN_HANG → cộng vào DT chịu thuế ─────────────────

  it('Test 1: tạo phiếu thu BAN_HANG → category.chiuThue=true', async () => {
    const cat = mockCat('BAN_HANG', LoaiThuChi.THU, true, ThueLoai.GTGT_TNCN_KINH_DOANH);
    const wallet = mockWallet();

    catRepo.findOne.mockResolvedValue(cat);
    walletRepo.findOne.mockResolvedValue(wallet);
    const saved = mockThuChi({ soTien: '200000', categoryId: cat.id });
    thuChiRepo.save.mockResolvedValue(saved);

    const result = await service.createThuChi({
      ngay: '2026-05-01',
      loai: LoaiThuChi.THU,
      category_id: cat.id,
      wallet_id: wallet.id,
      so_tien: 200000,
    });

    expect(thuChiRepo.save).toHaveBeenCalledTimes(1);
    // chiuThueOverride = null → theo category.chiuThue = true → DT chịu thuế
    const createArgs = (thuChiRepo.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.chiuThueOverride).toBeNull();
  });

  // ─── Test 2: Phiếu thu VON_GOP → KHÔNG cộng vào DT chịu thuế ────────────

  it('Test 2: phiếu thu VON_GOP → category.chiuThue=false', async () => {
    const cat = mockCat('VON_GOP', LoaiThuChi.THU, false, null);
    const wallet = mockWallet();

    catRepo.findOne.mockResolvedValue(cat);
    walletRepo.findOne.mockResolvedValue(wallet);
    const saved = mockThuChi({ categoryId: cat.id, soTien: '5000000' });
    thuChiRepo.save.mockResolvedValue(saved);

    await service.createThuChi({
      ngay: '2026-05-01',
      loai: LoaiThuChi.THU,
      category_id: cat.id,
      wallet_id: wallet.id,
      so_tien: 5_000_000,
    });

    // Category chiuThue=false → không chịu thuế, KHÔNG cộng vào DT
    const createArgs = (thuChiRepo.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.chiuThueOverride).toBeNull(); // null = follow category = false
  });

  // ─── Test 3: LAI_NH override chiu_thue=true, thue_loai=lai_nh ───────────

  it('Test 3: LAI_NH override chiu_thue=true → phiếu lưu override=true', async () => {
    const cat = mockCat('LAI_NH', LoaiThuChi.THU, false, ThueLoai.TNCN_LAI_NH);
    const wallet = mockWallet();

    catRepo.findOne.mockResolvedValue(cat);
    walletRepo.findOne.mockResolvedValue(wallet);
    const saved = mockThuChi({ chiuThueOverride: true, categoryId: cat.id });
    thuChiRepo.save.mockResolvedValue(saved);

    await service.createThuChi({
      ngay: '2026-05-01',
      loai: LoaiThuChi.THU,
      category_id: cat.id,
      wallet_id: wallet.id,
      so_tien: 50000,
      chiu_thue_override: true, // manual override
    });

    const createArgs = (thuChiRepo.create as jest.Mock).mock.calls[0][0];
    expect(createArgs.chiuThueOverride).toBe(true);
  });

  // ─── Test 4: Income summary tách 2 nhóm chịu thuế / không ───────────────

  it('Test 4: incomeSummary — trả về tong_chiu_thue và tong_khong_chiu_thue', async () => {
    const mockRows = [
      {
        category_id: 'cat-1',
        category_code: 'BAN_HANG',
        category_name: 'Bán hàng',
        thue_loai: ThueLoai.GTGT_TNCN_KINH_DOANH,
        chiu_thue_effective: true,
        tong: '500000',
      },
      {
        category_id: 'cat-2',
        category_code: 'VON_GOP',
        category_name: 'Vốn góp',
        thue_loai: null,
        chiu_thue_effective: false,
        tong: '2000000',
      },
    ];

    const mockQb = createMockQb(mockRows);
    thuChiRepo.createQueryBuilder.mockReturnValue(mockQb as any);

    const result = await service.incomeSummary({});

    expect(result.tong_chiu_thue).toBe(500000);
    expect(result.tong_khong_chiu_thue).toBe(2000000);
    expect(result.tong_thu).toBe(2500000);
  });

  // ─── Test 5: Expense summary breakdown ───────────────────────────────────

  it('Test 5: expenseSummary — breakdown theo nhóm', async () => {
    const mockRows = [
      { category_id: 'c1', category_code: 'LUONG', category_name: 'Lương', tong: '10000000' },
      { category_id: 'c2', category_code: 'MAT_BANG', category_name: 'Mặt bằng', tong: '5000000' },
      { category_id: 'c3', category_code: 'QUANG_CAO', category_name: 'Quảng cáo', tong: '2000000' },
    ];

    const mockQb = createMockQb(mockRows);
    thuChiRepo.createQueryBuilder.mockReturnValue(mockQb as any);

    const result = await service.expenseSummary({});

    expect(result.tong_chi).toBe(17_000_000);
    expect(result.by_nhom['NHAN_SU']).toBe(10_000_000);
    expect(result.by_nhom['MAT_BANG']).toBe(5_000_000);
    expect(result.by_nhom['MARKETING']).toBe(2_000_000);
    expect(result.breakdown).toHaveLength(3);
  });

  // ─── Test 6: Wallet transfer ──────────────────────────────────────────────

  it('Test 6: walletTransfer → tạo 2 phiếu cùng transfer_group_id, không ảnh hưởng DT', async () => {
    const walletNH = { ...mockWallet('NH_CHINH'), id: 'wallet-nh' };
    const walletTM = { ...mockWallet('TIEN_MAT'), id: 'wallet-tm' };
    const catChi = mockCat('CHUYEN_VI_CHI', LoaiThuChi.CHI, false);
    const catThu = mockCat('CHUYEN_VI_THU', LoaiThuChi.THU, false);

    // Mỗi lần gọi findOne trả về khác nhau
    walletRepo.findOne
      .mockResolvedValueOnce(walletNH as any)
      .mockResolvedValueOnce(walletTM as any);

    catRepo.findOne
      .mockResolvedValueOnce(catChi)
      .mockResolvedValueOnce(catThu);

    // save array → [phieuChi, phieuThu]
    const phieuChi = mockThuChi({ loai: LoaiThuChi.CHI, walletId: walletNH.id, transferGroupId: 'tg-1' });
    const phieuThu = mockThuChi({ loai: LoaiThuChi.THU, walletId: walletTM.id, transferGroupId: 'tg-1' });
    thuChiRepo.save.mockResolvedValue([phieuChi, phieuThu] as any);

    const result = await service.walletTransfer({
      from_wallet_id: walletNH.id,
      to_wallet_id: walletTM.id,
      so_tien: 1_000_000,
      mo_ta: 'Chuyển quỹ',
    });

    expect(result.transfer_group_id).toBeDefined();
    expect(thuChiRepo.save).toHaveBeenCalledTimes(1);

    // Verify: phiếu thu có chiuThueOverride=false → KHÔNG ảnh hưởng DT
    const saveArgs = (thuChiRepo.create as jest.Mock).mock.calls;
    const thuArgs = saveArgs.find((call: any[]) => call[0].loai === LoaiThuChi.THU)?.[0];
    expect(thuArgs?.chiuThueOverride).toBe(false);
  });

  // ─── Test 7: P&L ─────────────────────────────────────────────────────────

  it('Test 7: profitLoss — tính đúng loi_nhuan = DT - COGS - OpEx - KH', async () => {
    // Mock query DT chịu thuế = 10tr
    const dtQb = createMockQb([{ total: '10000000' }]);
    // Mock query chi breakdown
    const chiQb = createMockQb([
      { code: 'NGUYEN_VAT_LIEU', tong: '3000000' },
      { code: 'LUONG', tong: '2000000' },
      { code: 'KHAU_HAO_TSCD', tong: '500000' },
    ]);

    // createQueryBuilder được gọi 2 lần (dt query + chi query)
    thuChiRepo.createQueryBuilder
      .mockReturnValueOnce(dtQb as any)
      .mockReturnValueOnce(chiQb as any);

    const result = await service.profitLoss({ period: 'this_month' });

    expect(result.doanh_thu_chiu_thue).toBe(10_000_000);
    expect(result.cogs).toBe(3_000_000);
    expect(result.op_ex).toBe(2_000_000);
    expect(result.khau_hao).toBe(500_000);
    expect(result.loi_nhuan).toBe(4_500_000); // 10M - 3M - 2M - 0.5M
  });

  // ─── Test 8: Khấu hao daily ──────────────────────────────────────────────

  it('Test 8: runKhauHaoDaily — tạo phiếu chi cho TSCĐ chưa hết hạn', async () => {
    const cat = mockCat('KHAU_HAO_TSCD', LoaiThuChi.CHI, false);
    const wallet = mockWallet();

    catRepo.findOne.mockResolvedValue(cat);
    walletRepo.findOne.mockResolvedValue(wallet);

    // 1 TSCĐ: mua 2 năm trước, phân bổ 5 năm, nguyên giá 10tr, thanh lý 1tr
    const today = new Date();
    const ngayMua = new Date(today);
    ngayMua.setFullYear(ngayMua.getFullYear() - 2); // mua 2 năm trước

    assetRepo.find.mockResolvedValue([
      {
        id: 'asset-1',
        ten: 'Máy pha cà phê',
        nguyenGia: '10000000',
        ngayMua: ngayMua.toISOString().slice(0, 10),
        soNamPhanBo: 5,
        giaTriThanhLy: '1000000',
        trangThai: AssetTrangThai.DANG_DUNG,
        branchId: null,
        ghi_chu: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as ApiposFinanceAssets,
    ]);

    // Chưa có phiếu hôm nay
    thuChiRepo.findOne.mockResolvedValue(null);
    thuChiRepo.save.mockResolvedValue({} as ApiposFinanceThuChi);

    const result = await service.runKhauHaoDaily();

    expect(result.processed).toBe(1);
    expect(result.skipped).toBe(0);
    expect(thuChiRepo.save).toHaveBeenCalledTimes(1);

    // Verify: số tiền khấu hao ngày = (10M - 1M) / (5 * 365) = 4932 đ/ngày
    const createCall = (thuChiRepo.create as jest.Mock).mock.calls[0][0];
    const expected = Math.ceil((10_000_000 - 1_000_000) / (5 * 365));
    expect(createCall.soTien).toBe(String(expected));
  });

  // ─── Test bổ sung: sửa phiếu POS bị block ────────────────────────────────

  it('updateThuChi — block sửa phiếu từ đơn POS', async () => {
    const phieu = mockThuChi({ orderId: 'some-order-id' });
    thuChiRepo.findOne.mockResolvedValue(phieu);

    await expect(service.updateThuChi(phieu.id, { mo_ta: 'hack' })).rejects.toThrow(
      BadRequestException,
    );
  });

  // ─── Test bổ sung: transfer 2 ví giống nhau bị reject ────────────────────

  it('walletTransfer — reject khi from = to', async () => {
    await expect(
      service.walletTransfer({ from_wallet_id: 'same', to_wallet_id: 'same', so_tien: 1000 }),
    ).rejects.toThrow(BadRequestException);
  });
});
