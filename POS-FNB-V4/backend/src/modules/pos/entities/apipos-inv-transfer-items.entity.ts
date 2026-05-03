import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposInvTransfer } from './apipos-inv-transfer.entity';

/**
 * Chi tiết phiếu điều chuyển (Module 14).
 */
@Entity('apipos_inv_transfer_items')
@Index('idx_transfer_items_transfer', ['transferId'])
export class ApiposInvTransferItems {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'transfer_id', type: 'uuid' })
  transferId!: string;

  @ManyToOne(() => ApiposInvTransfer, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'transfer_id' })
  transfer?: ApiposInvTransfer;

  /** ID của nguyen_lieu hoặc btp */
  @Column({ name: 'item_id', type: 'uuid' })
  itemId!: string;

  /** 'nguyen_lieu' | 'btp' */
  @Column({ name: 'item_type', type: 'varchar', length: 20, default: 'nguyen_lieu' })
  itemType!: string;

  @Column({ name: 'so_luong', type: 'decimal', precision: 12, scale: 3 })
  soLuong!: number;

  @Column({ name: 'don_vi', type: 'varchar', length: 20 })
  donVi!: string;

  @Column({ type: 'text', nullable: true })
  ghi_chu!: string | null;
}
