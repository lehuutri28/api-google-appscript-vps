import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import Decimal from 'decimal.js';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvNhapKho } from '../entities/apipos-inv-nhap-kho.entity';
import { ApiposInvXuatKho, XuatKhoLyDo } from '../entities/apipos-inv-xuat-kho.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { ApiposFinanceThuChi } from '../../finance/entities/apipos-finance-thuchi.entity';
import { LoaiThuChi } from '../../finance/entities/apipos-finance-categories.entity';
import { ApiposCostRecipeBtp } from '../entities/apipos-cost-recipe-btp.entity';
import { ImportNguyenLieuDto, ExportNguyenLieuDto, ProduceBtpDto, CreateNguyenLieuDto, CreateBtpDto } from './inventory.dto';

/** Snapshot dùng để trừ kho khi bán */
export interface OrderItemSnapshot {
  menuItemId: string;
  qty: number;
  options: {
    stockItemId?: string;  // BTP ID nếu có
  }[];
}

export interface DeductResult {
  success: boolean;
  deducted: { itemId: string; itemType: string; qty: number }[];
  errors: string[];
}

/** BOM (Bill of Material) — công thức nguyên liệu cho món */
export interface BomEntry {
  itemId: string;
  itemType: 'nguyen_lieu' | 'btp';
  soLuong: number;  // số lượng dùng cho 1 phần
}

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    @InjectRepository(ApiposInvNguyenLieu)
    private readonly nlRepo: Repository<ApiposInvNguyenLieu>,
    @InjectRepository(ApiposInvBtp)
    private readonly btpRepo: Repository<ApiposInvBtp>,
    @InjectRepository(ApiposInvNhapKho)
    private readonly nhapKhoRepo: Repository<ApiposInvNhapKho>,
    @InjectRepository(ApiposInvXuatKho)
    private readonly xuatKhoRepo: Repository<ApiposInvXuatKho>,
    @InjectRepository(ApiposInvLogKho)
    private readonly logKhoRepo: Repository<ApiposInvLogKho>,
    @InjectRepository(ApiposFinanceThuChi)
    private readonly thuChiRepo: Repository<ApiposFinanceThuChi>,
    @InjectRepository(ApiposCostRecipeBtp)
    private readonly recipeBtpRepo: Repository<ApiposCostRecipeBtp>,
    private readonly dataSource: DataSource,
  ) {}

  private genMaPhieu(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
  }

  // ─── Nguyên liệu ─────────────────────────────────────────────────────────

  /**
   * List gộp NL + BTP — dùng cho Apps Script Wizard (endpoint GET /pos/inventory)
   */
  async listAll(branchId?: string): Promise<{ nl: ApiposInvNguyenLieu[]; btp: ApiposInvBtp[]; total: number; low_stock_count: number; out_of_stock_count: number; total_value: number }> {
    const [nl, btp] = await Promise.all([
      this.nlRepo.find({ where: { isActive: true }, order: { ten: 'ASC' } }),
      this.btpRepo.find({ where: { isActive: true }, order: { ten: 'ASC' } }),
    ]);

    const allItems = [
      ...nl.map(i => ({ ...i, item_type: 'nguyen_lieu' })),
      ...btp.map(i => ({ ...i, item_type: 'btp' })),
    ];
    const total = allItems.length;
    const lowStockCount = allItems.filter(i => Number(i.tonKho) > 0 && Number(i.tonKho) <= Number(i.tonToiThieu)).length;
    const outOfStockCount = allItems.filter(i => Number(i.tonKho) <= 0).length;
    const totalValue = nl.reduce((sum, i) => sum + Number(i.tonKho) * Number(i.donGiaTb), 0);

    return { nl, btp, total, low_stock_count: lowStockCount, out_of_stock_count: outOfStockCount, total_value: totalValue };
  }

  /**
   * Danh sách NL theo chi nhánh — RBAC bảo vệ ở controller, staff POS KHÔNG được gọi
   */
  async listNguyenLieu(branchId?: string): Promise<ApiposInvNguyenLieu[]> {
    return this.nlRepo.find({ where: { isActive: true }, order: { ten: 'ASC' } });
  }

  /**
   * Tạo nguyên liệu mới — gọi từ Apps Script Wizard
   * Auto-generate code từ tên (slug-like).
   */
  async createNguyenLieu(dto: CreateNguyenLieuDto): Promise<ApiposInvNguyenLieu> {
    // Sinh code từ tên — loại dấu, viết hoa, replace space → underscore
    const baseCode = dto.ten
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/gi, 'd')
      .replace(/[^a-z0-9\s]/gi, '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_')
      .slice(0, 40);

    let code = baseCode;
    let suffix = 1;
    while (await this.nlRepo.findOneBy({ code })) {
      code = baseCode.slice(0, 37) + '_' + suffix++;
    }

    const nl = this.nlRepo.create({
      code,
      ten: dto.ten,
      don_vi: dto.don_vi,
      tonToiThieu: dto.nguong_canh_bao ?? 0,
      ghi_chu: dto.ghi_chu ?? null,
      isActive: true,
    });

    return this.nlRepo.save(nl);
  }

  /**
   * Tạo bán thành phẩm mới — gọi từ Apps Script Wizard
   */
  async createBtp(dto: CreateBtpDto): Promise<ApiposInvBtp> {
    const baseCode = dto.ten
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/gi, 'd')
      .replace(/[^a-z0-9\s]/gi, '')
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '_')
      .slice(0, 40);

    let code = 'BTP_' + baseCode;
    let suffix = 1;
    while (await this.btpRepo.findOneBy({ code })) {
      code = ('BTP_' + baseCode).slice(0, 37) + '_' + suffix++;
    }

    const btp = this.btpRepo.create({
      code,
      ten: dto.ten,
      don_vi: dto.don_vi ?? 'phan',
      tonToiThieu: dto.nguong_canh_bao ?? 0,
      isActive: true,
    });

    return this.btpRepo.save(btp);
  }

  /**
   * Nhập kho NL — tạo phiếu NK + tăng tồn + cập nhật đơn giá trung bình + ghi phiếu CHI finance
   */
  async importNguyenLieu(dto: ImportNguyenLieuDto): Promise<void> {
    const nl = await this.nlRepo.findOneBy({ id: dto.nguyenLieuId, isActive: true });
    if (!nl) throw new NotFoundException('Nguyên liệu không tồn tại');

    const tongTien = new Decimal(dto.soLuong).mul(dto.donGia).toDecimalPlaces(0);

    await this.dataSource.transaction(async (em) => {
      const tonTruoc = Number(nl.tonKho);
      const tonSau = new Decimal(tonTruoc).plus(dto.soLuong).toNumber();

      // Cập nhật đơn giá trung bình theo weighted average
      const tongTonCu = new Decimal(tonTruoc).mul(nl.donGiaTb);
      const tongTonMoi = new Decimal(dto.soLuong).mul(dto.donGia);
      const donGiaTbMoi = tonSau > 0
        ? tongTonCu.plus(tongTonMoi).div(tonSau).toDecimalPlaces(2).toNumber()
        : dto.donGia;

      await em.update(ApiposInvNguyenLieu, { id: dto.nguyenLieuId }, {
        tonKho: tonSau,
        donGiaTb: donGiaTbMoi,
      });

      // Tạo phiếu NK
      const maPhieu = this.genMaPhieu('NK');
      const nhapKho = em.create(ApiposInvNhapKho, {
        maPhieu,
        nguyenLieuId: dto.nguyenLieuId,
        ngay: new Date().toISOString().slice(0, 10),
        soLuong: dto.soLuong,
        donGia: dto.donGia,
        tongTien: tongTien.toString(),
        nhaCungCap: dto.nhaCungCap ?? null,
        branchId: dto.branchId ?? null,
        ghi_chu: dto.ghiChu ?? null,
      });
      const savedNhap = await em.save(ApiposInvNhapKho, nhapKho);

      // Ghi log kho
      await em.save(ApiposInvLogKho, {
        itemId: dto.nguyenLieuId,
        itemType: 'nguyen_lieu',
        hanh_dong: 'nhap',
        delta: dto.soLuong,
        tonTruoc,
        tonSau,
        refId: savedNhap.id,
        branchId: dto.branchId ?? null,
      } as ApiposInvLogKho);

      // Ghi phiếu CHI finance nếu có walletId
      if (dto.walletId) {
        const finCat = await em
          .getRepository('apipos_finance_categories')
          .createQueryBuilder('c')
          .where('c.code = :code', { code: 'NHAP_NL' })
          .getOne()
          .catch(() => null);

        if (finCat) {
          await em.save(ApiposFinanceThuChi, {
            ngay: new Date().toISOString().slice(0, 10),
            loai: LoaiThuChi.CHI,
            categoryId: (finCat as any).id,
            walletId: dto.walletId,
            mo_ta: `Nhập kho NL: ${nl.ten} × ${dto.soLuong} ${nl.don_vi}`,
            soTien: tongTien.toString(),
            chiuThueOverride: null,
            branchId: dto.branchId ?? null,
          } as ApiposFinanceThuChi);
        }
      }
    });

    this.logger.log(`Nhập kho NL "${nl.ten}" +${dto.soLuong} ${nl.don_vi}`);
  }

  /**
   * Xuất kho thủ công NL/BTP (hao hụt, kiểm kho, huỷ hỏng)
   */
  async exportNguyenLieu(dto: ExportNguyenLieuDto): Promise<void> {
    await this.dataSource.transaction(async (em) => {
      let tonTruoc: number;
      let tonSau: number;
      let tenItem: string;

      if (dto.itemType === 'nguyen_lieu') {
        const nl = await em.findOneBy(ApiposInvNguyenLieu, { id: dto.itemId });
        if (!nl) throw new NotFoundException('Nguyên liệu không tồn tại');
        tonTruoc = Number(nl.tonKho);
        tonSau = new Decimal(tonTruoc).minus(dto.soLuong).toNumber();
        tenItem = nl.ten;
        if (tonSau < 0) throw new BadRequestException(`NL "${nl.ten}" không đủ tồn kho`);
        await em.update(ApiposInvNguyenLieu, { id: dto.itemId }, { tonKho: tonSau });
      } else {
        const btp = await em.findOneBy(ApiposInvBtp, { id: dto.itemId });
        if (!btp) throw new NotFoundException('BTP không tồn tại');
        tonTruoc = Number(btp.tonKho);
        tonSau = new Decimal(tonTruoc).minus(dto.soLuong).toNumber();
        tenItem = btp.ten;
        if (tonSau < 0) throw new BadRequestException(`BTP "${btp.ten}" không đủ tồn kho`);
        await em.update(ApiposInvBtp, { id: dto.itemId }, { tonKho: tonSau });
      }

      const maPhieu = this.genMaPhieu('XK');
      await em.save(ApiposInvXuatKho, {
        maPhieu,
        itemId: dto.itemId,
        itemType: dto.itemType,
        ngay: new Date().toISOString().slice(0, 10),
        soLuong: dto.soLuong,
        ly_do: dto.lyDo ?? XuatKhoLyDo.HAO_HUT,
        orderId: null,
        branchId: dto.branchId ?? null,
        ghi_chu: dto.ghiChu ?? null,
      } as ApiposInvXuatKho);

      await em.save(ApiposInvLogKho, {
        itemId: dto.itemId,
        itemType: dto.itemType,
        hanh_dong: 'xuat',
        delta: -dto.soLuong,
        tonTruoc,
        tonSau,
        refId: null,
        branchId: dto.branchId ?? null,
      } as ApiposInvLogKho);
    });
  }

  // ─── BTP ─────────────────────────────────────────────────────────────────

  async listBTP(branchId?: string): Promise<ApiposInvBtp[]> {
    return this.btpRepo.find({ where: { isActive: true }, order: { ten: 'ASC' } });
  }

  /**
   * Sản xuất BTP từ NL theo công thức (apipos_cost_recipe_btp).
   *
   * Flow:
   *  1. Đọc BOM từ bảng apipos_cost_recipe_btp theo btpId
   *  2. Kiểm tra từng NL/BTP con có đủ tồn không
   *  3. Trừ NL theo quantity × so_luong_per_unit_btp
   *  4. Tăng tồn BTP đầu ra
   *  5. Ghi log kho cho mỗi lần xuất NL + nhập BTP
   *  Toàn bộ wrap trong 1 transaction → rollback nếu thiếu NL
   */
  async produceBTP(btpId: string, dto: ProduceBtpDto): Promise<void> {
    const btp = await this.btpRepo.findOneBy({ id: btpId, isActive: true });
    if (!btp) throw new NotFoundException('BTP không tồn tại');

    // Đọc công thức từ bảng cost_recipe_btp
    const bom = await this.recipeBtpRepo.find({ where: { btpId } });

    await this.dataSource.transaction(async (em) => {
      // Trừ NL/BTP con theo công thức
      for (const entry of bom) {
        // Tổng số lượng cần = so_luong_per_unit × số mẻ sản xuất
        const qtyNeeded = new Decimal(entry.so_luong).mul(dto.soLuong).toNumber();

        if (entry.loai === 'NL') {
          // Trừ nguyên liệu
          const nl = await em.findOneBy(ApiposInvNguyenLieu, { id: entry.ingredientId });
          if (!nl) throw new NotFoundException(`Nguyên liệu ${entry.ingredientId} không tồn tại trong công thức BTP`);

          const tonTruoc = Number(nl.tonKho);
          const tonMoi = new Decimal(tonTruoc).minus(qtyNeeded).toNumber();
          if (tonMoi < 0) {
            throw new BadRequestException(
              `NL "${nl.ten}" không đủ tồn kho để sản xuất BTP. Cần ${qtyNeeded} ${entry.don_vi}, hiện có ${tonTruoc} ${nl.don_vi}`,
            );
          }

          await em.update(ApiposInvNguyenLieu, { id: entry.ingredientId }, { tonKho: tonMoi });
          await em.save(ApiposInvLogKho, {
            itemId: entry.ingredientId,
            itemType: 'nguyen_lieu',
            hanh_dong: 'xuat',
            delta: -qtyNeeded,
            tonTruoc,
            tonSau: tonMoi,
            refId: null,
            branchId: dto.branchId ?? null,
          } as ApiposInvLogKho);

        } else if (entry.loai === 'BTP') {
          // Trừ BTP con (nested)
          const btpCon = await em.findOneBy(ApiposInvBtp, { id: entry.ingredientId });
          if (!btpCon) throw new NotFoundException(`BTP con ${entry.ingredientId} không tồn tại trong công thức`);

          const tonTruoc = Number(btpCon.tonKho);
          const tonMoi = new Decimal(tonTruoc).minus(qtyNeeded).toNumber();
          if (tonMoi < 0) {
            throw new BadRequestException(
              `BTP "${btpCon.ten}" không đủ tồn kho để sản xuất. Cần ${qtyNeeded} ${entry.don_vi}, hiện có ${tonTruoc} ${btpCon.don_vi}`,
            );
          }

          await em.update(ApiposInvBtp, { id: entry.ingredientId }, { tonKho: tonMoi });
          await em.save(ApiposInvLogKho, {
            itemId: entry.ingredientId,
            itemType: 'btp',
            hanh_dong: 'xuat',
            delta: -qtyNeeded,
            tonTruoc,
            tonSau: tonMoi,
            refId: null,
            branchId: dto.branchId ?? null,
          } as ApiposInvLogKho);
        }
      }

      // Tăng tồn BTP đầu ra
      const tonBtpTruoc = Number(btp.tonKho);
      const tonBtpSau = new Decimal(tonBtpTruoc).plus(dto.soLuong).toNumber();
      await em.update(ApiposInvBtp, { id: btpId }, { tonKho: tonBtpSau });

      await em.save(ApiposInvLogKho, {
        itemId: btpId,
        itemType: 'btp',
        hanh_dong: 'nhap',
        delta: dto.soLuong,
        tonTruoc: tonBtpTruoc,
        tonSau: tonBtpSau,
        refId: null,
        branchId: dto.branchId ?? null,
      } as ApiposInvLogKho);
    });

    this.logger.log(`Sản xuất BTP "${btp.ten}" +${dto.soLuong} ${btp.don_vi} (BOM ${bom.length} thành phần)`);
  }

  // ─── Trừ kho khi bán (gọi từ OrderService) ──────────────────────────────

  /**
   * Trừ kho BTP topping khi bán hàng — dùng trong OrderService
   * NOTE: Logic trừ NL theo BOM công thức món thuộc CostService của Opus
   */
  async deductStockForOrder(
    orderId: string,
    items: OrderItemSnapshot[],
    branchId?: string,
  ): Promise<DeductResult> {
    const result: DeductResult = { success: true, deducted: [], errors: [] };

    await this.dataSource.transaction(async (em) => {
      for (const item of items) {
        for (const opt of item.options) {
          if (!opt.stockItemId) continue;

          const btp = await em.findOneBy(ApiposInvBtp, { id: opt.stockItemId });
          if (!btp) continue;

          const tonMoi = new Decimal(Number(btp.tonKho)).minus(item.qty).toNumber();
          if (tonMoi < 0) {
            result.errors.push(`BTP "${btp.ten}" không đủ tồn kho`);
            result.success = false;
            throw new BadRequestException(`BTP "${btp.ten}" không đủ tồn kho`);
          }

          await em.update(ApiposInvBtp, { id: opt.stockItemId }, { tonKho: tonMoi });
          result.deducted.push({ itemId: opt.stockItemId, itemType: 'btp', qty: item.qty });
        }
      }
    });

    return result;
  }

  // ─── Cảnh báo tồn thấp ───────────────────────────────────────────────────

  async getLowStockAlerts(branchId?: string): Promise<{
    nguyenLieu: ApiposInvNguyenLieu[];
    btp: ApiposInvBtp[];
  }> {
    // NL: ton_kho <= ton_toi_thieu
    const nlLow = await this.nlRepo
      .createQueryBuilder('nl')
      .where('nl.is_active = true')
      .andWhere('nl.ton_kho <= nl.ton_toi_thieu')
      .getMany();

    const btpLow = await this.btpRepo
      .createQueryBuilder('btp')
      .where('btp.is_active = true')
      .andWhere('btp.ton_kho <= btp.ton_toi_thieu')
      .getMany();

    return { nguyenLieu: nlLow, btp: btpLow };
  }

  // ─── Lịch sử tồn kho ─────────────────────────────────────────────────────

  async getStockLog(itemId: string, days: number): Promise<ApiposInvLogKho[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    return this.logKhoRepo
      .createQueryBuilder('l')
      .where('l.item_id = :itemId', { itemId })
      .andWhere('l.created_at >= :since', { since })
      .orderBy('l.created_at', 'DESC')
      .take(200)
      .getMany();
  }
}
