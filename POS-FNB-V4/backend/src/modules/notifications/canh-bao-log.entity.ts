import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export type CanhBaoLoai = 'TAX_THRESHOLD' | 'LOW_STOCK' | 'BIG_ORDER';

@Entity('apipos_canh_bao_log')
@Index('uniq_canh_bao_dedup', ['customerId', 'dedupKey'], { unique: true })
export class ApiposCanhBaoLog {
  @PrimaryGeneratedColumn()
  id!: string;

  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId!: string | null;

  @Column({ name: 'branch_id', type: 'uuid', nullable: true })
  branchId!: string | null;

  /** 'TAX_THRESHOLD' | 'LOW_STOCK' | 'BIG_ORDER' */
  @Column({ type: 'varchar', length: 30 })
  loai!: CanhBaoLoai;

  /** VD: 'TAX_500M_2026_branchUUID' */
  @Column({ name: 'dedup_key', type: 'varchar', length: 200 })
  dedupKey!: string;

  /** 'zalo' | 'telegram' | 'both' */
  @Column({ name: 'sent_to', type: 'varchar', length: 20, default: 'both' })
  sentTo!: string;

  @CreateDateColumn({ name: 'sent_at', type: 'timestamptz' })
  sentAt!: Date;

  @Column({ type: 'jsonb', nullable: true })
  payload!: Record<string, unknown> | null;
}
