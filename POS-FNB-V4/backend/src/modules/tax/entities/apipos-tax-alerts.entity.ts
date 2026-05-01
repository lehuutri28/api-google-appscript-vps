import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum AlertType {
  APPROACHING_THRESHOLD = 'approaching_threshold', // DT đạt 80% ngưỡng
  CROSSED_THRESHOLD = 'crossed_threshold',          // DT vượt ngưỡng sang mốc mới
  QUARTERLY_REMINDER = 'quarterly_reminder',        // Nhắc kê khai hàng quý
  MONTHLY_REMINDER = 'monthly_reminder',            // Nhắc tạm nộp hàng tháng (Mốc 4)
  INVOICE_REQUIRED = 'invoice_required',            // Nhắc bật HĐĐT (DT > 1 tỷ)
}

/** Cảnh báo thuế tự động — Sprint 2 sẽ gửi qua Zalo/Email */
@Entity('apipos_tax_alerts')
@Index('idx_tax_alerts_license', ['licenseId'])
@Index('idx_tax_alerts_created', ['createdAt'])
export class ApiposTaxAlerts {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'license_id', type: 'uuid' })
  licenseId!: string;

  @Column({ type: 'enum', enum: AlertType })
  type!: AlertType;

  @Column({ type: 'text' })
  message!: string;

  /** Chi tiết cảnh báo — DT hiện tại, ngưỡng, % đạt */
  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, unknown> | null;

  @Column({ name: 'is_read', type: 'boolean', default: false })
  isRead!: boolean;

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
