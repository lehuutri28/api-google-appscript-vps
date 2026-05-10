import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Inventory Transfer (M-3) — 2026-05-10
 *
 * Workflow điều chuyển kho 4 bước:
 *   pending  → cho_duyet     (tạo)
 *   approved → da_duyet      (admin/manager duyệt)
 *   shipping → dang_van_chuyen (kho nguồn xuất hàng)
 *   received → da_nhan        (kho đích nhận hàng)
 *   rejected → tu_choi        (admin/manager từ chối)
 *
 * NOTE Wave M-3 MVP:
 * - Chỉ track lịch sử transfer + status, KHÔNG tự động trừ/cộng tồn kho NL/BTP
 *   (vì apipos_inv_nguyen_lieu chưa có cột branch_id/per-branch stock).
 * - Items lưu jsonb để truy xuất sau.
 * - Wave N sẽ thêm multi-branch stock + auto-adjust khi receive.
 */
export class InventoryTransfer1779000000000 implements MigrationInterface {
  name = 'InventoryTransfer1779000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_inv_transfer" (
        "id"              uuid          NOT NULL DEFAULT gen_random_uuid(),
        "code"            varchar(30)   NOT NULL,
        "license_id"      uuid,
        "from_branch_id"  uuid,
        "to_branch_id"    uuid          NOT NULL,
        "status"          varchar(20)   NOT NULL DEFAULT 'cho_duyet',
        "items"           jsonb         NOT NULL DEFAULT '[]'::jsonb,
        "reason"          text,
        "rejected_reason" text,
        "created_by"      uuid,
        "approved_by"     uuid,
        "shipped_by"      uuid,
        "received_by"     uuid,
        "created_at"      timestamptz   NOT NULL DEFAULT now(),
        "approved_at"     timestamptz,
        "shipped_at"      timestamptz,
        "received_at"     timestamptz,
        "rejected_at"     timestamptz,
        "updated_at"      timestamptz   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_inv_transfer"     PRIMARY KEY ("id"),
        CONSTRAINT "UQ_apipos_inv_transfer_code" UNIQUE ("code"),
        CONSTRAINT "CK_inv_transfer_status"     CHECK ("status" IN
          ('cho_duyet','da_duyet','dang_van_chuyen','da_nhan','tu_choi'))
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_inv_transfer_status"
        ON "apipos_inv_transfer" ("status", "created_at" DESC)
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_inv_transfer_branches"
        ON "apipos_inv_transfer" ("from_branch_id", "to_branch_id")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_inv_transfer_license"
        ON "apipos_inv_transfer" ("license_id")
        WHERE "license_id" IS NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_inv_transfer_license"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_inv_transfer_branches"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_inv_transfer_status"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_inv_transfer"`);
  }
}
