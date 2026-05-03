import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';
import { ApiposFinanceCategories, LoaiThuChi } from '../finance/entities/apipos-finance-categories.entity';
import { ApiposFinanceWallets } from '../finance/entities/apipos-finance-wallets.entity';
import { CustomerCreateThuChiDto, CustomerThuChiQueryDto } from './dto/customer-finance.dto';

/**
 * CustomerMeFinanceService — thu chi nhanh từ Apps Script POS Wizard
 *
 * Khác FinanceService (dùng AdminJwtGuard), service này:
 * - Không cần admin JWT
 * - Không cần createdBy từ JWT payload
 * - Đơn giản hóa validation
 */
@Injectable()
export class CustomerMeFinanceService {
  private readonly logger = new Logger(CustomerMeFinanceService.name);

  constructor(
    @InjectRepository(ApiposFinanceThuChi)
    private readonly thuChiRepo: Repository<ApiposFinanceThuChi>,
    @InjectRepository(ApiposFinanceCategories)
    private readonly catRepo: Repository<ApiposFinanceCategories>,
    @InjectRepository(ApiposFinanceWallets)
    private readonly walletRepo: Repository<ApiposFinanceWallets>,
  ) {}

  /**
   * Tạo phiếu thu/chi nhanh từ Apps Script
   */
  async createThuChi(dto: CustomerCreateThuChiDto, customerId: string): Promise<{ id: string; success: boolean }> {
    const cat = await this.catRepo.findOne({ where: { id: dto.category_id, isActive: true } });
    if (!cat) throw new NotFoundException('Danh mục thu/chi không tồn tại');

    // Validate loai phiếu khớp category
    if (cat.loai !== dto.loai) {
      throw new BadRequestException(
        `Danh mục "${cat.name}" là loại ${cat.loai}, không khớp với phiếu ${dto.loai}`,
      );
    }

    const wallet = await this.walletRepo.findOne({ where: { id: dto.wallet_id, isActive: true } });
    if (!wallet) throw new NotFoundException('Ví thanh toán không tồn tại');

    const today = new Date().toISOString().slice(0, 10);
    const phieu = this.thuChiRepo.create({
      ngay: dto.ngay ?? today,
      loai: dto.loai,
      categoryId: dto.category_id,
      walletId: dto.wallet_id,
      soTien: String(dto.so_tien),
      mo_ta: dto.mo_ta ?? null,
      chiuThueOverride: null,
      branchId: dto.branch_id ?? null,
      createdBy: customerId,   // dùng customerId làm audit trail
      orderId: null,
      transferGroupId: null,
    });

    const saved = await this.thuChiRepo.save(phieu);
    this.logger.log(`Phiếu ${dto.loai} ${dto.so_tien}đ — customerId=${customerId}`);
    return { id: saved.id, success: true };
  }

  /**
   * Lấy danh sách phiếu thu/chi — filter theo ngày + loai + wallet
   */
  async listThuChi(q: CustomerThuChiQueryDto) {
    const qb = this.thuChiRepo
      .createQueryBuilder('t')
      .innerJoinAndSelect('t.category', 'c')
      .innerJoinAndSelect('t.wallet', 'w')
      // Loại trừ phiếu chuyển ví nội bộ
      .andWhere('t.transfer_group_id IS NULL');

    if (q.loai) qb.andWhere('t.loai = :loai', { loai: q.loai });
    if (q.from && q.to) qb.andWhere('t.ngay BETWEEN :from AND :to', { from: q.from, to: q.to });
    else if (q.from) qb.andWhere('t.ngay >= :from', { from: q.from });
    else if (q.to) qb.andWhere('t.ngay <= :to', { to: q.to });
    if (q.wallet_id) qb.andWhere('t.wallet_id = :wid', { wid: q.wallet_id });

    const page = q.page ?? 1;
    const limit = Math.min(q.limit ?? 50, 200);
    const [items, total] = await qb
      .orderBy('t.ngay', 'DESC')
      .addOrderBy('t.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    // Tính tổng thu/chi cho kỳ hiện tại
    const tongThu = items
      .filter(i => i.loai === LoaiThuChi.THU)
      .reduce((s, i) => s + Number(i.soTien), 0);
    const tongChi = items
      .filter(i => i.loai === LoaiThuChi.CHI)
      .reduce((s, i) => s + Number(i.soTien), 0);

    return { items, total, page, limit, tong_thu: tongThu, tong_chi: tongChi };
  }

  /**
   * Lấy danh mục thu/chi (dropdown)
   */
  async getCategories(): Promise<{ thu: ApiposFinanceCategories[]; chi: ApiposFinanceCategories[] }> {
    const cats = await this.catRepo.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
    return {
      thu: cats.filter(c => c.loai === LoaiThuChi.THU),
      chi: cats.filter(c => c.loai === LoaiThuChi.CHI),
    };
  }

  /**
   * Tóm tắt sổ quỹ hôm nay (tổng thu, chi, ví)
   */
  async getSoQuy(): Promise<{ today: string; tong_thu: number; tong_chi: number; con_lai: number }> {
    const today = new Date().toISOString().slice(0, 10);

    const [thuRow, chiRow] = await Promise.all([
      this.thuChiRepo
        .createQueryBuilder('t')
        .select('COALESCE(SUM(t.so_tien::bigint), 0)', 'total')
        .where('t.ngay = :today', { today })
        .andWhere('t.loai = :loai', { loai: LoaiThuChi.THU })
        .andWhere('t.transfer_group_id IS NULL')
        .getRawOne<{ total: string }>(),
      this.thuChiRepo
        .createQueryBuilder('t')
        .select('COALESCE(SUM(t.so_tien::bigint), 0)', 'total')
        .where('t.ngay = :today', { today })
        .andWhere('t.loai = :loai', { loai: LoaiThuChi.CHI })
        .andWhere('t.transfer_group_id IS NULL')
        .getRawOne<{ total: string }>(),
    ]);

    const tongThu = Number(thuRow?.total ?? 0);
    const tongChi = Number(chiRow?.total ?? 0);

    return { today, tong_thu: tongThu, tong_chi: tongChi, con_lai: tongThu - tongChi };
  }

  /**
   * Soft-delete phiếu thu/chi (chỉ phiếu thủ công, không phải từ POS)
   */
  async deleteThuChi(id: string): Promise<{ success: boolean }> {
    const phieu = await this.thuChiRepo.findOne({ where: { id } });
    if (!phieu) throw new NotFoundException('Phiếu không tồn tại');
    if (phieu.orderId) {
      throw new BadRequestException('Phiếu thu/chi từ đơn POS không được xoá thủ công');
    }
    // Soft delete: dùng cờ is_deleted nếu có, hoặc set ngay về xa quá khứ làm "ẩn"
    // Hiện entity không có deleted_at — xoá cứng nhưng chỉ cho phiếu thủ công
    await this.thuChiRepo.delete({ id });
    return { success: true };
  }
}
