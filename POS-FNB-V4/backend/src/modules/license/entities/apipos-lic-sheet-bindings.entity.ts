import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { ApiposLicKeys } from './apipos-lic-keys.entity';

@Entity('apipos_lic_sheet_bindings')
@Unique('uq_lic_sheet_binding', ['licenseId', 'sheetId'])
@Index('idx_lic_sheet_license', ['licenseId'])
@Index('idx_lic_sheet_sheet_id', ['sheetId'])
export class ApiposLicSheetBindings {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'license_id', type: 'uuid' })
  licenseId!: string;

  @ManyToOne(() => ApiposLicKeys, (l) => l.sheetBindings, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'license_id' })
  license!: ApiposLicKeys;

  /**
   * Google Spreadsheet ID — lấy từ URL sheets.google.com/d/<SHEET_ID>
   * Một license có thể bind nhiều sheet (vd nhiều chi nhánh dùng chung license).
   */
  @Column({ name: 'sheet_id', type: 'varchar', length: 200 })
  sheetId!: string;

  @CreateDateColumn({ name: 'bound_at', type: 'timestamptz' })
  boundAt!: Date;

  /** Ghi chú sheet (vd "Chi nhánh Đà Nẵng") */
  @Column({ type: 'varchar', length: 200, nullable: true })
  label!: string | null;
}
