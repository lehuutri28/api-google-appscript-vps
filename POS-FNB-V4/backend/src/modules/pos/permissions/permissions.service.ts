import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposPosPermission } from '../entities/apipos-pos-permission.entity';
import { ApiposPosRolePermission } from '../entities/apipos-pos-role-permission.entity';
import { ApiposPosUserOverride } from '../entities/apipos-pos-user-override.entity';
import { ApiposPosStaff } from '../entities/apipos-pos-staff.entity';

export interface PermissionRow {
  key: string;
  label: string;
  group: string;
  sort: number;
}

export interface RolePermissionMap {
  role: string;
  permissions: Record<string, boolean>;
}

export interface MatrixResponse {
  permissions: PermissionRow[];      // catalogue
  groups: string[];                   // unique group_code theo sort
  roles: RolePermissionMap[];         // mỗi role + map permission_key → allowed
}

export interface UserPermissionsResponse {
  userId: string;
  username: string;
  roleCode: string;
  permissions: Record<string, boolean>; // resolved (role default + override)
  overrides: Record<string, boolean>;   // riêng overrides
}

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(ApiposPosPermission)
    private readonly permsRepo: Repository<ApiposPosPermission>,
    @InjectRepository(ApiposPosRolePermission)
    private readonly rolePermsRepo: Repository<ApiposPosRolePermission>,
    @InjectRepository(ApiposPosUserOverride)
    private readonly overridesRepo: Repository<ApiposPosUserOverride>,
    @InjectRepository(ApiposPosStaff)
    private readonly staffRepo: Repository<ApiposPosStaff>,
  ) {}

  /**
   * Trả ma trận đầy đủ: permissions catalogue + role x permission map.
   * Apps Script render checkbox grid từ data này.
   */
  async getMatrix(): Promise<MatrixResponse> {
    const perms = await this.permsRepo.find({
      order: { groupCode: 'ASC', sortOrder: 'ASC' },
    });

    const rolePerms = await this.rolePermsRepo.find();

    // Lấy unique role_code từ DB + 7 role mặc định để chắc chắn không thiếu
    const defaultRoles = ['OWNER', 'MANAGER', 'CASHIER', 'BARISTA', 'WAREHOUSE', 'ACCOUNTANT', 'STAFF'];
    const dbRoles = Array.from(new Set(rolePerms.map((rp) => rp.roleCode)));
    const allRoles = Array.from(new Set([...defaultRoles, ...dbRoles]));

    // Build map role → { permission_key → allowed }
    const roleMap: Record<string, Record<string, boolean>> = {};
    for (const r of allRoles) roleMap[r] = {};
    for (const rp of rolePerms) {
      roleMap[rp.roleCode][rp.permissionKey] = rp.allowed;
    }

    // Đảm bảo mỗi role có entry cho mọi permission (DENY default false)
    for (const role of allRoles) {
      for (const p of perms) {
        if (!(p.permissionKey in roleMap[role])) roleMap[role][p.permissionKey] = false;
      }
    }

    const groups = Array.from(new Set(perms.map((p) => p.groupCode)));

    return {
      permissions: perms.map((p) => ({
        key: p.permissionKey,
        label: p.label,
        group: p.groupCode,
        sort: p.sortOrder,
      })),
      groups,
      roles: allRoles.map((role) => ({ role, permissions: roleMap[role] })),
    };
  }

  /**
   * Cập nhật toàn bộ permissions cho 1 role.
   * Body: { allowed_keys: string[] }. Permission KHÔNG có trong list → set false.
   */
  async updateRolePermissions(
    role: string,
    allowedKeys: string[],
  ): Promise<{ success: true; role: string; updated: number }> {
    if (!role || !/^[A-Z_]{2,30}$/.test(role)) {
      throw new BadRequestException('role không hợp lệ (uppercase, chỉ chữ và underscore)');
    }
    if (!Array.isArray(allowedKeys)) {
      throw new BadRequestException('allowed_keys phải là mảng');
    }

    const allPerms = await this.permsRepo.find({ select: ['permissionKey'] });
    const validKeySet = new Set(allPerms.map((p) => p.permissionKey));
    const cleanAllowed = allowedKeys.filter((k) => validKeySet.has(k));

    // Upsert tất cả permission cho role này: allowed=true nếu trong cleanAllowed, ngược lại false
    let updated = 0;
    for (const perm of allPerms) {
      const allowed = cleanAllowed.includes(perm.permissionKey);
      const existing = await this.rolePermsRepo.findOne({
        where: { roleCode: role, permissionKey: perm.permissionKey },
      });
      if (existing) {
        if (existing.allowed !== allowed) {
          await this.rolePermsRepo.update({ id: existing.id }, { allowed });
          updated++;
        }
      } else {
        await this.rolePermsRepo.insert({ roleCode: role, permissionKey: perm.permissionKey, allowed });
        updated++;
      }
    }

    return { success: true, role, updated };
  }

  /**
   * Resolved permissions cho 1 user = role default + user override (override thắng).
   */
  async getUserPermissions(userId: string): Promise<UserPermissionsResponse> {
    const staff = await this.staffRepo.findOne({ where: { id: userId } });
    if (!staff) throw new NotFoundException('Không tìm thấy nhân viên');

    const rolePerms = await this.rolePermsRepo.find({ where: { roleCode: staff.roleCode } });
    const overrides = await this.overridesRepo.find({ where: { userId } });

    const resolved: Record<string, boolean> = {};
    for (const rp of rolePerms) resolved[rp.permissionKey] = rp.allowed;
    const overrideMap: Record<string, boolean> = {};
    for (const o of overrides) {
      overrideMap[o.permissionKey] = o.allowed;
      resolved[o.permissionKey] = o.allowed; // override thắng
    }

    return {
      userId: staff.id,
      username: staff.username,
      roleCode: staff.roleCode,
      permissions: resolved,
      overrides: overrideMap,
    };
  }

  /**
   * Cập nhật override cho 1 user.
   * Body: { overrides: Array<{ permission_key, allowed }> }. KHÔNG có = xoá override (fallback role).
   */
  async updateUserOverrides(
    userId: string,
    items: Array<{ permission_key: string; allowed: boolean }>,
    actorId?: string,
  ): Promise<{ success: true; userId: string; count: number }> {
    if (!Array.isArray(items)) throw new BadRequestException('overrides phải là mảng');

    const staff = await this.staffRepo.findOne({ where: { id: userId } });
    if (!staff) throw new NotFoundException('Không tìm thấy nhân viên');

    const allPerms = await this.permsRepo.find({ select: ['permissionKey'] });
    const validKeySet = new Set(allPerms.map((p) => p.permissionKey));

    // Xoá tất cả override hiện tại của user
    await this.overridesRepo.delete({ userId });

    let count = 0;
    for (const item of items) {
      if (!item || typeof item.permission_key !== 'string') continue;
      if (!validKeySet.has(item.permission_key)) continue;
      if (typeof item.allowed !== 'boolean') continue;
      await this.overridesRepo.insert({
        userId,
        permissionKey: item.permission_key,
        allowed: item.allowed,
        updatedBy: actorId ?? null,
      });
      count++;
    }

    return { success: true, userId, count };
  }

  /**
   * Check 1 permission key cho 1 user — dùng cho PermissionGuard.
   * @returns true nếu được phép, false nếu DENY.
   */
  async hasPermission(userId: string, permissionKey: string): Promise<boolean> {
    // Override thắng nếu có
    const override = await this.overridesRepo.findOne({
      where: { userId, permissionKey },
    });
    if (override) return override.allowed;

    // Fallback role default
    const staff = await this.staffRepo.findOne({ where: { id: userId } });
    if (!staff) return false; // Không tồn tại → DENY
    const rolePerm = await this.rolePermsRepo.findOne({
      where: { roleCode: staff.roleCode, permissionKey },
    });
    return rolePerm?.allowed === true; // DENY-by-default
  }
}
