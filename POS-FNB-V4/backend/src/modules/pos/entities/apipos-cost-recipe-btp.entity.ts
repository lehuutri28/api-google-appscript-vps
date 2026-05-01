import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * Công thức BTP — định mức nguyên liệu hoặc BTP con để sản xuất 1 mẻ BTP.
 *
 * Hỗ trợ NESTED 2-3 cấp: BTP_A có thể chứa BTP_B (loai='BTP') ngoài NL.
 *
 * Ví dụ "Trà Sữa Cốt 1L":
 *  - 50g trà đen (NL)
 *  - 200g sữa đặc (NL)
 *  - 100ml siro đường (BTP — tự nấu trước)
 *  → yield_qty = 1000ml
 */
@Entity('apipos_cost_recipe_btp')
@Index('idx_cost_recipe_btp_parent', ['btpId'])
export class ApiposCostRecipeBtp {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** BTP cha (sản phẩm đầu ra của công thức) */
  @Column({ name: 'btp_id', type: 'uuid' })
  btpId!: string;

  /** Loại thành phần: NL (nguyên liệu gốc) hoặc BTP (bán thành phẩm con) */
  @Column({ type: 'enum', enum: ['NL', 'BTP'], default: 'NL' })
  loai!: 'NL' | 'BTP';

  /** Polymorphic FK: trỏ tới apipos_inv_nguyen_lieu.id HOẶC apipos_inv_btp.id tuỳ loai */
  @Column({ name: 'ingredient_id', type: 'uuid' })
  ingredientId!: string;

  /** Số lượng dùng (theo don_vi) */
  @Column({ type: 'decimal', precision: 18, scale: 4 })
  so_luong!: string;

  /** Đơn vị: kg/g/l/ml/cai/... */
  @Column({ type: 'varchar', length: 20 })
  don_vi!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
