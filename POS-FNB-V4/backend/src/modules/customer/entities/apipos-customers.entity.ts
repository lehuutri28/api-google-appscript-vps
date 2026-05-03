import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum BusinessType {
  FNB = 'fnb',                   // Quán cafe, trà sữa, nhà hàng
  RETAIL = 'retail',             // Cửa hàng bán lẻ
  SERVICE = 'service',           // Dịch vụ (spa, salon)
  FASHION = 'fashion',           // Thời trang, mỹ phẩm
  EDUCATION = 'education',       // Đào tạo (LMS)
  OTHER = 'other',
}

@Entity('apipos_customers')
@Index('idx_customers_phone', ['phone'])
@Index('idx_customers_email', ['email'])
export class ApiposCustomers {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /** Tên chủ cửa hàng / người liên hệ chính */
  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  zalo!: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  email!: string | null;

  /** Tên thương hiệu / tên quán */
  @Column({ name: 'business_name', type: 'varchar', length: 200, nullable: true })
  businessName!: string | null;

  @Column({ name: 'business_type', type: 'enum', enum: BusinessType, default: BusinessType.FNB })
  businessType!: BusinessType;

  /** Địa chỉ quán — Wizard onboarding */
  @Column({ type: 'text', nullable: true })
  address!: string | null;

  /** SĐT Zalo riêng (có thể khác phone liên hệ) */
  @Column({ name: 'zalo_phone', type: 'varchar', length: 20, nullable: true })
  zaloPhone!: string | null;

  /**
   * Mã nhóm ngành TT 40/2021 — soft ref tới apipos_tax_industry_groups.code.
   * Giá trị hợp lệ: I / II / III / IV / V.
   * NULL = chưa chọn ngành.
   */
  @Column({ name: 'industry_code', type: 'varchar', length: 10, nullable: true })
  industryCode!: string | null;

  /**
   * Liên kết với HRM system (nếu khách đã dùng ERP Wecha).
   * NULL = khách chỉ dùng POS standalone.
   */
  @Column({ name: 'hrm_org_id', type: 'uuid', nullable: true })
  hrmOrgId!: string | null;

  @CreateDateColumn({ name: 'registered_at', type: 'timestamptz' })
  registeredAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
