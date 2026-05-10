import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PermissionsService } from '../../modules/pos/permissions/permissions.service';

export const PERMISSION_KEY_METADATA = 'requiredPermission';

/**
 * Decorator @RequirePermission('pos.checkout') — đặt trên route handler.
 * Guard dùng metadata này + header `x-staff-id` để check.
 */
export const RequirePermission = (permissionKey: string) =>
  SetMetadata(PERMISSION_KEY_METADATA, permissionKey);

/**
 * PermissionGuard — DENY-by-default.
 *
 * Yêu cầu request có header `x-staff-id` (uuid) để biết user đang gọi.
 * Apps Script gửi qua callApi() bằng cách thêm vào headers.
 *
 * Logic:
 *   1. Đọc permission key từ metadata @RequirePermission(...)
 *   2. Lấy staffId từ header x-staff-id
 *   3. Gọi PermissionsService.hasPermission(staffId, key)
 *   4. true → cho qua, false → 403
 *
 * Nếu route KHÔNG có metadata → bypass (compat với route chưa migrate).
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permsService: PermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string>(PERMISSION_KEY_METADATA, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true; // Không yêu cầu permission → bypass

    const request = context.switchToHttp().getRequest<Request>();
    const staffId = (request.headers['x-staff-id'] as string | undefined)?.trim();

    if (!staffId) {
      throw new ForbiddenException(
        'Thiếu header x-staff-id để kiểm tra quyền',
      );
    }

    const allowed = await this.permsService.hasPermission(staffId, required);
    if (!allowed) {
      throw new ForbiddenException(
        `Không có quyền: ${required}`,
      );
    }
    return true;
  }
}
