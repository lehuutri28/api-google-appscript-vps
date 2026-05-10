import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ApiposInvTransfer,
  InvTransferStatus,
  InvTransferItem,
} from '../../entities/apipos-inv-transfer.entity';

export interface CreateTransferDto {
  to_branch_id: string;
  from_branch_id?: string | null;
  items: InvTransferItem[];
  reason?: string;
  created_by?: string;
}

@Injectable()
export class TransferService {
  constructor(
    @InjectRepository(ApiposInvTransfer)
    private readonly transferRepo: Repository<ApiposInvTransfer>,
  ) {}

  /**
   * Tạo phiếu điều chuyển trạng thái cho_duyet.
   * Code tự sinh dạng: DC-YYYYMMDD-NNN (sequence theo ngày).
   */
  async createTransfer(dto: CreateTransferDto): Promise<ApiposInvTransfer> {
    if (!dto.to_branch_id) throw new BadRequestException('Thiếu to_branch_id');
    if (!Array.isArray(dto.items) || dto.items.length === 0) {
      throw new BadRequestException('Phiếu điều chuyển phải có ít nhất 1 item');
    }
    if (dto.from_branch_id && dto.from_branch_id === dto.to_branch_id) {
      throw new BadRequestException('Kho nguồn và kho đích không được trùng nhau');
    }

    // Validate items
    for (const item of dto.items) {
      if (!item || !item.id || typeof item.qty !== 'number' || item.qty <= 0) {
        throw new BadRequestException('Item không hợp lệ: cần id + qty > 0');
      }
      if (!['nguyen_lieu', 'btp'].includes(item.type)) {
        throw new BadRequestException('item.type phải là nguyen_lieu hoặc btp');
      }
    }

    const code = await this.nextCode();

    const transfer = this.transferRepo.create({
      code,
      fromBranchId: dto.from_branch_id ?? null,
      toBranchId: dto.to_branch_id,
      items: dto.items,
      reason: dto.reason ?? null,
      status: InvTransferStatus.CHO_DUYET,
      createdBy: dto.created_by ?? null,
    });
    return this.transferRepo.save(transfer);
  }

  async list(filter?: { status?: string; branchId?: string }): Promise<ApiposInvTransfer[]> {
    const qb = this.transferRepo.createQueryBuilder('t');
    if (filter?.status) qb.andWhere('t.status = :status', { status: filter.status });
    if (filter?.branchId) {
      qb.andWhere('(t.from_branch_id = :b OR t.to_branch_id = :b)', { b: filter.branchId });
    }
    return qb.orderBy('t.created_at', 'DESC').limit(200).getMany();
  }

  async getById(id: string): Promise<ApiposInvTransfer> {
    const t = await this.transferRepo.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Không tìm thấy phiếu điều chuyển');
    return t;
  }

  async approve(id: string, actorId?: string): Promise<ApiposInvTransfer> {
    const t = await this.getById(id);
    if (t.status !== InvTransferStatus.CHO_DUYET) {
      throw new ConflictException(`Không thể duyệt khi status=${t.status} (chỉ duyệt từ cho_duyet)`);
    }
    await this.transferRepo.update(
      { id },
      {
        status: InvTransferStatus.DA_DUYET,
        approvedBy: actorId ?? null,
        approvedAt: new Date(),
      },
    );
    return this.getById(id);
  }

  async ship(id: string, actorId?: string): Promise<ApiposInvTransfer> {
    const t = await this.getById(id);
    if (t.status !== InvTransferStatus.DA_DUYET) {
      throw new ConflictException(
        `Không thể xuất kho khi status=${t.status} (chỉ xuất từ da_duyet)`,
      );
    }
    // NOTE Wave M-3 MVP: chưa trừ tồn kho thật vì chưa có per-branch stock
    await this.transferRepo.update(
      { id },
      {
        status: InvTransferStatus.DANG_VAN_CHUYEN,
        shippedBy: actorId ?? null,
        shippedAt: new Date(),
      },
    );
    return this.getById(id);
  }

  async receive(id: string, actorId?: string): Promise<ApiposInvTransfer> {
    const t = await this.getById(id);
    if (t.status !== InvTransferStatus.DANG_VAN_CHUYEN) {
      throw new ConflictException(
        `Không thể nhận khi status=${t.status} (chỉ nhận từ dang_van_chuyen)`,
      );
    }
    // NOTE Wave M-3 MVP: chưa cộng tồn kho thật
    await this.transferRepo.update(
      { id },
      {
        status: InvTransferStatus.DA_NHAN,
        receivedBy: actorId ?? null,
        receivedAt: new Date(),
      },
    );
    return this.getById(id);
  }

  async reject(id: string, reason: string, actorId?: string): Promise<ApiposInvTransfer> {
    const t = await this.getById(id);
    if (t.status === InvTransferStatus.DA_NHAN || t.status === InvTransferStatus.TU_CHOI) {
      throw new ConflictException(`Không thể từ chối khi đã ${t.status}`);
    }
    if (!reason || reason.trim().length < 3) {
      throw new BadRequestException('Cần nhập lý do từ chối (≥3 ký tự)');
    }
    await this.transferRepo.update(
      { id },
      {
        status: InvTransferStatus.TU_CHOI,
        rejectedReason: reason.trim(),
        rejectedAt: new Date(),
        approvedBy: actorId ?? null, // dùng cùng cột để track actor
      },
    );
    return this.getById(id);
  }

  /**
   * Sinh code DC-YYYYMMDD-NNN. NNN = số phiếu trong ngày + 1.
   */
  private async nextCode(): Promise<string> {
    const now = new Date();
    const yyyymmdd =
      now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0');
    const prefix = `DC-${yyyymmdd}-`;
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const count = await this.transferRepo
      .createQueryBuilder('t')
      .where('t.created_at >= :s', { s: startOfDay })
      .getCount();
    return `${prefix}${String(count + 1).padStart(3, '0')}`;
  }
}
