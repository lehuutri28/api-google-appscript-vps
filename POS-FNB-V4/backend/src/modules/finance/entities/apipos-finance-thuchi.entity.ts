import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposFinanceCategories, LoaiThuChi } from './apipos-finance-categories.entity';
import { ApiposFinanceWallets } from './apipos-finance-wallets.entity';

/**
 * Phiếu thu/chi — bảng giao dịch tài chính chính.
 * Mở rộng từ v3: thêm category_id, wallet_id, chiu_thue_override, order_id.
 *
 * Logic chịu thuế:
 *   EFFECTIVE_chiu_thue = COALESCE(chiu_thue_override, category.chiu_thue)
 *
 * Phiếu chuyển tiền giữa ví: tạo 2 phiếu THU + CHI cùng transfer_group_id.
 */
@Entity('apipos_finance_thuchi')
@Index('idx_finance_thuchi_ngay', ['ngay'])
@Index('idx_finance_thuchi_wallet', ['walletId'])
@Index('idx_finance_thuchi_category', ['categoryId'])
@Index('idx_finance_thuchi_order', ['orderId'])
export class ApiposFinanceThuChi {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'date' })
  ngay!: string;

  @Column({ type: 'enum', enum: LoaiThuChi })
  loai!: LoaiThuChi;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId!: string;

  @ManyToOne(() => ApiposFinanceCategories, { nullable: false })
  @JoinColumn({ name: 'category_id' })
  category!: ApiposFinanceCategories;

  @Column({ name: 'wallet_id', type: 'uuid' })
  walletId!: string;

  @ManyToOne(() => ApiposFinanceWallets, { nullable: false })
  @JoinColumn({ name: 'wallet_id' })
  wallet!: ApiposFinanceWallets;

  @Column({ type: 'text', nullable: true })
  mo_ta!: string | null;

  /** Số tiền giao dịch (đồng) — luôn dương */
  @Column({ name: 'so_tien', type: 'bigint' })
  soTien!: string;

  /**
   * Override cờ chịu thuế cho phiếu cụ thể này.
   * NULL = theo category.chiu_thue mặc định.
   * Dùng khi: khách muốn phân loại thủ công từng phiếu.
   */
  @Column({ name: 'chiu_thue_override', type: 'boolean', nullable: true })
  chiuThueOverride!: boolean | null;

  /** FK sang đơn POS — nếu thu auto từ đơn hoàn thành */
  @Column({ name: 'order_id', type: 'uuid', nullable: true })
  orderId!: string | null;

  /**
   * Nhóm giao dịch chuyển ví — 2 phiếu CHI+THU cùng group_id = 1 lần chuyển ví.
   * KHÔNG ảnh hưởng doanh thu / thuế.
   */
  @Column({ name: 'transfer_group_id', type: 'uuid', nullable: true })
  transferGroupId!: string | null;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
