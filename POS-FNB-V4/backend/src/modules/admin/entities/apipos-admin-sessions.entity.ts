import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposAdminUsers } from './apipos-admin-users.entity';

@Entity('apipos_admin_sessions')
@Index('idx_admin_sessions_admin', ['adminId'])
@Index('idx_admin_sessions_expires', ['expiresAt'])
export class ApiposAdminSessions {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'admin_id', type: 'uuid' })
  adminId!: string;

  @ManyToOne(() => ApiposAdminUsers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'admin_id' })
  admin!: ApiposAdminUsers;

  /** JWT token (lưu để có thể revoke — Sprint 2 chuyển sang blacklist Redis) */
  @Column({ type: 'text' })
  token!: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ip!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  ua!: string | null;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
  revokedAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
