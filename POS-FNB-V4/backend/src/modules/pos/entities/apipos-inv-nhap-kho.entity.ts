import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/** Phiếu nhập kho nguyên liệu từ nhà cung cấp */
@Entity('apipos_inv_nhap_kho')
@Index('idx_inv_nhap_kho_ngay', ['ngay'])
@Index('idx_inv_nhap_kho_nl', ['nguyenLieuId'])
export class ApiposInvNhapKho {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Mã phiếu nhập */
  @Column({ name: 'ma_phieu', type: 'varchar', length: 30, unique: true })
  maPhieu!: string;

  @Column({ name: 'nguyen_lieu_id', type: 'uuid' })
  nguyenLieuId!: string;

  @Column({ type: 'date' })
  ngay!: string;

  /** Số lượng nhập */
  @Column({ name: 'so_luong', type: 'decimal', precision: 12, scale: 3 })
  soLuong!: number;

  /** Đơn giá nhập (đồng / đơn vị) */
  @Column({ name: 'don_gia', type: 'decimal', precision: 15, scale: 2 })
  donGia!: number;

  /** Tổng tiền = so_luong × don_gia */
  @Column({ name: 'tong_tien', type: 'bigint' })
  tongTien!: string;

  @Column({ name: 'nha_cung_cap', type: 'varchar', length: 200, nullable: true })
  nhaCungCap!: string | null;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;

  @Column({ type: 'text', nullable: true })
  ghi_chu!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
