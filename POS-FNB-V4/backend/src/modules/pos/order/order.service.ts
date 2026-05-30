import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import Decimal from 'decimal.js';
import { ApiposPosOrders, OrderStatus, OrderKenh } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosOrderItemOptions } from '../entities/apipos-pos-order-item-options.entity';
import { ApiposPosPayments, PaymentStatus } from '../entities/apipos-pos-payments.entity';
import { ApiposPosMenuItems } from '../entities/apipos-pos-menu-items.entity';
import { ApiposPosMenuOptionChoices } from '../entities/apipos-pos-menu-option-choices.entity';
import { ApiposFinanceThuChi } from '../../finance/entities/apipos-finance-thuchi.entity';
import { LoaiThuChi } from '../../finance/entities/apipos-finance-categories.entity';
import { ApiposEvents } from '../../events/entities/apipos-events.entity';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvXuatKho, XuatKhoLyDo } from '../entities/apipos-inv-xuat-kho.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { ApiposPosCustomers } from '../entities/apipos-pos-customers.entity';
import { PromotionService, DiscountResult } from '../promotion/promotion.service';
import { BomService } from './bom.service';
import {
  CreateOrderDto,
  OrderFiltersDto,
  CancelOrderDto,
  SplitPaymentDto,
  ApplyDiscountDto,
} from './order.dto';

/** Snapshot dùng để trừ kho và ghi order item */
interface OrderItemSnapshot {
  menuItemId: string;
  ten: string;
  giaBan: number;   // giá base (không gồm topping)
  giaVon: number;
  qty: number;
  options: {
    optionId: string;
    choiceId?: string;
    valueText?: string;
    extraPrice: number;
    extraCost: number;
    /** BTP stock_item_id nếu có */
    stockItemId?: string;
  }[];
  /** Tổng tiền = (giaBan + sum(extraPrice)) × qty */
  tongTien: number;
}

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    @InjectRepository(ApiposPosOrders)
    private readonly orderRepo: Repository<ApiposPosOrders>,
    @InjectRepository(ApiposPosOrderItems)
    private readonly orderItemRepo: Repository<ApiposPosOrderItems>,
    @InjectRepository(ApiposPosOrderItemOptions)
    private readonly orderItemOptionRepo: Repository<ApiposPosOrderItemOptions>,
    @InjectRepository(ApiposPosPayments)
    private readonly paymentRepo: Repository<ApiposPosPayments>,
    @InjectRepository(ApiposPosMenuItems)
    private readonly menuItemRepo: Repository<ApiposPosMenuItems>,
    @InjectRepository(ApiposPosMenuOptionChoices)
    private readonly choiceRepo: Repository<ApiposPosMenuOptionChoices>,
    @InjectRepository(ApiposFinanceThuChi)
    private readonly thuChiRepo: Repository<ApiposFinanceThuChi>,
    @InjectRepository(ApiposEvents)
    private readonly eventsRepo: Repository<ApiposEvents>,
    @InjectRepository(ApiposInvNguyenLieu)
    private readonly nlRepo: Repository<ApiposInvNguyenLieu>,
    @InjectRepository(ApiposInvBtp)
    private readonly btpRepo: Repository<ApiposInvBtp>,
    @InjectRepository(ApiposInvXuatKho)
    private readonly xuatKhoRepo: Repository<ApiposInvXuatKho>,
    @InjectRepository(ApiposInvLogKho)
    private readonly logKhoRepo: Repository<ApiposInvLogKho>,
    @InjectRepository(ApiposPosCustomers)
    private readonly customerRepo: Repository<ApiposPosCustomers>,
    private readonly promotionService: PromotionService,
    private readonly bomService: BomService,
    private readonly dataSource: DataSource,
  ) {}

  // ─── Sinh mã đơn ORD-YYYYMMDD-XXXX ───────────────────────────────────────
  private async genMaDon(): Promise<string> {
    const date = new Date();
    const prefix = `ORD-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const count = await this.orderRepo.count();
    return `${prefix}-${String(count + 1).padStart(4, '0')}`;
  }

  private genMaPhieu(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }

  /**
   * Tạo đơn POS — toàn bộ trong 1 database transaction:
   * 1. Validate items + options
   * 2. Snapshot giá bán + cost
   * 3. Apply promotion engine
   * 4. Ghi order + items + options
   * 5. Trừ kho BTP (topping)
   * 6. Ghi payment records
   * 7. Ghi phiếu THU vào finance
   * 8. Tích điểm KH VIP
   * 9. Emit event 'order.created' vào outbox
   */
  async createOrder(dto: CreateOrderDto): Promise<ApiposPosOrders> {
    // B1: Validate + build snapshots (ngoài transaction để giảm lock time)
    const snapshots = await this.buildSnapshots(dto);
    const tongTruocGiam = snapshots.reduce((sum, s) => sum + s.tongTien, 0);

    // B2: Apply promotion
    let discountResult: DiscountResult = { tongGiam: 0, promotionIds: [], giftItems: [] };
    try {
      discountResult = await this.promotionService.applyPromotions({
        items: snapshots,
        tongTruocGiam,
        customerId: dto.customerId,
        kenh: dto.kenh ?? OrderKenh.POS,
        branchId: dto.branchId ?? null,
        promoCode: dto.promoCode,
      });
    } catch (err) {
      this.logger.warn(`Promotion apply lỗi, bỏ qua KM: ${(err as Error).message}`);
    }

    const tongThanhToan = Math.max(0, tongTruocGiam - discountResult.tongGiam);

    // B3: Validate tổng thanh toán khớp payment
    const totalPayment = dto.payments.reduce((sum, p) => sum + p.soTien, 0);
    if (totalPayment < tongThanhToan) {
      throw new BadRequestException(
        `Tổng thanh toán ${totalPayment.toLocaleString('vi-VN')}đ chưa đủ. Cần ${tongThanhToan.toLocaleString('vi-VN')}đ`,
      );
    }

    return this.dataSource.transaction(async (em) => {
      // B4: Tạo order
      const maDon = await this.genMaDon();
      const order = em.create(ApiposPosOrders, {
        maDon,
        branchId: dto.branchId ?? null,
        customerId: dto.customerId ?? null,
        kenh: dto.kenh ?? OrderKenh.POS,
        trangThai: OrderStatus.HOAN_THANH, // POS thanh toán ngay → hoan_thanh
        tongTruocGiam,
        tongGiam: discountResult.tongGiam,
        tongThanhToan,
        ghi_chu: dto.ghiChu ?? null,
        completedAt: new Date(),
      });
      const savedOrder = await em.save(ApiposPosOrders, order);

      // B5: Ghi order items + options + trừ kho topping BTP
      for (const snap of snapshots) {
        const item = em.create(ApiposPosOrderItems, {
          orderId: savedOrder.id,
          menuItemId: snap.menuItemId,
          tenSnapshot: snap.ten,
          qty: snap.qty,
          giaBan: snap.giaBan,
          giaVon: snap.giaVon,
          tongTien: snap.tongTien,
          isGift: false,
        });
        const savedItem = await em.save(ApiposPosOrderItems, item);

        // Ghi options
        for (const opt of snap.options) {
          await em.save(ApiposPosOrderItemOptions, {
            orderItemId: savedItem.id,
            optionId: opt.optionId,
            choiceId: opt.choiceId ?? null,
            valueText: opt.valueText ?? null,
            extraPrice: opt.extraPrice,
            extraCost: opt.extraCost,
          });

          // Trừ kho BTP topping nếu có stock_item_id
          if (opt.stockItemId) {
            await this.deductBtpStock(em, opt.stockItemId, snap.qty, savedOrder.id, dto.branchId ?? null);
          }
        }
      }

      // B5.5: Trừ NL/BTP theo công thức món (BOM) — CHẶN thanh toán nếu thiếu NL
      // InsufficientStockError (HTTP 400) sẽ rollback toàn bộ transaction tự động
      let tongGiaVonBom = 0;
      for (const snap of snapshots) {
        const result = await this.bomService.deductIngredientsByRecipe(
          em,
          snap.menuItemId,
          snap.qty,
          savedOrder.id,
          dto.branchId ?? null,
        );
        tongGiaVonBom += result.totalCost;
      }
      // Ghi tổng giá vốn vào đơn (dùng báo cáo lãi gộp)
      if (tongGiaVonBom > 0) {
        await em.update(ApiposPosOrders, { id: savedOrder.id }, {
          costOfGoods: tongGiaVonBom,
        });
      }

      // B6: Thêm gift items từ promotion buy_x_get_y
      for (const gift of discountResult.giftItems) {
        const giftMenu = await this.menuItemRepo.findOneBy({ id: gift.menuItemId });
        if (giftMenu) {
          await em.save(ApiposPosOrderItems, {
            orderId: savedOrder.id,
            menuItemId: gift.menuItemId,
            tenSnapshot: `[Tặng] ${giftMenu.ten}`,
            qty: gift.qty,
            giaBan: 0,
            giaVon: giftMenu.giaVon,
            tongTien: 0,
            isGift: true,
          });
        }
      }

      // B7: Ghi payments
      for (const p of dto.payments) {
        await em.save(ApiposPosPayments, {
          orderId: savedOrder.id,
          walletId: p.walletId,
          soTien: p.soTien,
          status: PaymentStatus.SUCCESS,
          refCode: p.refCode ?? null,
        });
      }

      // B8: Ghi phiếu THU vào finance (cần category code BAN_HANG)
      // Lookup category BAN_HANG — graceful fallback nếu chưa có seed
      const finCat = await em
        .getRepository('apipos_finance_categories')
        .createQueryBuilder('c')
        .where('c.code = :code', { code: 'BAN_HANG' })
        .getOne()
        .catch(() => null);

      if (finCat && dto.payments.length > 0) {
        for (const p of dto.payments) {
          await em.save(ApiposFinanceThuChi, {
            ngay: new Date().toISOString().slice(0, 10),
            loai: LoaiThuChi.THU,
            categoryId: (finCat as any).id,
            walletId: p.walletId,
            mo_ta: `Bán hàng đơn ${maDon}`,
            soTien: String(p.soTien),
            chiuThueOverride: true,
            orderId: savedOrder.id,
            branchId: dto.branchId ?? null,
          } as ApiposFinanceThuChi);
        }
      }

      // B9: Tích điểm KH VIP (10.000đ = 1 điểm)
      if (dto.customerId) {
        const diemThem = Math.floor(tongThanhToan / 10000);
        if (diemThem > 0) {
          await em
            .createQueryBuilder()
            .update(ApiposPosCustomers)
            .set({
              diemVip: () => `diem_vip + ${diemThem}`,
              tongDon: () => 'tong_don + 1',
              tongChiTieu: () => `tong_chi_tieu + ${tongThanhToan}`,
            })
            .where('id = :id', { id: dto.customerId })
            .execute();

          // Kiểm tra upgrade hạng VIP (sau transaction - fire and forget)
          setImmediate(() => this.checkAndUpgradeRank(dto.customerId!).catch(() => {}));
        }
      }

      // B10: Emit event order.created vào outbox
      await em.save(ApiposEvents, {
        type: 'order.created',
        payload: {
          orderId: savedOrder.id,
          maDon,
          tongThanhToan,
          customerId: dto.customerId ?? null,
          branchId: dto.branchId ?? null,
        },
        status: 'pending',
      } as unknown as ApiposEvents);

      this.logger.log(`Đơn ${maDon} tạo thành công, tổng ${tongThanhToan.toLocaleString('vi-VN')}đ`);
      return savedOrder;
    });
  }

  /**
   * Build snapshots từ DTO — validate + lookup giá
   */
  private async buildSnapshots(dto: CreateOrderDto): Promise<OrderItemSnapshot[]> {
    const snapshots: OrderItemSnapshot[] = [];

    for (const item of dto.items) {
      const menu = await this.menuItemRepo.findOneBy({ id: item.menuItemId, isActive: true });
      if (!menu) {
        throw new NotFoundException(`Món ${item.menuItemId} không tồn tại hoặc đã ngưng bán`);
      }

      let extraPrice = 0;
      let extraCost = 0;
      const optSnaps: OrderItemSnapshot['options'] = [];

      for (const opt of item.options ?? []) {
        let ep = 0;
        let ec = 0;
        let stockItemId: string | undefined;

        if (opt.choiceId) {
          const choice = await this.choiceRepo.findOneBy({ id: opt.choiceId, isActive: true });
          if (!choice) throw new NotFoundException(`Option choice ${opt.choiceId} không hợp lệ`);
          ep = choice.extraPrice;
          ec = choice.extraCost;
          stockItemId = choice.stockItemId ?? undefined;
        }

        extraPrice += ep;
        extraCost += ec;
        optSnaps.push({
          optionId: opt.optionId,
          choiceId: opt.choiceId,
          valueText: opt.valueText,
          extraPrice: ep,
          extraCost: ec,
          stockItemId,
        });
      }

      const donGia = menu.giaBan + extraPrice;
      snapshots.push({
        menuItemId: menu.id,
        ten: menu.ten,
        giaBan: menu.giaBan,
        giaVon: menu.giaVon,
        qty: item.qty,
        options: optSnaps,
        tongTien: donGia * item.qty,
      });
    }

    return snapshots;
  }

  /**
   * Trừ kho BTP topping trong transaction
   */
  private async deductBtpStock(
    em: any,
    btpId: string,
    qty: number,
    orderId: string,
    branchId: string | null,
  ): Promise<void> {
    const btp = await em.findOneBy(ApiposInvBtp, { id: btpId });
    if (!btp) return;

    const tonTruoc = Number(btp.tonKho);
    const tonSau = new Decimal(tonTruoc).minus(qty).toNumber();

    if (tonSau < 0) {
      throw new BadRequestException(`Topping "${btp.ten}" không đủ tồn kho (còn ${tonTruoc} ${btp.don_vi})`);
    }

    await em.update(ApiposInvBtp, { id: btpId }, { tonKho: tonSau });

    const maPhieu = this.genMaPhieu('XK');
    await em.save(ApiposInvXuatKho, {
      maPhieu,
      itemId: btpId,
      itemType: 'btp',
      ngay: new Date().toISOString().slice(0, 10),
      soLuong: qty,
      ly_do: XuatKhoLyDo.BAN_HANG,
      orderId,
      branchId,
    } as ApiposInvXuatKho);

    await em.save(ApiposInvLogKho, {
      itemId: btpId,
      itemType: 'btp',
      hanh_dong: 'xuat',
      delta: -qty,
      tonTruoc,
      tonSau,
      refId: null,
      branchId,
    } as ApiposInvLogKho);
  }

  /**
   * Huỷ đơn — hoàn kho BTP + rollback phiếu finance
   */
  async cancelOrder(orderId: string, dto: CancelOrderDto): Promise<void> {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');
    if (order.trangThai === OrderStatus.DA_HUY) {
      throw new BadRequestException('Đơn đã bị huỷ trước đó');
    }
    if (order.trangThai !== OrderStatus.HOAN_THANH && order.trangThai !== OrderStatus.PENDING) {
      throw new BadRequestException(`Không thể huỷ đơn ở trạng thái ${order.trangThai}`);
    }

    await this.dataSource.transaction(async (em) => {
      // Cập nhật trạng thái
      await em.update(ApiposPosOrders, { id: orderId }, {
        trangThai: OrderStatus.DA_HUY,
        ghi_chu: `[HUỶ] ${dto.lyDo} | ${order.ghi_chu ?? ''}`.trim(),
      });

      // Hoàn kho BTP — tìm các xuất kho liên quan
      const xuatKhoList = await em.find(ApiposInvXuatKho, {
        where: { orderId, ly_do: XuatKhoLyDo.BAN_HANG },
      });

      for (const xk of xuatKhoList) {
        // Chỉ xử lý topping BTP (costAtTime === null) — BOM BTP do reverseIngredientsByRecipe xử lý
        if (xk.itemType === 'btp' && xk.costAtTime === null) {
          const btp = await em.findOneBy(ApiposInvBtp, { id: xk.itemId });
          if (btp) {
            const tonTruoc = Number(btp.tonKho);
            const tonSau = new Decimal(tonTruoc).plus(Number(xk.soLuong)).toNumber();
            await em.update(ApiposInvBtp, { id: xk.itemId }, { tonKho: tonSau });

            await em.save(ApiposInvLogKho, {
              itemId: xk.itemId,
              itemType: 'btp',
              hanh_dong: 'dieu_chinh',
              delta: Number(xk.soLuong),
              tonTruoc,
              tonSau,
              refId: null,
              branchId: order.branchId,
            } as ApiposInvLogKho);
          }
        }
      }

      // Hoàn NL/BTP theo công thức món (BOM reverse) — đơn cũ trước GAP 1 = 0 row, không lỗi
      const { reversedMovements } = await this.bomService.reverseIngredientsByRecipe(em, orderId);
      if (reversedMovements > 0) {
        await em.update(ApiposPosOrders, { id: orderId }, { costOfGoods: 0 });
        this.logger.debug(`Đơn ${orderId}: đã hoàn ${reversedMovements} movement NL/BTP BOM`);
      }

      // Rollback finance — xoá phiếu THU liên quan đơn này
      await em
        .createQueryBuilder()
        .delete()
        .from(ApiposFinanceThuChi)
        .where('order_id = :orderId', { orderId })
        .execute();

      // Emit event order.cancelled
      await em.save(ApiposEvents, {
        type: 'order.cancelled',
        payload: { orderId, lyDo: dto.lyDo, branchId: order.branchId },
        status: 'pending',
      } as unknown as ApiposEvents);
    });

    this.logger.log(`Đơn ${order.maDon} đã huỷ: ${dto.lyDo}`);
  }

  /**
   * Danh sách đơn với phân trang + filter
   */
  async listOrders(filters: OrderFiltersDto): Promise<{ data: ApiposPosOrders[]; total: number; page: number; limit: number }> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const qb = this.orderRepo.createQueryBuilder('o').orderBy('o.created_at', 'DESC').skip(skip).take(limit);

    if (filters.branchId) qb.andWhere('o.branch_id = :branchId', { branchId: filters.branchId });
    if (filters.trangThai) qb.andWhere('o.trang_thai = :trangThai', { trangThai: filters.trangThai });
    if (filters.dateFrom) qb.andWhere('o.created_at >= :dateFrom', { dateFrom: filters.dateFrom });
    if (filters.dateTo) qb.andWhere('o.created_at <= :dateTo', { dateTo: filters.dateTo + 'T23:59:59Z' });

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  /**
   * Chi tiết đơn bao gồm items + options + payments
   */
  async getOrderDetail(orderId: string): Promise<any> {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    const items = await this.orderItemRepo
      .createQueryBuilder('oi')
      .leftJoinAndSelect('oi.menuItem', 'mi')
      .where('oi.order_id = :orderId', { orderId })
      .getMany();

    const itemIds = items.map((i) => i.id);
    const options =
      itemIds.length > 0
        ? await this.orderItemOptionRepo
            .createQueryBuilder('oio')
            .where('oio.order_item_id IN (:...ids)', { ids: itemIds })
            .getMany()
        : [];

    const payments = await this.paymentRepo.find({ where: { orderId } });

    return { ...order, items, options, payments };
  }

  /**
   * Chia thanh toán (bổ sung phương thức thanh toán cho đơn đang PENDING)
   */
  async splitPayment(orderId: string, dto: SplitPaymentDto): Promise<void> {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');
    if (order.trangThai === OrderStatus.DA_HUY) {
      throw new BadRequestException('Đơn đã huỷ, không thể thanh toán');
    }

    const existing = await this.paymentRepo.find({ where: { orderId } });
    const existingTotal = existing.reduce((sum, p) => sum + p.soTien, 0);
    const newTotal = dto.payments.reduce((sum, p) => sum + p.soTien, 0);
    const remain = order.tongThanhToan - existingTotal;

    if (newTotal > remain + 1) {
      // +1 để chống float
      throw new BadRequestException(`Vượt quá số tiền cần trả ${remain.toLocaleString('vi-VN')}đ`);
    }

    await this.dataSource.transaction(async (em) => {
      for (const p of dto.payments) {
        await em.save(ApiposPosPayments, {
          orderId,
          walletId: p.walletId,
          soTien: p.soTien,
          status: PaymentStatus.SUCCESS,
          refCode: p.refCode ?? null,
        } as ApiposPosPayments);
      }
    });
  }

  /**
   * Giảm giá thủ công (quản lý áp tay)
   */
  async applyDiscountManual(orderId: string, dto: ApplyDiscountDto): Promise<void> {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('Đơn hàng không tồn tại');

    const tongGiamMoi = order.tongGiam + dto.discount;
    const tongThanhToanMoi = Math.max(0, order.tongTruocGiam - tongGiamMoi);

    await this.orderRepo.update(
      { id: orderId },
      { tongGiam: tongGiamMoi, tongThanhToan: tongThanhToanMoi },
    );
  }

  /**
   * Upgrade hạng VIP nếu đủ điều kiện
   * Thường → Bạc: 500k tổng chi tiêu
   * Bạc → Vàng: 2M tổng chi tiêu
   * Vàng → Kim Cương: 10M tổng chi tiêu
   */
  private async checkAndUpgradeRank(customerId: string): Promise<void> {
    const customer = await this.customerRepo.findOneBy({ id: customerId });
    if (!customer) return;

    const tongChiTieu = parseInt(customer.tongChiTieu, 10);
    // Hạng lưu trong ghiChu dạng tag đơn giản vì entity chưa có cột hang_vip
    // Sprint 4 sẽ migrate thêm cột — tạm bỏ qua upgrade logic nghiệp vụ phức tạp
    // Chỉ log để debug
    this.logger.debug(`KH ${customerId} tổng chi tiêu ${tongChiTieu}đ`);
  }
}
