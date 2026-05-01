import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum WalletLoai {
  CASH = 'cash',
  BANK = 'bank',
  EWALLET = 'ewallet',
  VOUCHER = 'voucher',
}

/**
 * Ví tiền / tài khoản — theo dõi số dư theo hình thức thanh toán.
 * Letri 2026-05-01: "Cho biết tiền mặt hay ngân hàng còn bao nhiêu."
 *
 * Công thức số dư:
 *   so_du = so_du_ban_dau + SUM(thu qua ví này) - SUM(chi qua ví này)
 *
 * Default seed: TIEN_MAT, NH_CHINH, MOMO, ZALOPAY, SHOPEEPAY, GRABPAY, VNPAY
 */
@Entity('apipos_finance_wallets')
@Index('idx_finance_wallets_code', ['code'], { unique: true })
export class ApiposFinanceWallets {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 40, unique: true })
  code!: string;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ type: 'varchar', length: 8, nullable: true })
  icon!: string | null;

  @Column({ type: 'enum', enum: WalletLoai })
  loai!: WalletLoai;

  @Column({ name: 'account_no', type: 'varchar', length: 40, nullable: true })
  accountNo!: string | null;

  /** Tên chủ tài khoản */
  @Column({ type: 'varchar', length: 100, nullable: true })
  owner!: string | null;

  /**
   * Số dư khai báo ban đầu khi setup — bigint (đồng).
   * Lưu dạng string để tránh JS number overflow với số lớn.
   */
  @Column({ name: 'so_du_ban_dau', type: 'bigint', default: 0 })
  soDuBanDau!: string;

  /** NULL = ví dùng chung mọi chi nhánh */
  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
