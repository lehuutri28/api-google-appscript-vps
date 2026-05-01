import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum AssetTrangThai {
  DANG_DUNG = 'dang_dung',
  DA_THANH_LY = 'da_thanh_ly',
  HONG = 'hong',
}

/**
 * Tài sản cố định (TSCĐ) — theo TT 45/2013/TT-BTC.
 * Cron job daily tính khấu hao và ghi tự động vào apipos_finance_thuchi
 * với category=KHAU_HAO_TSCD.
 *
 * Công thức khấu hao ngày:
 *   KH_ngay = (nguyen_gia - gia_tri_thanh_ly) / (so_nam_phan_bo × 365)
 */
@Entity('apipos_finance_assets')
@Index('idx_finance_assets_branch', ['branchId'])
@Index('idx_finance_assets_trang_thai', ['trangThai'])
export class ApiposFinanceAssets {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Ví dụ: "Máy pha cà phê La Marzocco" */
  @Column({ type: 'varchar', length: 200 })
  ten!: string;

  /** Giá mua ban đầu (đồng) */
  @Column({ name: 'nguyen_gia', type: 'bigint' })
  nguyenGia!: string;

  @Column({ name: 'ngay_mua', type: 'date' })
  ngayMua!: string;

  /** 3 / 5 / 7 / 10 năm theo TT 45/2013 */
  @Column({ name: 'so_nam_phan_bo', type: 'int' })
  soNamPhanBo!: number;

  /** Giá trị còn lại sau hết hạn khấu hao */
  @Column({ name: 'gia_tri_thanh_ly', type: 'bigint', default: 0 })
  giaTriThanhLy!: string;

  @Column({
    name: 'trang_thai',
    type: 'enum',
    enum: AssetTrangThai,
    default: AssetTrangThai.DANG_DUNG,
  })
  trangThai!: AssetTrangThai;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ type: 'text', nullable: true })
  ghi_chu!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
