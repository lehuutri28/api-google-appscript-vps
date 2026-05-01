import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * Bán thành phẩm (BTP) — nguyên liệu đã qua sơ chế sẵn sàng dùng cho pha chế.
 * Ví dụ: Trân châu đen đã nấu, Siro dâu pha sẵn, Kem cheese.
 *
 * BTP staff POS có thể thấy (để biết tồn topping khi bán).
 * BOM (công thức NL → BTP) nằm ở module riêng Sprint 3.
 */
@Entity('apipos_inv_btp')
@Index('idx_inv_btp_code', ['code'], { unique: true })
export class ApiposInvBtp {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  code!: string;

  @Column({ type: 'varchar', length: 200 })
  ten!: string;

  @Column({ type: 'varchar', length: 20, default: 'phan' })
  don_vi!: string;

  @Column({ name: 'ton_kho', type: 'decimal', precision: 12, scale: 3, default: 0 })
  tonKho!: number;

  @Column({ name: 'ton_toi_thieu', type: 'decimal', precision: 12, scale: 3, default: 0 })
  tonToiThieu!: number;

  /** Chi phí sản xuất 1 đơn vị BTP — tính từ BOM Sprint 3 */
  @Column({ name: 'chi_phi_sx', type: 'decimal', precision: 15, scale: 2, default: 0 })
  chiPhiSx!: number;

  /**
   * Sản lượng đầu ra của 1 mẻ (theo yield_unit).
   * Vd công thức nấu trân châu: 200g bột + 100g đường → yield_qty=300, yield_unit='g'
   * Cost engine chia totalNLCost cho yield_qty (đã chuẩn hóa) để ra cost/đơn vị.
   * Default = 1 → giả sử công thức cho ra đúng 1 đơn vị BTP.
   */
  @Column({ name: 'yield_qty', type: 'decimal', precision: 18, scale: 4, default: 1 })
  yieldQty!: string;

  @Column({ name: 'yield_unit', type: 'varchar', length: 20, nullable: true })
  yieldUnit!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
