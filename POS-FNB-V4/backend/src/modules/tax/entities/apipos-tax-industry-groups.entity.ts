import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * 5 nhóm ngành theo Thông tư 40/2021/TT-BTC.
 * Seed khi khởi tạo hệ thống — KHÔNG xoá, chỉ deactivate.
 * Tỷ lệ VAT + TNCN theo nhóm.
 *
 * Nhóm III (F&B) = VAT 3% + TNCN 1.5% — mã ngành 56 (dịch vụ ăn uống).
 */
@Entity('apipos_tax_industry_groups')
export class ApiposTaxIndustryGroups {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** I / II / III / IV / V */
  @Column({ type: 'varchar', length: 10, unique: true })
  code!: string;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  /** Mô tả ngắn các ngành nghề thuộc nhóm */
  @Column({ type: 'text', nullable: true })
  description!: string | null;

  /** Ví dụ ngành nghề */
  @Column({ type: 'text', nullable: true })
  examples!: string | null;

  /**
   * Tỷ lệ VAT (GTGT) — decimal.
   * Nhóm I: 0.01, Nhóm II: 0.05, Nhóm III: 0.03, Nhóm IV: 0.02, Nhóm V: 0.05
   * Mốc thuế NĐ 141 — không sửa hardcode, đọc từ apipos_tax_industry_groups
   */
  @Column({ name: 'vat_rate', type: 'decimal', precision: 5, scale: 4 })
  vatRate!: number;

  /**
   * Tỷ lệ TNCN — decimal.
   * Nhóm I: 0.005, Nhóm II: 0.02, Nhóm III: 0.015, Nhóm IV: 0.01, Nhóm V: 0.05
   */
  @Column({ name: 'tncn_rate', type: 'decimal', precision: 5, scale: 4 })
  tncnRate!: number;

  /** Mã ngành VSIC thuộc nhóm (vd "56" cho F&B) — JSON array */
  @Column({ name: 'vsic_codes', type: 'jsonb', default: '[]' })
  vsicCodes!: string[];

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
