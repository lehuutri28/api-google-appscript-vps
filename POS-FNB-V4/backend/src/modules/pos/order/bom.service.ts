import { Injectable, Logger } from '@nestjs/common';
import { HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import Decimal from 'decimal.js';

import { ApiposCostRecipeMon } from '../entities/apipos-cost-recipe-mon.entity';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvXuatKho, XuatKhoLyDo } from '../entities/apipos-inv-xuat-kho.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';

/** Lỗi nguyên liệu / BTP không đủ tồn */
export class InsufficientStockError extends HttpException {
  constructor(message: string) {
    super({ statusCode: 400, error: 'InsufficientStock', message }, HttpStatus.BAD_REQUEST);
  }
}

export interface DeductResult {
  /** Tổng giá vốn đã trừ (đồng) */
  totalCost: number;
}

export interface ReverseResult {
  /** Số movement đã reverse (= số dòng xuat_kho NL được hoàn) */
  reversedMovements: number;
}

/**
 * BomService — trừ NL/BTP theo công thức món khi thanh toán POS.
 *
 * Luồng:
 *  1. Query apipos_cost_recipe_mon theo menuItemId
 *  2. Kiểm tra tồn kho từng dòng × qty đặt hàng
 *     → Thiếu bất kỳ 1 NL/BTP → throw InsufficientStockError (chi tiết)
 *  3. Nếu pass check toàn bộ → trừ kho + ghi xuat_kho + ghi log_kho
 *  4. Ghi snapshot cost_at_time = donGiaTb (NL) / chiPhiSx (BTP) tại thời điểm xuất
 *  5. Return tổng giá vốn để order.service cập nhật cost_of_goods
 *
 * GHI CHÚ quan trọng:
 *  - KHÔNG explode nested BTP → đó là việc của produceBTP
 *  - Toàn bộ chạy trong EntityManager transaction từ createOrder
 *  - Tồn kho NL không phân biệt chi nhánh (global pool — phase sau mới split branch)
 */
@Injectable()
export class BomService {
  private readonly logger = new Logger(BomService.name);

  constructor(
    @InjectRepository(ApiposCostRecipeMon)
    private readonly recipeMonRepo: Repository<ApiposCostRecipeMon>,
  ) {}

  private genMaPhieu(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
  }

  /**
   * Trừ NL/BTP theo công thức món trong transaction đang chạy.
   *
   * @param em     EntityManager của transaction cha (createOrder)
   * @param menuItemId  UUID món ăn
   * @param qty    Số lượng bán (đặt hàng)
   * @param orderId UUID đơn hàng (để ghi vào phiếu xuất)
   * @param branchId UUID chi nhánh (nullable)
   * @returns DeductResult { totalCost }
   * @throws InsufficientStockError nếu NL/BTP không đủ
   */
  async deductIngredientsByRecipe(
    em: EntityManager,
    menuItemId: string,
    qty: number,
    orderId: string,
    branchId: string | null,
  ): Promise<DeductResult> {
    // 1. Đọc công thức món
    const rows = await em.find(ApiposCostRecipeMon, { where: { menuItemId } });
    if (rows.length === 0) {
      // Món không có công thức → bỏ qua, không trừ NL
      this.logger.debug(`Món ${menuItemId} chưa có công thức — bỏ qua trừ NL`);
      return { totalCost: 0 };
    }

    // 2. Validate tồn kho trước (all-or-nothing)
    for (const row of rows) {
      const needed = new Decimal(row.so_luong).mul(qty);
      if (row.loai === 'NL') {
        const nl = await em.findOneBy(ApiposInvNguyenLieu, { id: row.ingredientId });
        if (!nl) {
          throw new InsufficientStockError(
            `Nguyên liệu trong công thức không tồn tại (id: ${row.ingredientId})`,
          );
        }
        const tonHienTai = new Decimal(nl.tonKho);
        if (tonHienTai.lessThan(needed)) {
          throw new InsufficientStockError(
            `Hết "${nl.ten}": cần ${needed.toFixed(3)} ${row.don_vi}, hiện có ${tonHienTai.toFixed(3)} ${nl.don_vi}`,
          );
        }
      } else {
        // BTP
        const btp = await em.findOneBy(ApiposInvBtp, { id: row.ingredientId });
        if (!btp) {
          throw new InsufficientStockError(
            `Bán thành phẩm trong công thức không tồn tại (id: ${row.ingredientId})`,
          );
        }
        const tonHienTai = new Decimal(btp.tonKho);
        if (tonHienTai.lessThan(needed)) {
          throw new InsufficientStockError(
            `Hết BTP "${btp.ten}": cần ${needed.toFixed(3)} ${row.don_vi}, hiện có ${tonHienTai.toFixed(3)} ${btp.don_vi}`,
          );
        }
      }
    }

    // 3. Trừ kho + ghi phiếu (chỉ chạy sau khi pass check toàn bộ)
    let totalCost = new Decimal(0);

    for (const row of rows) {
      const needed = new Decimal(row.so_luong).mul(qty);

      if (row.loai === 'NL') {
        const nl = await em.findOneBy(ApiposInvNguyenLieu, { id: row.ingredientId });
        // Guaranteed non-null (đã check bước 2)
        const tonTruoc = new Decimal(nl!.tonKho);
        const tonSau = tonTruoc.minus(needed);
        const costAtTime = Number(nl!.donGiaTb); // snapshot giá vốn hiện tại

        // Cộng vào tổng giá vốn: so_luong × qty × donGiaTb
        totalCost = totalCost.plus(needed.mul(costAtTime));

        await em.update(ApiposInvNguyenLieu, { id: row.ingredientId }, {
          tonKho: tonSau.toDecimalPlaces(3).toNumber(),
        });

        const maPhieu = this.genMaPhieu('XK');
        await em.save(ApiposInvXuatKho, {
          maPhieu,
          itemId: row.ingredientId,
          itemType: 'nguyen_lieu',
          ngay: new Date().toISOString().slice(0, 10),
          soLuong: needed.toDecimalPlaces(3).toNumber(),
          ly_do: XuatKhoLyDo.BAN_HANG,
          orderId,
          branchId,
          costAtTime,
          ghi_chu: null,
        } as ApiposInvXuatKho);

        await em.save(ApiposInvLogKho, {
          itemId: row.ingredientId,
          itemType: 'nguyen_lieu',
          hanh_dong: 'xuat',
          delta: needed.negated().toDecimalPlaces(3).toNumber(),
          tonTruoc: tonTruoc.toDecimalPlaces(3).toNumber(),
          tonSau: tonSau.toDecimalPlaces(3).toNumber(),
          refId: null,
          branchId,
        } as ApiposInvLogKho);

      } else {
        // BTP — trừ tồn, KHÔNG explode xuống NL
        const btp = await em.findOneBy(ApiposInvBtp, { id: row.ingredientId });
        const tonTruoc = new Decimal(btp!.tonKho);
        const tonSau = tonTruoc.minus(needed);
        const costAtTime = Number(btp!.chiPhiSx); // snapshot giá vốn BTP

        totalCost = totalCost.plus(needed.mul(costAtTime));

        await em.update(ApiposInvBtp, { id: row.ingredientId }, {
          tonKho: tonSau.toDecimalPlaces(3).toNumber(),
        });

        const maPhieu = this.genMaPhieu('XK');
        await em.save(ApiposInvXuatKho, {
          maPhieu,
          itemId: row.ingredientId,
          itemType: 'btp',
          ngay: new Date().toISOString().slice(0, 10),
          soLuong: needed.toDecimalPlaces(3).toNumber(),
          ly_do: XuatKhoLyDo.BAN_HANG,
          orderId,
          branchId,
          costAtTime,
          ghi_chu: null,
        } as ApiposInvXuatKho);

        await em.save(ApiposInvLogKho, {
          itemId: row.ingredientId,
          itemType: 'btp',
          hanh_dong: 'xuat',
          delta: needed.negated().toDecimalPlaces(3).toNumber(),
          tonTruoc: tonTruoc.toDecimalPlaces(3).toNumber(),
          tonSau: tonSau.toDecimalPlaces(3).toNumber(),
          refId: null,
          branchId,
        } as ApiposInvLogKho);
      }
    }

    return { totalCost: totalCost.toDecimalPlaces(2).toNumber() };
  }

  /**
   * Hoàn NL/BTP về kho khi huỷ đơn — reverse các movement BAN_HANG do BOM tạo.
   * Chỉ reverse itemType='nguyen_lieu' và itemType='btp' do BOM tạo (ghi bởi deductIngredientsByRecipe).
   * Topping BTP (deductBtpStock trong order.service) được cancelOrder xử lý riêng.
   */
  async reverseIngredientsByRecipe(
    em: EntityManager,
    orderId: string,
  ): Promise<ReverseResult> {
    // Query tất cả movement BOM của đơn này (nguyen_lieu + btp đều có cost_at_time)
    const movements = await em.find(ApiposInvXuatKho, {
      where: { orderId, ly_do: XuatKhoLyDo.BAN_HANG },
    });

    // Lọc ra movement do BomService tạo: có cost_at_time (topping BTP thiếu cost_at_time)
    const bomMovements = movements.filter((m) => m.costAtTime !== null);

    if (bomMovements.length === 0) return { reversedMovements: 0 };

    for (const orig of bomMovements) {
      const soLuongHoan = new Decimal(orig.soLuong);

      if (orig.itemType === 'nguyen_lieu') {
        const nl = await em.findOneBy(ApiposInvNguyenLieu, { id: orig.itemId });
        if (!nl) continue;
        const tonTruoc = new Decimal(nl.tonKho);
        const tonSau = tonTruoc.plus(soLuongHoan);

        await em.update(ApiposInvNguyenLieu, { id: orig.itemId }, {
          tonKho: tonSau.toDecimalPlaces(3).toNumber(),
        });

        // Ghi phiếu reverse — cost_at_time copy từ gốc (immutable)
        await em.save(ApiposInvXuatKho, {
          maPhieu: this.genMaPhieu('HK'),
          itemId: orig.itemId,
          itemType: 'nguyen_lieu',
          ngay: new Date().toISOString().slice(0, 10),
          soLuong: soLuongHoan.negated().toDecimalPlaces(3).toNumber(), // âm = hoàn
          ly_do: XuatKhoLyDo.HOAN_HANG,
          orderId,
          branchId: orig.branchId,
          costAtTime: orig.costAtTime, // snapshot gốc — KHÔNG lấy donGiaTb hiện tại
          ghi_chu: `Hoàn kho do huỷ đơn #${orderId}`,
        } as ApiposInvXuatKho);

        await em.save(ApiposInvLogKho, {
          itemId: orig.itemId,
          itemType: 'nguyen_lieu',
          hanh_dong: 'dieu_chinh',
          delta: soLuongHoan.toDecimalPlaces(3).toNumber(),
          tonTruoc: tonTruoc.toDecimalPlaces(3).toNumber(),
          tonSau: tonSau.toDecimalPlaces(3).toNumber(),
          refId: null,
          branchId: orig.branchId,
        } as ApiposInvLogKho);

      } else {
        // BTP do BOM tạo (itemType='btp', có cost_at_time)
        const btp = await em.findOneBy(ApiposInvBtp, { id: orig.itemId });
        if (!btp) continue;
        const tonTruoc = new Decimal(btp.tonKho);
        const tonSau = tonTruoc.plus(soLuongHoan);

        await em.update(ApiposInvBtp, { id: orig.itemId }, {
          tonKho: tonSau.toDecimalPlaces(3).toNumber(),
        });

        await em.save(ApiposInvXuatKho, {
          maPhieu: this.genMaPhieu('HK'),
          itemId: orig.itemId,
          itemType: 'btp',
          ngay: new Date().toISOString().slice(0, 10),
          soLuong: soLuongHoan.negated().toDecimalPlaces(3).toNumber(),
          ly_do: XuatKhoLyDo.HOAN_HANG,
          orderId,
          branchId: orig.branchId,
          costAtTime: orig.costAtTime,
          ghi_chu: `Hoàn kho do huỷ đơn #${orderId}`,
        } as ApiposInvXuatKho);

        await em.save(ApiposInvLogKho, {
          itemId: orig.itemId,
          itemType: 'btp',
          hanh_dong: 'dieu_chinh',
          delta: soLuongHoan.toDecimalPlaces(3).toNumber(),
          tonTruoc: tonTruoc.toDecimalPlaces(3).toNumber(),
          tonSau: tonSau.toDecimalPlaces(3).toNumber(),
          refId: null,
          branchId: orig.branchId,
        } as ApiposInvLogKho);
      }
    }

    return { reversedMovements: bomMovements.length };
  }
}
