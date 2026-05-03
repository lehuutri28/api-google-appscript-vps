import {
  Controller,
  Get,
  Query,
  Res,
  UseGuards,
  Req,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiQuery } from '@nestjs/swagger';
import { Response, Request } from 'express';
import { TaxExportService } from './tax-export.service';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';

type LicRequest = Request & { license?: ApiposLicKeys; customerId?: string };

@ApiTags('Tax - Export')
@Controller('tax')
@UseGuards(LicenseKeyGuard)
@ApiSecurity('license-key')
export class TaxExportController {
  private readonly logger = new Logger(TaxExportController.name);

  constructor(private readonly taxExportService: TaxExportService) {}

  /**
   * GET /v1/tax/warning-level
   * Widget cảnh báo mốc thuế: level hiện tại, % đến mốc tiếp, số tiền còn cách
   */
  @Get('warning-level')
  @ApiOperation({ summary: 'Cảnh báo mốc thuế YTD — widget dashboard' })
  @ApiQuery({ name: 'branchId', required: false })
  async warningLevel(
    @Req() req: LicRequest,
    @Query('branchId') branchId?: string,
  ) {
    return this.taxExportService.getWarningLevel(branchId);
  }

  /**
   * GET /v1/tax/export/monthly?year=2026&month=5
   * Xuất file Excel 4 sheet — stream trực tiếp
   */
  @Get('export/monthly')
  @ApiOperation({ summary: 'Xuất sổ thuế tháng dạng Excel (.xlsx)' })
  @ApiQuery({ name: 'year', required: true, type: Number })
  @ApiQuery({ name: 'branchId', required: false })
  async exportMonthly(
    @Req() req: LicRequest,
    @Query('year') yearStr: string,
    @Query('branchId') branchId = 'ALL',
    @Res() res: Response,
  ) {
    const year = parseInt(yearStr, 10) || new Date().getFullYear();

    try {
      const report = await this.taxExportService.getMonthlyData(year, branchId);
      const buf = await this.taxExportService.buildExcel(report);

      const filename = `so-thue-${year}-${branchId}.xlsx`;

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', buf.length);
      res.send(buf);
    } catch (err) {
      this.logger.error('exportMonthly error:', err);
      res.status(500).json({ message: 'Lỗi xuất Excel: ' + (err as Error).message });
    }
  }
}
