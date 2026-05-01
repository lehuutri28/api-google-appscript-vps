import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * Audit log tồn kho — ghi mọi thay đổi tồn kho để trace.
 * Không xoá bản ghi này — immutable audit trail.
 * Dùng để tính lại tồn kho nếu cần (event sourcing nhẹ).
 */
@Entity('apipos_inv_log_kho')
@Index('idx_inv_log_kho_item', ['itemId', 'itemType'])
@Index('idx_inv_log_kho_created', ['createdAt'])
export class ApiposInvLogKho {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'item_id', type: 'uuid' })
  itemId!: string;

  /** 'nguyen_lieu' | 'btp' */
  @Column({ name: 'item_type', type: 'varchar', length: 20 })
  itemType!: string;

  /** 'nhap' | 'xuat' | 'dieu_chinh' */
  @Column({ type: 'varchar', length: 20 })
  hanh_dong!: string;

  /** Số lượng thay đổi (dương = nhập, âm = xuất) */
  @Column({ name: 'delta', type: 'decimal', precision: 12, scale: 3 })
  delta!: number;

  /** Tồn kho trước khi thay đổi */
  @Column({ name: 'ton_truoc', type: 'decimal', precision: 12, scale: 3 })
  tonTruoc!: number;

  /** Tồn kho sau khi thay đổi */
  @Column({ name: 'ton_sau', type: 'decimal', precision: 12, scale: 3 })
  tonSau!: number;

  /** Ref ID (nhap_kho_id hoặc xuat_kho_id) */
  @Column({ name: 'ref_id', type: 'uuid', nullable: true })
  refId!: string | null;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
