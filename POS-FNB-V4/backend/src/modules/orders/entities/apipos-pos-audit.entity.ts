import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

/** Entity ghi nhận mọi thay đổi trạng thái: order, key, promo */
export type AuditEntity = 'order' | 'key' | 'promo';
export type AuditAction = 'created' | 'paid' | 'issued' | 'revoked' | 'expired' | 'cancelled' | 'verified';

@Entity('apipos_pos_audit')
@Index('idx_audit_entity', ['entity', 'entityId'])
@Index('idx_audit_created', ['createdAt'])
export class ApiposPosAudit {
  /** bigserial — TypeORM trả về string cho bigint */
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id!: string;

  /** 'order'|'key'|'promo' */
  @Column({ type: 'varchar', length: 30 })
  entity!: AuditEntity;

  @Column({ name: 'entity_id', type: 'uuid' })
  entityId!: string;

  /** 'created'|'paid'|'issued'|'revoked'|'expired'|'cancelled'|'verified' */
  @Column({ type: 'varchar', length: 30 })
  action!: AuditAction;

  /** Username admin hoặc 'system' nếu cron/auto */
  @Column({ type: 'varchar', length: 100, nullable: true })
  actor!: string | null;

  /** Snapshot data liên quan (trước/sau state) */
  @Column({ type: 'jsonb', nullable: true })
  payload!: object | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
