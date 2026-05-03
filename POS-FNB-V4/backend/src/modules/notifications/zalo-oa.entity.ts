import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/** Cấu hình Zalo OA access_token per customer */
@Entity('apipos_zalo_oa_config')
@Index('uniq_zalo_config_key', ['customerId', 'khoa'], { unique: true })
export class ApiposZaloOaConfig {
  @PrimaryGeneratedColumn()
  id!: string;

  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId!: string | null;

  /** Key: 'access_token' | 'oa_id' | 'template_tax' | 'template_low_stock' | 'template_big_order' | 'owner_zalo_<branchId>' */
  @Column({ type: 'varchar', length: 100 })
  khoa!: string;

  @Column({ type: 'text', nullable: true })
  gia_tri!: string | null;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
