import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum PosStaffRole {
  OWNER      = 'OWNER',
  MANAGER    = 'MANAGER',
  CASHIER    = 'CASHIER',
  BARISTA    = 'BARISTA',
  WAREHOUSE  = 'WAREHOUSE',
  ACCOUNTANT = 'ACCOUNTANT',
  STAFF      = 'STAFF',
}

@Entity('apipos_pos_staff')
@Index('idx_pos_staff_license', ['licenseId'])
export class ApiposPosStaff {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'license_id', type: 'uuid', nullable: true })
  licenseId!: string | null;

  @Column({ type: 'varchar', length: 100 })
  username!: string;

  /** Hash bcrypt cost 12 — KHÔNG bao giờ trả về field này ra API */
  @Column({ name: 'password_hash', type: 'varchar', length: 200, select: false })
  passwordHash!: string;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName!: string;

  @Column({ name: 'role_code', type: 'varchar', length: 20, default: 'STAFF' })
  roleCode!: PosStaffRole | string;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
