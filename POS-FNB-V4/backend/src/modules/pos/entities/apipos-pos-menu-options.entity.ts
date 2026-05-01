import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposPosMenuItems } from './apipos-pos-menu-items.entity';

export enum OptionGroupType {
  SINGLE = 'single',     // Radio — chọn 1 (đường, đá, size)
  MULTIPLE = 'multiple', // Checkbox — chọn nhiều (topping)
  TEXT = 'text',         // Textarea — ghi chú tự do
}

/**
 * Nhóm tuỳ chỉnh món F&B (đường/đá/topping/size/ghi chú).
 * menu_item_id=NULL → áp cho MỌI món (vd "đường" áp toàn menu).
 */
@Entity('apipos_pos_menu_options')
@Index('idx_pos_menu_opts_item', ['menuItemId'])
export class ApiposPosMenuOptions {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** NULL = option áp cho mọi món */
  @Column({ name: 'menu_item_id', type: 'uuid', nullable: true })
  menuItemId!: string | null;

  @ManyToOne(() => ApiposPosMenuItems, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'menu_item_id' })
  menuItem!: ApiposPosMenuItems | null;

  /** duong / da / topping / size / ghi_chu */
  @Column({ name: 'group_code', type: 'varchar', length: 40 })
  groupCode!: string;

  @Column({ name: 'group_name', type: 'varchar', length: 100 })
  groupName!: string;

  @Column({ name: 'group_type', type: 'enum', enum: OptionGroupType })
  groupType!: OptionGroupType;

  @Column({ type: 'boolean', default: false })
  required!: boolean;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
