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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LicenseService } from './license.service';
import { CreateLicenseDto } from './dto/create-license.dto';
import { UpdateLicenseDto } from './dto/update-license.dto';
import { AdminJwtGuard } from '../../common/guards/admin-jwt.guard';
import { SkipHmac } from '../../common/decorators/skip-hmac.decorator';

@ApiTags('Admin — Licenses')
@ApiBearerAuth('admin-jwt')
@SkipHmac() // Admin tool dùng AdminJwtGuard, không qua HMAC Apps Script
@UseGuards(AdminJwtGuard)
@Controller('admin/licenses')
export class LicenseController {
  constructor(private readonly licenseService: LicenseService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo license mới' })
  create(@Body() dto: CreateLicenseDto) {
    return this.licenseService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách license' })
  findAll() {
    return this.licenseService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết license' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.licenseService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật license' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateLicenseDto) {
    return this.licenseService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Vô hiệu hoá license' })
  deactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.licenseService.deactivate(id);
  }
}
