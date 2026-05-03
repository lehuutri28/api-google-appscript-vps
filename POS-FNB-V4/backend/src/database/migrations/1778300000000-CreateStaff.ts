import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Module 10: Tạo bảng apipos_staff cho RBAC nhân viên.
 * Timestamp: 1778300000000 (sau 1778200000000-CreateBranches)
 */
export class CreateStaff1778300000000 implements MigrationInterface {
  name = 'CreateStaff1778300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE apipos_staff (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        customer_id uuid NOT NULL REFERENCES apipos_customers(id) ON DELETE CASCADE,
        branch_id uuid REFERENCES apipos_branches(id) ON DELETE SET NULL,
        username varchar(50) NOT NULL,
        password_hash varchar(255) NOT NULL,
        full_name varchar(255) NOT NULL,
        role_code varchar(30) NOT NULL DEFAULT 'CASHIER',
        phone varchar(20),
        email varchar(255),
        is_active boolean DEFAULT true,
        is_deleted boolean DEFAULT false,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX uniq_staff_username_per_customer
        ON apipos_staff(customer_id, username)
        WHERE is_deleted = false
    `);

    await queryRunner.query(`
      CREATE INDEX idx_staff_customer_id ON apipos_staff(customer_id)
    `);

    await queryRunner.query(`
      CREATE INDEX idx_staff_branch_id ON apipos_staff(branch_id)
      WHERE branch_id IS NOT NULL
    `);

    await queryRunner.query(`
      COMMENT ON TABLE apipos_staff IS 'Nhân viên POS — RBAC theo customer. Role: OWNER|MANAGER|CASHIER|BARISTA|WAREHOUSE|ACCOUNTANT'
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS apipos_staff CASCADE`);
  }
}
