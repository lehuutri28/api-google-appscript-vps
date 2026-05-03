import { Controller, Get } from '@nestjs/common';
import { TaxService } from './tax.service';

/**
 * Public controller — Wizard Apps Script đọc danh sách nhóm ngành TT 40/2021.
 * KHÔNG @UseGuards — public, ai cũng có thể GET.
 *
 * Path: /v1/admin/industry-groups
 * (globalPrefix v1 set ở main.ts — KHÔNG đặt v1/ ở đây)
 */
@Controller('admin/industry-groups')
export class IndustryGroupsPublicController {
  constructor(private readonly taxService: TaxService) {}

  /**
   * GET /v1/admin/industry-groups
   * Trả về 5 nhóm ngành TT 40/2021, active only.
   * Response chuẩn: { code, name, description, examples, vat_rate, tncn_rate }
   */
  @Get()
  async listIndustryGroups() {
    const groups = await this.taxService.getIndustryGroups();
    return groups.map((g) => ({
      code: g.code,
      name: g.name,
      description: g.description,
      examples: g.examples,
      vat_rate: Number(g.vatRate),
      tncn_rate: Number(g.tncnRate),
    }));
  }
}
