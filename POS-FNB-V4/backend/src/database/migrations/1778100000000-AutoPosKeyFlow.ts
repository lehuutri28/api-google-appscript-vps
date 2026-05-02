import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Auto-PosKey Flow — 2026-05-02
 *
 * Thay đổi:
 * 1. Enable pgcrypto extension (gen_random_uuid)
 * 2. EXTEND bảng `apipos_lic_keys`:
 *    - Đổi cột `plan` từ enum → varchar(20) (backward-compat: trial/basic/pro/enterprise)
 *    - Thêm: source, order_id, duration_type, paid_amount, sheet_url
 * 3. TẠO MỚI:
 *    - apipos_lic_orders
 *    - apipos_promo_codes
 *    - apipos_pos_audit
 *    - apipos_bank_transactions
 */
export class AutoPosKeyFlow1778100000000 implements MigrationInterface {
  name = 'AutoPosKeyFlow1778100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ─── 0. pgcrypto — cần gen_random_uuid() ─────────────────────────────────
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    // ─── 1. Đổi plan sang varchar — giữ value cũ, bỏ enum ───────────────────
    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        ALTER COLUMN "plan" TYPE varchar(20) USING "plan"::text
    `);

    await queryRunner.query(`
      DROP TYPE IF EXISTS "public"."apipos_lic_keys_plan_enum" CASCADE
    `);

    // ─── 2. Extend apipos_lic_keys ───────────────────────────────────────────
    // source: 'order_paid'|'order_promo_free'|'zalo_keypos'|'manual'
    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        ADD COLUMN IF NOT EXISTS "source"        varchar(20)   NOT NULL DEFAULT 'manual',
        ADD COLUMN IF NOT EXISTS "duration_type" varchar(20)   NOT NULL DEFAULT 'time_limited',
        ADD COLUMN IF NOT EXISTS "paid_amount"   numeric(12,0) NOT NULL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS "sheet_url"     text
    `);
    // order_id thêm sau vì FK cần bảng apipos_lic_orders tồn tại trước
    // (sẽ thêm ở bước 4 sau khi tạo apipos_lic_orders)

    // ─── 3. Tạo bảng apipos_lic_orders ──────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_lic_orders" (
        "id"             uuid          NOT NULL DEFAULT gen_random_uuid(),
        "order_token"    varchar(16)   NOT NULL,
        "email"          varchar(255)  NOT NULL,
        "phone"          varchar(20)   NOT NULL,
        "shop_name"      varchar(255)  NOT NULL,
        "owner_name"     varchar(255),
        "address"        text,
        "zalo_phone"     varchar(20),
        "industry"       varchar(50),
        "plan_code"      varchar(20)   NOT NULL,
        "base_amount"    numeric(12,0) NOT NULL DEFAULT 0,
        "promo_code"     varchar(50),
        "promo_discount" numeric(12,0) NOT NULL DEFAULT 0,
        "promo_grant"    varchar(20),
        "final_amount"   numeric(12,0) NOT NULL DEFAULT 0,
        "status"         varchar(20)   NOT NULL DEFAULT 'pending',
        "paid_at"        timestamptz,
        "bank_txn_id"    varchar(100),
        "bank_txn_raw"   jsonb,
        "pos_key_id"     uuid,
        "raw_form_json"  jsonb,
        "expires_at"     timestamptz   NOT NULL,
        "created_at"     timestamptz   NOT NULL DEFAULT now(),
        "updated_at"     timestamptz   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_lic_orders"          PRIMARY KEY ("id"),
        CONSTRAINT "UQ_apipos_lic_orders_token"    UNIQUE ("order_token")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_lic_orders_status_expires"
        ON "apipos_lic_orders" ("status", "expires_at")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_lic_orders_email"
        ON "apipos_lic_orders" ("email")
    `);

    // ─── 4. Thêm order_id FK vào apipos_lic_keys (sau khi orders đã tạo) ────
    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        ADD COLUMN IF NOT EXISTS "order_id" uuid
    `);

    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        ADD CONSTRAINT "FK_lic_keys_order_id"
          FOREIGN KEY ("order_id")
          REFERENCES "apipos_lic_orders" ("id")
          ON DELETE SET NULL
    `);

    // FK pos_key_id ngược lại từ orders → lic_keys
    await queryRunner.query(`
      ALTER TABLE "apipos_lic_orders"
        ADD CONSTRAINT "FK_orders_pos_key_id"
          FOREIGN KEY ("pos_key_id")
          REFERENCES "apipos_lic_keys" ("id")
          ON DELETE SET NULL
    `);

    // ─── 5. Tạo bảng apipos_promo_codes ─────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_promo_codes" (
        "id"              uuid          NOT NULL DEFAULT gen_random_uuid(),
        "code"            varchar(50)   NOT NULL,
        "grant_type"      varchar(20)   NOT NULL,
        "grant_value"     numeric(12,0),
        "max_uses"        integer,
        "used_count"      integer       NOT NULL DEFAULT 0,
        "per_email_limit" integer       NOT NULL DEFAULT 1,
        "valid_from"      timestamptz   NOT NULL DEFAULT now(),
        "valid_until"     timestamptz,
        "is_active"       boolean       NOT NULL DEFAULT true,
        "notes"           text,
        "created_by"      varchar(100),
        "created_at"      timestamptz   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_promo_codes"       PRIMARY KEY ("id"),
        CONSTRAINT "UQ_apipos_promo_codes_code"  UNIQUE ("code")
      )
    `);

    // ─── 6. Tạo bảng apipos_pos_audit ────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_pos_audit" (
        "id"         bigserial    NOT NULL,
        "entity"     varchar(30)  NOT NULL,
        "entity_id"  uuid         NOT NULL,
        "action"     varchar(30)  NOT NULL,
        "actor"      varchar(100),
        "payload"    jsonb,
        "created_at" timestamptz  NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_pos_audit" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_audit_entity"
        ON "apipos_pos_audit" ("entity", "entity_id")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_audit_created"
        ON "apipos_pos_audit" ("created_at" DESC)
    `);

    // ─── 7. Tạo bảng apipos_bank_transactions ────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_bank_transactions" (
        "id"               bigserial     NOT NULL,
        "gateway"          varchar(50)   NOT NULL,
        "external_id"      varchar(100)  NOT NULL,
        "reference_code"   varchar(100),
        "account_number"   varchar(50),
        "amount"           numeric(12,0) NOT NULL,
        "transfer_type"    varchar(10)   NOT NULL,
        "content"          text,
        "transaction_date" timestamptz   NOT NULL,
        "matched_order_id" uuid,
        "matched_token"    varchar(16),
        "processed_at"     timestamptz,
        "raw_payload"      jsonb         NOT NULL,
        "created_at"       timestamptz   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_bank_transactions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_bank_txn_matched_order"
          FOREIGN KEY ("matched_order_id")
          REFERENCES "apipos_lic_orders" ("id")
          ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uniq_bank_txn_gateway_external"
        ON "apipos_bank_transactions" ("gateway", "external_id")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_bank_txn_matched_token"
        ON "apipos_bank_transactions" ("matched_token")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_bank_txn_unprocessed"
        ON "apipos_bank_transactions" ("processed_at")
        WHERE "processed_at" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // ─── 7. Drop bank_transactions ───────────────────────────────────────────
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_bank_txn_unprocessed"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_bank_txn_matched_token"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "uniq_bank_txn_gateway_external"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_bank_transactions"`);

    // ─── 6. Drop audit ───────────────────────────────────────────────────────
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_audit_created"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_audit_entity"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_pos_audit"`);

    // ─── 5. Drop promo_codes ─────────────────────────────────────────────────
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_promo_codes"`);

    // ─── 4. Bỏ FK + cột order_id khỏi lic_keys ──────────────────────────────
    await queryRunner.query(`
      ALTER TABLE "apipos_lic_orders"
        DROP CONSTRAINT IF EXISTS "FK_orders_pos_key_id"
    `);

    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        DROP CONSTRAINT IF EXISTS "FK_lic_keys_order_id"
    `);

    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        DROP COLUMN IF EXISTS "order_id"
    `);

    // ─── 3. Drop orders ──────────────────────────────────────────────────────
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_lic_orders_email"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_lic_orders_status_expires"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_lic_orders"`);

    // ─── 2. Bỏ cột extend khỏi lic_keys ─────────────────────────────────────
    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        DROP COLUMN IF EXISTS "sheet_url",
        DROP COLUMN IF EXISTS "paid_amount",
        DROP COLUMN IF EXISTS "duration_type",
        DROP COLUMN IF EXISTS "source"
    `);

    // ─── 1. Restore plan enum (lossy nếu đã có value ngoài TRIAL/BASIC/PRO/ENTERPRISE) ─
    await queryRunner.query(`
      CREATE TYPE "public"."apipos_lic_keys_plan_enum"
        AS ENUM('trial', 'basic', 'pro', 'enterprise')
    `);

    await queryRunner.query(`
      ALTER TABLE "apipos_lic_keys"
        ALTER COLUMN "plan" TYPE "public"."apipos_lic_keys_plan_enum"
          USING "plan"::"public"."apipos_lic_keys_plan_enum"
    `);
  }
}
