import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Request } from 'express';
import { ApiposLicKeys } from '../../modules/license/entities/apipos-lic-keys.entity';

/**
 * Guard xác thực license qua header `X-License-Key`.
 *
 * Dùng cho Wizard Apps Script gọi endpoint mà KHÔNG có JWT.
 * Sau khi xác thực thành công:
 *   - req['license']    = ApiposLicKeys record
 *   - req['customerId'] = license.customerId (uuid)
 *
 * Hạn chế: guard này cần TypeORM repository nên phải được provide
 * trong module sử dụng (hoặc LicenseKeyGuardModule export nó).
 */
@Injectable()
export class LicenseKeyGuard implements CanActivate {
  constructor(
    @InjectRepository(ApiposLicKeys)
    private readonly licRepo: Repository<ApiposLicKeys>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & {
      license?: ApiposLicKeys;
      customerId?: string;
    }>();

    const rawKey = request.headers['x-license-key'];
    const licenseKey = Array.isArray(rawKey) ? rawKey[0] : rawKey;

    if (!licenseKey) {
      throw new UnauthorizedException('Thiếu header X-License-Key');
    }

    const license = await this.licRepo.findOne({
      where: { licenseKey, active: true },
    });

    if (!license) {
      throw new UnauthorizedException('License không hợp lệ');
    }

    // Kiểm tra hết hạn với plan time_limited
    if (
      license.durationType === 'time_limited' &&
      license.expireDate !== null &&
      license.expireDate < new Date()
    ) {
      throw new UnauthorizedException('License đã hết hạn');
    }

    request['license'] = license;
    request['customerId'] = license.customerId;

    // Cập nhật last_used_at async — fire-and-forget, không chặn request
    void this.licRepo.update(license.id, { lastUsedAt: new Date() }).catch(() => {
      // ignore — non-critical
    });

    return true;
  }
}
