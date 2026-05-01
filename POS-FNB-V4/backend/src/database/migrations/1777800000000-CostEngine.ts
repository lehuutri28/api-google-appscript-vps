import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Sprint 3 — Cost Engine schema.
 *
 * Tạo:
 *  - apipos_cost_recipe_btp: công thức BTP (NL/BTP nested)
 *  - apipos_cost_recipe_mon: công thức món bán
 *  - apipos_cost_mon_cache: cache cost per món
 *
 * Mở rộng:
 *  - apipos_inv_btp: thêm yield_qty + yield_unit (sản lượng đầu ra 1 mẻ)
 */
export class CostEngine1777800000000 implements MigrationInterface {
  name = 'CostEngine1777800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Mở rộng BTP
    await queryRunner.query(`
      ALTER TABLE "apipos_inv_btp"
      ADD COLUMN IF NOT EXISTS "yield_qty" numeric(18,4) NOT NULL DEFAULT 1
    `);
    await queryRunner.query(`
      ALTER TABLE "apipos_inv_btp"
      ADD COLUMN IF NOT EXISTS "yield_unit" varchar(20)
    `);

    // 2. Recipe BTP
    await queryRunner.query(`
      CREATE TYPE "public"."apipos_cost_recipe_btp_loai_enum" AS ENUM('NL', 'BTP')
    `);
    await queryRunner.query(`
      CREATE TABLE "apipos_cost_recipe_btp" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "btp_id" uuid NOT NULL,
        "loai" "public"."apipos_cost_recipe_btp_loai_enum" NOT NULL DEFAULT 'NL',
        "ingredient_id" uuid NOT NULL,
        "so_luong" numeric(18,4) NOT NULL,
        "don_vi" varchar(20) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_cost_recipe_btp" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_cost_recipe_btp_parent" ON "apipos_cost_recipe_btp" ("btp_id")
    `);

    // 3. Recipe Mon
    await queryRunner.query(`
      CREATE TYPE "public"."apipos_cost_recipe_mon_loai_enum" AS ENUM('NL', 'BTP')
    `);
    await queryRunner.query(`
      CREATE TABLE "apipos_cost_recipe_mon" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "menu_item_id" uuid NOT NULL,
        "loai" "public"."apipos_cost_recipe_mon_loai_enum" NOT NULL DEFAULT 'NL',
        "ingredient_id" uuid NOT NULL,
        "so_luong" numeric(18,4) NOT NULL,
        "don_vi" varchar(20) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_cost_recipe_mon" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_cost_recipe_mon_parent" ON "apipos_cost_recipe_mon" ("menu_item_id")
    `);

    // 4. Cost Cache
    await queryRunner.query(`
      CREATE TABLE "apipos_cost_mon_cache" (
        "menu_item_id" uuid NOT NULL,
        "cost" bigint NOT NULL DEFAULT 0,
        "cost_breakdown" jsonb,
        "has_error" boolean NOT NULL DEFAULT false,
        "error_msg" text,
        "calculated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_cost_mon_cache" PRIMARY KEY ("menu_item_id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_cost_mon_cache"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_cost_recipe_mon"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."apipos_cost_recipe_mon_loai_enum"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_cost_recipe_btp"`);
    await queryRunner.query(
      `DROP TYPE IF EXISTS "public"."apipos_cost_recipe_btp_loai_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "apipos_inv_btp" DROP COLUMN IF EXISTS "yield_unit"`,
    );
    await queryRunner.query(
      `ALTER TABLE "apipos_inv_btp" DROP COLUMN IF EXISTS "yield_qty"`,
    );
  }
}
