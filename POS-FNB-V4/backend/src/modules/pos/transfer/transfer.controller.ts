import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import { TransferService } from './transfer.service';
import { CreateTransferDto } from './transfer.dto';
import { LicenseKeyGuard } from '../../../common/guards/license-key.guard';
import { ApiposLicKeys } from '../../license/entities/apipos-lic-keys.entity';

interface AuthRequest extends Request {
  license: ApiposLicKeys;
  customerId: string;
}

@ApiTags('POS — Điều chuyển kho')
@ApiHeader({ name: 'X-License-Key', required: true })
@UseGuards(LicenseKeyGuard)
@Controller('v1/pos/inventory/transfer')
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  /**
   * POST /v1/pos/inventory/transfer
   * Tạo phiếu điều chuyển kho giữa chi nhánh.
   * Trong transaction: trừ tồn from_branch + cộng tồn to_branch + log kho cả 2 chiều.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo phiếu điều chuyển kho giữa chi nhánh' })
  create(@Req() req: AuthRequest, @Body() dto: CreateTransferDto) {
    return this.transferService.createTransfer(req.customerId, dto);
  }

  /**
   * GET /v1/pos/inventory/transfer
   * Lịch sử phiếu điều chuyển của customer.
   */
  @Get()
  @ApiOperation({ summary: 'Lịch sử điều chuyển kho' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  list(
    @Req() req: AuthRequest,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.transferService.listTransfers(req.customerId, page, limit);
  }

  /**
   * GET /v1/pos/inventory/transfer/:id
   * Chi tiết 1 phiếu điều chuyển.
   */
  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết phiếu điều chuyển' })
  getOne(
    @Req() req: AuthRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.transferService.getTransfer(req.customerId, id);
  }
}
