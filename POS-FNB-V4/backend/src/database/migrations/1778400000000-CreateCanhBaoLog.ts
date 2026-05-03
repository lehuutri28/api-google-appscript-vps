import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration: Tạo bảng apipos_canh_bao_log
 * Dùng để dedup cảnh báo Zalo OA / Telegram — tránh gửi trùng.
 *
 * Loại cảnh báo:
 *   - TAX_THRESHOLD: vượt mốc thuế mới
 *   - LOW_STOCK: NVL tồn dưới ngưỡng
 *   - BIG_ORDER: đơn lớn vừa thanh toán
 *
 * Dedup key: unique(customer_id, dedup_key)
 *   VD: "TAX_500M_2026_branchUUID"
 *       "LOW_STOCK_2026-05-02_branchUUID"
 *       "BIG_ORDER_orderUUID"
 */
export class CreateCanhBaoLog1778400000000 implements MigrationInterface {
  name = 'CreateCanhBaoLog1778400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    // Table apipos_canh_bao_log
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS apipos_canh_bao_log (
        id          BIGSERIAL PRIMARY KEY,
        customer_id UUID        REFERENCES apipos_customers(id) ON DELETE SET NULL,
        branch_id   UUID,
        loai        VARCHAR(30)  NOT NULL,
        dedup_key   VARCHAR(200) NOT NULL,
        sent_to     VARCHAR(20)  NOT NULL DEFAULT 'both',
        sent_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
        payload     JSONB
      )
    `);

    // Unique index để đảm bảo dedup
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS uniq_canh_bao_dedup
        ON apipos_canh_bao_log (customer_id, dedup_key)
    `);

    // Index tìm nhanh theo ngày gửi
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_canh_bao_sent_at
        ON apipos_canh_bao_log (sent_at DESC)
    `);

    // Index theo loại + branch (query cron)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_canh_bao_loai_branch
        ON apipos_canh_bao_log (loai, branch_id)
    `);

    // Table apipos_zalo_oa_config — cấu hình Zalo OA access token
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS apipos_zalo_oa_config (
        id             BIGSERIAL    PRIMARY KEY,
        customer_id    UUID         REFERENCES apipos_customers(id) ON DELETE CASCADE,
        khoa           VARCHAR(100) NOT NULL,
        gia_tri        TEXT,
        updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS uniq_zalo_config_key
        ON apipos_zalo_oa_config (customer_id, khoa)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS apipos_zalo_oa_config`);
    await queryRunner.query(`DROP TABLE IF EXISTS apipos_canh_bao_log`);
  }
}
