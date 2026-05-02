import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { PromoCodesService } from './promo-codes.service';
import { CreatePromoDto } from './dto/create-promo.dto';
import { AdminJwtGuard } from '../../common/guards/admin-jwt.guard';
import { GrantType } from './entities/apipos-promo-codes.entity';

@UseGuards(AdminJwtGuard)
@Controller('v1/admin/promo-codes')
export class PromoCodesAdminController {
  constructor(private readonly promoService: PromoCodesService) {}

  /** POST /v1/admin/promo-codes — tạo mã KM mới */
  @Post()
  async create(@Body() dto: CreatePromoDto) {
    // Validate grant_value bắt buộc khi type là percent/amount
    if ((dto.grant_type === 'percent' || dto.grant_type === 'amount') && dto.grant_value == null) {
      throw new BadRequestException(
        `grant_value bắt buộc khi grant_type là '${dto.grant_type}'`,
      );
    }
    return this.promoService.create({
      code: dto.code,
      grantType: dto.grant_type as GrantType,
      grantValue: dto.grant_value ?? null,
      maxUses: dto.max_uses ?? null,
      perEmailLimit: dto.per_email_limit ?? 1,
      validFrom: dto.valid_from ? new Date(dto.valid_from) : new Date(),
      validUntil: dto.valid_until ? new Date(dto.valid_until) : null,
      isActive: dto.is_active !== undefined ? dto.is_active : true,
      notes: dto.notes ?? null,
      createdBy: dto.created_by ?? null,
    });
  }

  /** GET /v1/admin/promo-codes?is_active=true&grant_type=free_1m */
  @Get()
  async findAll(
    @Query('is_active') isActive?: string,
    @Query('grant_type') grantType?: string,
  ) {
    const filter: { is_active?: boolean; grant_type?: string } = {};
    if (isActive !== undefined) filter.is_active = isActive === 'true';
    if (grantType) filter.grant_type = grantType;
    return this.promoService.findAll(filter);
  }

  /** GET /v1/admin/promo-codes/:code — detail theo code */
  @Get(':code')
  async findOne(@Param('code') code: string) {
    const promo = await this.promoService.findByCode(code);
    if (!promo) throw new BadRequestException('Mã không tồn tại');
    return promo;
  }

  /** PATCH /v1/admin/promo-codes/:id — update (toggle is_active, đổi max_uses…) */
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: Partial<CreatePromoDto>) {
    const patch: Record<string, unknown> = {};
    if (dto.is_active !== undefined) patch['isActive'] = dto.is_active;
    if (dto.max_uses !== undefined) patch['maxUses'] = dto.max_uses;
    if (dto.valid_until !== undefined) patch['validUntil'] = dto.valid_until ? new Date(dto.valid_until) : null;
    if (dto.notes !== undefined) patch['notes'] = dto.notes;
    if (dto.per_email_limit !== undefined) patch['perEmailLimit'] = dto.per_email_limit;
    return this.promoService.update(id, patch as never);
  }

  /** DELETE /v1/admin/promo-codes/:id — soft delete (set is_active=false) */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.promoService.softDelete(id);
  }
}
