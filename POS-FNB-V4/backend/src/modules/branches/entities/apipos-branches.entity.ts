import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiposCustomers } from '../../customer/entities/apipos-customers.entity';

@Entity('apipos_branches')
@Index('idx_branches_customer', ['customerId'])
export class ApiposBranches {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'customer_id', type: 'uuid' })
  customerId!: string;

  @ManyToOne(() => ApiposCustomers, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer!: ApiposCustomers;

  /** Tên chi nhánh */
  @Column({ name: 'ten_cn', type: 'varchar', length: 255 })
  tenCn!: string;

  /** Địa chỉ chi nhánh */
  @Column({ name: 'dia_chi', type: 'text', nullable: true })
  diaChi!: string | null;

  /** SĐT chi nhánh */
  @Column({ type: 'varchar', length: 20, nullable: true })
  sdt!: string | null;

  /** Chi nhánh chính — TRUE cho branch đầu tiên của mỗi customer */
  @Column({ name: 'is_main', type: 'boolean', default: false })
  isMain!: boolean;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
