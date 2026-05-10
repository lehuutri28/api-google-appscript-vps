import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsString,
  IsNumber,
  IsOptional,
  IsUUID,
  IsIn,
  ValidateNested,
  Min,
  MaxLength,
  ArrayNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TransferService } from './transfer.service';
import { HmacGuard } from '../../../../common/guards/hmac.guard';

class TransferItemDto {
  @ApiProperty({ enum: ['nguyen_lieu', 'btp'] })
  @IsIn(['nguyen_lieu', 'btp'])
  type!: 'nguyen_lieu' | 'btp';

  @ApiProperty()
  @IsUUID()
  id!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ten?: string;

  @ApiProperty()
  @IsNumber()
  @Min(0.001)
  qty!: number;

  @ApiProperty()
  @IsString()
  @MaxLength(20)
  unit!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

class CreateTransferRequestDto {
  @ApiProperty()
  @IsUUID()
  to_branch_id!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  from_branch_id?: string;

  @ApiProperty({ type: [TransferItemDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => TransferItemDto)
  items!: TransferItemDto[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

class RejectTransferDto {
  @ApiProperty()
  @IsString()
  @MaxLength(500)
  reason!: string;
}

@ApiTags('POS — Điều chuyển kho (4 bước)')
@Controller('pos/inventory/transfer')
@UseGuards(HmacGuard)
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách phiếu điều chuyển (filter status, branch)' })
  @ApiQuery({ name: 'status', required: false, enum: ['cho_duyet', 'da_duyet', 'dang_van_chuyen', 'da_nhan', 'tu_choi'] })
  @ApiQuery({ name: 'branchId', required: false })
  list(@Query('status') status?: string, @Query('branchId') branchId?: string) {
    return this.transferService.list({ status, branchId });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết phiếu điều chuyển' })
  getOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.transferService.getById(id);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo phiếu điều chuyển (status=cho_duyet)' })
  create(@Body() dto: CreateTransferRequestDto) {
    return this.transferService.createTransfer({
      to_branch_id: dto.to_branch_id,
      from_branch_id: dto.from_branch_id ?? null,
      items: dto.items,
      reason: dto.reason,
    });
  }

  @Patch(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bước 2 — duyệt (status=da_duyet)' })
  approve(@Param('id', ParseUUIDPipe) id: string) {
    return this.transferService.approve(id);
  }

  @Patch(':id/ship')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bước 3 — kho nguồn xuất hàng (status=dang_van_chuyen)' })
  ship(@Param('id', ParseUUIDPipe) id: string) {
    return this.transferService.ship(id);
  }

  @Patch(':id/receive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bước 4 — kho đích nhận hàng (status=da_nhan)' })
  receive(@Param('id', ParseUUIDPipe) id: string) {
    return this.transferService.receive(id);
  }

  @Patch(':id/reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Từ chối phiếu (status=tu_choi) — cần lý do' })
  reject(@Param('id', ParseUUIDPipe) id: string, @Body() dto: RejectTransferDto) {
    return this.transferService.reject(id, dto.reason);
  }
}
