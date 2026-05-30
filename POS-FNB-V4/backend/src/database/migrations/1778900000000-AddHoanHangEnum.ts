import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * GAP 3: Thêm giá trị 'hoan_hang' vào enum xuat_kho_ly_do_enum
 * Dùng cho reverse movement khi huỷ đơn POS (cancelOrder).
 */
export class AddHoanHangEnum1778900000000 implements MigrationInterface {
  name = 'AddHoanHangEnum1778900000000';

  async up(qr: QueryRunner): Promise<void> {
    await qr.query(`ALTER TYPE xuat_kho_ly_do_enum ADD VALUE IF NOT EXISTS 'hoan_hang'`);
  }

  async down(qr: QueryRunner): Promise<void> {
    // Postgres không hỗ trợ xoá enum value — down chỉ ghi chú, không thể rollback
    // Cần recreate toàn bộ enum nếu thực sự muốn rollback
  }
}
