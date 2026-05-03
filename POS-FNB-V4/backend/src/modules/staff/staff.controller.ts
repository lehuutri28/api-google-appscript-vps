import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { Request } from 'express';
import { StaffService } from './staff.service';
import { CreateStaffDto, UpdateStaffDto } from './staff.dto';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';

/** Extend Request để truy cập license info từ LicenseKeyGuard */
interface AuthRequest extends Request {
  license: ApiposLicKeys;
  customerId: string;
}

@ApiTags('Admin — Staff')
@ApiHeader({ name: 'X-License-Key', required: true, description: 'License key của cửa hàng' })
@UseGuards(LicenseKeyGuard)
@Controller('v1/admin/staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách nhân viên theo license (customer)' })
  list(@Req() req: AuthRequest) {
    return this.staffService.list(req.customerId);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo nhân viên mới' })
  create(@Req() req: AuthRequest, @Body() dto: CreateStaffDto) {
    return this.staffService.create(req.customerId, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật nhân viên (chỉ trong customer)' })
  update(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStaffDto,
  ) {
    return this.staffService.update(req.customerId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Soft delete nhân viên' })
  remove(@Req() req: AuthRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.staffService.remove(req.customerId, id);
  }
}
