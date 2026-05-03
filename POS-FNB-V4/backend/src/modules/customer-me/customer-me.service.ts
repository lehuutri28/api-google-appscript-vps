import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { ApiposTaxIndustryGroups } from '../tax/entities/apipos-tax-industry-groups.entity';
import { UpdateCustomerMeDto } from './dto/update-customer-me.dto';
import { UpdateIndustryDto } from './dto/update-industry.dto';

@Injectable()
export class CustomerMeService {
  constructor(
    @InjectRepository(ApiposCustomers)
    private readonly customerRepo: Repository<ApiposCustomers>,

    @InjectRepository(ApiposTaxIndustryGroups)
    private readonly industryGroupRepo: Repository<ApiposTaxIndustryGroups>,
  ) {}

  async getMe(customerId: string): Promise<ApiposCustomers> {
    const customer = await this.customerRepo.findOne({ where: { id: customerId } });
    if (!customer) {
      throw new NotFoundException('Không tìm thấy thông tin quán');
    }
    return customer;
  }

  async updateMe(
    customerId: string,
    dto: UpdateCustomerMeDto,
  ): Promise<ApiposCustomers> {
    const customer = await this.getMe(customerId);

    // Map field tiếng Việt từ Apps Script → property TypeORM
    if (dto.ten_quan !== undefined) customer.businessName = dto.ten_quan;
    if (dto.sdt !== undefined) customer.phone = dto.sdt;
    if (dto.zalo !== undefined) customer.zaloPhone = dto.zalo;
    if (dto.dia_chi !== undefined) customer.address = dto.dia_chi;

    return this.customerRepo.save(customer);
  }

  async updateIndustry(
    customerId: string,
    dto: UpdateIndustryDto,
  ): Promise<ApiposCustomers> {
    // Verify industry_code tồn tại trong DB
    const group = await this.industryGroupRepo.findOne({
      where: { code: dto.industry_code, isActive: true },
    });
    if (!group) {
      throw new BadRequestException(
        `Mã nhóm ngành "${dto.industry_code}" không hợp lệ. Vui lòng chọn từ danh sách.`,
      );
    }

    const customer = await this.getMe(customerId);
    customer.industryCode = dto.industry_code;
    return this.customerRepo.save(customer);
  }
}
