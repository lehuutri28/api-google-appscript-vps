import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * RBAC Matrix (M-2) — 2026-05-10
 *
 * 3 tables để hỗ trợ ma trận role × permission + override per user:
 *  - apipos_pos_permissions       (catalogue 30+ permission keys)
 *  - apipos_pos_role_permissions  (role × permission_key → allowed bool)
 *  - apipos_pos_user_overrides    (user_id × permission_key → allowed bool, override role)
 *
 * Seed: 30 permission × 7 role mặc định (OWNER/MANAGER/CASHIER/BARISTA/WAREHOUSE/ACCOUNTANT/STAFF).
 * Default DENY-by-default: chỉ permission nào có row trong role_permissions với allowed=true mới được phép.
 *
 * Wave M-2 link với apipos_pos_staff (M-1) qua user_id trong overrides.
 */
export class RbacMatrix1778900000000 implements MigrationInterface {
  name = 'RbacMatrix1778900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

    // ─── Table 1: catalogue permission keys ─────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_pos_permissions" (
        "id"          uuid          NOT NULL DEFAULT gen_random_uuid(),
        "permission_key" varchar(60) NOT NULL,
        "label"       varchar(200)  NOT NULL,
        "group_code"  varchar(40)   NOT NULL,
        "sort_order"  integer       NOT NULL DEFAULT 0,
        "created_at"  timestamptz   NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_pos_permissions" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_apipos_pos_permissions_key" UNIQUE ("permission_key")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pos_perms_group"
        ON "apipos_pos_permissions" ("group_code", "sort_order")
    `);

    // ─── Table 2: role × permission ─────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_pos_role_permissions" (
        "id"             uuid         NOT NULL DEFAULT gen_random_uuid(),
        "role_code"      varchar(20)  NOT NULL,
        "permission_key" varchar(60)  NOT NULL,
        "allowed"        boolean      NOT NULL DEFAULT false,
        "updated_at"     timestamptz  NOT NULL DEFAULT now(),
        CONSTRAINT "PK_apipos_pos_role_permissions" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_apipos_pos_role_perm"        UNIQUE ("role_code", "permission_key")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pos_role_perms_role"
        ON "apipos_pos_role_permissions" ("role_code")
    `);

    // ─── Table 3: per-user override ─────────────────────────────────────────
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "apipos_pos_user_overrides" (
        "id"             uuid         NOT NULL DEFAULT gen_random_uuid(),
        "user_id"        uuid         NOT NULL,
        "permission_key" varchar(60)  NOT NULL,
        "allowed"        boolean      NOT NULL,
        "updated_at"     timestamptz  NOT NULL DEFAULT now(),
        "updated_by"     uuid,
        CONSTRAINT "PK_apipos_pos_user_overrides" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_apipos_pos_user_override"  UNIQUE ("user_id", "permission_key")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_pos_user_overrides_user"
        ON "apipos_pos_user_overrides" ("user_id")
    `);

    // FK user_id → apipos_pos_staff (CASCADE: xoá staff thì xoá luôn override)
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_user_overrides"
        ADD CONSTRAINT "FK_user_overrides_staff"
          FOREIGN KEY ("user_id")
          REFERENCES "apipos_pos_staff" ("id")
          ON DELETE CASCADE
    `);

    // ─── Seed: 30 permissions theo nhóm ─────────────────────────────────────
    // Format: (key, label, group_code, sort_order)
    const permissions: Array<[string, string, string, number]> = [
      // POS — bán hàng
      ['pos.view',           'Xem giao diện POS',       'POS', 10],
      ['pos.checkout',       'Thanh toán đơn hàng',     'POS', 20],
      ['pos.discount',       'Giảm giá tay tại POS',    'POS', 30],
      ['pos.refund',         'Hoàn tiền đơn',           'POS', 40],
      ['pos.void',           'Huỷ đơn đã thanh toán',   'POS', 50],
      ['pos.print_receipt',  'In hoá đơn',              'POS', 60],

      // MENU — thực đơn
      ['menu.view',          'Xem thực đơn',            'MENU', 10],
      ['menu.create',        'Thêm món mới',            'MENU', 20],
      ['menu.update',        'Sửa món',                 'MENU', 30],
      ['menu.delete',        'Xoá món',                 'MENU', 40],

      // INVENTORY — kho hàng
      ['inventory.view',     'Xem tồn kho',             'INVENTORY', 10],
      ['inventory.import',   'Nhập kho',                'INVENTORY', 20],
      ['inventory.export',   'Xuất kho',                'INVENTORY', 30],
      ['inventory.transfer', 'Điều chuyển kho (4 bước)', 'INVENTORY', 40],
      ['inventory.audit',    'Kiểm kê kho',             'INVENTORY', 50],

      // CUSTOMER — khách hàng
      ['customer.view',          'Xem danh sách KH',         'CUSTOMER', 10],
      ['customer.create',        'Thêm KH mới',              'CUSTOMER', 20],
      ['customer.update',        'Sửa thông tin KH',         'CUSTOMER', 30],
      ['customer.adjust_points', 'Điều chỉnh điểm KH',       'CUSTOMER', 40],

      // PROMOTION — khuyến mãi
      ['promotion.view',     'Xem KM',                  'PROMOTION', 10],
      ['promotion.create',   'Tạo KM mới',              'PROMOTION', 20],
      ['promotion.update',   'Sửa KM',                  'PROMOTION', 30],
      ['promotion.apply',    'Áp KM vào đơn',           'PROMOTION', 40],

      // FINANCE — tài chính
      ['finance.view',         'Xem thu chi',           'FINANCE', 10],
      ['finance.create_thuchi','Tạo phiếu thu/chi',     'FINANCE', 20],
      ['finance.print_a5',     'In phiếu A5',           'FINANCE', 30],

      // REPORT — báo cáo
      ['report.view',        'Xem báo cáo',             'REPORT', 10],
      ['report.export',      'Xuất báo cáo Excel',      'REPORT', 20],

      // ADMIN — quản trị
      ['admin.users',        'Quản lý nhân viên',       'ADMIN', 10],
      ['admin.permissions',  'Quản lý phân quyền',      'ADMIN', 20],
      ['admin.branches',     'Quản lý chi nhánh',       'ADMIN', 30],
      ['admin.settings',     'Cài đặt hệ thống',        'ADMIN', 40],
    ];

    for (const [key, label, group, sort] of permissions) {
      await queryRunner.query(
        `INSERT INTO "apipos_pos_permissions" ("permission_key", "label", "group_code", "sort_order")
         VALUES ($1, $2, $3, $4)
         ON CONFLICT ("permission_key") DO NOTHING`,
        [key, label, group, sort],
      );
    }

    // ─── Seed: role × permission (DENY-by-default, chỉ insert allowed=true) ─
    // OWNER: all true
    // MANAGER: pos.* + menu.* + inventory.* + customer.* + promotion.* + finance.view + report.* (no admin)
    // CASHIER: pos.view + pos.checkout + pos.print_receipt + customer.view + customer.create
    // BARISTA: pos.view + menu.view + inventory.view
    // WAREHOUSE: inventory.* + report.view
    // ACCOUNTANT: finance.* + report.* + customer.view
    // STAFF: pos.view (mặc định tối thiểu)
    const rolePerms: Record<string, string[]> = {
      OWNER: permissions.map((p) => p[0]), // all
      MANAGER: [
        'pos.view', 'pos.checkout', 'pos.discount', 'pos.refund', 'pos.void', 'pos.print_receipt',
        'menu.view', 'menu.create', 'menu.update', 'menu.delete',
        'inventory.view', 'inventory.import', 'inventory.export', 'inventory.transfer', 'inventory.audit',
        'customer.view', 'customer.create', 'customer.update', 'customer.adjust_points',
        'promotion.view', 'promotion.create', 'promotion.update', 'promotion.apply',
        'finance.view',
        'report.view', 'report.export',
      ],
      CASHIER: [
        'pos.view', 'pos.checkout', 'pos.print_receipt',
        'customer.view', 'customer.create',
        'promotion.apply',
      ],
      BARISTA: [
        'pos.view',
        'menu.view',
        'inventory.view',
      ],
      WAREHOUSE: [
        'inventory.view', 'inventory.import', 'inventory.export', 'inventory.audit',
        'report.view',
      ],
      ACCOUNTANT: [
        'finance.view', 'finance.create_thuchi', 'finance.print_a5',
        'report.view', 'report.export',
        'customer.view',
      ],
      STAFF: [
        'pos.view',
      ],
    };

    for (const [role, keys] of Object.entries(rolePerms)) {
      for (const key of keys) {
        await queryRunner.query(
          `INSERT INTO "apipos_pos_role_permissions" ("role_code", "permission_key", "allowed")
           VALUES ($1, $2, true)
           ON CONFLICT ("role_code", "permission_key") DO NOTHING`,
          [role, key],
        );
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "apipos_pos_user_overrides"
        DROP CONSTRAINT IF EXISTS "FK_user_overrides_staff"
    `);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_pos_user_overrides_user"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_pos_user_overrides"`);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_pos_role_perms_role"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_pos_role_permissions"`);

    await queryRunner.query(`DROP INDEX IF EXISTS "idx_pos_perms_group"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "apipos_pos_permissions"`);
  }
}
