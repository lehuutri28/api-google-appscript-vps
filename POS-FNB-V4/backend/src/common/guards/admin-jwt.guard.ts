import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { AdminJwtPayload } from '../../modules/admin/admin.service';

/**
 * Guard xác thực JWT cho admin dashboard.
 * Dùng secret ADMIN_JWT_SECRET riêng biệt với license JWT.
 */
@Injectable()
export class AdminJwtGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { user?: AdminJwtPayload }>();
    const token = this.extractToken(request);
    if (!token) throw new UnauthorizedException('Thiếu admin token');

    try {
      const secret = this.configService.get<string>('ADMIN_JWT_SECRET');
      const payload = this.jwtService.verify<AdminJwtPayload>(token, { secret });
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Admin token không hợp lệ hoặc đã hết hạn');
    }
  }

  private extractToken(request: Request): string | null {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : null;
  }
}
