import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposPosPromotions } from './apipos-pos-promotions.entity';

export enum GiftType {
  MENU_ITEM = 'menu_item',   // Tặng món F&B (cộng vào order_items với price=0)
  PHYSICAL = 'physical',     // Tặng quà vật lý (áo, son) — quản lý kho quà riêng
}

/**
 * Kho quà tặng cho promotions loại gift_by_qty / gift_by_amount / buy_x_get_y.
 * Cảnh báo khi stock_remaining ≤ low_stock_alert.
 */
@Entity('apipos_pos_promotion_gifts')
@Index('idx_pos_promo_gifts_promo', ['promotionId'])
export class ApiposPosPromotionGifts {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'promotion_id', type: 'uuid' })
  promotionId!: string;

  @ManyToOne(() => ApiposPosPromotions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'promotion_id' })
  promotion!: ApiposPosPromotions;

  @Column({ name: 'gift_type', type: 'enum', enum: GiftType })
  giftType!: GiftType;

  /** Nếu gift_type=menu_item */
  @Column({ name: 'menu_item_id', type: 'uuid', nullable: true })
  menuItemId!: string | null;

  /** Tên quà vật lý — "Áo thun Wecha size M đen" */
  @Column({ name: 'physical_name', type: 'varchar', length: 200, nullable: true })
  physicalName!: string | null;

  /** Giá trị quy đổi (cho báo cáo chi phí KM) */
  @Column({ name: 'physical_value', type: 'int', default: 0 })
  physicalValue!: number;

  /** Tổng số kho quà nhập */
  @Column({ name: 'stock_total', type: 'int', default: 0 })
  stockTotal!: number;

  /** Còn lại — giảm mỗi lần áp KM thành công */
  @Column({ name: 'stock_remaining', type: 'int', default: 0 })
  stockRemaining!: number;

  /** Cảnh báo khi stock_remaining ≤ N */
  @Column({ name: 'low_stock_alert', type: 'int', default: 5 })
  lowStockAlert!: number;

  /** Số lượng tặng mỗi lần áp KM */
  @Column({ name: 'qty_per_use', type: 'int', default: 1 })
  qtyPerUse!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
