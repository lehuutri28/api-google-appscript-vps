import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum TaxCalcMethod {
  DOANH_THU = 'doanh_thu', // Cách 1 — % doanh thu (Mốc 2)
  LOI_NHUAN = 'loi_nhuan', // Cách 2 — % lợi nhuận (Mốc 3+4)
}

/**
 * Lịch sử tính thuế — lưu mỗi lần khách gọi /v1/tax/calculate.
 * Dùng để kiểm tra lại, không dùng để tính lại.
 */
@Entity('apipos_tax_calc_history')
@Index('idx_tax_calc_license', ['licenseId'])
@Index('idx_tax_calc_created', ['createdAt'])
export class ApiposTaxCalcHistory {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'license_id', type: 'uuid' })
  licenseId!: string;

  /** Ngày đầu kỳ tính toán */
  @Column({ name: 'tu_ngay', type: 'date' })
  tuNgay!: string;

  /** Ngày cuối kỳ tính toán */
  @Column({ name: 'den_ngay', type: 'date' })
  denNgay!: string;

  /** Tổng doanh thu chịu thuế kỳ này (đồng) */
  @Column({ name: 'doanh_thu', type: 'bigint' })
  doanhThu!: string;

  /** Doanh thu lũy kế năm tại thời điểm tính */
  @Column({ name: 'doanh_thu_luy_ke', type: 'bigint' })
  doanhThuLuyKe!: string;

  /** Mốc cảnh báo hiện tại (1-4) */
  @Column({ name: 'moc_id', type: 'int' })
  mocId!: number;

  /** Nhóm ngành (I-V) */
  @Column({ name: 'nganh', type: 'varchar', length: 10 })
  nganh!: string;

  @Column({ type: 'enum', enum: TaxCalcMethod })
  method!: TaxCalcMethod;

  /** Thuế GTGT tính ra (đồng) */
  @Column({ name: 'thue_gtgt', type: 'bigint', default: 0 })
  thueGtgt!: string;

  /** Thuế TNCN tính ra (đồng) */
  @Column({ name: 'thue_tncn', type: 'bigint', default: 0 })
  thueTncn!: string;

  /** Tổng thuế */
  @Column({ name: 'tong_thue', type: 'bigint', default: 0 })
  tongThue!: string;

  /** Snapshot toàn bộ kết quả JSON để audit */
  @Column({ name: 'result_snapshot', type: 'jsonb' })
  resultSnapshot!: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
