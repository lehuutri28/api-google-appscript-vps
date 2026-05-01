/**
 * Seed permissions + roles — Sprint 1 placeholder.
 * RBAC đầy đủ implement Sprint 2 khi có user management.
 *
 * 5 roles dự kiến:
 *   super_admin — Toàn quyền system
 *   admin       — Quản lý license, customer
 *   manager     — Xem báo cáo, quản lý KM
 *   staff_pos   — Bán hàng, không xem NL
 *   accountant  — Thu/chi, thuế, KHÔNG thấy công thức
 *
 * 29 permissions dự kiến (Sprint 2 implement):
 *   license.*   — CRUD license
 *   customer.*  — CRUD customer
 *   pos.order.* — Tạo/xem đơn
 *   pos.menu.*  — CRUD menu
 *   pos.inv.nl.* — Xem/sửa NL (BẢO MẬT)
 *   pos.inv.btp.* — Xem BTP
 *   tax.*       — Tính thuế, xem lịch sử
 *   finance.*   — Thu/chi, ví, báo cáo
 *   admin.*     — Quản lý admin users
 */
export async function seedPermissions(): Promise<void> {
  console.log('  [seed] Permissions — Sprint 2 sẽ implement RBAC đầy đủ');
}
