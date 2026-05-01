import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { ApiposLicSheetBindings } from '../license/entities/apipos-lic-sheet-bindings.entity';
import { ActivateLicenseDto } from './dto/activate-license.dto';
import { LicenseJwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(ApiposLicKeys)
    private readonly licKeys: Repository<ApiposLicKeys>,
    @InjectRepository(ApiposLicSheetBindings)
    private readonly sheetBindings: Repository<ApiposLicSheetBindings>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Kích hoạt license — bind sheet_id với license_key.
   * Trả về JWT token để Apps Script dùng cho các request tiếp theo.
   */
  async activate(dto: ActivateLicenseDto): Promise<{ token: string; expiresIn: string }> {
    const license = await this.licKeys.findOne({
      where: { licenseKey: dto.licenseKey, active: true },
      relations: ['customer'],
    });

    if (!license) {
      throw new NotFoundException('License key không tồn tại hoặc đã bị vô hiệu');
    }

    if (license.expireDate && license.expireDate < new Date()) {
      throw new UnauthorizedException('License đã hết hạn');
    }

    // Kiểm tra sheet chưa bị bind bởi license khác
    const existingBinding = await this.sheetBindings.findOne({
      where: { sheetId: dto.sheetId },
      relations: ['license'],
    });

    if (existingBinding && existingBinding.licenseId !== license.id) {
      throw new BadRequestException(
        'Sheet ID này đã được bind với license khác. Liên hệ admin để gỡ bind.',
      );
    }

    // Tạo hoặc cập nhật binding
    if (!existingBinding) {
      const binding = this.sheetBindings.create({
        licenseId: license.id,
        sheetId: dto.sheetId,
      });
      await this.sheetBindings.save(binding);
    }

    // Cập nhật last_used_at
    await this.licKeys.update(license.id, { lastUsedAt: new Date() });

    const payload: LicenseJwtPayload = {
      sub: license.id,
      licenseKey: license.licenseKey,
      customerId: license.customerId,
      plan: license.plan,
      sheetId: dto.sheetId,
    };

    const expiresIn = this.configService.get<string>('JWT_EXPIRES_IN', '7d');
    const token = this.jwtService.sign(payload, { expiresIn });

    return { token, expiresIn };
  }
}
