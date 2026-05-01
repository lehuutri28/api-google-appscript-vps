import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 4 mốc cảnh báo thuế theo NĐ 141 — Letri chốt 2026-05-01.
 *
 * Mốc 1: 0 — 999.999.999      (An Toàn — xanh)
 * Mốc 2: 1.000.000.000 — 3.000.000.000  (Linh Hoạt — vàng)
 * Mốc 3: 3.000.000.001 — 50.000.000.000 (Cảnh Báo — cam)
 * Mốc 4: 50.000.000.001 — ∞   (Nguy Hiểm — đỏ)
 *
 * QUAN TRỌNG: min/max liên tiếp — DT=3 tỷ tròn vẫn ở Mốc 2 (max=3.000.000.000).
 * DT=3.000.000.001 mới sang Mốc 3 (min=3.000.000.001).
 */
@Entity('apipos_tax_thresholds')
export class ApiposTaxThresholds {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Số thứ tự mốc (1-4) */
  @Column({ name: 'moc_id', type: 'int', unique: true })
  mocId!: number;

  /** Ngưỡng doanh thu tối thiểu (đồng) */
  @Column({ name: 'nguong_min', type: 'bigint' })
  nguongMin!: string; // bigint → string để tránh JS number overflow

  /** Ngưỡng doanh thu tối đa (đồng) */
  @Column({ name: 'nguong_max', type: 'bigint' })
  nguongMax!: string;

  @Column({ type: 'varchar', length: 100 })
  ten!: string;

  /** green / yellow / orange / red */
  @Column({ type: 'varchar', length: 20 })
  mau!: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  icon!: string | null;

  @Column({ type: 'text', nullable: true })
  mo_ta!: string | null;

  /** Loại kê khai: Báo cáo năm / Theo Quý / Theo Tháng */
  @Column({ type: 'varchar', length: 50, nullable: true })
  ke_khai!: string | null;

  /** nam / quy / thang */
  @Column({ type: 'varchar', length: 20, nullable: true })
  ke_khai_chu_ky!: string | null;

  /** BẮT BUỘC / KHÔNG */
  @Column({ type: 'varchar', length: 20, nullable: true })
  hddt!: string | null;

  /** BẮT BUỘC / Tùy chọn / KHÔNG */
  @Column({ type: 'varchar', length: 20, nullable: true })
  so_sach!: string | null;

  @Column({ type: 'text', nullable: true })
  phat!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
