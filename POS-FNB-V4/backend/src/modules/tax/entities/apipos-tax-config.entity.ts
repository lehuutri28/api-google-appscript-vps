import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

/**
 * Cấu hình thuế hệ thống — key/value store cho các mốc NĐ 141.
 *
 * Keys quan trọng (seed sẵn, KHÔNG xoá):
 *   MOC_1 = 999999999       (<1 tỷ — An Toàn, miễn thuế)
 *   MOC_2 = 3000000000      (1-3 tỷ — Linh Hoạt, GTGT+TNCN)
 *   MOC_3 = 50000000000     (3-50 tỷ — Cảnh Báo, Cách 2 LN)
 *   MOC_4 = 999999999999    (>50 tỷ — Nguy Hiểm, tạm nộp tháng)
 *   VAT_RATE = 0.03         (Nhóm III F&B)
 *   TNCN_PCT_REV = 0.015    (Nhóm III F&B, Cách 1 doanh thu)
 *   TNCN_PCT_PROFIT = 0.20  (Cách 2 lợi nhuận — Mốc 3+4)
 *
 * Mốc thuế NĐ 141 — không sửa hardcode, đọc từ apipos_tax_config
 */
@Entity('apipos_tax_config')
export class ApiposTaxConfig {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  key!: string;

  /** Giá trị lưu dạng string — parse tùy theo loại (số, %, boolean) */
  @Column({ type: 'varchar', length: 200 })
  value!: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  unit!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  /** Có cho phép admin sửa qua UI không */
  @Column({ name: 'is_editable', type: 'boolean', default: false })
  isEditable!: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
