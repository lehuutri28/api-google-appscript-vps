import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposPosPromotions } from './apipos-pos-promotions.entity';

/**
 * Chi tiết món trong combo.
 * Ví dụ "Combo 2 trà sữa + 1 bánh = 90k":
 *   Row 1: category_id=tra_sua, qty_required=2
 *   Row 2: category_id=banh, qty_required=1
 */
@Entity('apipos_pos_promotion_combo_items')
@Index('idx_pos_combo_items_promo', ['promotionId'])
export class ApiposPosPromotionComboItems {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'promotion_id', type: 'uuid' })
  promotionId!: string;

  @ManyToOne(() => ApiposPosPromotions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'promotion_id' })
  promotion!: ApiposPosPromotions;

  /** NULL = áp cho bất kỳ món trong category */
  @Column({ name: 'menu_item_id', type: 'uuid', nullable: true })
  menuItemId!: string | null;

  /** NULL = chỉ định 1 món cụ thể */
  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId!: string | null;

  @Column({ name: 'qty_required', type: 'int' })
  qtyRequired!: number;
}
