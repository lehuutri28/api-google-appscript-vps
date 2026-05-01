import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum NguyenLieuDonVi {
  KG = 'kg',
  G = 'g',
  L = 'l',
  ML = 'ml',
  CAI = 'cai',
  GOI = 'goi',
  HOP = 'hop',
  CHAI = 'chai',
}

/**
 * Nguyên liệu kho — danh mục NL mua từ NCC.
 * BẢO MẬT: NL chứa công thức. RBAC bảo vệ endpoint này.
 * Staff POS KHÔNG được thấy NL — chỉ xem BTP (bán thành phẩm).
 */
@Entity('apipos_inv_nguyen_lieu')
@Index('idx_inv_nl_code', ['code'], { unique: true })
export class ApiposInvNguyenLieu {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  code!: string;

  @Column({ type: 'varchar', length: 200 })
  ten!: string;

  @Column({ type: 'enum', enum: NguyenLieuDonVi, default: NguyenLieuDonVi.KG })
  don_vi!: NguyenLieuDonVi;

  /** Tồn kho hiện tại (theo don_vi) */
  @Column({ name: 'ton_kho', type: 'decimal', precision: 12, scale: 3, default: 0 })
  tonKho!: number;

  /** Ngưỡng cảnh báo tồn thấp */
  @Column({ name: 'ton_toi_thieu', type: 'decimal', precision: 12, scale: 3, default: 0 })
  tonToiThieu!: number;

  /** Đơn giá trung bình gần nhất (đồng / đơn vị) — dùng cho cost engine */
  @Column({ name: 'don_gia_tb', type: 'decimal', precision: 15, scale: 2, default: 0 })
  donGiaTb!: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'text', nullable: true })
  ghi_chu!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
