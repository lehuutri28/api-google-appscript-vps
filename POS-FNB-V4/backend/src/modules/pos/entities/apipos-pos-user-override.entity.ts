import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  Index,
  Unique,
} from 'typeorm';

@Entity('apipos_pos_user_overrides')
@Unique('UQ_apipos_pos_user_override', ['userId', 'permissionKey'])
@Index('idx_pos_user_overrides_user', ['userId'])
export class ApiposPosUserOverride {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'permission_key', type: 'varchar', length: 60 })
  permissionKey!: string;

  @Column({ type: 'boolean' })
  allowed!: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy!: string | null;
}
