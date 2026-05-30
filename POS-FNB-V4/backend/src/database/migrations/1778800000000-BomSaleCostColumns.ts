import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * GAP 1: Thêm cột phục vụ luồng trừ NL theo công thức món + Moving Weighted Average
 *
 * Cột thêm:
 *  - apipos_inv_xuat_kho.cost_at_time  → giá vốn tại thời điểm xuất (immutable history)
 *  - apipos_pos_orders.cost_of_goods   → tổng giá vốn đơn hàng
 *
 * donGiaTb đã có trên apipos_inv_nguyen_lieu (Moving WA hiện tại).
 * chi_phi_sx đã có trên apipos_inv_btp.
 * Không cần thêm cột NL/BTP — chỉ cần dùng donGiaTb / chi_phi_sx khi xuất.
 */
export class BomSaleCostColumns1778800000000 implements MigrationInterface {
  name = 'BomSaleCostColumns1778800000000';

  async up(qr: QueryRunner): Promise<void> {
    // 1. Giá vốn tại thời điểm xuất kho — lưu snapshot để đơn cũ không đổi
    await qr.query(`
      ALTER TABLE apipos_inv_xuat_kho
      ADD COLUMN IF NOT EXISTS cost_at_time NUMERIC(18, 4) NULL
    `);

    // 2. Tổng giá vốn đơn — sum(qty × cost_at_time) cho từng dòng NL/BTP
    await qr.query(`
      ALTER TABLE apipos_pos_orders
      ADD COLUMN IF NOT EXISTS cost_of_goods NUMERIC(18, 2) NULL DEFAULT 0
    `);

    // Index để báo cáo lãi gộp theo ngày
    await qr.query(`
      CREATE INDEX IF NOT EXISTS idx_pos_orders_cog ON apipos_pos_orders (cost_of_goods)
      WHERE cost_of_goods IS NOT NULL
    `);
  }

  async down(qr: QueryRunner): Promise<void> {
    await qr.query(`DROP INDEX IF EXISTS idx_pos_orders_cog`);
    await qr.query(`ALTER TABLE apipos_pos_orders DROP COLUMN IF EXISTS cost_of_goods`);
    await qr.query(`ALTER TABLE apipos_inv_xuat_kho DROP COLUMN IF EXISTS cost_at_time`);
  }
}
