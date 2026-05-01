import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Request } from 'express';
import * as bcrypt from 'bcrypt';
import { ApiposAdminUsers } from '../../admin/entities/apipos-admin-users.entity';

export interface ErpTokenPayload {
  sub: string;       // admin_id
  username: string;
  scope: string[];
  iat?: number;
  exp?: number;
}

/**
 * Guard xác thực ERP API token.
 * Hỗ trợ 2 cơ chế:
 *   1. Bearer JWT (token ngắn hạn từ /v1/admin/api-tokens) — scope trong payload
 *   2. Bearer raw token (hash lưu trong admin.api_token_hash) — scope = ['erp:read']
 *
 * ERP nội bộ Wecha dùng để lấy analytics mà không cần login session.
 */
@Injectable()
export class ErpJwtGuard implements CanActivate {
  private readonly logger = new Logger(ErpJwtGuard.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(ApiposAdminUsers)
    private readonly adminRepo: Repository<ApiposAdminUsers>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { erpUser?: ErpTokenPayload }>();
    const rawToken = this.extractToken(request);
    if (!rawToken) throw new UnauthorizedException('Thiếu ERP token');

    // Thử decode JWT trước
    try {
      const secret = this.configService.get<string>('ADMIN_JWT_SECRET');
      const payload = this.jwtService.verify<ErpTokenPayload>(rawToken, { secret });

      // Kiểm tra scope
      if (!payload.scope?.includes('erp:read')) {
        throw new UnauthorizedException('Token không có scope erp:read');
      }

      request.erpUser = payload;
      return true;
    } catch (jwtErr) {
      // Nếu không phải JWT → thử raw token hash (long-lived API token)
    }

    // Thử raw token — so sánh hash trong DB
    const admins = await this.adminRepo
      .createQueryBuilder('a')
      .addSelect('a.api_token_hash')
      .where('a.active = true AND a.api_token_hash IS NOT NULL')
      .getMany();

    for (const admin of admins) {
      if (!admin.apiTokenHash) continue;
      const match = await bcrypt.compare(rawToken, admin.apiTokenHash);
      if (match) {
        request.erpUser = {
          sub: admin.id,
          username: admin.username,
          scope: ['erp:read'],
        };
        return true;
      }
    }

    throw new UnauthorizedException('ERP token không hợp lệ');
  }

  private extractToken(request: Request): string | null {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : null;
  }
}
