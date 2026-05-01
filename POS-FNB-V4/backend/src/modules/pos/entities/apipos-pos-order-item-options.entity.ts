import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposPosOrderItems } from './apipos-pos-order-items.entity';
import { ApiposPosMenuOptions } from './apipos-pos-menu-options.entity';
import { ApiposPosMenuOptionChoices } from './apipos-pos-menu-option-choices.entity';

/**
 * Lưu lựa chọn tuỳ chỉnh mỗi order item.
 * Snapshot extra_price tại thời điểm bán — giá topping tăng sau không ảnh hưởng đơn cũ.
 */
@Entity('apipos_pos_order_item_options')
@Index('idx_pos_order_item_opts_item', ['orderItemId'])
export class ApiposPosOrderItemOptions {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'order_item_id', type: 'uuid' })
  orderItemId!: string;

  @ManyToOne(() => ApiposPosOrderItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_item_id' })
  orderItem!: ApiposPosOrderItems;

  @Column({ name: 'option_id', type: 'uuid' })
  optionId!: string;

  @ManyToOne(() => ApiposPosMenuOptions)
  @JoinColumn({ name: 'option_id' })
  option!: ApiposPosMenuOptions;

  /** NULL nếu group_type=text (ghi chú tự do) */
  @Column({ name: 'choice_id', type: 'uuid', nullable: true })
  choiceId!: string | null;

  @ManyToOne(() => ApiposPosMenuOptionChoices, { nullable: true })
  @JoinColumn({ name: 'choice_id' })
  choice!: ApiposPosMenuOptionChoices | null;

  /** Dùng cho group_type=text */
  @Column({ name: 'value_text', type: 'text', nullable: true })
  valueText!: string | null;

  /** Snapshot giá extra tại thời điểm bán */
  @Column({ name: 'extra_price', type: 'int', default: 0 })
  extraPrice!: number;

  @Column({ name: 'extra_cost', type: 'int', default: 0 })
  extraCost!: number;
}
