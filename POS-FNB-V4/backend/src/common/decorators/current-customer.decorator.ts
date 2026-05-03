import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Lấy customerId từ request sau khi LicenseKeyGuard xác thực.
 *
 * Dùng trong controller:
 *   @CurrentCustomer() customerId: string
 *
 * Guard LicenseKeyGuard phải được apply trước decorator này.
 */
export const CurrentCustomer = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<{ customerId: string }>();
    return request.customerId;
  },
);
