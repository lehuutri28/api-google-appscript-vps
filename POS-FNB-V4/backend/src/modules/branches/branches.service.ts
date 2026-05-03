import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposBranches } from './entities/apipos-branches.entity';
import { ApiposBranchSettings } from './branch-settings.entity';
import { CreateBranchDto } from './dto/create-branch.dto';

@Injectable()
export class BranchesService {
  constructor(
    @InjectRepository(ApiposBranches)
    private readonly branchRepo: Repository<ApiposBranches>,

    @InjectRepository(ApiposBranchSettings)
    private readonly settingsRepo: Repository<ApiposBranchSettings>,
  ) {}

  /**
   * Tạo chi nhánh mới cho customer.
   * Branch đầu tiên tự động là is_main=true.
   */
  async create(customerId: string, dto: CreateBranchDto): Promise<ApiposBranches> {
    const existingCount = await this.branchRepo.count({ where: { customerId } });
    const isMain = existingCount === 0;

    const branch = this.branchRepo.create({
      customerId,
      tenCn: dto.ten_cn,
      diaChi: dto.dia_chi ?? null,
      sdt: dto.sdt ?? null,
      isMain,
    });

    return this.branchRepo.save(branch);
  }

  /** Lấy danh sách chi nhánh của customer (active only) */
  async listByCustomer(customerId: string): Promise<ApiposBranches[]> {
    return this.branchRepo.find({
      where: { customerId, isActive: true },
      order: { isMain: 'DESC', createdAt: 'ASC' },
    });
  }

  // ── Module 12: Branch Settings ────────────────────────────────────────────

  /**
   * Kiểm tra branch thuộc customer — throw ForbiddenException nếu sai.
   */
  async assertBranchOwner(customerId: string, branchId: string): Promise<ApiposBranches> {
    const branch = await this.branchRepo.findOneBy({ id: branchId });
    if (!branch) throw new NotFoundException(`Chi nhánh ${branchId} không tồn tại`);
    if (branch.customerId !== customerId) {
      throw new ForbiddenException('Chi nhánh không thuộc license của bạn');
    }
    return branch;
  }

  /** Lấy cài đặt chi nhánh. Nếu chưa có → trả về default. */
  async getBranchSettings(branchId: string): Promise<ApiposBranchSettings> {
    const settings = await this.settingsRepo.findOneBy({ branchId });
    if (settings) return settings;

    // Trả về object default (không persist — chỉ tạo khi PATCH)
    return this.settingsRepo.create({
      branchId,
      receiptHeader: null,
      receiptFooter: 'Cảm ơn quý khách!',
      printerType: '80mm',
      taxEnabled: false,
      pointEnabled: true,
      extra: {},
    });
  }

  /**
   * Upsert cài đặt chi nhánh.
   * INSERT nếu chưa có, UPDATE nếu đã có.
   */
  async upsertBranchSettings(
    branchId: string,
    dto: {
      receiptHeader?: string;
      receiptFooter?: string;
      printerType?: string;
      taxEnabled?: boolean;
      pointEnabled?: boolean;
    },
  ): Promise<ApiposBranchSettings> {
    let settings = await this.settingsRepo.findOneBy({ branchId });

    if (!settings) {
      settings = this.settingsRepo.create({
        branchId,
        receiptHeader: null,
        receiptFooter: 'Cảm ơn quý khách!',
        printerType: '80mm',
        taxEnabled: false,
        pointEnabled: true,
        extra: {},
      });
    }

    if (dto.receiptHeader !== undefined) settings.receiptHeader = dto.receiptHeader ?? null;
    if (dto.receiptFooter !== undefined) settings.receiptFooter = dto.receiptFooter ?? null;
    if (dto.printerType !== undefined) settings.printerType = dto.printerType;
    if (dto.taxEnabled !== undefined) settings.taxEnabled = dto.taxEnabled;
    if (dto.pointEnabled !== undefined) settings.pointEnabled = dto.pointEnabled;

    return this.settingsRepo.save(settings);
  }
}
