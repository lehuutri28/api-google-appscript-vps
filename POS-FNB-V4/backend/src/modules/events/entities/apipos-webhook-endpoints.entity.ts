import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * Webhook endpoint đã đăng ký — nhận push từ outbox worker.
 * Mỗi endpoint có secret riêng để ký payload HMAC-SHA256.
 */
@Entity('apipos_webhook_endpoints')
@Index('idx_webhook_ep_active', ['isActive'])
export class ApiposWebhookEndpoints {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 500 })
  url!: string;

  /**
   * HMAC secret — dùng để sign payload trước khi gửi.
   * ERP nhận được dùng secret này verify signature.
   * Lưu plaintext (chỉ server biết), generate random khi tạo.
   */
  @Column({ name: 'secret', type: 'varchar', length: 100 })
  secret!: string;

  /**
   * Danh sách event type đăng ký nhận — JSON array.
   * Ví dụ: ["order.created", "tax.threshold_warning"]
   * ["*"] = nhận tất cả event.
   */
  @Column({ name: 'event_types', type: 'jsonb', default: '["*"]' })
  eventTypes!: string[];

  @Column({ name: 'description', type: 'varchar', length: 200, nullable: true })
  description!: string | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  /** Lần gửi gần nhất thành công */
  @Column({ name: 'last_success_at', type: 'timestamptz', nullable: true })
  lastSuccessAt!: Date | null;

  /** Lần gửi gần nhất thất bại */
  @Column({ name: 'last_failure_at', type: 'timestamptz', nullable: true })
  lastFailureAt!: Date | null;

  /** Số lần fail liên tiếp — nếu > 10 → auto disable */
  @Column({ name: 'consecutive_failures', type: 'int', default: 0 })
  consecutiveFailures!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
