import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike } from 'typeorm';
import Decimal from 'decimal.js';
import { ApiposPosCustomers, HangVip } from '../entities/apipos-pos-customers.entity';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';
import {
  CreateCustomerDto,
  UpdateCustomerDto,
  CustomerFilterDto,
  RedeemPointsDto,
} from './customer.dto';

/**
 * Quy tắc hạng VIP:
 * - Thường:     0 - 499.999đ tổng chi tiêu
 * - Bạc:        500.000đ - 1.999.999đ
 * - Vàng:       2.000.000đ - 9.999.999đ
 * - Kim Cương:  >= 10.000.000đ
 *
 * Quy đổi điểm:
 * - Tích: 10.000đ = 1 điểm
 * - Đổi:  100 điểm = 20.000đ giảm giá
 */
const RANK_THRESHOLDS = [
  { hang: 'Kim Cương', min: 10_000_000 },
  { hang: 'Vàng',      min: 2_000_000 },
  { hang: 'Bạc',       min: 500_000 },
  { hang: 'Thường',    min: 0 },
];

/** Map tổng chi tiêu (đồng) → HangVip enum */
function calcHangVip(totalSpent: number): HangVip {
  if (totalSpent >= 10_000_000) return HangVip.KIM_CUONG;
  if (totalSpent >= 2_000_000)  return HangVip.VANG;
  if (totalSpent >= 500_000)    return HangVip.BAC;
  return HangVip.THUONG;
}

const DIEM_TICH_RATE = 10_000;   // 10.000đ = 1 điểm
const DIEM_DOI_RATE  = 100;      // 100 điểm = 20.000đ
const DIEM_DOI_VALUE = 20_000;   // giá trị đổi

@Injectable()
export class PosCustomerService {
  private readonly logger = new Logger(PosCustomerService.name);

  constructor(
    @InjectRepository(ApiposPosCustomers)
    private readonly customerRepo: Repository<ApiposPosCustomers>,
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
  ) {}

  private getHang(tongChiTieu: number): string {
    for (const tier of RANK_THRESHOLDS) {
      if (tongChiTieu >= tier.min) return tier.hang;
    }
    return 'Thường';
  }

  // ─── CRUD ─────────────────────────────────────────────────────────────────

  async listCustomers(filter: CustomerFilterDto): Promise<{
    data: (ApiposPosCustomers & { hang: string })[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = filter.page ?? 1;
    const limit = Math.min(filter.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const qb = this.customerRepo
      .createQueryBuilder('c')
      .orderBy('c.tong_chi_tieu', 'DESC')
      .skip(skip)
      .take(limit);

    if (filter.search) {
      qb.andWhere('(c.ten ILIKE :s OR c.phone ILIKE :s)', { s: `%${filter.search}%` });
    }

    const [rows, total] = await qb.getManyAndCount();
    const data = rows.map((c) => ({ ...c, hang: this.getHang(parseInt(c.tongChiTieu, 10)) }));
    return { data, total, page, limit };
  }

  async getCustomerDetail(id: string): Promise<{
    customer: ApiposPosCustomers;
    hang: string;
    giaTriDoiDiem: number;
    recentOrders: ApiposPosOrders[];
  }> {
    const customer = await this.customerRepo.findOneBy({ id });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');

    const recentOrders = await this.orderRepo.find({
      where: { customerId: id },
      order: { createdAt: 'DESC' },
      take: 10,
    });

    const hang = this.getHang(parseInt(customer.tongChiTieu, 10));
    const giaTriDoiDiem = Math.floor(customer.diemVip / DIEM_DOI_RATE) * DIEM_DOI_VALUE;

    return { customer, hang, giaTriDoiDiem, recentOrders };
  }

  /**
   * Tìm khách theo SĐT — dùng tại POS khi nhập SĐT để tích điểm.
   * Trả về NotFoundException nếu không tìm thấy (caller xử lý null).
   */
  async lookupByPhone(sdt: string): Promise<ApiposPosCustomers & { hang: string; giaTriDoiDiem: number }> {
    if (!sdt) throw new BadRequestException('SĐT không được để trống');
    const customer = await this.customerRepo.findOneBy({ phone: sdt });
    if (!customer) throw new NotFoundException(`Không tìm thấy khách với SĐT ${sdt}`);
    const hang = this.getHang(parseInt(customer.tongChiTieu, 10));
    const giaTriDoiDiem = Math.floor(customer.diemVip / DIEM_DOI_RATE) * DIEM_DOI_VALUE;
    return { ...customer, hang, giaTriDoiDiem };
  }

  async createCustomer(dto: CreateCustomerDto): Promise<ApiposPosCustomers> {
    if (dto.phone) {
      const existing = await this.customerRepo.findOneBy({ phone: dto.phone });
      if (existing) throw new BadRequestException(`SĐT ${dto.phone} đã tồn tại trong hệ thống`);
    }

    return this.customerRepo.save(
      this.customerRepo.create({
        ten: dto.ten,
        phone: dto.phone ?? null,
        ghiChu: dto.ghiChu ?? null,
        diemVip: 0,
        tongDon: 0,
        tongChiTieu: '0',
      }),
    );
  }

  async updateCustomer(id: string, dto: UpdateCustomerDto): Promise<ApiposPosCustomers> {
    const customer = await this.customerRepo.findOneBy({ id });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');

    Object.assign(customer, {
      ten: dto.ten,
      phone: dto.phone ?? customer.phone,
      ghiChu: dto.ghiChu ?? customer.ghiChu,
    });

    return this.customerRepo.save(customer);
  }

  // ─── Điểm VIP ─────────────────────────────────────────────────────────────

  /**
   * Tích điểm sau khi bán — 10.000đ = 1 điểm.
   * Tự động cộng total_spent + điểm VIP + kiểm tra/nâng hạng.
   * Thường gọi từ OrderService sau khi tạo đơn thành công.
   */
  async addPoints(customerId: string, orderTotal: number): Promise<void> {
    const diemThem = Math.floor(orderTotal / DIEM_TICH_RATE);
    if (diemThem <= 0) return;

    await this.customerRepo
      .createQueryBuilder()
      .update(ApiposPosCustomers)
      .set({
        diemVip:     () => `diem_vip + ${diemThem}`,
        points:      () => `points + ${diemThem}`,
        tongDon:     () => 'tong_don + 1',
        tongChiTieu: () => `tong_chi_tieu + ${orderTotal}`,
        totalSpent:  () => `total_spent + ${orderTotal}`,
      })
      .where('id = :id', { id: customerId })
      .execute();

    this.logger.debug(`KH ${customerId} +${diemThem} điểm (đơn ${orderTotal.toLocaleString('vi-VN')}đ)`);

    // Tự động kiểm tra + nâng hạng VIP sau khi cộng điểm
    await this.checkAndUpgradeRank(customerId);
  }

  /**
   * Đổi điểm lấy tiền giảm — 100 điểm = 20.000đ.
   * Trả về số tiền giảm (đồng) để OrderService áp vào đơn.
   */
  async redeemPoints(customerId: string, dto: RedeemPointsDto): Promise<{ soTienGiam: number }> {
    const customer = await this.customerRepo.findOneBy({ id: customerId });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');

    if (customer.diemVip < dto.points) {
      throw new BadRequestException(
        `Không đủ điểm. Hiện có ${customer.diemVip} điểm, cần ${dto.points} điểm`,
      );
    }

    // Điểm phải là bội số của DIEM_DOI_RATE
    if (dto.points % DIEM_DOI_RATE !== 0) {
      throw new BadRequestException(`Chỉ đổi theo bội số ${DIEM_DOI_RATE} điểm`);
    }

    const soTienGiam = (dto.points / DIEM_DOI_RATE) * DIEM_DOI_VALUE;
    await this.customerRepo.decrement({ id: customerId }, 'diemVip', dto.points);

    return { soTienGiam };
  }

  /**
   * Kiểm tra + tự động nâng hạng VIP dựa trên total_spent.
   * Ghi DB nếu hạng thay đổi. Trả về { from, to }.
   */
  async checkAndUpgradeRank(customerId: string): Promise<{ from: HangVip; to: HangVip }> {
    const customer = await this.customerRepo.findOneBy({ id: customerId });
    if (!customer) throw new NotFoundException('Khách hàng không tồn tại');

    const total = parseInt(customer.totalSpent ?? '0', 10);
    const hangMoi = calcHangVip(total);
    const hangCu = customer.hangVip;

    if (hangMoi !== hangCu) {
      // Hạng thay đổi → ghi DB
      await this.customerRepo.update({ id: customerId }, { hangVip: hangMoi });
      this.logger.log(`KH ${customer.ten} nâng hạng: ${hangCu} → ${hangMoi} (total_spent=${total})`);
      return { from: hangCu, to: hangMoi };
    }

    return { from: hangCu, to: hangCu };
  }

  // ─── AI Insights ──────────────────────────────────────────────────────────

  /**
   * Khách không mua trong N ngày
   */
  async getInactiveCustomers(days: number): Promise<ApiposPosCustomers[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    // Lấy customer_id có đơn gần nhất trước since
    const activeIds = await this.orderRepo
      .createQueryBuilder('o')
      .select('DISTINCT o.customer_id', 'customerId')
      .where('o.customer_id IS NOT NULL')
      .andWhere('o.created_at >= :since', { since })
      .getRawMany();

    const activeSet = new Set(activeIds.map((r) => r.customerId));

    const allCustomers = await this.customerRepo.find({ where: {} });
    return allCustomers.filter((c) => !activeSet.has(c.id) && c.tongDon > 0);
  }

  /**
   * Khách có sinh nhật trong tháng — query theo EXTRACT(MONTH FROM birthday).
   * Sắp xếp theo ngày sinh trong tháng để nhân viên nhắc theo thứ tự.
   */
  async getBirthdayCustomers(month: number): Promise<ApiposPosCustomers[]> {
    return this.customerRepo
      .createQueryBuilder('c')
      .where('c.birthday IS NOT NULL')
      .andWhere('EXTRACT(MONTH FROM c.birthday) = :month', { month })
      .orderBy('EXTRACT(DAY FROM c.birthday)', 'ASC')
      .getMany();
  }

  /**
   * Khách sắp đủ điều kiện lên hạng (còn 80-100% threshold)
   */
  async getNearUpgrade(): Promise<(ApiposPosCustomers & { hang: string; conLai: number })[]> {
    const customers = await this.customerRepo
      .createQueryBuilder('c')
      .orderBy('c.tong_chi_tieu', 'DESC')
      .take(50)
      .getMany();

    return customers
      .map((c) => {
        const tong = parseInt(c.tongChiTieu, 10);
        const hangHienTai = this.getHang(tong);

        // Tìm threshold tiếp theo
        const idx = RANK_THRESHOLDS.findIndex((t) => t.hang === hangHienTai);
        if (idx <= 0) return null; // Kim Cương — không có hạng tiếp theo

        const nextThreshold = RANK_THRESHOLDS[idx - 1];
        const conLai = nextThreshold.min - tong;
        const progress = tong / nextThreshold.min;

        // Chỉ hiện nếu đã đạt 80%+ threshold hạng tiếp
        if (progress >= 0.8) {
          return { ...c, hang: hangHienTai, conLai };
        }
        return null;
      })
      .filter(Boolean) as (ApiposPosCustomers & { hang: string; conLai: number })[];
  }
}
