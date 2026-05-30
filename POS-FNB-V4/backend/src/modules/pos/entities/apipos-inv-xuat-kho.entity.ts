import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum XuatKhoLyDo {
  BAN_HANG = 'ban_hang',       // Tự động khi đơn hoàn thành
  HAO_HUT = 'hao_hut',         // Hao hụt tự nhiên
  KIEM_KHO = 'kiem_kho',       // Điều chỉnh sau kiểm kho
  HUY_HONG = 'huy_hong',       // Hủy hàng hỏng
  CHUYEN_KHO = 'chuyen_kho',  // Chuyển sang chi nhánh khác
  HOAN_HANG = 'hoan_hang',     // Hoàn kho khi huỷ đơn POS
}

/** Phiếu xuất kho nguyên liệu / BTP */
@Entity('apipos_inv_xuat_kho')
@Index('idx_inv_xuat_kho_ngay', ['ngay'])
@Index('idx_inv_xuat_kho_order', ['orderId'])
export class ApiposInvXuatKho {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'ma_phieu', type: 'varchar', length: 30, unique: true })
  maPhieu!: string;

  /** UUID của NL hoặc BTP */
  @Column({ name: 'item_id', type: 'uuid' })
  itemId!: string;

  /** 'nguyen_lieu' | 'btp' */
  @Column({ name: 'item_type', type: 'varchar', length: 20 })
  itemType!: string;

  @Column({ type: 'date' })
  ngay!: string;

  @Column({ name: 'so_luong', type: 'decimal', precision: 12, scale: 3 })
  soLuong!: number;

  @Column({ type: 'enum', enum: XuatKhoLyDo, default: XuatKhoLyDo.BAN_HANG })
  ly_do!: XuatKhoLyDo;

  /** FK đơn POS — nếu xuất auto khi đơn hoàn thành */
  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId!: string | null;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;

  /**
   * Giá vốn tại thời điểm xuất (đồng / đơn vị).
   * Snapshot bất biến — đơn cũ giữ giá vốn cũ dù NL sau tăng/giảm giá.
   * NL: lấy donGiaTb tại thời điểm xuất. BTP: lấy chi_phi_sx tại thời điểm xuất.
   */
  @Column({ name: 'cost_at_time', type: 'decimal', precision: 18, scale: 4, nullable: true, default: null })
  costAtTime!: number | null;

  @Column({ type: 'text', nullable: true })
  ghi_chu!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
