import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { PosCustomerService } from './pos-customer.service';
import {
  CreateCustomerDto,
  UpdateCustomerDto,
  CustomerFilterDto,
  RedeemPointsDto,
} from './customer.dto';

@ApiTags('POS - Khách hàng VIP')
@Controller('pos/customers')
export class PosCustomerController {
  constructor(private readonly customerService: PosCustomerService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách khách hàng VIP với search + phân trang' })
  listCustomers(@Query() filter: CustomerFilterDto) {
    return this.customerService.listCustomers(filter);
  }

  @Get('lookup')
  @ApiOperation({ summary: 'Tìm khách theo SĐT (dùng khi nhập SĐT lúc thanh toán POS)' })
  @ApiQuery({ name: 'sdt', required: true })
  lookupByPhone(@Query('sdt') sdt: string) {
    return this.customerService.lookupByPhone(sdt);
  }

  @Get('insights/inactive')
  @ApiOperation({ summary: 'KH không mua trong N ngày' })
  @ApiQuery({ name: 'days', required: false, example: 30 })
  getInactive(@Query('days') days = 30) {
    return this.customerService.getInactiveCustomers(+days);
  }

  @Get('insights/birthday')
  @ApiOperation({ summary: 'KH sinh nhật trong tháng (cần Sprint 4 thêm cột birthday)' })
  @ApiQuery({ name: 'month', required: false, example: 5 })
  getBirthday(@Query('month') month = new Date().getMonth() + 1) {
    return this.customerService.getBirthdayCustomers(+month);
  }

  @Get('insights/near-upgrade')
  @ApiOperation({ summary: 'KH sắp đủ điểm lên hạng (đạt 80%+ threshold)' })
  getNearUpgrade() {
    return this.customerService.getNearUpgrade();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết KH: hạng VIP, điểm, lịch sử đơn gần nhất' })
  getCustomerDetail(@Param('id', ParseUUIDPipe) id: string) {
    return this.customerService.getCustomerDetail(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo khách hàng VIP mới' })
  createCustomer(@Body() dto: CreateCustomerDto) {
    return this.customerService.createCustomer(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin KH' })
  updateCustomer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customerService.updateCustomer(id, dto);
  }

  @Post(':id/redeem-points')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đổi điểm lấy tiền giảm — 100 điểm = 20.000đ' })
  redeemPoints(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RedeemPointsDto,
  ) {
    return this.customerService.redeemPoints(id, dto);
  }
}
