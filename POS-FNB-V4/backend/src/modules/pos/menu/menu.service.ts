import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ApiposPosCategories } from '../entities/apipos-pos-categories.entity';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptions } from '../entities/apipos-pos-menu-options.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../entities/apipos-cost-mon-cache.entity';
import { ApiposPosMenuBranchPrices } from '../entities/apipos-pos-menu-branch-prices.entity';
import {
  CreateMenuItemDto,
  UpdateMenuItemDto,
  OptionDto,
  RecipeEntryDto,
  MenuFilterDto,
} from './menu.dto';

/**
 * Dịch vụ quản lý menu POS — danh mục, món, options (đường/đá/topping).
 * Công thức (BOM) lưu trong bảng riêng Sprint 4 — tạm thời lưu JSON vào ghi_chu.
 */
@Injectable()
export class MenuService {
  private readonly logger = new Logger(MenuService.name);

  constructor(
    @InjectRepository(ApiposPosCategories)
    private readonly catRepo: Repository<ApiposPosCategories>,
    @InjectRepository(ApiposPosMenuItems)
    private readonly menuItemRepo: Repository<ApiposPosMenuItems>,
    @InjectRepository(ApiposPosMenuOptions)
    private readonly optionRepo: Repository<ApiposPosMenuOptions>,
    @InjectRepository(ApiposPosMenuOptionChoices)
    private readonly choiceRepo: Repository<ApiposPosMenuOptionChoices>,
    @InjectRepository(ApiposCostRecipeMon)
    private readonly recipeMonRepo: Repository<ApiposCostRecipeMon>,
    @InjectRepository(ApiposCostMonCache)
    private readonly costCacheRepo: Repository<ApiposCostMonCache>,
    @InjectRepository(ApiposPosMenuBranchPrices)
    private readonly branchPriceRepo: Repository<ApiposPosMenuBranchPrices>,
    private readonly dataSource: DataSource,
  ) {}

  // ─── Danh mục ─────────────────────────────────────────────────────────────

  async listCategories(): Promise<ApiposPosCategories[]> {
    return this.catRepo.find({ where: { isActive: true }, order: { sortOrder: 'ASC' } });
  }

  // ─── Menu Items ───────────────────────────────────────────────────────────

  async listMenuItems(filter: MenuFilterDto): Promise<ApiposPosMenuItems[]> {
    const qb = this.menuItemRepo
      .createQueryBuilder('mi')
      .leftJoinAndSelect('mi.category', 'cat')
      .orderBy('cat.sort_order', 'ASC')
      .addOrderBy('mi.sort_order', 'ASC');

    if (filter.categoryId) qb.andWhere('mi.category_id = :catId', { catId: filter.categoryId });
    if (filter.isActive !== undefined) qb.andWhere('mi.is_active = :isActive', { isActive: filter.isActive });
    if (filter.isAvailable !== undefined) qb.andWhere('mi.is_available = :isAvail', { isAvail: filter.isAvailable });

    return qb.getMany();
  }

  /**
   * Chi tiết món bao gồm:
   * - Options (đường, đá, topping, size)
   * - Choices cho mỗi option
   * - Giá vốn (từ entity giaVon — Sprint 4 CostService tính tự động)
   */
  async getMenuItem(id: string): Promise<{
    item: ApiposPosMenuItems;
    options: (ApiposPosMenuOptions & { choices: ApiposPosMenuOptionChoices[] })[];
  }> {
    const item = await this.menuItemRepo.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!item) throw new NotFoundException('Món không tồn tại');

    // Lấy options — cả option áp cho món cụ thể lẫn option toàn menu (menuItemId=NULL)
    const options = await this.optionRepo
      .createQueryBuilder('o')
      .where('o.menu_item_id = :id OR o.menu_item_id IS NULL', { id })
      .orderBy('o.sort_order', 'ASC')
      .getMany();

    const enriched = await Promise.all(
      options.map(async (opt) => {
        const choices = await this.choiceRepo.find({
          where: { optionId: opt.id, isActive: true },
          order: { sortOrder: 'ASC' },
        });
        return { ...opt, choices };
      }),
    );

    return { item, options: enriched };
  }

  async createMenuItem(dto: CreateMenuItemDto): Promise<ApiposPosMenuItems> {
    // Hỗ trợ alias en/vi: ten/name, giaBan/price, mota/description
    const ten = dto.ten ?? dto.name;
    const giaBan = dto.giaBan ?? dto.price;
    const mota = dto.mota ?? dto.description;
    if (!ten) throw new BadRequestException('Tên món bắt buộc (field: ten hoặc name)');
    if (giaBan === undefined || giaBan === null) {
      throw new BadRequestException('Giá bán bắt buộc (field: giaBan hoặc price)');
    }

    const item = this.menuItemRepo.create({
      categoryId: dto.categoryId ?? null,
      ten,
      mo_ta: mota ?? null,
      image_url: dto.imageUrl ?? null,
      giaBan,
      giaVon: 0,
      sortOrder: dto.sortOrder ?? 0,
      isActive: dto.isActive ?? true,
      isAvailable: dto.isAvailable ?? true,
    });
    return this.menuItemRepo.save(item);
  }

  /**
   * Soft delete: isActive=false + isAvailable=false.
   * Không xoá row khỏi DB để giữ audit trail + lịch sử đơn hàng.
   */
  async deleteMenuItem(id: string): Promise<{ id: string; deleted: boolean }> {
    const item = await this.menuItemRepo.findOneBy({ id });
    if (!item) throw new NotFoundException('Món không tồn tại');

    await this.menuItemRepo.update({ id }, { isActive: false, isAvailable: false });
    this.logger.log(`Soft deleted menu item: ${item.ten} (${id})`);
    return { id, deleted: true };
  }

  async updateMenuItem(id: string, dto: UpdateMenuItemDto): Promise<ApiposPosMenuItems> {
    const item = await this.menuItemRepo.findOneBy({ id });
    if (!item) throw new NotFoundException('Món không tồn tại');

    // Hỗ trợ alias en/vi (PATCH có thể partial — chỉ override field nào có giá trị)
    const ten = dto.ten ?? dto.name ?? item.ten;
    const giaBan = dto.giaBan ?? dto.price ?? item.giaBan;
    const mota = dto.mota ?? dto.description ?? item.mo_ta;

    Object.assign(item, {
      categoryId: dto.categoryId ?? item.categoryId,
      ten,
      mo_ta: mota,
      image_url: dto.imageUrl ?? item.image_url,
      giaBan,
      sortOrder: dto.sortOrder ?? item.sortOrder,
      isActive: dto.isActive ?? item.isActive,
      isAvailable: dto.isAvailable ?? item.isAvailable,
    });

    return this.menuItemRepo.save(item);
  }

  // ─── Options (đường/đá/topping/size) ─────────────────────────────────────

  /**
   * Set options cho món (replace toàn bộ) — upsert theo groupCode
   */
  async setMenuOptions(menuItemId: string, options: OptionDto[]): Promise<void> {
    const item = await this.menuItemRepo.findOneBy({ id: menuItemId });
    if (!item) throw new NotFoundException('Món không tồn tại');

    await this.dataSource.transaction(async (em) => {
      // Xoá options cũ của món này (global options giữ nguyên)
      await em
        .createQueryBuilder()
        .delete()
        .from(ApiposPosMenuOptions)
        .where('menu_item_id = :id', { id: menuItemId })
        .execute();

      for (const [idx, opt] of options.entries()) {
        const savedOpt = await em.save(ApiposPosMenuOptions, {
          menuItemId,
          groupCode: opt.groupCode,
          groupName: opt.groupName,
          groupType: opt.groupType as any,
          required: opt.required ?? false,
          sortOrder: opt.sortOrder ?? idx,
        } as ApiposPosMenuOptions);

        // Ghi choices
        for (const [ci, choice] of (opt.choices ?? []).entries()) {
          await em.save(ApiposPosMenuOptionChoices, {
            optionId: savedOpt.id,
            label: choice.label,
            extraPrice: choice.extraPrice ?? 0,
            extraCost: choice.extraCost ?? 0,
            stockItemId: choice.stockItemId ?? null,
            isDefault: choice.isDefault ?? false,
            isActive: true,
            sortOrder: choice.sortOrder ?? ci,
            stockCheck: !!choice.stockItemId,
          } as ApiposPosMenuOptionChoices);
        }
      }
    });
  }

  async getMenuOptions(menuItemId: string): Promise<
    (ApiposPosMenuOptions & { choices: ApiposPosMenuOptionChoices[] })[]
  > {
    const options = await this.optionRepo
      .createQueryBuilder('o')
      .where('o.menu_item_id = :id OR o.menu_item_id IS NULL', { id: menuItemId })
      .orderBy('o.sort_order', 'ASC')
      .getMany();

    return Promise.all(
      options.map(async (opt) => {
        const choices = await this.choiceRepo.find({
          where: { optionId: opt.id, isActive: true },
          order: { sortOrder: 'ASC' },
        });
        return { ...opt, choices };
      }),
    );
  }

  /**
   * Lưu công thức nguyên liệu vào bảng apipos_cost_recipe_mon.
   *
   * Flow:
   *  1. Kiểm tra món tồn tại
   *  2. Trong transaction: xóa recipe cũ → insert batch recipe mới
   *  3. Invalidate cost cache (xóa row cache) để lần sau getItemCost tính lại
   *
   * RecipeEntryDto.loai phải là 'NL' hoặc 'BTP' (khớp với enum bảng).
   */
  async setRecipe(menuItemId: string, recipe: RecipeEntryDto[]): Promise<void> {
    const item = await this.menuItemRepo.findOneBy({ id: menuItemId });
    if (!item) throw new NotFoundException('Món không tồn tại');

    // Transaction: delete cũ → insert mới
    await this.dataSource.transaction(async (em) => {
      // Xóa toàn bộ recipe cũ của món này
      await em.delete(ApiposCostRecipeMon, { menuItemId });

      if (recipe.length > 0) {
        // Map RecipeEntryDto → ApiposCostRecipeMon rows
        const rows = recipe.map((r) => {
          const row = em.create(ApiposCostRecipeMon, {
            menuItemId,
            loai:         (r.itemType === 'btp' ? 'BTP' : 'NL') as 'NL' | 'BTP',
            ingredientId: r.itemId,
            so_luong:     String(r.soLuong),
            don_vi:       r.donVi ?? 'ml',
          });
          return row;
        });
        await em.save(ApiposCostRecipeMon, rows);
      }
    });

    // Invalidate cache cost của món này — xóa row để getItemCost tính lại
    await this.costCacheRepo.delete({ menuItemId });

    this.logger.log(`setRecipe món ${item.ten} (${menuItemId}): ${recipe.length} thành phần. Cache invalidated.`);
  }

  // ─── Module 13: Giá bán theo chi nhánh ──────────────────────────────────

  /**
   * Lấy danh sách giá override của món này tại từng chi nhánh.
   */
  async getBranchPrices(menuItemId: string): Promise<ApiposPosMenuBranchPrices[]> {
    await this.menuItemRepo.findOneByOrFail({ id: menuItemId }).catch(() => {
      throw new NotFoundException('Món không tồn tại');
    });

    return this.branchPriceRepo.find({
      where: { menuItemId },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Set/upsert giá override cho 1 chi nhánh.
   * giaBanOverride = 0 → xoá override (dùng giá mặc định).
   */
  async setBranchPrice(
    menuItemId: string,
    branchId: string,
    giaBanOverride: number,
  ): Promise<ApiposPosMenuBranchPrices | { deleted: boolean }> {
    await this.menuItemRepo.findOneByOrFail({ id: menuItemId }).catch(() => {
      throw new NotFoundException('Món không tồn tại');
    });

    // Xoá override nếu giá = 0
    if (giaBanOverride <= 0) {
      await this.branchPriceRepo.delete({ menuItemId, branchId });
      return { deleted: true };
    }

    // Upsert: tìm row cũ hoặc tạo mới
    let row = await this.branchPriceRepo.findOneBy({ menuItemId, branchId });
    if (row) {
      row.giaBanOverride = giaBanOverride;
      row.isActive = true;
    } else {
      row = this.branchPriceRepo.create({
        menuItemId,
        branchId,
        giaBanOverride,
        isActive: true,
      });
    }

    return this.branchPriceRepo.save(row);
  }

  /**
   * Lấy giá POS theo branch — dùng trong getMenuForPOS.
   * Trả về map: menuItemId → giá override (hoặc undefined nếu không có).
   */
  async getBranchPriceMap(branchId: string): Promise<Map<string, number>> {
    const rows = await this.branchPriceRepo.find({
      where: { branchId, isActive: true },
    });
    const map = new Map<string, number>();
    rows.forEach((r) => map.set(r.menuItemId, r.giaBanOverride));
    return map;
  }
}
