import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum AdminRole {
  SUPER_ADMIN = 'super_admin', // Toàn quyền
  SALES = 'sales',             // Quản lý license, khách hàng
  SUPPORT = 'support',         // Xem log, không sửa
}

@Entity('apipos_admin_users')
@Index('idx_admin_username', ['username'], { unique: true })
export class ApiposAdminUsers {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  username!: string;

  /** Hash bcrypt (cost 12) — KHÔNG bao giờ trả về field này ra API */
  @Column({ name: 'password_hash', type: 'varchar', length: 200, select: false })
  passwordHash!: string;

  @Column({ type: 'enum', enum: AdminRole, default: AdminRole.SUPPORT })
  role!: AdminRole;

  /**
   * Hash của API token dài hạn để ERP internal gọi admin endpoint.
   * NULL = chưa set. Token thật KHÔNG lưu, chỉ lưu hash.
   */
  @Column({ name: 'api_token_hash', type: 'varchar', length: 200, nullable: true, select: false })
  apiTokenHash!: string | null;

  @Column({ type: 'boolean', default: true })
  active!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
