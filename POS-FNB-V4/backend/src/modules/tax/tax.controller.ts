import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { TaxService } from './tax.service';
import { TaxCalcMethod } from './entities/apipos-tax-calc-history.entity';
import {
  CalculateTaxDto,
  CheckThresholdDto,
  RecommendMethodDto,
  ProjectionDto,
  VelocityDto,
  MultiIndustryDto,
} from './dto/tax.dto';

/**
 * Tax Controller — Sprint 2 (NĐ 141 + TT 40).
 *
 * Endpoints:
 *   GET  /v1/tax/config                — config + 4 mốc + 5 nhóm (cache 1 ngày)
 *   GET  /v1/tax/thresholds            — 4 mốc cảnh báo NĐ 141
 *   GET  /v1/tax/industry-groups       — 5 nhóm ngành TT 40
 *   POST /v1/tax/calculate             — Tính thuế kỳ (Cách 1 + Cách 2 + ghi history)
 *   POST /v1/tax/check-threshold       — Phân Mốc theo doanh thu
 *   POST /v1/tax/recommend-method      — So sánh Cách 1 vs Cách 2
 *   POST /v1/tax/projection            — Dự phóng năm (day/week/month/quarter/year)
 *   POST /v1/tax/velocity              — Cảnh báo tốc độ
 *   POST /v1/tax/multi-industry        — Tính thuế hỗn hợp nhiều ngành
 *   GET  /v1/tax/upcoming-deadlines    — Nhắc hạn nộp (?days=14)
 *   GET  /v1/tax/alerts                — Cảnh báo thuế chưa đọc
 */
@ApiTags('Tax')
@ApiBearerAuth('license-jwt')
@Controller('tax')
export class TaxController {
  constructor(private readonly taxService: TaxService) {}

  // =====================================================================
  // CONFIG
  // =====================================================================

  @Get('config')
  @ApiOperation({ summary: 'Cấu hình thuế (mốc + tỷ lệ + 5 nhóm) — cache 1 ngày' })
  async getConfig() {
    const [config, thresholds, industries] = await Promise.all([
      this.taxService.getTaxConfig(),
      this.taxService.getThresholds(),
      this.taxService.getIndustryGroups(),
    ]);
    return {
      config: {
        ...config,
        // bigint không serialize được → string
        MOC_1: config.MOC_1.toString(),
        MOC_2: config.MOC_2.toString(),
        MOC_3: config.MOC_3.toString(),
        MOC_4: config.MOC_4.toString(),
      },
      thresholds: thresholds.map((t) => ({
        moc_id: t.mocId,
        nguong_min: t.nguongMin,
        nguong_max: t.nguongMax,
        ten: t.ten,
        mau: t.mau,
        icon: t.icon,
        mo_ta: t.mo_ta,
        ke_khai: t.ke_khai,
        ke_khai_chu_ky: t.ke_khai_chu_ky,
        hddt: t.hddt,
        so_sach: t.so_sach,
        phat: t.phat,
      })),
      industry_groups: industries.map((i) => ({
        code: i.code,
        name: i.name,
        description: i.description,
        examples: i.examples,
        vat_rate: Number(i.vatRate),
        tncn_rate: Number(i.tncnRate),
        vsic_codes: i.vsicCodes,
      })),
    };
  }

  @Get('thresholds')
  @ApiOperation({ summary: '4 mốc cảnh báo thuế NĐ 141' })
  async getThresholds() {
    const thresholds = await this.taxService.getThresholds();
    return thresholds.map((t) => ({
      moc_id: t.mocId,
      nguong_min: t.nguongMin,
      nguong_max: t.nguongMax,
      ten: t.ten,
      mau: t.mau,
      icon: t.icon,
      mo_ta: t.mo_ta,
      ke_khai: t.ke_khai,
      ke_khai_chu_ky: t.ke_khai_chu_ky,
      hddt: t.hddt,
      so_sach: t.so_sach,
      phat: t.phat,
    }));
  }

  @Get('industry-groups')
  @ApiOperation({ summary: '5 nhóm ngành TT 40' })
  async getIndustryGroups() {
    const industries = await this.taxService.getIndustryGroups();
    return industries.map((i) => ({
      code: i.code,
      name: i.name,
      description: i.description,
      examples: i.examples,
      vat_rate: Number(i.vatRate),
      tncn_rate: Number(i.tncnRate),
      vsic_codes: i.vsicCodes,
    }));
  }

  // =====================================================================
  // CALCULATE
  // =====================================================================

  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tính thuế kỳ theo NĐ 141 + TT 40' })
  async calculate(@Body() body: CalculateTaxDto) {
    const moc = await this.taxService.classifyThreshold(body.revenue);

    // Auto chọn method nếu không truyền: Mốc 3+4 → loi_nhuan, còn lại → doanh_thu
    let method: TaxCalcMethod;
    if (body.method) {
      method = body.method === 'doanh_thu' ? TaxCalcMethod.DOANH_THU : TaxCalcMethod.LOI_NHUAN;
    } else {
      method = moc.mocId >= 3 ? TaxCalcMethod.LOI_NHUAN : TaxCalcMethod.DOANH_THU;
    }

    let result;
    if (method === TaxCalcMethod.DOANH_THU) {
      result = await this.taxService.calculateByRevenue(body.revenue, body.industry);
    } else {
      const profit = body.profit ?? 0;
      result = await this.taxService.calculateByProfit(body.revenue, profit, body.industry);
    }

    const responsePayload = {
      method,
      revenue: body.revenue,
      industry: body.industry,
      moc: {
        moc_id: moc.mocId,
        ten: moc.ten,
        mau: moc.mau,
        icon: moc.icon,
        ke_khai: moc.ke_khai,
        hddt: moc.hddt,
        so_sach: moc.so_sach,
      },
      thue_gtgt: result.vat.toString(),
      thue_tncn: result.tncn.toString(),
      tong_thue: result.total.toString(),
      formula: result.formula,
    };

    // Ghi history nếu có licenseId
    if (body.licenseId) {
      try {
        await this.taxService.saveCalcHistory({
          licenseId: body.licenseId,
          tuNgay: body.tuNgay ?? new Date().toISOString().slice(0, 10),
          denNgay: body.denNgay ?? new Date().toISOString().slice(0, 10),
          doanhThu: BigInt(Math.trunc(body.revenue)),
          doanhThuLuyKe: BigInt(Math.trunc(body.revenue)),
          mocId: moc.mocId,
          nganh: body.industry,
          method,
          thueGtgt: result.vat,
          thueTncn: result.tncn,
          tongThue: result.total,
          resultSnapshot: responsePayload,
        });
      } catch (e) {
        // Không fail request nếu history lỗi
      }
    }

    return responsePayload;
  }

  // =====================================================================
  // CHECK THRESHOLD
  // =====================================================================

  @Post('check-threshold')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Phân loại mốc theo doanh thu' })
  async checkThreshold(@Body() body: CheckThresholdDto) {
    const moc = await this.taxService.classifyThreshold(body.revenue);
    return {
      revenue: body.revenue,
      moc_id: moc.mocId,
      ten: moc.ten,
      mau: moc.mau,
      icon: moc.icon,
      mo_ta: moc.mo_ta,
      ke_khai: moc.ke_khai,
      ke_khai_chu_ky: moc.ke_khai_chu_ky,
      hddt: moc.hddt,
      so_sach: moc.so_sach,
      phat: moc.phat,
    };
  }

  // =====================================================================
  // RECOMMEND METHOD
  // =====================================================================

  @Post('recommend-method')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'So sánh Cách 1 vs Cách 2 → đề xuất' })
  async recommendMethod(@Body() body: RecommendMethodDto) {
    const r = await this.taxService.recommendMethod(body.revenue, body.profit, body.industry);
    return {
      method: r.method,
      saving: r.saving.toString(),
      reason: r.reason,
      bat_buoc_cach_2: r.bat_buoc_cach_2,
      cach1: {
        vat: r.cach1.vat.toString(),
        tncn: r.cach1.tncn.toString(),
        total: r.cach1.total.toString(),
      },
      cach2: {
        vat: r.cach2.vat.toString(),
        tncn: r.cach2.tncn.toString(),
        total: r.cach2.total.toString(),
      },
    };
  }

  // =====================================================================
  // PROJECTION
  // =====================================================================

  @Post('projection')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dự phóng doanh thu năm (day/week/month/quarter/year)' })
  async projection(@Body() body: ProjectionDto) {
    const r = await this.taxService.projectAnnual(body);
    return {
      khoang: r.khoang,
      du_phong_nam: r.duPhongNam.toString(),
      cong_thuc: r.congThuc,
      moc: {
        moc_id: r.moc.mocId,
        ten: r.moc.ten,
        mau: r.moc.mau,
        icon: r.moc.icon,
      },
    };
  }

  // =====================================================================
  // VELOCITY
  // =====================================================================

  @Post('velocity')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cảnh báo tốc độ tăng/giảm' })
  velocity(@Body() body: VelocityDto) {
    return this.taxService.velocityCheck(body.curRev, body.prevRev);
  }

  // =====================================================================
  // MULTI-INDUSTRY
  // =====================================================================

  @Post('multi-industry')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tính thuế hỗn hợp nhiều ngành' })
  async multiIndustry(@Body() body: MultiIndustryDto) {
    const r = await this.taxService.multiIndustry(body.items);
    return {
      breakdown: r.breakdown.map((b) => ({
        industry: b.industry,
        revenue: b.revenue.toString(),
        vat: b.vat.toString(),
        tncn: b.tncn.toString(),
        total: b.total.toString(),
        vat_rate: b.vatRate,
        tncn_rate: b.tncnRate,
      })),
      grand_total: {
        revenue: r.grandTotal.revenue.toString(),
        vat: r.grandTotal.vat.toString(),
        tncn: r.grandTotal.tncn.toString(),
        total: r.grandTotal.total.toString(),
      },
      moc: {
        moc_id: r.moc.mocId,
        ten: r.moc.ten,
        mau: r.moc.mau,
      },
    };
  }

  // =====================================================================
  // UPCOMING DEADLINES
  // =====================================================================

  @Get('upcoming-deadlines')
  @ApiOperation({ summary: 'Hạn nộp tờ khai sắp đến trong N ngày' })
  @ApiQuery({ name: 'days', required: false, example: 14 })
  @ApiQuery({ name: 'branchId', required: false })
  upcomingDeadlines(
    @Query('days') days = '14',
    @Query('branchId') branchId = 'ALL',
  ) {
    const n = parseInt(days, 10);
    return this.taxService.upcomingDeadlines(branchId, isNaN(n) ? 14 : n);
  }

  // =====================================================================
  // ALERTS — stub Sprint 4 (chưa có data ingest)
  // =====================================================================

  @Get('alerts')
  @ApiOperation({ summary: 'Cảnh báo thuế chưa đọc (stub Sprint 4)' })
  getAlerts() {
    return { items: [], total: 0, message: 'Sprint 4 sẽ kết nối revenue ingest' };
  }
}
