import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/**
 * Loại grant của promo code:
 * - free_1m / free_6m / free_1y / free_lifetime: tặng trực tiếp gói, final_amount = 0
 * - percent: giảm % của base_amount (grant_value = số %, vd 20)
 * - amount:  giảm cố định VND  (grant_value = số tiền, vd 100000)
 */
export type GrantType =
  | 'free_1m'
  | 'free_6m'
  | 'free_1y'
  | 'free_lifetime'
  | 'percent'
  | 'amount';

@Entity('apipos_promo_codes')
@Index('uniq_promo_code', ['code'], { unique: true })
export class ApiposPromoCodes {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Mã khuyến mãi — uppercase, unique */
  @Column({ type: 'varchar', length: 50, unique: true })
  code!: string;

  /** Loại grant — xác định hành vi áp dụng */
  @Column({ name: 'grant_type', type: 'varchar', length: 20 })
  grantType!: GrantType;

  /**
   * Giá trị grant:
   * - null  nếu grant_type là free_*
   * - số %  nếu grant_type = 'percent' (vd 20 = giảm 20%)
   * - VND   nếu grant_type = 'amount'  (vd 100000 = giảm 100k)
   */
  @Column({ name: 'grant_value', type: 'numeric', precision: 12, scale: 0, nullable: true })
  grantValue!: number | null;

  /** Giới hạn tổng số lần dùng — NULL = không giới hạn */
  @Column({ name: 'max_uses', type: 'integer', nullable: true })
  maxUses!: number | null;

  /** Số lần đã dùng — increment atomic */
  @Column({ name: 'used_count', type: 'integer', default: 0 })
  usedCount!: number;

  /** Giới hạn số lần dùng per email */
  @Column({ name: 'per_email_limit', type: 'integer', default: 1 })
  perEmailLimit!: number;

  @Column({ name: 'valid_from', type: 'timestamptz', default: () => 'now()' })
  validFrom!: Date;

  @Column({ name: 'valid_until', type: 'timestamptz', nullable: true })
  validUntil!: Date | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  /** Username admin đã tạo mã */
  @Column({ name: 'created_by', type: 'varchar', length: 100, nullable: true })
  createdBy!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
