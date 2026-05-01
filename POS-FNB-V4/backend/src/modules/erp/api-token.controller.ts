import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsArray, IsString, ArrayNotEmpty } from 'class-validator';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { AdminJwtGuard } from '../../common/guards/admin-jwt.guard';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminJwtPayload } from '../admin/admin.service';
import { ApiposAdminUsers, AdminRole } from '../admin/entities/apipos-admin-users.entity';
import { UnauthorizedException } from '@nestjs/common';

class CreateApiTokenDto {
  @ApiProperty({
    description: 'Scope của token. Hiện hỗ trợ: erp:read',
    example: ['erp:read'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  scope!: string[];
}

/**
 * Endpoint quản lý API token dài hạn — dùng cho ERP nội bộ.
 * Token được hash bcrypt (cost 10) và lưu vào admin.api_token_hash.
 * Raw token CHỈ trả về 1 lần khi tạo — KHÔNG lưu plaintext.
 */
@ApiTags('Admin — API Tokens')
@ApiBearerAuth('admin-jwt')
@UseGuards(AdminJwtGuard)
@Controller('v1/admin/api-tokens')
export class ApiTokenController {
  constructor(
    @InjectRepository(ApiposAdminUsers)
    private readonly adminRepo: Repository<ApiposAdminUsers>,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Sinh API token dài hạn cho ERP (chỉ SUPER_ADMIN)',
    description: `
Token raw chỉ hiển thị 1 lần sau khi tạo.
Lưu ngay vào ERP config. Token cũ sẽ bị ghi đè.

Sử dụng: Authorization: Bearer <token>
Endpoint: GET /v1/erp/*
    `,
  })
  async createApiToken(
    @Body() dto: CreateApiTokenDto,
    @CurrentAdmin() admin: AdminJwtPayload,
  ): Promise<{ token: string; scope: string[]; warning: string }> {
    // Chỉ SUPER_ADMIN được tạo API token
    const adminUser = await this.adminRepo.findOne({ where: { id: admin.sub } });
    if (!adminUser || adminUser.role !== AdminRole.SUPER_ADMIN) {
      throw new UnauthorizedException('Chỉ SUPER_ADMIN được tạo API token');
    }

    // Sinh token random 40 bytes (80 hex chars)
    const rawToken = randomBytes(40).toString('hex');
    const tokenHash = await bcrypt.hash(rawToken, 10);

    // Lưu hash vào admin record (ghi đè token cũ)
    await this.adminRepo
      .createQueryBuilder()
      .update(ApiposAdminUsers)
      .set({ apiTokenHash: tokenHash } as Partial<ApiposAdminUsers>)
      .where('id = :id', { id: admin.sub })
      .execute();

    return {
      token: rawToken,
      scope: dto.scope,
      warning: 'Lưu token này ngay. Không thể xem lại sau khi tạo.',
    };
  }
}
