import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * POS Staff (M-1) — 2026-05-10
 *
 * Mục đích: tạo table `apipos_pos_staff` để quản lý nhân viên POS quán (per-tenant trong tương lai).
 * Hiện tại pattern multi-tenant ở pos chưa hoàn chỉnh (apipos_pos_customers cũng không có license_id),
 * em follow pattern đó và để license_id NULLABLE — sẽ enforce ở Wave RLS riêng.
 *
 * Features Wave M-1: chỉ endpoint reset-password.
 * Wave M-2 sẽ thêm full CRUD + tích hợp RBAC matrix.
 */
export class PosStaff1778800000000 implements MigrationInterface {
  name = 'PosStaff1778800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_pos_staff" (
        "id"            uuid          NOT NULL DEFAULT gen_random_uuid(),
        "license_id"    uuid,
        "username"      varchar(100)  NOT NULL,
        "password_hash" varchar(200)  NOT NULL,
        "full_name"     varchar(255)  NOT NULL,
        "role_code"     varchar(20)   NOT NULL DEFAULT 'STAFF',
        "branch_id"     uuid,
        "phone"         varchar(20),
        "email"         varchar(255),
        "is_active"     boolean       NOT NULL DEFAULT true,
        "created_at"    timestamptz   NOT NULL DEFAULT now(),
        "updated_at"    timestamptz   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_pos_staff" PRIMARY KEY ("id")
      )
    `);

    // Username unique trong phạm vi license (NULL license_id = global, hiếm dùng)
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uniq_pos_staff_username_license"
        ON "apipos_pos_staff" (COALESCE("license_id", '00000000-0000-0000-0000-000000000000'::uuid), "username")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pos_staff_license"
        ON "apipos_pos_staff" ("license_id")
        WHERE "license_id" IS NOT NULL
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pos_staff_active"
        ON "apipos_pos_staff" ("is_active", "license_id")
        WHERE "is_active" = true
    `);

    // FK license_id → apipos_lic_keys (SET NULL nếu license bị xoá)
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_staff"
        ADD CONSTRAINT "FK_pos_staff_license"
          FOREIGN KEY ("license_id")
          REFERENCES "apipos_lic_keys" ("id")
          ON DELETE SET NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_staff"
        DROP CONSTRAINT IF EXISTS "FK_pos_staff_license"
    `);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_pos_staff_active"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_pos_staff_license"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "uniq_pos_staff_username_license"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_pos_staff"`);
  }
}
