import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposLicKeys } from './apipos-lic-keys.entity';

export enum ApiCallStatus {
  SUCCESS = 'success',
  RATE_LIMITED = 'rate_limited',
  EXPIRED = 'expired',
  INVALID = 'invalid',
  ERROR = 'error',
}

@Entity('apipos_lic_api_call_logs')
@Index('idx_api_call_logs_license', ['licenseId'])
@Index('idx_api_call_logs_created', ['createdAt'])
export class ApiposLicApiCallLogs {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'license_id', type: 'uuid' })
  licenseId!: string;

  @ManyToOne(() => ApiposLicKeys, (l) => l.apiCallLogs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'license_id' })
  license!: ApiposLicKeys;

  /** Endpoint được gọi (vd "/v1/tax/calculate") */
  @Column({ type: 'varchar', length: 200 })
  endpoint!: string;

  /** HTTP method */
  @Column({ type: 'varchar', length: 10 })
  method!: string;

  @Column({ type: 'enum', enum: ApiCallStatus, default: ApiCallStatus.SUCCESS })
  status!: ApiCallStatus;

  /** IP của caller (Apps Script server IP) */
  @Column({ type: 'varchar', length: 50, nullable: true })
  ip!: string | null;

  /** User-Agent header */
  @Column({ type: 'varchar', length: 500, nullable: true })
  ua!: string | null;

  /** Thời gian xử lý request (ms) */
  @Column({ name: 'duration_ms', type: 'int', nullable: true })
  durationMs!: number | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
