import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { ApiposPosMenuItems } from './apipos-pos-menu-items.entity';

/**
 * Override giá bán theo chi nhánh (Module 13 — GiaBanCN).
 *
 * Logic trong POS load giá:
 *   1. Tìm row này với menuItemId + branchId
 *   2. Nếu tồn tại và is_active = true → dùng giaBanOverride
 *   3. Không có → fallback giaBan của menu
 */
@Entity('apipos_pos_menu_branch_prices')
@Unique('uq_menu_branch_price', ['menuItemId', 'branchId'])
@Index('idx_menu_branch_prices_menu', ['menuItemId'])
@Index('idx_menu_branch_prices_branch', ['branchId'])
export class ApiposPosMenuBranchPrices {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'menu_item_id', type: 'uuid' })
  menuItemId!: string;

  @ManyToOne(() => ApiposPosMenuItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'menu_item_id' })
  menuItem?: ApiposPosMenuItems;

  @Column({ name: 'branch_id', type: 'uuid' })
  branchId!: string;

  /** Giá override (đồng). Nếu 0 hoặc null → dùng giá mặc định. */
  @Column({ name: 'gia_ban_override', type: 'int' })
  giaBanOverride!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
