import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Decimal } from 'decimal.js';

import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposCostRecipeBtp } from '../entities/apipos-cost-recipe-btp.entity';
import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../entities/apipos-cost-mon-cache.entity';

// Cấu hình precision cao tránh mất số khi nested
Decimal.set({ precision: 30, rounding: Decimal.ROUND_HALF_UP });

const ZERO = new Decimal(0);
const ONE = new Decimal(1);
const THOUSAND = new Decimal(1000);

/** Cache TTL 1 giờ */
const CACHE_TTL_MS = 60 * 60 * 1000;

export interface BreakdownNode {
  type: 'NL' | 'BTP';
  id: string;
  name: string;
  qty: string; // Decimal stringified
  unit: string;
  unitCost: string; // đồng / đơn vị (sau chuẩn hóa)
  subtotal: string; // qty * unitCost (đồng)
  children?: BreakdownNode[]; // nếu type=BTP và muốn detail
}

export interface BTPCostResult {
  costPerUnit: Decimal;
  unit: string;
  breakdown: BreakdownNode[];
  hasError: boolean;
  errorMsg?: string;
}

export interface ItemCostResult {
  costPerCup: bigint;
  breakdown: BreakdownNode[];
  hasError: boolean;
  errorMsg?: string;
}

/**
 * Cost Engine — tính giá vốn món bán dựa trên công thức NL/BTP nested.
 *
 * Đặc điểm:
 *  - decimal.js precision 30 → không mất số khi chia 0.001
 *  - Cycle detection dùng visited Set (path tracking)
 *  - Đơn vị conversion: kg↔g, l↔ml (factor 1000)
 *  - Cache 2 lớp: in-memory Map cho 1 call, DB cache cho query POS
 */
@Injectable()
export class CostService {
  private readonly logger = new Logger(CostService.name);

  constructor(
    @InjectRepository(ApiposInvNguyenLieu)
    private readonly nlRepo: Repository<ApiposInvNguyenLieu>,
    @InjectRepository(ApiposInvBtp)
    private readonly btpRepo: Repository<ApiposInvBtp>,
    @InjectRepository(ApiposPosMenuItems)
    private readonly menuRepo: Repository<ApiposPosMenuItems>,
    @InjectRepository(ApiposPosMenuOptionChoices)
    private readonly choiceRepo: Repository<ApiposPosMenuOptionChoices>,
    @InjectRepository(ApiposCostRecipeBtp)
    private readonly recipeBtpRepo: Repository<ApiposCostRecipeBtp>,
    @InjectRepository(ApiposCostRecipeMon)
    private readonly recipeMonRepo: Repository<ApiposCostRecipeMon>,
    @InjectRepository(ApiposCostMonCache)
    private readonly cacheRepo: Repository<ApiposCostMonCache>,
  ) {}

  // ═════════════════════════════════════════════════════════
  //  PUBLIC API
  // ═════════════════════════════════════════════════════════

  /**
   * Tính giá vốn 1 đơn vị BTP (trong yield_unit).
   * Recursive xuống BTP con với cycle detection.
   */
  async calculateBTPCost(btpId: string): Promise<BTPCostResult> {
    const ctx = await this.buildContext();
    return this.calcBTP(btpId, ctx, new Set<string>());
  }

  /**
   * Tính giá vốn 1 cốc món (đồng nguyên).
   */
  async calculateItemCost(menuItemId: string): Promise<ItemCostResult> {
    const ctx = await this.buildContext();
    return this.calcMon(menuItemId, ctx);
  }

  /**
   * Đọc cost từ cache hoặc tính lại nếu miss/stale.
   * TTL 1h.
   */
  async getItemCost(menuItemId: string): Promise<bigint> {
    const cached = await this.cacheRepo.findOne({ where: { menuItemId } });
    if (
      cached &&
      !cached.hasError &&
      Date.now() - new Date(cached.calculatedAt).getTime() < CACHE_TTL_MS
    ) {
      return BigInt(cached.cost);
    }

    const result = await this.calculateItemCost(menuItemId);
    await this.upsertCache(menuItemId, result);
    return result.costPerCup;
  }

  /**
   * Tính cost cho 1 order item cụ thể: base cost + sum extra_cost của topping/option.
   */
  async calculateOrderItemCost(
    menuItemId: string,
    optionChoiceIds: string[],
  ): Promise<bigint> {
    const baseCost = await this.getItemCost(menuItemId);

    if (!optionChoiceIds || optionChoiceIds.length === 0) {
      return baseCost;
    }

    const choices = await this.choiceRepo.find({
      where: { id: In(optionChoiceIds) },
    });

    let extraTotal = 0n;
    for (const c of choices) {
      extraTotal += BigInt(c.extraCost || 0);
    }
    return baseCost + extraTotal;
  }

  /**
   * Recalc TẤT CẢ món. Dùng khi giá NL đổi.
   * Tối ưu: load toàn bộ context 1 lần, batch parallel.
   */
  async updateAllCosts(): Promise<{
    updated: number;
    errors: number;
    durationMs: number;
  }> {
    const start = Date.now();
    const ctx = await this.buildContext();

    const allMenu = ctx.menuList;
    let updated = 0;
    let errors = 0;

    // Batch 50 món / parallel
    const BATCH = 50;
    for (let i = 0; i < allMenu.length; i += BATCH) {
      const slice = allMenu.slice(i, i + BATCH);
      const results = await Promise.all(
        slice.map((m) => {
          try {
            return Promise.resolve(this.calcMon(m.id, ctx));
          } catch (e) {
            return Promise.resolve({
              costPerCup: 0n,
              breakdown: [],
              hasError: true,
              errorMsg: (e as Error).message,
            } as ItemCostResult);
          }
        }),
      );

      // Persist cache
      const cacheRows = results.map((r, idx) => ({
        menuItemId: slice[idx].id,
        cost: r.costPerCup.toString(),
        costBreakdown: { tree: r.breakdown },
        hasError: r.hasError,
        errorMsg: r.errorMsg ?? null,
      }));

      // Update gia_von trên menu_items + upsert cache
      await Promise.all([
        this.cacheRepo.upsert(cacheRows, ['menuItemId']),
        ...results.map((r, idx) =>
          this.menuRepo.update(slice[idx].id, {
            giaVon: Number(r.costPerCup),
          }),
        ),
      ]);

      for (const r of results) {
        if (r.hasError) errors++;
        else updated++;
      }
    }

    return { updated, errors, durationMs: Date.now() - start };
  }

  /**
   * Cache status: tổng món, đã cache, lỗi.
   */
  async getCacheStatus() {
    const [totalMenu, cached, errored] = await Promise.all([
      this.menuRepo.count({ where: { isActive: true } }),
      this.cacheRepo.count({ where: { hasError: false } }),
      this.cacheRepo.count({ where: { hasError: true } }),
    ]);
    return { totalMenu, cached, errored };
  }

  // ═════════════════════════════════════════════════════════
  //  CORE ENGINE
  // ═════════════════════════════════════════════════════════

  /**
   * Recursive tính cost BTP. visited = path đang đi xuống (cycle detect).
   * In-call memoization qua ctx.btpCostCache.
   */
  private calcBTP(
    btpId: string,
    ctx: CostContext,
    visited: Set<string>,
  ): BTPCostResult {
    if (visited.has(btpId)) {
      const path = [...visited, btpId].join(' → ');
      return {
        costPerUnit: ZERO,
        unit: '',
        breakdown: [],
        hasError: true,
        errorMsg: `Cycle detected: ${path}`,
      };
    }

    // Memoization in-call (1 BTP có thể được nhiều cha tham chiếu)
    const cached = ctx.btpCostCache.get(btpId);
    if (cached) return cached;

    const btp = ctx.btpMap.get(btpId);
    if (!btp) {
      const r: BTPCostResult = {
        costPerUnit: ZERO,
        unit: '',
        breakdown: [],
        hasError: true,
        errorMsg: `BTP not found: ${btpId}`,
      };
      ctx.btpCostCache.set(btpId, r);
      return r;
    }

    const recipe = ctx.btpRecipesByParent.get(btpId) ?? [];
    if (recipe.length === 0) {
      const r: BTPCostResult = {
        costPerUnit: ZERO,
        unit: btp.yieldUnit ?? btp.don_vi,
        breakdown: [],
        hasError: true,
        errorMsg: `No recipe for BTP ${btp.ten}`,
      };
      ctx.btpCostCache.set(btpId, r);
      return r;
    }

    visited.add(btpId);
    let totalCost = ZERO;
    const breakdown: BreakdownNode[] = [];
    let hasError = false;
    let errorMsg: string | undefined;

    for (const row of recipe) {
      const qty = new Decimal(row.so_luong);

      if (row.loai === 'NL') {
        const nl = ctx.nlMap.get(row.ingredientId);
        if (!nl) {
          hasError = true;
          errorMsg = `NL not found: ${row.ingredientId}`;
          continue;
        }
        // Chuẩn hóa qty về cùng đơn vị với don_gia_tb của NL
        const qtyNormalized = this.normalizeQty(
          qty,
          row.don_vi,
          String(nl.don_vi),
        );
        const unitPrice = new Decimal(nl.donGiaTb || 0);
        const sub = qtyNormalized.mul(unitPrice);
        totalCost = totalCost.add(sub);

        breakdown.push({
          type: 'NL',
          id: nl.id,
          name: nl.ten,
          qty: qty.toString(),
          unit: row.don_vi,
          unitCost: unitPrice.toString(),
          subtotal: sub.toString(),
        });
      } else {
        // BTP nested → recursive
        const childResult = this.calcBTP(row.ingredientId, ctx, visited);
        if (childResult.hasError) {
          hasError = true;
          errorMsg = childResult.errorMsg;
        }
        // childResult.costPerUnit là theo childResult.unit (yield_unit của BTP con)
        // Cần convert qty của row về đơn vị này trước khi nhân
        const qtyNormalized = this.normalizeQty(
          qty,
          row.don_vi,
          childResult.unit,
        );
        const sub = qtyNormalized.mul(childResult.costPerUnit);
        totalCost = totalCost.add(sub);

        breakdown.push({
          type: 'BTP',
          id: row.ingredientId,
          name: ctx.btpMap.get(row.ingredientId)?.ten ?? row.ingredientId,
          qty: qty.toString(),
          unit: row.don_vi,
          unitCost: childResult.costPerUnit.toString(),
          subtotal: sub.toString(),
          children: childResult.breakdown,
        });
      }
    }

    visited.delete(btpId);

    // Chia cho yield để ra cost / 1 đơn vị BTP
    const yieldQty = new Decimal(btp.yieldQty || 1);
    const yieldUnit = btp.yieldUnit ?? btp.don_vi;

    let costPerUnit = ZERO;
    if (yieldQty.gt(ZERO)) {
      costPerUnit = totalCost.div(yieldQty);
    } else {
      hasError = true;
      errorMsg = `BTP ${btp.ten} có yield_qty <= 0`;
    }

    const result: BTPCostResult = {
      costPerUnit,
      unit: yieldUnit,
      breakdown,
      hasError,
      errorMsg,
    };
    ctx.btpCostCache.set(btpId, result);
    return result;
  }

  /**
   * Tính cost 1 cốc món bán.
   */
  private calcMon(menuItemId: string, ctx: CostContext): ItemCostResult {
    const menu = ctx.menuMap.get(menuItemId);
    if (!menu) {
      return {
        costPerCup: 0n,
        breakdown: [],
        hasError: true,
        errorMsg: `Menu not found: ${menuItemId}`,
      };
    }

    const recipe = ctx.monRecipesByParent.get(menuItemId) ?? [];
    if (recipe.length === 0) {
      return {
        costPerCup: 0n,
        breakdown: [],
        hasError: true,
        errorMsg: `No recipe for menu ${menu.ten}`,
      };
    }

    let totalCost = ZERO;
    const breakdown: BreakdownNode[] = [];
    let hasError = false;
    let errorMsg: string | undefined;

    for (const row of recipe) {
      const qty = new Decimal(row.so_luong);

      if (row.loai === 'NL') {
        const nl = ctx.nlMap.get(row.ingredientId);
        if (!nl) {
          hasError = true;
          errorMsg = `NL not found in menu recipe: ${row.ingredientId}`;
          continue;
        }
        const qtyNormalized = this.normalizeQty(
          qty,
          row.don_vi,
          String(nl.don_vi),
        );
        const unitPrice = new Decimal(nl.donGiaTb || 0);
        const sub = qtyNormalized.mul(unitPrice);
        totalCost = totalCost.add(sub);

        breakdown.push({
          type: 'NL',
          id: nl.id,
          name: nl.ten,
          qty: qty.toString(),
          unit: row.don_vi,
          unitCost: unitPrice.toString(),
          subtotal: sub.toString(),
        });
      } else {
        const child = this.calcBTP(row.ingredientId, ctx, new Set<string>());
        if (child.hasError) {
          hasError = true;
          errorMsg = child.errorMsg;
        }
        const qtyNormalized = this.normalizeQty(qty, row.don_vi, child.unit);
        const sub = qtyNormalized.mul(child.costPerUnit);
        totalCost = totalCost.add(sub);

        breakdown.push({
          type: 'BTP',
          id: row.ingredientId,
          name: ctx.btpMap.get(row.ingredientId)?.ten ?? row.ingredientId,
          qty: qty.toString(),
          unit: row.don_vi,
          unitCost: child.costPerUnit.toString(),
          subtotal: sub.toString(),
          children: child.breakdown,
        });
      }
    }

    // Làm tròn về số nguyên đồng
    const costPerCup = BigInt(totalCost.toFixed(0, Decimal.ROUND_HALF_UP));
    return { costPerCup, breakdown, hasError, errorMsg };
  }

  // ═════════════════════════════════════════════════════════
  //  HELPERS
  // ═════════════════════════════════════════════════════════

  /**
   * Chuẩn hóa qty từ đơn vị recipe → đơn vị đơn giá.
   * kg↔g, l↔ml (factor 1000). Khác → giả định cùng đơn vị.
   */
  private normalizeQty(qty: Decimal, fromUnit: string, toUnit: string): Decimal {
    const f = (fromUnit || '').toLowerCase();
    const t = (toUnit || '').toLowerCase();
    if (f === t || !f || !t) return qty;
    if (f === 'kg' && t === 'g') return qty.mul(THOUSAND);
    if (f === 'g' && t === 'kg') return qty.div(THOUSAND);
    if (f === 'l' && t === 'ml') return qty.mul(THOUSAND);
    if (f === 'ml' && t === 'l') return qty.div(THOUSAND);
    return qty; // fallback — assume same unit
  }

  /**
   * Build context: load toàn bộ master data 1 lần để tránh N+1.
   * Cho phép tính song song hàng nghìn món.
   */
  private async buildContext(): Promise<CostContext> {
    const [nlList, btpList, menuList, btpRecipes, monRecipes] =
      await Promise.all([
        this.nlRepo.find(),
        this.btpRepo.find(),
        this.menuRepo.find({ where: { isActive: true } }),
        this.recipeBtpRepo.find(),
        this.recipeMonRepo.find(),
      ]);

    const nlMap = new Map(nlList.map((n) => [n.id, n]));
    const btpMap = new Map(btpList.map((b) => [b.id, b]));
    const menuMap = new Map(menuList.map((m) => [m.id, m]));

    const btpRecipesByParent = new Map<string, ApiposCostRecipeBtp[]>();
    for (const r of btpRecipes) {
      const arr = btpRecipesByParent.get(r.btpId) ?? [];
      arr.push(r);
      btpRecipesByParent.set(r.btpId, arr);
    }

    const monRecipesByParent = new Map<string, ApiposCostRecipeMon[]>();
    for (const r of monRecipes) {
      const arr = monRecipesByParent.get(r.menuItemId) ?? [];
      arr.push(r);
      monRecipesByParent.set(r.menuItemId, arr);
    }

    return {
      nlMap,
      btpMap,
      menuMap,
      menuList,
      btpRecipesByParent,
      monRecipesByParent,
      btpCostCache: new Map(),
    };
  }

  private async upsertCache(menuItemId: string, result: ItemCostResult) {
    await this.cacheRepo.upsert(
      [
        {
          menuItemId,
          cost: result.costPerCup.toString(),
          costBreakdown: { tree: result.breakdown },
          hasError: result.hasError,
          errorMsg: result.errorMsg ?? null,
        },
      ],
      ['menuItemId'],
    );
  }

  // Helper for tests — expose menu id lookup
  async assertMenuExists(id: string): Promise<void> {
    const m = await this.menuRepo.findOne({ where: { id } });
    if (!m) throw new NotFoundException(`Menu ${id} not found`);
  }
}

interface CostContext {
  nlMap: Map<string, ApiposInvNguyenLieu>;
  btpMap: Map<string, ApiposInvBtp>;
  menuMap: Map<string, ApiposPosMenuItems>;
  menuList: ApiposPosMenuItems[];
  btpRecipesByParent: Map<string, ApiposCostRecipeBtp[]>;
  monRecipesByParent: Map<string, ApiposCostRecipeMon[]>;
  btpCostCache: Map<string, BTPCostResult>;
}
