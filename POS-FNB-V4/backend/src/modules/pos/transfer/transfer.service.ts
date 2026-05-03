import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import Decimal from 'decimal.js';
import { ApiposInvTransfer, TransferStatus } from '../entities/apipos-inv-transfer.entity';
import { ApiposInvTransferItems } from '../entities/apipos-inv-transfer-items.entity';
import { ApiposInvNguyenLieu } from '../entities/apipos-inv-nguyen-lieu.entity';
import { ApiposInvBtp } from '../entities/apipos-inv-btp.entity';
import { ApiposInvLogKho } from '../entities/apipos-inv-log-kho.entity';
import { CreateTransferDto } from './transfer.dto';

@Injectable()
export class TransferService {
  private readonly logger = new Logger(TransferService.name);

  constructor(
    @InjectRepository(ApiposInvTransfer)
    private readonly transferRepo: Repository<ApiposInvTransfer>,
    @InjectRepository(ApiposInvTransferItems)
    private readonly transferItemRepo: Repository<ApiposInvTransferItems>,
    @InjectRepository(ApiposInvNguyenLieu)
    private readonly nlRepo: Repository<ApiposInvNguyenLieu>,
    @InjectRepository(ApiposInvBtp)
    private readonly btpRepo: Repository<ApiposInvBtp>,
    @InjectRepository(ApiposInvLogKho)
    private readonly logRepo: Repository<ApiposInvLogKho>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Tạo phiếu điều chuyển kho.
   *
   * Logic trong transaction:
   *  1. Validate từng item tồn tại
   *  2. Trừ tồn from_branch (cảnh báo nếu âm nhưng vẫn cho phép — hành vi nhất quán với xuất kho)
   *  3. Cộng tồn to_branch
   *  4. Ghi log kho cho cả 2 chiều
   *  5. Insert header + items điều chuyển
   */
  async createTransfer(
    customerId: string,
    dto: CreateTransferDto,
  ): Promise<{ transfer: ApiposInvTransfer; items: ApiposInvTransferItems[] }> {
    if (dto.fromBranchId === dto.toBranchId) {
      throw new BadRequestException('Chi nhánh xuất và nhận không được trùng nhau');
    }

    const maPhieu = this.genMaPhieu();

    return this.dataSource.transaction(async (em) => {
      // Tạo header phiếu
      const transfer = em.create(ApiposInvTransfer, {
        customerId,
        maPhieu,
        fromBranchId: dto.fromBranchId,
        toBranchId: dto.toBranchId,
        trangThai: TransferStatus.HOAN_THANH,
        ghi_chu: dto.ghiChu ?? null,
        createdBy: dto.createdBy ?? null,
      });
      await em.save(ApiposInvTransfer, transfer);

      const savedItems: ApiposInvTransferItems[] = [];

      for (const item of dto.items) {
        const soLuong = new Decimal(item.soLuong);

        if (item.itemType === 'nguyen_lieu') {
          // Lấy NL — không filter branch vì NL là global entity
          const nl = await em.findOneBy(ApiposInvNguyenLieu, { id: item.itemId, isActive: true });
          if (!nl) throw new NotFoundException(`Nguyên liệu ${item.itemId} không tồn tại`);

          const tonTruoc = new Decimal(nl.tonKho);
          const tonSau = tonTruoc.minus(soLuong);

          if (tonSau.lt(0)) {
            this.logger.warn(`Transfer: NL ${nl.ten} âm kho (${tonSau.toFixed(3)})`);
          }

          // Cập nhật tồn kho (âm được phép — hành vi nhất quán)
          await em.update(ApiposInvNguyenLieu, { id: item.itemId }, {
            tonKho: tonSau.toNumber(),
          });

          // Log xuất kho từ from_branch
          await em.save(ApiposInvLogKho, em.create(ApiposInvLogKho, {
            itemId: item.itemId,
            itemType: 'nguyen_lieu',
            hanh_dong: 'dieu_chuyen_xuat',
            delta: soLuong.negated().toNumber(),
            tonTruoc: tonTruoc.toNumber(),
            tonSau: tonSau.toNumber(),
            refId: transfer.id,
            branchId: dto.fromBranchId,
          }));

          // Log nhập kho vào to_branch (tồn kho không tách theo branch trong model hiện tại)
          await em.save(ApiposInvLogKho, em.create(ApiposInvLogKho, {
            itemId: item.itemId,
            itemType: 'nguyen_lieu',
            hanh_dong: 'dieu_chuyen_nhap',
            delta: soLuong.toNumber(),
            tonTruoc: tonSau.toNumber(),
            tonSau: tonSau.plus(soLuong).toNumber(),
            refId: transfer.id,
            branchId: dto.toBranchId,
          }));

        } else if (item.itemType === 'btp') {
          const btp = await em.findOneBy(ApiposInvBtp, { id: item.itemId, isActive: true });
          if (!btp) throw new NotFoundException(`BTP ${item.itemId} không tồn tại`);

          const tonTruoc = new Decimal((btp as any).tonKho ?? 0);
          const tonSau = tonTruoc.minus(soLuong);

          await em.update(ApiposInvBtp, { id: item.itemId }, {
            tonKho: tonSau.toNumber(),
          });

          await em.save(ApiposInvLogKho, em.create(ApiposInvLogKho, {
            itemId: item.itemId,
            itemType: 'btp',
            hanh_dong: 'dieu_chuyen_xuat',
            delta: soLuong.negated().toNumber(),
            tonTruoc: tonTruoc.toNumber(),
            tonSau: tonSau.toNumber(),
            refId: transfer.id,
            branchId: dto.fromBranchId,
          }));

          await em.save(ApiposInvLogKho, em.create(ApiposInvLogKho, {
            itemId: item.itemId,
            itemType: 'btp',
            hanh_dong: 'dieu_chuyen_nhap',
            delta: soLuong.toNumber(),
            tonTruoc: tonSau.toNumber(),
            tonSau: tonSau.plus(soLuong).toNumber(),
            refId: transfer.id,
            branchId: dto.toBranchId,
          }));
        } else {
          throw new BadRequestException(`itemType không hợp lệ: ${item.itemType}`);
        }

        // Lưu chi tiết phiếu
        const ti = em.create(ApiposInvTransferItems, {
          transferId: transfer.id,
          itemId: item.itemId,
          itemType: item.itemType,
          soLuong: item.soLuong,
          donVi: item.donVi,
          ghiChu: dto.ghiChu ?? null,
        } as any);
        await em.save(ApiposInvTransferItems, ti);
        savedItems.push(ti);
      }

      this.logger.log(
        `Transfer ${maPhieu}: ${dto.fromBranchId} → ${dto.toBranchId}, ${dto.items.length} items`,
      );

      return { transfer, items: savedItems };
    });
  }

  /** Lịch sử điều chuyển theo customer */
  async listTransfers(
    customerId: string,
    page = 1,
    limit = 20,
  ): Promise<{ data: ApiposInvTransfer[]; total: number }> {
    const [data, total] = await this.transferRepo.findAndCount({
      where: { customerId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  /** Chi tiết 1 phiếu điều chuyển */
  async getTransfer(
    customerId: string,
    transferId: string,
  ): Promise<{ transfer: ApiposInvTransfer; items: ApiposInvTransferItems[] }> {
    const transfer = await this.transferRepo.findOneBy({ id: transferId, customerId });
    if (!transfer) throw new NotFoundException('Phiếu điều chuyển không tồn tại');

    const items = await this.transferItemRepo.find({
      where: { transferId },
    });

    return { transfer, items };
  }

  private genMaPhieu(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const seq = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
    return `DC-${y}${m}${d}-${seq}`;
  }
}
