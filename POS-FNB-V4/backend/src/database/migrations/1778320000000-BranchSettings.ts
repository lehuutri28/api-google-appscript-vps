import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Module 12: Cài đặt riêng theo chi nhánh (receipt header/footer, printer, tax, point).
 * Timestamp: 1778320000000
 */
export class BranchSettings1778320000000 implements MigrationInterface {
  name = 'BranchSettings1778320000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE apipos_branch_settings (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        branch_id uuid NOT NULL UNIQUE REFERENCES apipos_branches(id) ON DELETE CASCADE,
        receipt_header text,
        receipt_footer text,
        printer_type varchar(30) DEFAULT '80mm',
        tax_enabled boolean DEFAULT false,
        point_enabled boolean DEFAULT true,
        extra jsonb DEFAULT '{}'::jsonb,
        updated_at timestamptz DEFAULT now()
      )
    `);

    await queryRunner.query(`
      COMMENT ON TABLE apipos_branch_settings IS 'Cài đặt riêng cho từng chi nhánh: receipt, printer, tax, point'
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS apipos_branch_settings CASCADE`);
  }
}
