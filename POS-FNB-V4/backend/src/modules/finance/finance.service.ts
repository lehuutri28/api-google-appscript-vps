import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between, IsNull, Not } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { ApiposFinanceCategories, LoaiThuChi, ThueLoai } from './entities/apipos-finance-categories.entity';
import { ApiposFinanceThuChi } from './entities/apipos-finance-thuchi.entity';
import { ApiposFinanceWallets } from './entities/apipos-finance-wallets.entity';
import { ApiposFinanceAssets, AssetTrangThai } from './entities/apipos-finance-assets.entity';
import {
  CreateThuChiDto,
  UpdateThuChiDto,
  WalletTransferDto,
  FinanceSummaryQueryDto,
  WalletTransactionQueryDto,
  ThuChiListQueryDto,
  ProfitLossQueryDto,
  CreateAssetDto,
} from './dto/finance.dto';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Resolve khoảng ngày từ period string */
function resolvePeriod(period: string): { from: string; to: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const toDateStr = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  if (period === 'this_month') {
    const from = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`;
    const to = toDateStr(now);
    return { from, to };
  }
  if (period === 'last_month') {
    const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const last = new Date(now.getFullYear(), now.getMonth(), 0);
    return { from: toDateStr(d), to: toDateStr(last) };
  }
  if (period === 'this_quarter') {
    const q = Math.floor(now.getMonth() / 3);
    const from = new Date(now.getFullYear(), q * 3, 1);
    return { from: toDateStr(from), to: toDateStr(now) };
  }
  if (period === 'this_year') {
    return { from: `${now.getFullYear()}-01-01`, to: toDateStr(now) };
  }
  // YYYY-MM format
  if (/^\d{4}-\d{2}$/.test(period)) {
    const [y, m] = period.split('-').map(Number);
    const last = new Date(y, m, 0);
    return { from: `${period}-01`, to: toDateStr(last) };
  }
  // Mặc định: tháng hiện tại
  return resolvePeriod('this_month');
}

/** Tính số dư ví = soDuBanDau + thu - chi */
function calcSoDu(soDuBanDau: string, tongThu: string, tongChi: string): number {
  return Number(soDuBanDau) + Number(tongThu) - Number(tongChi);
}

/** Mệnh đề WHERE ngày từ query dto */
function buildDateWhere(from?: string, to?: string): Record<string, unknown> {
  if (from && to) return { ngay: Between(from, to) };
  if (from) return { ngay: Between(from, '9999-12-31') };
  if (to) return { ngay: Between('0001-01-01', to) };
  return {};
}

@Injectable()
export class FinanceService {
  private readonly logger = new Logger(FinanceService.name);

  constructor(
    @InjectRepository(ApiposFinanceCategories)
    private readonly catRepo: Repository<ApiposFinanceCategories>,
    @InjectRepository(ApiposFinanceThuChi)
    private readonly thuChiRepo: Repository<ApiposFinanceThuChi>,
    @InjectRepository(ApiposFinanceWallets)
    private readonly walletRepo: Repository<ApiposFinanceWallets>,
    @InjectRepository(ApiposFinanceAssets)
    private readonly assetRepo: Repository<ApiposFinanceAssets>,
    private readonly dataSource: DataSource,
  ) {}

  // ──────────────────────────────────────────────────────────────────────────
  // A1. Income Summary
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Tổng thu kỳ, tách 2 nhóm:
   *  - chiu_thue = true → cộng vào DT chịu thuế
   *  - chiu_thue = false → thu không chịu thuế (vốn góp, v.v.)
   * Breakdown theo category + group theo thue_loai.
   */
  async incomeSummary(q: FinanceSummaryQueryDto) {
    const qb = this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoin('t.category', 'c')
      .select([
        'c.id AS category_id',
        'c.code AS category_code',
        'c.name AS category_name',
        'c.thue_loai AS thue_loai',
        // Effective chiu_thue = COALESCE(override, category default)
        'COALESCE(t.chiu_thue_override, c.chiu_thue) AS chiu_thue_effective',
        'SUM(t.so_tien::bigint) AS tong',
      ])
      .where('t.loai = :loai', { loai: LoaiThuChi.THU })
      .andWhere('t.transfer_group_id IS NULL'); // loại trừ chuyển khoản nội bộ

    if (q.from && q.to) qb.andWhere('t.ngay BETWEEN :from AND :to', { from: q.from, to: q.to });
    else if (q.from) qb.andWhere('t.ngay >= :from', { from: q.from });
    else if (q.to) qb.andWhere('t.ngay <= :to', { to: q.to });

    if (q.branch_id) qb.andWhere('t.branch_id = :bid', { bid: q.branch_id });

    const rows = await qb.groupBy('c.id, c.code, c.name, c.thue_loai, chiu_thue_effective')
      .getRawMany<{
        category_id: string;
        category_code: string;
        category_name: string;
        thue_loai: ThueLoai | null;
        chiu_thue_effective: boolean;
        tong: string;
      }>();

    // Tổng hợp
    let tongChiuThue = 0;
    let tongKhongChiuThue = 0;
    const byThueLoai: Record<string, number> = {};

    for (const r of rows) {
      const val = Number(r.tong);
      const isChiuThue = r.chiu_thue_effective === true || String(r.chiu_thue_effective) === 'true';
      if (isChiuThue) {
        tongChiuThue += val;
        if (r.thue_loai) {
          byThueLoai[r.thue_loai] = (byThueLoai[r.thue_loai] ?? 0) + val;
        }
      } else {
        tongKhongChiuThue += val;
      }
    }

    return {
      tong_thu: tongChiuThue + tongKhongChiuThue,
      tong_chiu_thue: tongChiuThue,
      tong_khong_chiu_thue: tongKhongChiuThue,
      by_thue_loai: byThueLoai,
      breakdown: rows.map((r) => ({
        category_id: r.category_id,
        category_code: r.category_code,
        category_name: r.category_name,
        thue_loai: r.thue_loai,
        chiu_thue: r.chiu_thue_effective === true || String(r.chiu_thue_effective) === 'true',
        tong: Number(r.tong),
      })),
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // A2. Expense Summary
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Tổng chi + breakdown 19 danh mục theo 6 nhóm.
   * Nhóm được map theo category.code prefix:
   *   NHÂN SỰ: LUONG, BHXH, THUONG, PHI_CONG_DOAN
   *   MẶT BẰNG: MAT_BANG, DIEN, NUOC, INTERNET
   *   VẬT TƯ: NGUYEN_VAT_LIEU, BAO_BI, DONG_PHUC
   *   THIẾT BỊ: KHAU_HAO_TSCD, BẢO_TRI
   *   MARKETING: QUANG_CAO, KHUYEN_MAI_CHI
   *   KHÁC: TAI_CHINH_KHAC, THUE_MON_BAI, BẢOHIEM_TS, KHAC
   */
  async expenseSummary(q: FinanceSummaryQueryDto) {
    const qb = this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoin('t.category', 'c')
      .select([
        'c.id AS category_id',
        'c.code AS category_code',
        'c.name AS category_name',
        'SUM(t.so_tien::bigint) AS tong',
      ])
      .where('t.loai = :loai', { loai: LoaiThuChi.CHI })
      .andWhere('t.transfer_group_id IS NULL');

    if (q.from && q.to) qb.andWhere('t.ngay BETWEEN :from AND :to', { from: q.from, to: q.to });
    else if (q.from) qb.andWhere('t.ngay >= :from', { from: q.from });
    else if (q.to) qb.andWhere('t.ngay <= :to', { to: q.to });

    if (q.branch_id) qb.andWhere('t.branch_id = :bid', { bid: q.branch_id });

    const rows = await qb.groupBy('c.id, c.code, c.name').getRawMany<{
      category_id: string;
      category_code: string;
      category_name: string;
      tong: string;
    }>();

    // Map nhóm theo code prefix
    const groupMap: Record<string, string> = {
      LUONG: 'NHAN_SU', BHXH: 'NHAN_SU', THUONG: 'NHAN_SU', PHI_CONG_DOAN: 'NHAN_SU',
      MAT_BANG: 'MAT_BANG', DIEN: 'MAT_BANG', NUOC: 'MAT_BANG', INTERNET: 'MAT_BANG',
      NGUYEN_VAT_LIEU: 'VAT_TU', BAO_BI: 'VAT_TU', DONG_PHUC: 'VAT_TU',
      KHAU_HAO_TSCD: 'THIET_BI', BAO_TRI: 'THIET_BI',
      QUANG_CAO: 'MARKETING', KHUYEN_MAI_CHI: 'MARKETING',
    };

    const byGroup: Record<string, number> = {};
    let tongChi = 0;

    const breakdown = rows.map((r) => {
      const val = Number(r.tong);
      tongChi += val;
      const nhom = groupMap[r.category_code] ?? 'KHAC';
      byGroup[nhom] = (byGroup[nhom] ?? 0) + val;
      return {
        category_id: r.category_id,
        category_code: r.category_code,
        category_name: r.category_name,
        nhom,
        tong: val,
      };
    });

    return { tong_chi: tongChi, by_nhom: byGroup, breakdown };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // A3. Wallets
  // ──────────────────────────────────────────────────────────────────────────

  async listWallets() {
    const wallets = await this.walletRepo.find({
      where: { isActive: true },
      order: { loai: 'ASC' },
    });

    // Tính số dư hiện tại cho từng ví
    const result = await Promise.all(
      wallets.map(async (w) => {
        const [thuRow, chiRow] = await Promise.all([
          this.thuChiRepo
            .createQueryBuilder('t')
            .select('COALESCE(SUM(t.so_tien::bigint), 0)', 'total')
            .where('t.wallet_id = :wid AND t.loai = :loai', { wid: w.id, loai: LoaiThuChi.THU })
            .getRawOne<{ total: string }>(),
          this.thuChiRepo
            .createQueryBuilder('t')
            .select('COALESCE(SUM(t.so_tien::bigint), 0)', 'total')
            .where('t.wallet_id = :wid AND t.loai = :loai', { wid: w.id, loai: LoaiThuChi.CHI })
            .getRawOne<{ total: string }>(),
        ]);

        const soDu = calcSoDu(w.soDuBanDau, thuRow?.total ?? '0', chiRow?.total ?? '0');
        return { ...w, so_du_hien_tai: soDu };
      }),
    );

    return result;
  }

  async walletTransactions(walletId: string, q: WalletTransactionQueryDto) {
    const wallet = await this.walletRepo.findOne({ where: { id: walletId } });
    if (!wallet) throw new NotFoundException(`Ví ${walletId} không tồn tại`);

    const qb = this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoinAndSelect('t.category', 'c')
      .where('t.wallet_id = :wid', { wid: walletId });

    if (q.from && q.to) qb.andWhere('t.ngay BETWEEN :from AND :to', { from: q.from, to: q.to });

    const page = q.page ?? 1;
    const limit = q.limit ?? 50;
    const [items, total] = await qb
      .orderBy('t.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { wallet, items, total, page, limit };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // A4. ThuChi CRUD
  // ──────────────────────────────────────────────────────────────────────────

  async createThuChi(dto: CreateThuChiDto, createdBy?: string) {
    const cat = await this.catRepo.findOne({ where: { id: dto.category_id, isActive: true } });
    if (!cat) throw new NotFoundException(`Category ${dto.category_id} không tồn tại`);

    const wallet = await this.walletRepo.findOne({ where: { id: dto.wallet_id, isActive: true } });
    if (!wallet) throw new NotFoundException(`Ví ${dto.wallet_id} không tồn tại`);

    // Validate loai phiếu khớp category
    if (cat.loai !== dto.loai) {
      throw new BadRequestException(
        `Category "${cat.name}" là loại ${cat.loai}, không khớp với phiếu ${dto.loai}`,
      );
    }

    // Validate chiu_thue_override BẮT BUỘC khi category THU có chiuThue=true
    // Ngăn root cause 25 phiếu NULL override — P3 AUDIT-WB-MISA-COT-CASHBOOK-20260515
    if (dto.loai === 'THU' && cat.chiuThue === true && dto.chiu_thue_override === undefined) {
      throw new BadRequestException(
        `Phiếu thu danh mục "${cat.name}" có cờ chịu thuế — bắt buộc chọn chiu_thue_override (true/false). Không được để trống.`,
      );
    }

    const phieu = this.thuChiRepo.create({
      ngay: dto.ngay,
      loai: dto.loai,
      categoryId: dto.category_id,
      walletId: dto.wallet_id,
      soTien: String(dto.so_tien),
      mo_ta: dto.mo_ta ?? null,
      chiuThueOverride: dto.chiu_thue_override ?? null,
      branchId: dto.branch_id ?? null,
      createdBy: createdBy ?? null,
    });

    return this.thuChiRepo.save(phieu);
  }

  async listThuChi(q: ThuChiListQueryDto) {
    const qb = this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoinAndSelect('t.category', 'c')
      .innerJoinAndSelect('t.wallet', 'w');

    if (q.loai) qb.andWhere('t.loai = :loai', { loai: q.loai });
    if (q.from && q.to) qb.andWhere('t.ngay BETWEEN :from AND :to', { from: q.from, to: q.to });
    if (q.category_id) qb.andWhere('t.category_id = :cid', { cid: q.category_id });
    if (q.wallet_id) qb.andWhere('t.wallet_id = :wid', { wid: q.wallet_id });
    if (q.branch_id) qb.andWhere('t.branch_id = :bid', { bid: q.branch_id });

    const page = q.page ?? 1;
    const limit = q.limit ?? 50;
    const [items, total] = await qb
      .orderBy('t.ngay', 'DESC')
      .addOrderBy('t.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit };
  }

  async updateThuChi(id: string, dto: UpdateThuChiDto) {
    const phieu = await this.thuChiRepo.findOne({ where: { id } });
    if (!phieu) throw new NotFoundException(`Phiếu ${id} không tồn tại`);

    // KHÔNG cho sửa phiếu auto từ order POS
    if (phieu.orderId) {
      throw new BadRequestException('Phiếu thu/chi từ đơn POS không được sửa thủ công');
    }

    if (dto.ngay !== undefined) phieu.ngay = dto.ngay;
    if (dto.so_tien !== undefined) phieu.soTien = String(dto.so_tien);
    if (dto.mo_ta !== undefined) phieu.mo_ta = dto.mo_ta ?? null;
    if (dto.chiu_thue_override !== undefined) phieu.chiuThueOverride = dto.chiu_thue_override ?? null;
    if (dto.wallet_id !== undefined) {
      const w = await this.walletRepo.findOne({ where: { id: dto.wallet_id, isActive: true } });
      if (!w) throw new NotFoundException(`Ví ${dto.wallet_id} không tồn tại`);
      phieu.walletId = dto.wallet_id;
    }

    return this.thuChiRepo.save(phieu);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // A5. Wallet Transfer
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Chuyển tiền giữa 2 ví:
   * - Tạo 1 phiếu CHI từ ví nguồn
   * - Tạo 1 phiếu THU vào ví đích
   * - Cả 2 có cùng transfer_group_id
   * - KHÔNG ảnh hưởng DT (transfer_group_id != NULL → bị loại khỏi income summary)
   */
  async walletTransfer(dto: WalletTransferDto, createdBy?: string) {
    if (dto.from_wallet_id === dto.to_wallet_id) {
      throw new BadRequestException('Ví nguồn và ví đích phải khác nhau');
    }

    const [fromWallet, toWallet] = await Promise.all([
      this.walletRepo.findOne({ where: { id: dto.from_wallet_id, isActive: true } }),
      this.walletRepo.findOne({ where: { id: dto.to_wallet_id, isActive: true } }),
    ]);
    if (!fromWallet) throw new NotFoundException(`Ví nguồn ${dto.from_wallet_id} không tồn tại`);
    if (!toWallet) throw new NotFoundException(`Ví đích ${dto.to_wallet_id} không tồn tại`);

    // Tìm category CHUYEN_VI (transfer) — loai=CHI cho phiếu chi, loai=THU cho phiếu thu
    // Dùng category đặc biệt CHUYEN_VI_CHI / CHUYEN_VI_THU nếu có, else fallback
    const catChi = await this.catRepo.findOne({
      where: [{ code: 'CHUYEN_VI_CHI' }, { code: 'CHUYEN_VI' }],
    }) ?? await this.catRepo.findOne({ where: { loai: LoaiThuChi.CHI, isDefault: true } });

    const catThu = await this.catRepo.findOne({
      where: [{ code: 'CHUYEN_VI_THU' }, { code: 'CHUYEN_VI' }],
    }) ?? await this.catRepo.findOne({ where: { loai: LoaiThuChi.THU, isDefault: true } });

    if (!catChi || !catThu) {
      throw new BadRequestException('Chưa có category chuyển ví trong hệ thống. Liên hệ admin seed dữ liệu.');
    }

    const transferGroupId = uuidv4();
    const ngay = dto.ngay ?? new Date().toISOString().slice(0, 10);
    const moTa = dto.mo_ta ?? `Chuyển ví ${fromWallet.name} → ${toWallet.name}`;

    const phieuChi = this.thuChiRepo.create({
      ngay,
      loai: LoaiThuChi.CHI,
      categoryId: catChi.id,
      walletId: dto.from_wallet_id,
      soTien: String(dto.so_tien),
      mo_ta: moTa,
      transferGroupId,
      chiuThueOverride: null,
      createdBy: createdBy ?? null,
    });

    const phieuThu = this.thuChiRepo.create({
      ngay,
      loai: LoaiThuChi.THU,
      categoryId: catThu.id,
      walletId: dto.to_wallet_id,
      soTien: String(dto.so_tien),
      mo_ta: moTa,
      transferGroupId,
      chiuThueOverride: false, // transfer KHÔNG chịu thuế
      createdBy: createdBy ?? null,
    });

    const [saved1, saved2] = await this.thuChiRepo.save([phieuChi, phieuThu]);
    return { transfer_group_id: transferGroupId, phieu_chi: saved1, phieu_thu: saved2 };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // A6. Profit & Loss
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * P&L kỳ:
   *   DT chịu thuế (THU có chiu_thue=true, loại transfer)
   * - COGS (danh mục NGUYEN_VAT_LIEU, BAO_BI — chi phí nguyên vật liệu)
   * - OpEx (các chi phí vận hành còn lại trừ khấu hao)
   * - Khấu hao (KHAU_HAO_TSCD)
   * = Lợi nhuận thật
   */
  async profitLoss(q: ProfitLossQueryDto) {
    const { from, to } = resolvePeriod(q.period ?? 'this_month');
    const branchCond = q.branch_id ? 'AND t.branch_id = :bid' : '';
    const params: Record<string, unknown> = { from, to };
    if (q.branch_id) params['bid'] = q.branch_id;

    // DT chịu thuế
    const dtRow = await this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoin('t.category', 'c')
      .select('COALESCE(SUM(t.so_tien::bigint), 0)', 'total')
      .where(`t.loai = 'THU' AND t.ngay BETWEEN :from AND :to AND t.transfer_group_id IS NULL ${branchCond}`)
      .andWhere('COALESCE(t.chiu_thue_override, c.chiu_thue) = TRUE')
      .setParameters(params)
      .getRawOne<{ total: string }>();

    const doanhThuChiuThue = Number(dtRow?.total ?? 0);

    // Tổng chi — tách COGS / Khấu hao / OpEx
    const chiRows = await this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoin('t.category', 'c')
      .select(['c.code AS code', 'COALESCE(SUM(t.so_tien::bigint), 0) AS tong'])
      .where(`t.loai = 'CHI' AND t.ngay BETWEEN :from AND :to AND t.transfer_group_id IS NULL ${branchCond}`)
      .setParameters(params)
      .groupBy('c.code')
      .getRawMany<{ code: string; tong: string }>();

    const COGS_CODES = new Set(['NGUYEN_VAT_LIEU', 'BAO_BI', 'NVL_BAN_HANG']);
    const KHAU_HAO_CODE = 'KHAU_HAO_TSCD';

    let cogs = 0;
    let khauHao = 0;
    let opEx = 0;

    for (const r of chiRows) {
      const val = Number(r.tong);
      if (COGS_CODES.has(r.code)) cogs += val;
      else if (r.code === KHAU_HAO_CODE) khauHao += val;
      else opEx += val;
    }

    const loiNhuan = doanhThuChiuThue - cogs - opEx - khauHao;

    return {
      period: { from, to },
      doanh_thu_chiu_thue: doanhThuChiuThue,
      cogs,
      op_ex: opEx,
      khau_hao: khauHao,
      loi_nhuan: loiNhuan,
      margin_pct: doanhThuChiuThue > 0
        ? Math.round((loiNhuan / doanhThuChiuThue) * 10000) / 100
        : 0,
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // A7. Assets
  // ──────────────────────────────────────────────────────────────────────────

  async createAsset(dto: CreateAssetDto) {
    const asset = this.assetRepo.create({
      ten: dto.ten,
      nguyenGia: String(dto.nguyen_gia),
      ngayMua: dto.ngay_mua,
      soNamPhanBo: dto.so_nam_phan_bo,
      giaTriThanhLy: String(dto.gia_tri_thanh_ly ?? 0),
      trangThai: dto.trang_thai ?? AssetTrangThai.DANG_DUNG,
      branchId: dto.branch_id ?? null,
      ghi_chu: dto.ghi_chu ?? null,
    });
    return this.assetRepo.save(asset);
  }

  async listAssets(branchId?: string) {
    const where: Record<string, unknown> = {};
    if (branchId) where['branchId'] = branchId;
    return this.assetRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  // ──────────────────────────────────────────────────────────────────────────
  // A8. Cron — Khấu hao TSCĐ daily
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Cron daily tạo phiếu chi KHAU_HAO_TSCD cho mỗi TSCĐ đang dùng.
   * Số tiền = (nguyen_gia - gia_tri_thanh_ly) / (so_nam_phan_bo × 365)
   * Ngày tính: hôm nay.
   *
   * Nếu ngày hiện tại ≥ ngay_mua + so_nam_phan_bo năm → skip (đã hết khấu hao).
   */
  async runKhauHaoDaily(): Promise<{ processed: number; skipped: number }> {
    const catKhauHao = await this.catRepo.findOne({ where: { code: 'KHAU_HAO_TSCD' } });
    if (!catKhauHao) {
      this.logger.warn('Chưa có category KHAU_HAO_TSCD — skip cron khấu hao');
      return { processed: 0, skipped: 0 };
    }

    // Lấy ví mặc định cho chi phí (TIEN_MAT hoặc ví đầu tiên)
    const walletDefault = await this.walletRepo.findOne({
      where: [{ code: 'TIEN_MAT' }, { isActive: true }],
      order: { loai: 'ASC' },
    });
    if (!walletDefault) {
      this.logger.warn('Không tìm thấy ví mặc định cho khấu hao');
      return { processed: 0, skipped: 0 };
    }

    const assets = await this.assetRepo.find({
      where: { trangThai: AssetTrangThai.DANG_DUNG },
    });

    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    let processed = 0;
    let skipped = 0;

    for (const asset of assets) {
      const ngayMua = new Date(asset.ngayMua);
      const ngayHet = new Date(ngayMua);
      ngayHet.setFullYear(ngayHet.getFullYear() + asset.soNamPhanBo);

      if (today >= ngayHet) {
        skipped++;
        continue; // đã hết hạn khấu hao
      }

      // Kiểm tra đã tạo phiếu hôm nay chưa (tránh duplicate nếu cron chạy 2 lần)
      const existing = await this.thuChiRepo.findOne({
        where: {
          ngay: todayStr,
          categoryId: catKhauHao.id,
          createdBy: `cron:asset:${asset.id}`,
        },
      });
      if (existing) {
        skipped++;
        continue;
      }

      // Tính khấu hao ngày
      const khauHaoNgay = Math.ceil(
        (Number(asset.nguyenGia) - Number(asset.giaTriThanhLy)) / (asset.soNamPhanBo * 365),
      );

      if (khauHaoNgay <= 0) {
        skipped++;
        continue;
      }

      const phieu = this.thuChiRepo.create({
        ngay: todayStr,
        loai: LoaiThuChi.CHI,
        categoryId: catKhauHao.id,
        walletId: walletDefault.id,
        soTien: String(khauHaoNgay),
        mo_ta: `Khấu hao ngày: ${asset.ten}`,
        branchId: asset.branchId,
        // Dùng createdBy làm idempotency key
        createdBy: `cron:asset:${asset.id}`,
      });
      await this.thuChiRepo.save(phieu);
      processed++;
    }

    this.logger.log(`Khấu hao daily: processed=${processed}, skipped=${skipped}`);
    return { processed, skipped };
  }

  /** Lấy danh mục thu/chi (cho UI dropdown) */
  async listCategories(loai?: LoaiThuChi) {
    const where: Record<string, unknown> = { isActive: true };
    if (loai) where['loai'] = loai;
    return this.catRepo.find({ where, order: { sortOrder: 'ASC' } });
  }
}
