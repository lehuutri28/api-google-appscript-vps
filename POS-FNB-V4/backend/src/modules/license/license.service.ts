import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposLicKeys } from './entities/apipos-lic-keys.entity';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';

@Injectable()
export class LicenseService {
  constructor(
    @InjectRepository(ApiposLicKeys)
    private readonly licKeys: Repository<ApiposLicKeys>,
  ) {}

  async create(dto: CreateLicenseDto): Promise<ApiposLicKeys> {
    const existing = await this.licKeys.findOne({ where: { licenseKey: dto.licenseKey } });
    if (existing) {
      throw new ConflictException(`License key "${dto.licenseKey}" đã tồn tại`);
    }

    const entity = this.licKeys.create({
      ...dto,
      expireDate: dto.expireDate ? new Date(dto.expireDate) : null,
    });
    return this.licKeys.save(entity);
  }

  async findAll(): Promise<ApiposLicKeys[]> {
    return this.licKeys.find({
      relations: ['customer'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<ApiposLicKeys> {
    const license = await this.licKeys.findOne({
      where: { id },
      relations: ['customer', 'sheetBindings'],
    });
    if (!license) throw new NotFoundException(`License ${id} không tồn tại`);
    return license;
  }

  async update(id: string, dto: UpdateLicenseDto): Promise<ApiposLicKeys> {
    const license = await this.findOne(id);
    const updated = this.licKeys.merge(license, {
      ...dto,
      expireDate: dto.expireDate ? new Date(dto.expireDate) : license.expireDate,
    });
    return this.licKeys.save(updated);
  }

  async deactivate(id: string): Promise<void> {
    await this.findOne(id);
    await this.licKeys.update(id, { active: false });
  }
}
