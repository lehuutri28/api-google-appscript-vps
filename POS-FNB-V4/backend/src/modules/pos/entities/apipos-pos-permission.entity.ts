import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('apipos_pos_permissions')
@Index('idx_pos_perms_group', ['groupCode', 'sortOrder'])
export class ApiposPosPermission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'permission_key', type: 'varchar', length: 60, unique: true })
  permissionKey!: string;

  @Column({ type: 'varchar', length: 200 })
  label!: string;

  @Column({ name: 'group_code', type: 'varchar', length: 40 })
  groupCode!: string;

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
