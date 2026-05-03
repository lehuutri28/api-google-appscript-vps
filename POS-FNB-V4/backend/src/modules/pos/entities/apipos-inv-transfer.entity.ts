import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum TransferStatus {
  HOAN_THANH = 'hoan_thanh',
  DA_HUY = 'da_huy',
}

/**
 * Phiếu điều chuyển kho giữa chi nhánh (Module 14).
 * Immutable sau khi tạo — audit trail.
 */
@Entity('apipos_inv_transfer')
@Index('idx_transfer_customer', ['customerId'])
@Index('idx_transfer_from', ['fromBranchId'])
@Index('idx_transfer_to', ['toBranchId'])
export class ApiposInvTransfer {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  /** Mã phiếu hiển thị — dạng DC-YYYYMMDD-XXXX */
  @Column({ name: 'ma_phieu', type: 'varchar', length: 30, unique: true })
  maPhieu!: string;

  @Column({ name: 'from_branch_id', type: 'uuid' })
  fromBranchId!: string;

  @Column({ name: 'to_branch_id', type: 'uuid' })
  toBranchId!: string;

  @Column({
    name: 'trang_thai',
    type: 'varchar',
    length: 20,
    default: TransferStatus.HOAN_THANH,
  })
  trangThai!: TransferStatus;

  @Column({ type: 'text', nullable: true })
  ghi_chu!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
