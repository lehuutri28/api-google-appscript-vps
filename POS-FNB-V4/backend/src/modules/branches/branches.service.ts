import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposBranches } from './entities/apipos-branches.entity';
import { CreateBranchDto } from './dto/create-branch.dto';

@Injectable()
export class BranchesService {
  constructor(
    @InjectRepository(ApiposBranches)
    private readonly branchRepo: Repository<ApiposBranches>,
  ) {}

  /**
   * Tạo chi nhánh mới cho customer.
   * Branch đầu tiên tự động là is_main=true.
   */
  async create(customerId: string, dto: CreateBranchDto): Promise<ApiposBranches> {
    // Kiểm tra xem customer đã có branch nào chưa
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
}
