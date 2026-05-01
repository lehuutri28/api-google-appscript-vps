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
import { ApiposPosCategories } from './apipos-pos-categories.entity';

@Entity('apipos_pos_menu_items')
@Index('idx_pos_menu_items_category', ['categoryId'])
@Index('idx_pos_menu_items_active', ['isActive'])
export class ApiposPosMenuItems {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId!: string | null;

  @ManyToOne(() => ApiposPosCategories, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category!: ApiposPosCategories | null;

  @Column({ type: 'varchar', length: 200 })
  ten!: string;

  @Column({ type: 'text', nullable: true })
  mo_ta!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  image_url!: string | null;

  /** Giá bán (đồng) */
  @Column({ name: 'gia_ban', type: 'int' })
  giaBan!: number;

  /** Giá vốn nguyên liệu (đồng) — Sprint 3 tính tự động từ BOM */
  @Column({ name: 'gia_von', type: 'int', default: 0 })
  giaVon!: number;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'is_available', type: 'boolean', default: true })
  isAvailable!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
