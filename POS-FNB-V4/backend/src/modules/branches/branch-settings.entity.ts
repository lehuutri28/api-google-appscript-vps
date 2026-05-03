import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposBranches } from './entities/apipos-branches.entity';

@Entity('apipos_branch_settings')
export class ApiposBranchSettings {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'branch_id', type: 'uuid', unique: true })
  branchId!: string;

  @OneToOne(() => ApiposBranches, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'branch_id' })
  branch?: ApiposBranches;

  /** Header hiển thị trên bill (tên shop, địa chỉ, SĐT) */
  @Column({ name: 'receipt_header', type: 'text', nullable: true })
  receiptHeader!: string | null;

  /** Footer bill (cảm ơn, lưu ý) */
  @Column({ name: 'receipt_footer', type: 'text', nullable: true })
  receiptFooter!: string | null;

  /** Loại máy in: '80mm' | '58mm' | 'a4' */
  @Column({ name: 'printer_type', type: 'varchar', length: 30, default: '80mm' })
  printerType!: string;

  /** Bật/tắt VAT trên bill */
  @Column({ name: 'tax_enabled', type: 'boolean', default: false })
  taxEnabled!: boolean;

  /** Bật/tắt tích điểm */
  @Column({ name: 'point_enabled', type: 'boolean', default: true })
  pointEnabled!: boolean;

  /** Extra config dạng JSON (mở rộng sau) */
  @Column({ type: 'jsonb', default: {} })
  extra!: Record<string, unknown>;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
