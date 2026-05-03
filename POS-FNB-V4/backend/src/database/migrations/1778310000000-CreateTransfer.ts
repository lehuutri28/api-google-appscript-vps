import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Module 14: Điều chuyển kho giữa chi nhánh.
 * Timestamp: 1778310000000
 */
export class CreateTransfer1778310000000 implements MigrationInterface {
  name = 'CreateTransfer1778310000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    // Header phiếu điều chuyển
    await queryRunner.query(`
      CREATE TABLE apipos_inv_transfer (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_id uuid NOT NULL REFERENCES apipos_customers(id) ON DELETE CASCADE,
        ma_phieu varchar(30) NOT NULL UNIQUE,
        from_branch_id uuid NOT NULL REFERENCES apipos_branches(id),
        to_branch_id uuid NOT NULL REFERENCES apipos_branches(id),
        trang_thai varchar(20) NOT NULL DEFAULT 'hoan_thanh',
        ghi_chu text,
        created_by uuid,
        created_at timestamptz DEFAULT now()
      )
    `);

    // Chi tiết phiếu điều chuyển
    await queryRunner.query(`
      CREATE TABLE apipos_inv_transfer_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        transfer_id uuid NOT NULL REFERENCES apipos_inv_transfer(id) ON DELETE CASCADE,
        item_id uuid NOT NULL,
        item_type varchar(20) NOT NULL DEFAULT 'nguyen_lieu',
        so_luong decimal(12,3) NOT NULL,
        don_vi varchar(20) NOT NULL,
        ghi_chu text
      )
    `);

    await queryRunner.query(`CREATE INDEX idx_transfer_customer ON apipos_inv_transfer(customer_id)`);
    await queryRunner.query(`CREATE INDEX idx_transfer_from ON apipos_inv_transfer(from_branch_id)`);
    await queryRunner.query(`CREATE INDEX idx_transfer_to ON apipos_inv_transfer(to_branch_id)`);
    await queryRunner.query(`CREATE INDEX idx_transfer_items_transfer ON apipos_inv_transfer_items(transfer_id)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS apipos_inv_transfer_items CASCADE`);
    await queryRunner.query(`DROP TABLE IF EXISTS apipos_inv_transfer CASCADE`);
  }
}
