import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Module 13: Giá bán riêng theo chi nhánh (GiaBanCN).
 * Override giá menu cho từng chi nhánh (vd: HCM 30k, HN 35k).
 * Timestamp: 1778330000000
 */
export class GiaBanCN1778330000000 implements MigrationInterface {
  name = 'GiaBanCN1778330000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE apipos_pos_menu_branch_prices (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        menu_item_id uuid NOT NULL REFERENCES apipos_pos_menu_items(id) ON DELETE CASCADE,
        branch_id uuid NOT NULL REFERENCES apipos_branches(id) ON DELETE CASCADE,
        gia_ban_override int NOT NULL,
        is_active boolean DEFAULT true,
        created_at timestamptz DEFAULT now(),
        updated_at timestamptz DEFAULT now(),
        CONSTRAINT uq_menu_branch_price UNIQUE (menu_item_id, branch_id)
      )
    `);

    await queryRunner.query(`
      CREATE INDEX idx_menu_branch_prices_menu ON apipos_pos_menu_branch_prices(menu_item_id)
    `);
    await queryRunner.query(`
      CREATE INDEX idx_menu_branch_prices_branch ON apipos_pos_menu_branch_prices(branch_id)
    `);

    await queryRunner.query(`
      COMMENT ON TABLE apipos_pos_menu_branch_prices IS 'Override giá bán menu theo chi nhánh — fallback về menu.gia_ban nếu không có row'
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS apipos_pos_menu_branch_prices CASCADE`);
  }
}
