import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ApiposStaff } from './staff.entity';
import { CreateStaffDto, UpdateStaffDto } from './staff.dto';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class StaffService {
  private readonly logger = new Logger(StaffService.name);

  constructor(
    @InjectRepository(ApiposStaff)
    private readonly staffRepo: Repository<ApiposStaff>,
  ) {}

  /** Danh sách nhân viên của customerId — loại trừ soft-deleted */
  async list(customerId: string): Promise<Omit<ApiposStaff, 'passwordHash'>[]> {
    return this.staffRepo.find({
      where: { customerId, isDeleted: false },
      order: { createdAt: 'DESC' },
    });
  }

  /** Tạo nhân viên mới */
  async create(
    customerId: string,
    dto: CreateStaffDto,
  ): Promise<ApiposStaff> {
    // Kiểm tra duplicate username trong customer (chỉ active)
    const existing = await this.staffRepo.findOne({
      where: { customerId, username: dto.username.toLowerCase(), isDeleted: false },
    });
    if (existing) {
      throw new ConflictException(
        `Username "${dto.username}" đã tồn tại trong cửa hàng`,
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    // Hỗ trợ alias en/snake — Apps Script gửi full_name + role_code
    const fullName = ((dto.fullName ?? (dto as any).full_name) ?? '').trim();
    const roleCode = (dto.roleCode ?? (dto as any).role_code);
    const branchId = dto.branchId ?? (dto as any).branch_id ?? null;
    if (!fullName) {
      throw new BadRequestException('Tên nhân viên bắt buộc (fullName hoặc full_name)');
    }
    if (!roleCode) {
      throw new BadRequestException('Chức vụ bắt buộc (roleCode hoặc role_code)');
    }

    const staff = this.staffRepo.create({
      customerId,
      branchId,
      username: dto.username.toLowerCase().trim(),
      passwordHash,
      fullName,
      roleCode,
      phone: dto.phone ?? null,
      email: dto.email?.toLowerCase().trim() ?? null,
      isActive: true,
      isDeleted: false,
    });

    const saved = await this.staffRepo.save(staff);
    this.logger.log(
      `Created staff ${saved.username} (${saved.roleCode}) for customer ${customerId}`,
    );

    // Không trả passwordHash ra ngoài
    const { passwordHash: _h, ...result } = saved as any;
    return result;
  }

  /** Cập nhật nhân viên — chỉ trong customerId của license */
  async update(
    customerId: string,
    staffId: string,
    dto: UpdateStaffDto,
  ): Promise<ApiposStaff> {
    const staff = await this.findOneOrFail(customerId, staffId);

    if (dto.fullName !== undefined) staff.fullName = dto.fullName.trim();
    if (dto.roleCode !== undefined) staff.roleCode = dto.roleCode;
    if (dto.branchId !== undefined) staff.branchId = dto.branchId ?? null;
    if (dto.phone !== undefined) staff.phone = dto.phone ?? null;
    if (dto.email !== undefined) staff.email = dto.email?.toLowerCase().trim() ?? null;
    if (dto.isActive !== undefined) staff.isActive = dto.isActive;

    // Đổi mật khẩu nếu có
    if (dto.newPassword) {
      const newHash = await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS);
      // Cập nhật riêng password_hash qua QueryBuilder (select:false field)
      await this.staffRepo.update({ id: staffId }, { passwordHash: newHash } as any);
    }

    const updated = await this.staffRepo.save(staff);
    this.logger.log(`Updated staff ${staffId} for customer ${customerId}`);

    const { passwordHash: _h, ...result } = updated as any;
    return result;
  }

  /** Soft delete */
  async remove(customerId: string, staffId: string): Promise<{ deleted: boolean }> {
    const staff = await this.findOneOrFail(customerId, staffId);
    staff.isDeleted = true;
    staff.isActive = false;
    await this.staffRepo.save(staff);
    this.logger.log(`Soft deleted staff ${staffId} for customer ${customerId}`);
    return { deleted: true };
  }

  // ─── internal helpers ────────────────────────────────────────────────────

  private async findOneOrFail(
    customerId: string,
    staffId: string,
  ): Promise<ApiposStaff> {
    const staff = await this.staffRepo.findOne({
      where: { id: staffId, customerId, isDeleted: false },
    });
    if (!staff) {
      throw new NotFoundException(
        `Nhân viên ${staffId} không tồn tại hoặc không thuộc cửa hàng`,
      );
    }
    return staff;
  }
}
