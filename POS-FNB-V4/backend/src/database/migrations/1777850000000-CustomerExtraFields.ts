import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Sprint 3.5 — Thêm fields cho bảng apipos_pos_customers:
 *  - birthday:     ngày sinh (date, nullable) → nhắc nhở sinh nhật KH
 *  - hang_vip:     enum THUONG/BAC/VANG/KIM_CUONG, default THUONG
 *  - total_spent:  bigint chi tiêu tích lũy để xếp hạng (đồng), default 0
 *  - points:       int điểm thưởng hiện tại, default 0
 *
 * Ngưỡng hạng VIP:
 *  - THUONG:     0 - 499.999đ
 *  - BAC:        500.000 - 1.999.999đ
 *  - VANG:       2.000.000 - 9.999.999đ
 *  - KIM_CUONG:  >= 10.000.000đ
 */
export class CustomerExtraFields1777850000000 implements MigrationInterface {
  name = 'CustomerExtraFields1777850000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Cột birthday — nullable
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      ADD COLUMN IF NOT EXISTS "birthday" date
    `);

    // 2. Tạo enum type hang_vip nếu chưa có
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'apipos_pos_customers_hang_vip_enum') THEN
          CREATE TYPE "public"."apipos_pos_customers_hang_vip_enum"
            AS ENUM('THUONG', 'BAC', 'VANG', 'KIM_CUONG');
        END IF;
      END$$
    `);

    // 3. Cột hang_vip — enum, default THUONG
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      ADD COLUMN IF NOT EXISTS "hang_vip"
        "public"."apipos_pos_customers_hang_vip_enum" NOT NULL DEFAULT 'THUONG'
    `);

    // 4. Cột total_spent — bigint cho tích lũy rank (tách riêng với tong_chi_tieu legacy)
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      ADD COLUMN IF NOT EXISTS "total_spent" bigint NOT NULL DEFAULT 0
    `);

    // 5. Cột points — điểm thưởng có thể đổi
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      ADD COLUMN IF NOT EXISTS "points" integer NOT NULL DEFAULT 0
    `);

    // 6. Backfill total_spent từ tong_chi_tieu (đồng bộ dữ liệu cũ)
    await queryRunner.query(`
      UPDATE "apipos_pos_customers"
      SET "total_spent" = CAST("tong_chi_tieu" AS bigint)
      WHERE "total_spent" = 0 AND "tong_chi_tieu" IS NOT NULL
    `);

    // 7. Backfill hang_vip từ total_spent vừa copy
    await queryRunner.query(`
      UPDATE "apipos_pos_customers"
      SET "hang_vip" = CASE
        WHEN "total_spent" >= 10000000 THEN 'KIM_CUONG'::"public"."apipos_pos_customers_hang_vip_enum"
        WHEN "total_spent" >= 2000000  THEN 'VANG'::"public"."apipos_pos_customers_hang_vip_enum"
        WHEN "total_spent" >= 500000   THEN 'BAC'::"public"."apipos_pos_customers_hang_vip_enum"
        ELSE 'THUONG'::"public"."apipos_pos_customers_hang_vip_enum"
      END
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      DROP COLUMN IF EXISTS "points"
    `);
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      DROP COLUMN IF EXISTS "total_spent"
    `);
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      DROP COLUMN IF EXISTS "hang_vip"
    `);
    await queryRunner.query(`
      DROP TYPE IF EXISTS "public"."apipos_pos_customers_hang_vip_enum"
    `);
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_customers"
      DROP COLUMN IF EXISTS "birthday"
    `);
  }
}
