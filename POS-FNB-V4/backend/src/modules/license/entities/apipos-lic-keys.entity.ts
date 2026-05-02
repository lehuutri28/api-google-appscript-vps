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

/**
 * LicensePlan enum — giữ lại để backward-compat với code cũ dùng LicensePlan.TRIAL, v.v.
 * Từ migration AutoPosKeyFlow, cột plan đổi sang varchar(20) để chứa thêm '1m'|'6m'|'1y'|'lifetime'.
 * Map: TRIAL=trial, BASIC=basic(1m), PRO=pro(1y), ENTERPRISE=enterprise(lifetime)
 */
export enum LicensePlan {
  TRIAL = 'trial',
  BASIC = 'basic',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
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

  /**
   * Gói license — varchar(20) sau migration AutoPosKeyFlow 2/5/2026.
   * Value hợp lệ: 'trial'|'basic'|'pro'|'enterprise'|'1m'|'6m'|'1y'|'lifetime'
   * Dùng LicensePlan enum hoặc string plan_code từ orders.
   */
  @Column({ type: 'varchar', length: 20, default: LicensePlan.TRIAL })
  plan!: string;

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

  // ─── Mở rộng 2/5/2026 — auto-poskey flow ──────────────────────────────────

  /** Nguồn cấp key: 'order_paid'|'order_promo_free'|'zalo_keypos'|'manual' */
  @Column({ type: 'varchar', length: 20, default: 'manual' })
  source!: string;

  /** FK tới đơn hàng đã sinh ra key này — NULL nếu manual */
  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId!: string | null;

  /** 'time_limited' hoặc 'lifetime' (expires_at sẽ NULL khi lifetime) */
  @Column({ name: 'duration_type', type: 'varchar', length: 20, default: 'time_limited' })
  durationType!: 'time_limited' | 'lifetime';

  /** Số tiền đã thanh toán cho key này (0 nếu trial/promo free) */
  @Column({ name: 'paid_amount', type: 'numeric', precision: 12, scale: 0, default: 0 })
  paidAmount!: number;

  /** URL Google Sheet đã copy và share cho khách */
  @Column({ name: 'sheet_url', type: 'text', nullable: true })
  sheetUrl!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => ApiposLicSheetBindings, (b) => b.license)
  sheetBindings!: ApiposLicSheetBindings[];

  @OneToMany(() => ApiposLicApiCallLogs, (l) => l.license)
  apiCallLogs!: ApiposLicApiCallLogs[];
}
