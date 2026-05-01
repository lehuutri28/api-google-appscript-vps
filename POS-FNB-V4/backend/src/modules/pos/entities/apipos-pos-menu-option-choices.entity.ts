import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposPosMenuOptions } from './apipos-pos-menu-options.entity';

/**
 * Lựa chọn cụ thể trong nhóm tuỳ chỉnh.
 * Ví dụ: nhóm "Topping" → choices ["Trân Châu Đen +10k", "Pudding Trứng +10k"]
 */
@Entity('apipos_pos_menu_option_choices')
@Index('idx_pos_menu_choices_option', ['optionId'])
export class ApiposPosMenuOptionChoices {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'option_id', type: 'uuid' })
  optionId!: string;

  @ManyToOne(() => ApiposPosMenuOptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'option_id' })
  option!: ApiposPosMenuOptions;

  /** "0%" / "Trân Châu Đen" / "Size L" */
  @Column({ type: 'varchar', length: 100 })
  label!: string;

  /** Giá cộng thêm (đồng) — 0 cho đường/đá, 10000 cho topping */
  @Column({ name: 'extra_price', type: 'int', default: 0 })
  extraPrice!: number;

  /** Giá vốn cộng thêm — cho cost engine Sprint 3 */
  @Column({ name: 'extra_cost', type: 'int', default: 0 })
  extraCost!: number;

  /** Có check tồn kho topping không */
  @Column({ name: 'stock_check', type: 'boolean', default: false })
  stockCheck!: boolean;

  /** Link sang BTP để trừ kho khi bán topping */
  @Column({ name: 'stock_item_id', type: 'uuid', nullable: true })
  stockItemId!: string | null;

  /** Mặc định chọn (đường 70%, đá 50%) */
  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault!: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
