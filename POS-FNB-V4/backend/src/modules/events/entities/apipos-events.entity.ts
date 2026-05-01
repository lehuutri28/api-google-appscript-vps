import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum EventStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  DONE = 'done',
  FAILED = 'failed',
  SKIPPED = 'skipped',
}

/**
 * Outbox events — Sprint 5 webhook system.
 * Ghi event vào bảng này, worker poll và gửi đi.
 * Ví dụ event type: 'order.completed', 'tax.alert', 'stock.low'
 */
@Entity('apipos_events')
@Index('idx_events_status', ['status'])
@Index('idx_events_type', ['type'])
@Index('idx_events_created', ['createdAt'])
export class ApiposEvents {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** 'order.completed' | 'tax.alert' | 'stock.low' | 'invoice.required' */
  @Column({ type: 'varchar', length: 100 })
  type!: string;

  @Column({ type: 'jsonb' })
  payload!: Record<string, unknown>;

  @Column({ type: 'enum', enum: EventStatus, default: EventStatus.PENDING })
  status!: EventStatus;

  /** Số lần thử xử lý */
  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage!: string | null;

  @Column({ name: 'license_id', type: 'uuid', nullable: true })
  licenseId!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'processed_at', type: 'timestamptz', nullable: true })
  processedAt!: Date | null;
}
