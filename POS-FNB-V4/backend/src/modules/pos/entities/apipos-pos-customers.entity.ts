import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/** Các hạng VIP theo tổng chi tiêu */
export enum HangVip {
  THUONG    = 'THUONG',
  BAC       = 'BAC',
  VANG      = 'VANG',
  KIM_CUONG = 'KIM_CUONG',
}

/** Khách hàng F&B — khác với apipos_customers (đó là khách mua license) */
@Entity('apipos_pos_customers')
@Index('idx_pos_customers_phone', ['phone'])
export class ApiposPosCustomers {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  ten!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  /** Ngày sinh — dùng để nhắc nhở sinh nhật khách hàng */
  @Column({ name: 'birthday', type: 'date', nullable: true })
  birthday!: Date | null;

  /** Hạng VIP: THUONG / BAC / VANG / KIM_CUONG */
  @Column({
    name: 'hang_vip',
    type: 'enum',
    enum: HangVip,
    default: HangVip.THUONG,
  })
  hangVip!: HangVip;

  /** Tổng chi tiêu tích luỹ để xếp hạng (đồng) — lưu bigint dạng string */
  @Column({ name: 'total_spent', type: 'bigint', default: 0 })
  totalSpent!: string;

  /** Điểm thưởng hiện tại (dùng để đổi giảm giá) */
  @Column({ name: 'points', type: 'int', default: 0 })
  points!: number;

  /** Tổng điểm tích luỹ VIP (legacy — giữ lại để tương thích) */
  @Column({ name: 'diem_vip', type: 'int', default: 0 })
  diemVip!: number;

  /** Tổng đơn hàng */
  @Column({ name: 'tong_don', type: 'int', default: 0 })
  tongDon!: number;

  /** Tổng chi tiêu (đồng) — legacy field, dùng total_spent cho rank mới */
  @Column({ name: 'tong_chi_tieu', type: 'bigint', default: 0 })
  tongChiTieu!: string;

  @Column({ name: 'ghi_chu', type: 'text', nullable: true })
  ghiChu!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
