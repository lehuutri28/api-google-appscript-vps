import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum PromotionLoai {
  PERCENT = 'percent',             // Giảm % đơn hàng
  AMOUNT = 'amount',               // Giảm số tiền cố định
  COMBO = 'combo',                 // Combo giá đặc biệt
  BUY_X_GET_Y = 'buy_x_get_y',   // Mua X tặng Y
  GIFT_BY_QTY = 'gift_by_qty',   // Mua đủ số lượng → tặng quà vật lý
  GIFT_BY_AMOUNT = 'gift_by_amount', // Đơn đủ tiền → tặng quà vật lý
  POINTS = 'points',               // Đổi điểm VIP
}

export enum PromotionTrangThai {
  ACTIVE = 'active',
  PAUSED = 'paused',
  EXPIRED = 'expired',
}

/**
 * Khuyến mãi nâng cao 6 loại theo SCHEMA-EXTENSIONS.md mục 3.
 * Quy tắc ưu tiên:
 *   - percent/amount/combo: KHÔNG chồng — chọn KM giảm nhiều nhất
 *   - gift_by_*: CÓ thể chồng (vừa giảm vừa quà)
 *   - points: áp riêng, không xung đột
 *   - Mã thủ công (khách nhập) ưu tiên hơn KM tự động
 */
@Entity('apipos_pos_promotions')
@Index('idx_pos_promotions_code', ['code'], { unique: true })
@Index('idx_pos_promotions_trang_thai', ['trangThai'])
export class ApiposPosPromotions {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  code!: string;

  @Column({ name: 'ten_km', type: 'varchar', length: 200 })
  tenKm!: string;

  @Column({ type: 'enum', enum: PromotionLoai })
  loai!: PromotionLoai;

  /** ["fnb"] / ["thoi_trang"] / ["all"] */
  @Column({ name: 'nganh_ap_dung', type: 'jsonb', default: '["all"]' })
  nganhApDung!: string[];

  /** Giá trị đơn tối thiểu để áp dụng KM */
  @Column({ name: 'min_order', type: 'int', default: 0 })
  minOrder!: number;

  /** Giảm tối đa (cap) — 0 = không giới hạn */
  @Column({ name: 'max_discount', type: 'int', default: 0 })
  maxDiscount!: number;

  /** Số lượng trigger cho buy_x_get_y / gift_by_qty */
  @Column({ name: 'trigger_qty', type: 'int', nullable: true })
  triggerQty!: number | null;

  /** Số tiền trigger cho gift_by_amount */
  @Column({ name: 'trigger_amount', type: 'int', nullable: true })
  triggerAmount!: number | null;

  /** % giảm (loại percent) */
  @Column({ name: 'value_pct', type: 'decimal', precision: 5, scale: 2, nullable: true })
  valuePct!: number | null;

  /** Số tiền giảm (loại amount) */
  @Column({ name: 'value_amount', type: 'int', nullable: true })
  valueAmount!: number | null;

  /** Giá combo (loại combo) */
  @Column({ name: 'combo_price', type: 'int', nullable: true })
  comboPrice!: number | null;

  @Column({ name: 'ngay_bat_dau', type: 'timestamptz' })
  ngayBatDau!: Date;

  @Column({ name: 'ngay_ket_thuc', type: 'timestamptz' })
  ngayKetThuc!: Date;

  /** Quota tổng số lần áp dụng — 0 = unlimited */
  @Column({ name: 'so_lan_toi_da', type: 'int', default: 0 })
  soLanToiDa!: number;

  /** Đã sử dụng bao nhiêu lần */
  @Column({ name: 'da_su_dung', type: 'int', default: 0 })
  daSuDung!: number;

  /** ["ALL"] / ["CN001", "CN002"] */
  @Column({ name: 'branch_ids', type: 'jsonb', default: '["ALL"]' })
  branchIds!: string[];

  /** ["pos", "shopee", "grab"] */
  @Column({ name: 'kenh_ap_dung', type: 'jsonb', default: '["pos"]' })
  kenhApDung!: string[];

  @Column({
    name: 'trang_thai',
    type: 'enum',
    enum: PromotionTrangThai,
    default: PromotionTrangThai.ACTIVE,
  })
  trangThai!: PromotionTrangThai;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
