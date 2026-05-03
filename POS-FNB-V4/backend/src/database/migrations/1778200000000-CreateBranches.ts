import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Wizard Onboarding Flow — 2026-05-02
 *
 * Thay đổi:
 * 1. EXTEND bảng `apipos_customers`:
 *    - address:        text (địa chỉ quán)
 *    - zalo_phone:     varchar(20) (SĐT Zalo — khác với phone liên hệ)
 *    - industry_code:  varchar(10) FK soft ref tới apipos_tax_industry_groups.code
 * 2. TẠO MỚI: `apipos_branches` — chi nhánh quán
 */
export class CreateBranches1778200000000 implements MigrationInterface {
  name = 'CreateBranches1778200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ─── 1. Extend apipos_customers ──────────────────────────────────────────
    await queryRunner.query(`
      ALTER TABLE "apipos_customers"
        ADD COLUMN IF NOT EXISTS "address"       text,
        ADD COLUMN IF NOT EXISTS "zalo_phone"    varchar(20),
        ADD COLUMN IF NOT EXISTS "industry_code" varchar(10)
    `);

    // ─── 2. Tạo bảng apipos_branches ────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_branches" (
        "id"          uuid          NOT NULL DEFAULT gen_random_uuid(),
        "customer_id" uuid          NOT NULL,
        "ten_cn"      varchar(255)  NOT NULL,
        "dia_chi"     text,
        "sdt"         varchar(20),
        "is_main"     boolean       NOT NULL DEFAULT false,
        "is_active"   boolean       NOT NULL DEFAULT true,
        "created_at"  timestamptz   NOT NULL DEFAULT now(),
        "updated_at"  timestamptz   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_branches" PRIMARY KEY ("id"),
        CONSTRAINT "FK_apipos_branches_customer"
          FOREIGN KEY ("customer_id")
          REFERENCES "apipos_customers"("id")
          ON DELETE RESTRICT
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_branches_customer"
        ON "apipos_branches" ("customer_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_branches"`);

    await queryRunner.query(`
      ALTER TABLE "apipos_customers"
        DROP COLUMN IF EXISTS "industry_code",
        DROP COLUMN IF EXISTS "zalo_phone",
        DROP COLUMN IF EXISTS "address"
    `);
  }
}
