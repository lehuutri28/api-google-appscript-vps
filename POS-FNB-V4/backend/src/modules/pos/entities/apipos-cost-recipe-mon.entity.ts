import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * Công thức món bán — định mức NL/BTP cho 1 cốc/phần món.
 *
 * Ví dụ "Trà Sữa Wecha L":
 *  - 250ml Trà Sữa Cốt (BTP)
 *  - 30g đường (NL)
 *  - 1 ly nhựa (NL bao bì)
 */
@Entity('apipos_cost_recipe_mon')
@Index('idx_cost_recipe_mon_parent', ['menuItemId'])
export class ApiposCostRecipeMon {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Món cha */
  @Column({ name: 'menu_item_id', type: 'uuid' })
  menuItemId!: string;

  /** Loại thành phần */
  @Column({ type: 'enum', enum: ['NL', 'BTP'], default: 'NL' })
  loai!: 'NL' | 'BTP';

  /** Polymorphic FK: NL.id hoặc BTP.id */
  @Column({ name: 'ingredient_id', type: 'uuid' })
  ingredientId!: string;

  /** Số lượng dùng cho 1 cốc */
  @Column({ type: 'decimal', precision: 18, scale: 4 })
  so_luong!: string;

  @Column({ type: 'varchar', length: 20 })
  don_vi!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
