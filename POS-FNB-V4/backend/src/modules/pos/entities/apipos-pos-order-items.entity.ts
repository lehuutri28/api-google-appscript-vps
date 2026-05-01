import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposPosOrders } from './apipos-pos-orders.entity';
import { ApiposPosMenuItems } from './apipos-pos-menu-items.entity';

@Entity('apipos_pos_order_items')
@Index('idx_pos_order_items_order', ['orderId'])
export class ApiposPosOrderItems {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @ManyToOne(() => ApiposPosOrders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order!: ApiposPosOrders;

  @Column({ name: 'menu_item_id', type: 'uuid' })
  menuItemId!: string;

  @ManyToOne(() => ApiposPosMenuItems)
  @JoinColumn({ name: 'menu_item_id' })
  menuItem!: ApiposPosMenuItems;

  /** Snapshot tên món lúc bán — tránh thay tên sau ảnh hưởng lịch sử */
  @Column({ name: 'ten_snapshot', type: 'varchar', length: 200 })
  tenSnapshot!: string;

  @Column({ type: 'int' })
  qty!: number;

  /** Giá base lúc bán (snapshot) */
  @Column({ name: 'gia_ban', type: 'int' })
  giaBan!: number;

  /** Giá vốn lúc bán (snapshot) */
  @Column({ name: 'gia_von', type: 'int', default: 0 })
  giaVon!: number;

  /** Giá sau options (base + extra_price options) × qty */
  @Column({ name: 'tong_tien', type: 'int' })
  tongTien!: number;

  /** Món được tặng (buy_x_get_y) — price=0, vẫn tính cost */
  @Column({ name: 'is_gift', type: 'boolean', default: false })
  isGift!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
