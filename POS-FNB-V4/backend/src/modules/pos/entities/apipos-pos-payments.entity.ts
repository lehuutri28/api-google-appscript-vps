import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposPosOrders } from './apipos-pos-orders.entity';

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

@Entity('apipos_pos_payments')
@Index('idx_pos_payments_order', ['orderId'])
export class ApiposPosPayments {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'order_id', type: 'uuid' })
  orderId!: string;

  @ManyToOne(() => ApiposPosOrders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order!: ApiposPosOrders;

  /** wallet_id từ apipos_finance_wallets — vd TIEN_MAT, NH_CHINH, MOMO */
  @Column({ name: 'wallet_id', type: 'uuid' })
  walletId!: string;

  @Column({ name: 'so_tien', type: 'int' })
  soTien!: number;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status!: PaymentStatus;

  /** Mã giao dịch từ cổng thanh toán (MoMo, ZaloPay...) */
  @Column({ name: 'ref_code', type: 'varchar', length: 200, nullable: true })
  refCode!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
