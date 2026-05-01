import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposCustomers } from '../../customer/entities/apipos-customers.entity';
import { ApiposLicSheetBindings } from './apipos-lic-sheet-bindings.entity';
import { ApiposLicApiCallLogs } from './apipos-lic-api-call-logs.entity';

export enum LicensePlan {
  TRIAL = 'trial',       // 7 ngày thử
  BASIC = 'basic',       // 1 tháng
  PRO = 'pro',           // 1 năm
  ENTERPRISE = 'enterprise', // vô thời hạn
}

@Entity('apipos_lic_keys')
@Index('idx_lic_keys_license_key', ['licenseKey'], { unique: true })
@Index('idx_lic_keys_customer', ['customerId'])
export class ApiposLicKeys {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** License key duy nhất — Apps Script dùng header x-license-key */
  @Column({ name: 'license_key', type: 'varchar', length: 100, unique: true })
  licenseKey!: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  @ManyToOne(() => ApiposCustomers, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer!: ApiposCustomers;

  @Column({ type: 'enum', enum: LicensePlan, default: LicensePlan.TRIAL })
  plan!: LicensePlan;

  /** Số lần gọi API tối đa mỗi ngày (0 = unlimited) */
  @Column({ name: 'max_daily_calls', type: 'int', default: 1000 })
  maxDailyCalls!: number;

  /** Ngày hết hạn — NULL với plan enterprise */
  @Column({ name: 'expire_date', type: 'timestamptz', nullable: true })
  expireDate!: Date | null;

  @Column({ type: 'boolean', default: true })
  active!: boolean;

  @Column({ name: 'last_used_at', type: 'timestamptz', nullable: true })
  lastUsedAt!: Date | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => ApiposLicSheetBindings, (b) => b.license)
  sheetBindings!: ApiposLicSheetBindings[];

  @OneToMany(() => ApiposLicApiCallLogs, (l) => l.license)
  apiCallLogs!: ApiposLicApiCallLogs[];
}
