import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Decimal from 'decimal.js';

import { ApiposTaxConfig } from './entities/apipos-tax-config.entity';
import { ApiposTaxThresholds } from './entities/apipos-tax-thresholds.entity';
import { ApiposTaxIndustryGroups } from './entities/apipos-tax-industry-groups.entity';
import {
  ApiposTaxCalcHistory,
  TaxCalcMethod,
} from './entities/apipos-tax-calc-history.entity';
import { D, toBigInt, fmtVND, maxZero } from '../../common/helpers/decimal.helper';
import {
  IndustryCode,
  Khoang,
  ProjectionDto,
} from './dto/tax.dto';

/**
 * TaxService — Engine tính thuế hộ kinh doanh theo:
 *  • NĐ 141/2026/NĐ-CP (hiệu lực 1/1/2026, ngưỡng miễn 1 tỷ)
 *  • TT 40/2021/TT-BTC (5 nhóm ngành, tỷ lệ VAT/TNCN)
 *
 * Quy tắc bất biến (KHÔNG hardcode):
 *   - Mốc thuế đọc từ apipos_tax_config (MOC_1..MOC_4)
 *   - Tỷ lệ VAT/TNCN đọc từ apipos_tax_industry_groups
 *   - Mọi phép tính tiền dùng decimal.js, output là bigint (đồng)
 *   - Cache config in-memory 24h (Sprint 2 chưa cần Redis)
 */
@Injectable()
export class TaxService implements OnModuleInit {
  private readonly logger = new Logger(TaxService.name);

  // ===== Cache =====
  private cacheConfig: Map<string, string> | null = null;
  private cacheThresholds: ApiposTaxThresholds[] | null = null;
  private cacheIndustryGroups: ApiposTaxIndustryGroups[] | null = null;
  private cacheLoadedAt = 0;
  private readonly CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 1 ngày

  constructor(
    @InjectRepository(ApiposTaxConfig)
    private readonly configRepo: Repository<ApiposTaxConfig>,
    @InjectRepository(ApiposTaxThresholds)
    private readonly thresholdsRepo: Repository<ApiposTaxThresholds>,
    @InjectRepository(ApiposTaxIndustryGroups)
    private readonly industryRepo: Repository<ApiposTaxIndustryGroups>,
    @InjectRepository(ApiposTaxCalcHistory)
    private readonly historyRepo: Repository<ApiposTaxCalcHistory>,
  ) {}

  async onModuleInit(): Promise<void> {
    // Warm cache khi boot — không block nếu DB lỗi
    try {
      await this.loadCache();
    } catch (e) {
      this.logger.warn(`Bỏ qua warm cache: ${(e as Error).message}`);
    }
  }

  // =======================================================================
  // CACHE LAYER
  // =======================================================================

  private isCacheValid(): boolean {
    return (
      this.cacheConfig !== null &&
      this.cacheThresholds !== null &&
      this.cacheIndustryGroups !== null &&
      Date.now() - this.cacheLoadedAt < this.CACHE_TTL_MS
    );
  }

  /** Tải config + thresholds + industry groups từ DB vào cache */
  private async loadCache(): Promise<void> {
    const [configs, thresholds, industries] = await Promise.all([
      this.configRepo.find(),
      this.thresholdsRepo.find({ where: { isActive: true }, order: { mocId: 'ASC' } }),
      this.industryRepo.find({ where: { isActive: true } }),
    ]);

    this.cacheConfig = new Map(configs.map((c) => [c.key, c.value]));
    this.cacheThresholds = thresholds;
    this.cacheIndustryGroups = industries;
    this.cacheLoadedAt = Date.now();

    this.logger.log(
      `Cache loaded: ${configs.length} configs, ${thresholds.length} thresholds, ${industries.length} industries`,
    );
  }

  /** Force reload (gọi sau khi update config qua admin UI) */
  async invalidateCache(): Promise<void> {
    this.cacheConfig = null;
    this.cacheThresholds = null;
    this.cacheIndustryGroups = null;
    this.cacheLoadedAt = 0;
  }

  private async ensureCache(): Promise<void> {
    if (!this.isCacheValid()) await this.loadCache();
  }

  // =======================================================================
  // PUBLIC GETTERS — config
  // =======================================================================

  async getTaxConfig(): Promise<{
    MOC_1: bigint;
    MOC_2: bigint;
    MOC_3: bigint;
    MOC_4: bigint;
    VAT_RATE: number;
    TNCN_PCT_REV: number;
    TNCN_PCT_PROFIT: number;
    NGUONG_CANH_BAO_PCT: number;
  }> {
    await this.ensureCache();
    const c = this.cacheConfig!;
    const get = (k: string): string => {
      const v = c.get(k);
      if (v === undefined) {
        throw new NotFoundException(`Thiếu config thuế: ${k} (chạy seed lại)`);
      }
      return v;
    };
    return {
      MOC_1: BigInt(get('MOC_1')),
      MOC_2: BigInt(get('MOC_2')),
      MOC_3: BigInt(get('MOC_3')),
      MOC_4: BigInt(get('MOC_4')),
      VAT_RATE: Number(get('VAT_RATE')),
      TNCN_PCT_REV: Number(get('TNCN_PCT_REV')),
      TNCN_PCT_PROFIT: Number(get('TNCN_PCT_PROFIT')),
      NGUONG_CANH_BAO_PCT: Number(get('NGUONG_CANH_BAO_PCT')),
    };
  }

  async getThresholds(): Promise<ApiposTaxThresholds[]> {
    await this.ensureCache();
    return this.cacheThresholds!;
  }

  async getIndustryGroups(): Promise<ApiposTaxIndustryGroups[]> {
    await this.ensureCache();
    return this.cacheIndustryGroups!;
  }

  /** Lấy industry group theo code, throw nếu không tồn tại hoặc inactive */
  private async getIndustry(code: IndustryCode): Promise<ApiposTaxIndustryGroups> {
    const groups = await this.getIndustryGroups();
    const found = groups.find((g) => g.code === code);
    if (!found) {
      throw new BadRequestException(`Nhóm ngành '${code}' không tồn tại trong TT 40`);
    }
    return found;
  }

  // =======================================================================
  // CLASSIFY THRESHOLD
  // =======================================================================

  /**
   * Phân loại Mốc theo doanh thu chịu thuế năm.
   *
   * Biên cẩn thận (Letri chốt):
   *   - DT = 999.999.999      → Mốc 1 (max=999.999.999)
   *   - DT = 1.000.000.000    → Mốc 2 (min=1.000.000.000)
   *   - DT = 3.000.000.000    → Mốc 2 (max=3.000.000.000)
   *   - DT = 3.000.000.001    → Mốc 3 (min=3.000.000.001)
   *   - DT = 50.000.000.000   → Mốc 3 (max=50.000.000.000)
   *   - DT = 50.000.000.001   → Mốc 4
   */
  async classifyThreshold(
    taxableRevenue: number | bigint,
  ): Promise<ApiposTaxThresholds> {
    const dt = typeof taxableRevenue === 'bigint' ? taxableRevenue : BigInt(Math.trunc(taxableRevenue));
    if (dt < 0n) {
      throw new BadRequestException('Doanh thu không thể âm');
    }
    const thresholds = await this.getThresholds();
    const found = thresholds.find(
      (t) => dt >= BigInt(t.nguongMin) && dt <= BigInt(t.nguongMax),
    );
    if (!found) {
      // DT vượt mốc 4 max (999 tỷ) — vẫn coi là Mốc 4
      const moc4 = thresholds.find((t) => t.mocId === 4);
      if (moc4) return moc4;
      throw new NotFoundException('Không tìm thấy mốc thuế phù hợp');
    }
    return found;
  }

  // =======================================================================
  // CALCULATE — CÁCH 1 (% DOANH THU)
  // =======================================================================

  /**
   * Cách 1 — Khoán theo % doanh thu (TT 40).
   *
   * Công thức:
   *   VAT  = DT × VAT_RATE_nhóm                    (từ đồng đầu tiên)
   *   TNCN = MAX(0, DT - MOC_1) × TNCN_REV_nhóm    (chỉ phần vượt 1 tỷ)
   *   Tổng = VAT + TNCN
   *
   * Lưu ý:
   *   - DT ≤ MOC_1 (< 1 tỷ): VAT = 0, TNCN = 0 (NĐ 141 miễn)
   *   - F&B (Nhóm III): VAT 3% + TNCN 1.5%
   */
  async calculateByRevenue(
    taxableRevenue: number,
    industryCode: IndustryCode,
  ): Promise<{
    vat: bigint;
    tncn: bigint;
    total: bigint;
    formula: string;
    industry: IndustryCode;
    vatRate: number;
    tncnRate: number;
  }> {
    if (taxableRevenue < 0) {
      throw new BadRequestException('Doanh thu không thể âm');
    }

    const cfg = await this.getTaxConfig();
    const industry = await this.getIndustry(industryCode);

    const dt = D(taxableRevenue);
    const moc1 = D(cfg.MOC_1);
    const vatRate = D(industry.vatRate);
    const tncnRate = D(industry.tncnRate);

    // Mốc 1 → miễn hoàn toàn
    if (dt.lessThanOrEqualTo(moc1)) {
      return {
        vat: 0n,
        tncn: 0n,
        total: 0n,
        formula: `DT ${fmtVND(dt)} ≤ MOC_1 ${fmtVND(moc1)} → MIỄN THUẾ (NĐ 141)`,
        industry: industryCode,
        vatRate: industry.vatRate,
        tncnRate: industry.tncnRate,
      };
    }

    const vatDec = dt.times(vatRate);
    const partOver = maxZero(dt.minus(moc1));
    const tncnDec = partOver.times(tncnRate);

    const vat = toBigInt(vatDec);
    const tncn = toBigInt(tncnDec);
    const total = vat + tncn;

    const formula =
      `VAT = ${fmtVND(dt)} × ${(industry.vatRate * 100).toFixed(2)}% = ${fmtVND(vat)}; ` +
      `TNCN = (${fmtVND(dt)} - ${fmtVND(moc1)}) × ${(industry.tncnRate * 100).toFixed(2)}% = ${fmtVND(tncn)}`;

    return {
      vat,
      tncn,
      total,
      formula,
      industry: industryCode,
      vatRate: industry.vatRate,
      tncnRate: industry.tncnRate,
    };
  }

  // =======================================================================
  // CALCULATE — CÁCH 2 (% LỢI NHUẬN)
  // =======================================================================

  /**
   * Cách 2 — Kê khai theo lợi nhuận (Mốc 3+4 BẮT BUỘC).
   *
   * Công thức:
   *   VAT  = DT × VAT_RATE_nhóm        (vẫn theo % doanh thu)
   *   TNCN = MAX(0, profit) × TNCN_PCT_PROFIT (20%)
   *
   * Yêu cầu: phải có sổ sách kế toán đầy đủ.
   */
  async calculateByProfit(
    taxableRevenue: number,
    profit: number,
    industryCode: IndustryCode,
  ): Promise<{
    vat: bigint;
    tncn: bigint;
    total: bigint;
    formula: string;
    industry: IndustryCode;
  }> {
    if (taxableRevenue < 0) {
      throw new BadRequestException('Doanh thu không thể âm');
    }

    const cfg = await this.getTaxConfig();
    const industry = await this.getIndustry(industryCode);

    const dt = D(taxableRevenue);
    const ln = D(profit);
    const vatRate = D(industry.vatRate);
    const tncnPctProfit = D(cfg.TNCN_PCT_PROFIT);

    const vatDec = dt.times(vatRate);
    const tncnDec = maxZero(ln).times(tncnPctProfit);

    const vat = toBigInt(vatDec);
    const tncn = toBigInt(tncnDec);
    const total = vat + tncn;

    const formula =
      `VAT = ${fmtVND(dt)} × ${(industry.vatRate * 100).toFixed(2)}% = ${fmtVND(vat)}; ` +
      `TNCN = MAX(0, ${fmtVND(ln)}) × ${(cfg.TNCN_PCT_PROFIT * 100).toFixed(0)}% = ${fmtVND(tncn)}`;

    return { vat, tncn, total, formula, industry: industryCode };
  }

  // =======================================================================
  // RECOMMEND METHOD
  // =======================================================================

  /**
   * So sánh Cách 1 vs Cách 2, đề xuất cách lợi hơn (số thuế thấp hơn).
   *
   * Lưu ý nghiệp vụ:
   *   - Mốc 3+4: BẮT BUỘC Cách 2 — recommend chỉ để khách thấy chênh lệch
   *   - Mốc 2: được chọn — recommend cách thấp hơn
   */
  async recommendMethod(
    taxableRevenue: number,
    profit: number,
    industryCode: IndustryCode,
  ): Promise<{
    method: 'doanh_thu' | 'loi_nhuan';
    saving: bigint;
    reason: string;
    cach1: { vat: bigint; tncn: bigint; total: bigint };
    cach2: { vat: bigint; tncn: bigint; total: bigint };
    bat_buoc_cach_2: boolean;
  }> {
    const c1 = await this.calculateByRevenue(taxableRevenue, industryCode);
    const c2 = await this.calculateByProfit(taxableRevenue, profit, industryCode);

    const moc = await this.classifyThreshold(taxableRevenue);
    const batBuocCach2 = moc.mocId >= 3;

    let method: 'doanh_thu' | 'loi_nhuan';
    let saving: bigint;
    let reason: string;

    if (batBuocCach2) {
      method = 'loi_nhuan';
      saving = c1.total > c2.total ? c1.total - c2.total : 0n;
      reason = `Mốc ${moc.mocId} (${moc.ten}): BẮT BUỘC Cách 2 (lợi nhuận) theo TT 40. Cần sổ sách kế toán đầy đủ.`;
    } else if (c1.total <= c2.total) {
      method = 'doanh_thu';
      saving = c2.total - c1.total;
      reason = `Cách 1 (% doanh thu) thấp hơn ${fmtVND(saving)}. Không cần sổ sách.`;
    } else {
      method = 'loi_nhuan';
      saving = c1.total - c2.total;
      reason = `Cách 2 (% lợi nhuận) thấp hơn ${fmtVND(saving)}. Cần sổ sách kế toán.`;
    }

    return {
      method,
      saving,
      reason,
      cach1: { vat: c1.vat, tncn: c1.tncn, total: c1.total },
      cach2: { vat: c2.vat, tncn: c2.tncn, total: c2.total },
      bat_buoc_cach_2: batBuocCach2,
    };
  }

  // =======================================================================
  // PROJECTION — DỰ PHÓNG NĂM
  // =======================================================================

  /**
   * Dự phóng cuối năm theo công thức Letri (TAX-PROJECTION-SPEC.md):
   *   duPhongNam = revYTD + revKy × (số kỳ còn lại)
   *
   * Trong đó số kỳ còn lại tuỳ theo khoang:
   *   day:     365 - ngayDaQua
   *   week:    52 - tuanDaQua
   *   month:   12 - thangDaQua
   *   quarter: 4 - quyDaQua
   *   year:    0 (đã hết năm — duPhong = revYTD)
   */
  async projectAnnual(input: ProjectionDto): Promise<{
    duPhongNam: bigint;
    congThuc: string;
    khoang: Khoang;
    moc: ApiposTaxThresholds;
  }> {
    const { khoang, revYTD, revKy } = input;

    if (revYTD < 0 || revKy < 0) {
      throw new BadRequestException('Doanh thu không thể âm');
    }

    let kyConLai: number;
    let kyConLaiLabel: string;

    switch (khoang) {
      case 'day': {
        const daQua = input.ngayDaQua ?? this.dayOfYear(new Date());
        if (daQua < 0 || daQua > 366) {
          throw new BadRequestException('ngayDaQua phải trong [0, 366]');
        }
        const totalDays = this.isLeapYear(new Date().getFullYear()) ? 366 : 365;
        kyConLai = Math.max(0, totalDays - daQua);
        kyConLaiLabel = `${kyConLai} ngày còn lại`;
        break;
      }
      case 'week': {
        const daQua = input.tuanDaQua ?? this.weekOfYear(new Date());
        if (daQua < 0 || daQua > 53) {
          throw new BadRequestException('tuanDaQua phải trong [0, 53]');
        }
        kyConLai = Math.max(0, 52 - daQua);
        kyConLaiLabel = `${kyConLai} tuần còn lại`;
        break;
      }
      case 'month': {
        const daQua = input.thangDaQua ?? new Date().getMonth(); // 0-based, đã qua = số tháng đầy đủ
        if (daQua < 0 || daQua > 12) {
          throw new BadRequestException('thangDaQua phải trong [0, 12]');
        }
        kyConLai = Math.max(0, 12 - daQua);
        kyConLaiLabel = `${kyConLai} tháng còn lại`;
        break;
      }
      case 'quarter': {
        const daQua = input.quyDaQua ?? Math.floor(new Date().getMonth() / 3);
        if (daQua < 0 || daQua > 4) {
          throw new BadRequestException('quyDaQua phải trong [0, 4]');
        }
        kyConLai = Math.max(0, 4 - daQua);
        kyConLaiLabel = `${kyConLai} quý còn lại`;
        break;
      }
      case 'year':
        kyConLai = 0;
        kyConLaiLabel = 'năm đã hết';
        break;
      default:
        throw new BadRequestException(`Khoang không hợp lệ: ${khoang}`);
    }

    const duPhongDec = D(revYTD).plus(D(revKy).times(kyConLai));
    const duPhongNam = toBigInt(duPhongDec);

    const congThuc =
      `${fmtVND(revYTD)} (YTD) + ${fmtVND(revKy)} × ${kyConLai} (${kyConLaiLabel}) = ${fmtVND(duPhongNam)}`;

    const moc = await this.classifyThreshold(duPhongNam);

    return { duPhongNam, congThuc, khoang, moc };
  }

  // =======================================================================
  // VELOCITY — CẢNH BÁO TỐC ĐỘ
  // =======================================================================

  /**
   * So sánh kỳ này vs kỳ trước.
   *
   * Phân loại:
   *   > +20%       → tang_nhanh    (đỏ — có thể vượt mốc sớm)
   *   +5% .. +20%  → tang_nhe      (vàng)
   *   -5% .. +5%   → on_dinh       (xanh)
   *   -20% .. -5%  → giam_nhe      (vàng)
   *   < -20%       → giam_nhanh    (đỏ — kinh doanh đi xuống)
   */
  velocityCheck(
    curPeriodRev: number,
    prevPeriodRev: number,
  ): {
    pct: number;
    level: 'tang_nhanh' | 'tang_nhe' | 'on_dinh' | 'giam_nhe' | 'giam_nhanh';
    canhBao: string;
  } {
    if (curPeriodRev < 0 || prevPeriodRev < 0) {
      throw new BadRequestException('Doanh thu không thể âm');
    }

    let pct: number;
    if (prevPeriodRev === 0) {
      // Tránh chia 0 — nếu kỳ trước = 0 và kỳ này > 0 → tăng nhanh
      pct = curPeriodRev > 0 ? 100 : 0;
    } else {
      pct = D(curPeriodRev).minus(prevPeriodRev).dividedBy(prevPeriodRev).times(100).toDecimalPlaces(2).toNumber();
    }

    let level: 'tang_nhanh' | 'tang_nhe' | 'on_dinh' | 'giam_nhe' | 'giam_nhanh';
    let canhBao: string;

    if (pct > 20) {
      level = 'tang_nhanh';
      canhBao = `Tốc độ tăng ${pct.toFixed(1)}% — cần theo dõi, có thể vượt mốc thuế sớm.`;
    } else if (pct >= 5) {
      level = 'tang_nhe';
      canhBao = `Tăng nhẹ ${pct.toFixed(1)}% — kinh doanh tốt, theo dõi đều.`;
    } else if (pct >= -5) {
      level = 'on_dinh';
      canhBao = `Ổn định ${pct.toFixed(1)}% — tình hình bình thường.`;
    } else if (pct >= -20) {
      level = 'giam_nhe';
      canhBao = `Giảm nhẹ ${pct.toFixed(1)}% — lưu ý, kiểm tra nguyên nhân.`;
    } else {
      level = 'giam_nhanh';
      canhBao = `Giảm mạnh ${pct.toFixed(1)}% — cảnh báo, kinh doanh đi xuống.`;
    }

    return { pct, level, canhBao };
  }

  // =======================================================================
  // MULTI-INDUSTRY
  // =======================================================================

  /**
   * Hỗn hợp ngành — tách bạch tính riêng từng nhóm.
   * Ví dụ: cafe (III) + dạy pha chế (II) + cho thuê 1 phòng (V).
   *
   * Mỗi nhóm tính độc lập (Cách 1) → tổng grand total.
   * Lưu ý: TNCN miễn 1 tỷ áp RIÊNG cho từng nhóm hay TỔNG?
   *   → Theo TT 40 + NĐ 141: ngưỡng 1 tỷ là TỔNG doanh thu cá nhân/hộ.
   *   → Sprint 2 implement theo TỔNG (proportional split: nếu DT_tổng ≤ 1 tỷ → miễn cả; nếu > 1 tỷ
   *     → phần vượt được phân bổ theo tỷ lệ DT từng nhóm). Đây là cách MISA + Haravan dùng.
   */
  async multiIndustry(items: Array<{ industry: IndustryCode; revenue: number }>): Promise<{
    breakdown: Array<{
      industry: IndustryCode;
      revenue: bigint;
      vat: bigint;
      tncn: bigint;
      total: bigint;
      vatRate: number;
      tncnRate: number;
    }>;
    grandTotal: { vat: bigint; tncn: bigint; total: bigint; revenue: bigint };
    moc: ApiposTaxThresholds;
  }> {
    if (items.length === 0) {
      throw new BadRequestException('Cần ít nhất 1 ngành');
    }
    for (const it of items) {
      if (it.revenue < 0) throw new BadRequestException('Doanh thu không thể âm');
    }

    const cfg = await this.getTaxConfig();
    const moc1 = D(cfg.MOC_1);

    // Tổng doanh thu để phân loại Mốc
    let totalRev = D(0);
    for (const it of items) totalRev = totalRev.plus(it.revenue);
    const totalRevBig = toBigInt(totalRev);
    const moc = await this.classifyThreshold(totalRevBig);

    const breakdown: Array<{
      industry: IndustryCode;
      revenue: bigint;
      vat: bigint;
      tncn: bigint;
      total: bigint;
      vatRate: number;
      tncnRate: number;
    }> = [];

    let sumVat = 0n;
    let sumTncn = 0n;

    // Phần vượt mốc 1 áp cho TỔNG, phân bổ theo tỷ lệ DT từng nhóm
    const totalOverMoc1 = maxZero(totalRev.minus(moc1));

    for (const it of items) {
      const industry = await this.getIndustry(it.industry);
      const dt = D(it.revenue);
      const vatRate = D(industry.vatRate);
      const tncnRate = D(industry.tncnRate);

      // VAT từng nhóm = DT_nhóm × VAT_RATE_nhóm (KHÔNG phụ thuộc mốc — luôn tính nếu thuộc Mốc 2+)
      // Nếu tổng ≤ Mốc 1 → miễn cả VAT lẫn TNCN
      let vatNhom: Decimal;
      let tncnNhom: Decimal;

      if (totalRev.lessThanOrEqualTo(moc1)) {
        vatNhom = D(0);
        tncnNhom = D(0);
      } else {
        vatNhom = dt.times(vatRate);
        // TNCN nhóm = (phần vượt 1 tỷ) × (DT_nhóm / DT_tổng) × TNCN_RATE_nhóm
        const tyLe = totalRev.isZero() ? D(0) : dt.dividedBy(totalRev);
        tncnNhom = totalOverMoc1.times(tyLe).times(tncnRate);
      }

      const vat = toBigInt(vatNhom);
      const tncn = toBigInt(tncnNhom);

      breakdown.push({
        industry: it.industry,
        revenue: BigInt(Math.trunc(it.revenue)),
        vat,
        tncn,
        total: vat + tncn,
        vatRate: industry.vatRate,
        tncnRate: industry.tncnRate,
      });

      sumVat += vat;
      sumTncn += tncn;
    }

    return {
      breakdown,
      grandTotal: {
        vat: sumVat,
        tncn: sumTncn,
        total: sumVat + sumTncn,
        revenue: totalRevBig,
      },
      moc,
    };
  }

  // =======================================================================
  // UPCOMING DEADLINES
  // =======================================================================

  /**
   * Liệt kê deadline kê khai sắp đến trong N ngày tới.
   *
   * Lịch hạn nộp chuẩn (TT 80/2021/TT-BTC):
   *   - Tờ khai THÁNG: ngày 20 tháng sau (cho Mốc 4)
   *   - Tờ khai QUÝ:   ngày cuối tháng đầu quý sau — 30/4, 30/7, 30/10, 30/1
   *   - Báo cáo NĂM:   31/3 năm sau (Mốc 1)
   *
   * Sprint 2 trả lịch tĩnh dựa hôm nay; Sprint 4-5 sẽ link DT thực để tính số tiền dự kiến.
   */
  upcomingDeadlines(
    branchId: string,
    days: number,
    today: Date = new Date(),
  ): Array<{
    loai: 'to_khai_thang' | 'to_khai_quy' | 'bao_cao_nam';
    ky: string;
    han_chot: string; // YYYY-MM-DD
    con_lai_ngay: number;
    moc_yeu_cau: string;
    huong_dan: string;
  }> {
    if (days < 0 || days > 365) {
      throw new BadRequestException('days phải trong [0, 365]');
    }

    const result: Array<{
      loai: 'to_khai_thang' | 'to_khai_quy' | 'bao_cao_nam';
      ky: string;
      han_chot: string;
      con_lai_ngay: number;
      moc_yeu_cau: string;
      huong_dan: string;
    }> = [];

    const limit = new Date(today);
    limit.setDate(limit.getDate() + days);

    const year = today.getFullYear();
    const month = today.getMonth(); // 0-11

    // Hạn tháng — ngày 20 mỗi tháng cho Mốc 4
    for (let m = month; m <= month + Math.ceil(days / 30); m++) {
      const han = new Date(year, m, 20);
      const conLai = this.diffDays(today, han);
      if (conLai >= 0 && conLai <= days) {
        const kyMonth = m === 0 ? 12 : m;
        const kyYear = m === 0 ? year - 1 : year;
        result.push({
          loai: 'to_khai_thang',
          ky: `${String(kyMonth).padStart(2, '0')}-${kyYear}`,
          han_chot: this.toISODate(han),
          con_lai_ngay: conLai,
          moc_yeu_cau: 'Mốc 4 (>50 tỷ)',
          huong_dan: 'Truy cập etax.gdt.gov.vn nộp Mẫu 01/CNKD theo tháng.',
        });
      }
    }

    // Hạn quý — 30/4, 30/7, 30/10, 30/1 năm sau
    const quarterDeadlines = [
      { date: new Date(year, 3, 30), ky: `Q1-${year}` },   // 30/4
      { date: new Date(year, 6, 30), ky: `Q2-${year}` },   // 30/7
      { date: new Date(year, 9, 30), ky: `Q3-${year}` },   // 30/10
      { date: new Date(year + 1, 0, 30), ky: `Q4-${year}` }, // 30/1 năm sau
    ];
    for (const q of quarterDeadlines) {
      const conLai = this.diffDays(today, q.date);
      if (conLai >= 0 && conLai <= days) {
        result.push({
          loai: 'to_khai_quy',
          ky: q.ky,
          han_chot: this.toISODate(q.date),
          con_lai_ngay: conLai,
          moc_yeu_cau: 'Mốc 2-3 (1-50 tỷ)',
          huong_dan: 'Truy cập etax.gdt.gov.vn nộp Mẫu 01/CNKD theo quý.',
        });
      }
    }

    // Báo cáo năm — 31/3 năm sau
    const baoCaoNam = new Date(year + 1, 2, 31);
    const conLaiNam = this.diffDays(today, baoCaoNam);
    if (conLaiNam >= 0 && conLaiNam <= days) {
      result.push({
        loai: 'bao_cao_nam',
        ky: `${year}`,
        han_chot: this.toISODate(baoCaoNam),
        con_lai_ngay: conLaiNam,
        moc_yeu_cau: 'Mốc 1 (≤1 tỷ)',
        huong_dan: 'Báo cáo doanh thu năm cho cơ quan thuế xã/phường.',
      });
    }

    return result.sort((a, b) => a.con_lai_ngay - b.con_lai_ngay);
  }

  // =======================================================================
  // TAX CALC HISTORY
  // =======================================================================

  async saveCalcHistory(input: {
    licenseId: string;
    tuNgay: string;
    denNgay: string;
    doanhThu: bigint;
    doanhThuLuyKe: bigint;
    mocId: number;
    nganh: IndustryCode;
    method: TaxCalcMethod;
    thueGtgt: bigint;
    thueTncn: bigint;
    tongThue: bigint;
    resultSnapshot: Record<string, unknown>;
  }): Promise<ApiposTaxCalcHistory> {
    const entity = this.historyRepo.create({
      licenseId: input.licenseId,
      tuNgay: input.tuNgay,
      denNgay: input.denNgay,
      doanhThu: input.doanhThu.toString(),
      doanhThuLuyKe: input.doanhThuLuyKe.toString(),
      mocId: input.mocId,
      nganh: input.nganh,
      method: input.method,
      thueGtgt: input.thueGtgt.toString(),
      thueTncn: input.thueTncn.toString(),
      tongThue: input.tongThue.toString(),
      resultSnapshot: input.resultSnapshot,
    });
    return this.historyRepo.save(entity);
  }

  // =======================================================================
  // DATE HELPERS
  // =======================================================================

  private isLeapYear(y: number): boolean {
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  }

  private dayOfYear(d: Date): number {
    const start = new Date(d.getFullYear(), 0, 0);
    const diff = d.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  private weekOfYear(d: Date): number {
    const onejan = new Date(d.getFullYear(), 0, 1);
    return Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
  }

  private diffDays(from: Date, to: Date): number {
    const ms = to.getTime() - from.getTime();
    return Math.ceil(ms / (1000 * 60 * 60 * 24));
  }

  private toISODate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}
