import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum InvTransferStatus {
  CHO_DUYET        = 'cho_duyet',
  DA_DUYET         = 'da_duyet',
  DANG_VAN_CHUYEN  = 'dang_van_chuyen',
  DA_NHAN          = 'da_nhan',
  TU_CHOI          = 'tu_choi',
}

export interface InvTransferItem {
  type: 'nguyen_lieu' | 'btp';
  id: string;       // uuid của NL/BTP
  ten?: string;     // snapshot tên để hiển thị lịch sử
  qty: number;
  unit: string;
  note?: string;
}

@Entity('apipos_inv_transfer')
@Index('idx_inv_transfer_status', ['status', 'createdAt'])
@Index('idx_inv_transfer_branches', ['fromBranchId', 'toBranchId'])
export class ApiposInvTransfer {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  code!: string;

  @Column({ name: 'license_id', type: 'uuid', nullable: true })
  licenseId!: string | null;

  @Column({ name: 'from_branch_id', type: 'uuid', nullable: true })
  fromBranchId!: string | null;

  @Column({ name: 'to_branch_id', type: 'uuid' })
  toBranchId!: string;

  @Column({ type: 'varchar', length: 20, default: 'cho_duyet' })
  status!: InvTransferStatus | string;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  items!: InvTransferItem[];

  @Column({ type: 'text', nullable: true })
  reason!: string | null;

  @Column({ name: 'rejected_reason', type: 'text', nullable: true })
  rejectedReason!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;

  @Column({ name: 'approved_by', type: 'uuid', nullable: true })
  approvedBy!: string | null;

  @Column({ name: 'shipped_by', type: 'uuid', nullable: true })
  shippedBy!: string | null;

  @Column({ name: 'received_by', type: 'uuid', nullable: true })
  receivedBy!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt!: Date | null;

  @Column({ name: 'shipped_at', type: 'timestamptz', nullable: true })
  shippedAt!: Date | null;

  @Column({ name: 'received_at', type: 'timestamptz', nullable: true })
  receivedAt!: Date | null;

  @Column({ name: 'rejected_at', type: 'timestamptz', nullable: true })
  rejectedAt!: Date | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
