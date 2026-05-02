import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ApiposLicKeys } from '../../license/entities/apipos-lic-keys.entity';

/** Trạng thái đơn đăng ký license */
export type LicOrderStatus = 'pending' | 'paid' | 'expired' | 'cancelled';

/** Gói license khách chọn */
export type LicPlanCode = 'trial' | '1m' | '6m' | '1y' | 'lifetime';

/**
 * Loại grant từ promo code:
 * - free_*: tặng trực tiếp gói, final_amount = 0
 * - percent: giảm % base_amount
 * - amount:  giảm cố định VND
 */
export type LicPromoGrant =
  | 'free_1m'
  | 'free_6m'
  | 'free_1y'
  | 'free_lifetime'
  | 'percent'
  | 'amount';

/**
 * Đơn đăng ký license POS — theo dõi thanh toán qua VietQR/Sepay.
 * Bảng: apipos_lic_orders (license/payment orders, tách biệt với apipos_pos_orders của module FNB)
 */
@Entity('apipos_lic_orders')
@Index('idx_lic_orders_status_expires', ['status', 'expiresAt'])
@Index('idx_lic_orders_email', ['email'])
export class ApiposLicOrders {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Token 16 ký tự dùng trong memo chuyển khoản — WECHA <order_token> */
  @Column({ name: 'order_token', type: 'varchar', length: 16, unique: true })
  orderToken!: string;

  @Column({ type: 'varchar', length: 255 })
  email!: string;

  @Column({ type: 'varchar', length: 20 })
  phone!: string;

  @Column({ name: 'shop_name', type: 'varchar', length: 255 })
  shopName!: string;

  @Column({ name: 'owner_name', type: 'varchar', length: 255, nullable: true })
  ownerName!: string | null;

  @Column({ type: 'text', nullable: true })
  address!: string | null;

  @Column({ name: 'zalo_phone', type: 'varchar', length: 20, nullable: true })
  zaloPhone!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  industry!: string | null;

  /** Gói đăng ký: 'trial'|'1m'|'6m'|'1y'|'lifetime' */
  @Column({ name: 'plan_code', type: 'varchar', length: 20 })
  planCode!: LicPlanCode;

  /** Giá gốc gói (VND) */
  @Column({ name: 'base_amount', type: 'numeric', precision: 12, scale: 0, default: 0 })
  baseAmount!: number;

  /** Mã khuyến mãi khách nhập */
  @Column({ name: 'promo_code', type: 'varchar', length: 50, nullable: true })
  promoCode!: string | null;

  /** Số tiền giảm (VND) */
  @Column({ name: 'promo_discount', type: 'numeric', precision: 12, scale: 0, default: 0 })
  promoDiscount!: number;

  /** Loại grant từ promo — null nếu không dùng promo */
  @Column({ name: 'promo_grant', type: 'varchar', length: 20, nullable: true })
  promoGrant!: LicPromoGrant | null;

  /** Số tiền cần chuyển sau giảm giá (0 nếu free) */
  @Column({ name: 'final_amount', type: 'numeric', precision: 12, scale: 0, default: 0 })
  finalAmount!: number;

  /** Trạng thái: 'pending'|'paid'|'expired'|'cancelled' */
  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status!: LicOrderStatus;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt!: Date | null;

  /** ID giao dịch ngân hàng (FT26...) sau khi đối soát */
  @Column({ name: 'bank_txn_id', type: 'varchar', length: 100, nullable: true })
  bankTxnId!: string | null;

  /** Raw webhook payload từ Sepay/Casso */
  @Column({ name: 'bank_txn_raw', type: 'jsonb', nullable: true })
  bankTxnRaw!: object | null;

  /** FK tới key đã cấp — NULL nếu chưa cấp */
  @Column({ name: 'pos_key_id', type: 'uuid', nullable: true })
  posKeyId!: string | null;

  @OneToOne(() => ApiposLicKeys, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'pos_key_id' })
  posKey!: ApiposLicKeys | null;

  /** Form data gốc từ Google Form / landing page */
  @Column({ name: 'raw_form_json', type: 'jsonb', nullable: true })
  rawFormJson!: object | null;

  /** TTL đơn hàng — quá expires_at + status=pending → cron cancel */
  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
