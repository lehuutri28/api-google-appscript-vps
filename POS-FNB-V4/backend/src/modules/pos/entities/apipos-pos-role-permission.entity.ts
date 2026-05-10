import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  Index,
  Unique,
} from 'typeorm';

@Entity('apipos_pos_role_permissions')
@Unique('UQ_apipos_pos_role_perm', ['roleCode', 'permissionKey'])
@Index('idx_pos_role_perms_role', ['roleCode'])
export class ApiposPosRolePermission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'role_code', type: 'varchar', length: 20 })
  roleCode!: string;

  @Column({ name: 'permission_key', type: 'varchar', length: 60 })
  permissionKey!: string;

  @Column({ type: 'boolean', default: false })
  allowed!: boolean;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
