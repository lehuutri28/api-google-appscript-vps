import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { LicenseJwtPayload } from '../../modules/auth/strategies/jwt.strategy';

/**
 * Lấy thông tin license từ JWT payload sau khi guard xác thực.
 * Dùng trong controller: @CurrentLicense() license: LicenseJwtPayload
 */
export const CurrentLicense = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): LicenseJwtPayload => {
    const request = ctx.switchToHttp().getRequest<{ user: LicenseJwtPayload }>();
    return request.user;
  },
);
