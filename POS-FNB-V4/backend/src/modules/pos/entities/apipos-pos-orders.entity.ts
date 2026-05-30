import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum OrderStatus {
  PENDING = 'pending',           // Mới tạo
  CONFIRMED = 'confirmed',       // Đã xác nhận
  PREPARING = 'preparing',       // Đang pha chế
  READY = 'ready',               // Xong, chờ lấy
  HOAN_THANH = 'hoan_thanh',    // Hoàn thành — trigger ghi thu finance
  DA_HUY = 'da_huy',
}

export enum OrderKenh {
  POS = 'pos',
  SHOPEE = 'shopee',
  GRAB = 'grab',
  GOFOOD = 'gofood',
  BEFOOD = 'befood',
  DIRECT_ONLINE = 'direct_online',
}

@Entity('apipos_pos_orders')
@Index('idx_pos_orders_status', ['trangThai'])
@Index('idx_pos_orders_branch', ['branchId'])
@Index('idx_pos_orders_created', ['createdAt'])
@Index('idx_pos_orders_customer', ['customerId'])
export class ApiposPosOrders {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Mã đơn hiển thị — tự sinh dạng ORD-YYYYMMDD-XXXX */
  @Column({ name: 'ma_don', type: 'varchar', length: 30, unique: true })
  maDon!: string;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId!: string | null;

  @Column({ type: 'enum', enum: OrderKenh, default: OrderKenh.POS })
  kenh!: OrderKenh;

  @Column({ name: 'trang_thai', type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  trangThai!: OrderStatus;

  /** Tổng tiền trước giảm giá */
  @Column({ name: 'tong_truoc_giam', type: 'int', default: 0 })
  tongTruocGiam!: number;

  /** Tổng giảm giá (từ promotion) */
  @Column({ name: 'tong_giam', type: 'int', default: 0 })
  tongGiam!: number;

  /** Tổng phải trả */
  @Column({ name: 'tong_thanh_toan', type: 'int', default: 0 })
  tongThanhToan!: number;

  /**
   * Tổng giá vốn đơn hàng (đồng) — sum(qty × cost_at_time) của mọi NL/BTP xuất.
   * NULL = chưa có công thức / đơn cũ trước GAP 1.
   * Dùng để tính lãi gộp: loi_gop = tong_thanh_toan - cost_of_goods.
   */
  @Column({ name: 'cost_of_goods', type: 'decimal', precision: 18, scale: 2, nullable: true, default: 0 })
  costOfGoods!: number | null;

  /** Ghi chú đơn */
  @Column({ type: 'text', nullable: true })
  ghi_chu!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  /** Thời điểm hoàn thành — dùng để filter doanh thu theo ngày */
  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt!: Date | null;
}
