import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AdminJwtPayload } from '../../modules/admin/admin.service';

/**
 * Lấy thông tin admin từ JWT payload sau khi AdminJwtGuard xác thực.
 * Dùng trong controller: @CurrentAdmin() admin: AdminJwtPayload
 */
export const CurrentAdmin = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AdminJwtPayload => {
    const request = ctx.switchToHttp().getRequest<{ user: AdminJwtPayload }>();
    return request.user;
  },
);
