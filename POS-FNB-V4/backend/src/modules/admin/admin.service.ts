import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { ApiposAdminUsers, AdminRole } from './entities/apipos-admin-users.entity';
import { ApiposAdminSessions } from './entities/apipos-admin-sessions.entity';

export interface AdminJwtPayload {
  sub: string;       // admin_id
  username: string;
  role: AdminRole;
  iat?: number;
  exp?: number;
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(ApiposAdminUsers)
    private readonly adminUsers: Repository<ApiposAdminUsers>,
    @InjectRepository(ApiposAdminSessions)
    private readonly adminSessions: Repository<ApiposAdminSessions>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Login admin — xác thực username/password, trả về JWT.
   */
  async login(
    username: string,
    password: string,
    ip?: string,
    ua?: string,
  ): Promise<{ token: string; expiresIn: string }> {
    // Lấy kèm password_hash (select: false trong entity)
    const admin = await this.adminUsers
      .createQueryBuilder('a')
      .addSelect('a.password_hash')
      .where('a.username = :username AND a.active = true', { username })
      .getOne();

    if (!admin) throw new UnauthorizedException('Sai username hoặc mật khẩu');

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) throw new UnauthorizedException('Sai username hoặc mật khẩu');

    const payload: AdminJwtPayload = {
      sub: admin.id,
      username: admin.username,
      role: admin.role,
    };

    const expiresIn = this.configService.get<string>('ADMIN_JWT_EXPIRES_IN', '8h');
    const token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('ADMIN_JWT_SECRET'),
      expiresIn,
    });

    // Lưu session
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 8);
    await this.adminSessions.save(
      this.adminSessions.create({ adminId: admin.id, token, ip, ua, expiresAt }),
    );

    return { token, expiresIn };
  }

  async findById(id: string): Promise<ApiposAdminUsers> {
    const admin = await this.adminUsers.findOne({ where: { id } });
    if (!admin) throw new NotFoundException('Admin không tồn tại');
    return admin;
  }

  /**
   * Tạo admin đầu tiên (superadmin) — chỉ dùng qua seed script hoặc CLI.
   * Sprint 1: hỗ trợ tạo qua API (admin tự quản) — bảo vệ bằng SUPER_ADMIN role.
   */
  async createAdmin(
    username: string,
    password: string,
    role: AdminRole = AdminRole.SUPPORT,
  ): Promise<ApiposAdminUsers> {
    const existing = await this.adminUsers.findOne({ where: { username } });
    if (existing) throw new ConflictException(`Username "${username}" đã tồn tại`);

    const passwordHash = await bcrypt.hash(password, 12);
    const admin = this.adminUsers.create({ username, passwordHash, role });
    return this.adminUsers.save(admin);
  }
}
