import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiposLicOrders } from '../../orders/entities/apipos-lic-orders.entity';

/** Gateway nguồn webhook */
export type BankGateway = 'sepay' | 'casso';

/** Chiều giao dịch */
export type TransferType = 'in' | 'out';

@Entity('apipos_bank_transactions')
@Index('uniq_bank_txn_gateway_external', ['gateway', 'externalId'], { unique: true })
@Index('idx_bank_txn_matched_token', ['matchedToken'])
export class ApiposBankTransactions {
  /** bigserial — TypeORM trả về string cho bigint */
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  /** 'sepay'|'casso' */
  @Column({ type: 'varchar', length: 50 })
  gateway!: BankGateway;

  /** ID giao dịch từ gateway — dùng làm idempotent key cùng gateway */
  @Column({ name: 'external_id', type: 'varchar', length: 100 })
  externalId!: string;

  /** Mã tham chiếu ngân hàng (FT26...) */
  @Column({ name: 'reference_code', type: 'varchar', length: 100, nullable: true })
  referenceCode!: string | null;

  @Column({ name: 'account_number', type: 'varchar', length: 50, nullable: true })
  accountNumber!: string | null;

  /** Số tiền giao dịch (VND) */
  @Column({ type: 'numeric', precision: 12, scale: 0 })
  amount!: number;

  /** 'in' = tiền vào (thanh toán từ khách) | 'out' = tiền ra */
  @Column({ name: 'transfer_type', type: 'varchar', length: 10 })
  transferType!: TransferType;

  /** Nội dung chuyển khoản — chứa WECHA <token> */
  @Column({ type: 'text', nullable: true })
  content!: string | null;

  @Column({ name: 'transaction_date', type: 'timestamptz' })
  transactionDate!: Date;

  /** FK tới order đã khớp — NULL nếu chưa match hoặc không match được */
  @Column({ name: 'matched_order_id', type: 'uuid', nullable: true })
  matchedOrderId!: string | null;

  @ManyToOne(() => ApiposLicOrders, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'matched_order_id' })
  matchedOrder!: ApiposLicOrders | null;

  /** Token đã extract từ memo — dùng để debug khi match fail */
  @Column({ name: 'matched_token', type: 'varchar', length: 16, nullable: true })
  matchedToken!: string | null;

  /** Timestamp khi đã xử lý (match + cấp key). NULL = chưa xử lý (partial index) */
  @Column({ name: 'processed_at', type: 'timestamptz', nullable: true })
  processedAt!: Date | null;

  /** Raw payload từ Sepay/Casso — giữ nguyên để audit */
  @Column({ name: 'raw_payload', type: 'jsonb' })
  rawPayload!: object;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
