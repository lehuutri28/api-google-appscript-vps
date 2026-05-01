import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';

/**
 * Cache giá vốn từng món để query POS nhanh.
 * TTL 1h hoặc invalidate khi giá NL/công thức đổi.
 */
@Entity('apipos_cost_mon_cache')
export class ApiposCostMonCache {
  @PrimaryColumn({ name: 'menu_item_id', type: 'uuid' })
  menuItemId!: string;

  /** Giá vốn 1 cốc (đồng) — đã làm tròn về số nguyên */
  @Column({ type: 'bigint', default: 0 })
  cost!: string;

  /** Tree breakdown chi tiết để debug + UI tooltip */
  @Column({ name: 'cost_breakdown', type: 'jsonb', nullable: true })
  costBreakdown!: Record<string, unknown> | null;

  @Column({ name: 'has_error', type: 'boolean', default: false })
  hasError!: boolean;

  @Column({ name: 'error_msg', type: 'text', nullable: true })
  errorMsg!: string | null;

  @UpdateDateColumn({ name: 'calculated_at', type: 'timestamptz' })
  calculatedAt!: Date;
}
