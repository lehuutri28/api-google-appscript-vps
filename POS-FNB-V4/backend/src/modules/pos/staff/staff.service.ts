import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ApiposPosStaff } from '../entities/apipos-pos-staff.entity';

/**
 * StaffService — M-1 chỉ phục vụ reset-password.
 * CRUD list/create/update sẽ thêm ở Wave M-2 cùng RBAC matrix.
 */
@Injectable()
export class StaffService {
  constructor(
    @InjectRepository(ApiposPosStaff)
    private readonly staffRepo: Repository<ApiposPosStaff>,
  ) {}

  /**
   * Reset mật khẩu staff theo id. Hash bcrypt cost 12 server-side.
   * KHÔNG nhận hash từ client để tránh client tự dùng thuật toán yếu.
   */
  async resetPassword(id: string, newPassword: string): Promise<{ success: true; message: string }> {
    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('Mật khẩu mới phải tối thiểu 6 ký tự');
    }
    if (newPassword.length > 128) {
      throw new BadRequestException('Mật khẩu quá dài (tối đa 128 ký tự)');
    }

    const staff = await this.staffRepo.findOne({ where: { id } });
    if (!staff) throw new NotFoundException('Không tìm thấy nhân viên');

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.staffRepo.update({ id }, { passwordHash });

    return { success: true, message: `Đã đặt lại mật khẩu cho "${staff.username}"` };
  }
}
