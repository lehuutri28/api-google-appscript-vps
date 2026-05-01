import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum LoaiThuChi {
  THU = 'THU',
  CHI = 'CHI',
}

export enum ThueLoai {
  /** Nhóm ngành TT 40 (F&B Nhóm III, bán lẻ Nhóm I...) */
  GTGT_TNCN_KINH_DOANH = 'gtgt_tncn_kinh_doanh',
  /** TNCN 5% riêng theo Luật TNCN — lãi tiền gửi NH */
  TNCN_LAI_NH = 'tncn_lai_nh',
  /** Nhóm V cho thuê tài sản — VAT 5% + TNCN 5% */
  TNCN_CHO_THUE = 'tncn_cho_thue',
}

/**
 * Danh mục thu/chi với cờ chịu thuế.
 * Letri 2026-05-01: "Thu nào BỊ đánh thuế thì cộng vào DT chịu thuế.
 * Thu nào KHÔNG bị đánh thuế (như vốn góp) thì KHÔNG cộng."
 *
 * Logic: EFFECTIVE_chiu_thue = COALESCE(thuchi.chiu_thue_override, category.chiu_thue)
 */
@Entity('apipos_finance_categories')
@Index('idx_finance_cat_code', ['code'], { unique: true })
export class ApiposFinanceCategories {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** BAN_HANG / LAI_NH / LUONG / MAT_BANG ... */
  @Column({ type: 'varchar', length: 40, unique: true })
  code!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ type: 'varchar', length: 8, nullable: true })
  icon!: string | null;

  @Column({ type: 'enum', enum: LoaiThuChi })
  loai!: LoaiThuChi;

  /**
   * ⭐ TRUE = cộng vào DT chịu thuế / FALSE = loại trừ.
   * CHỈ có ý nghĩa với loai=THU. Với loai=CHI luôn là chi phí.
   */
  @Column({ name: 'chiu_thue', type: 'boolean', default: false })
  chiuThue!: boolean;

  /** Loại thuế áp dụng — NULL cho CHI hoặc THU không chịu thuế */
  @Column({ name: 'thue_loai', type: 'enum', enum: ThueLoai, nullable: true })
  thueLoai!: ThueLoai | null;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  /** is_default=true → hệ thống tạo sẵn, KHÔNG được xoá qua UI */
  @Column({ name: 'is_default', type: 'boolean', default: false })
  isDefault!: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
