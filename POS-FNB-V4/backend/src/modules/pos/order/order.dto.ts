import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsArray,
  IsUUID,
  Min,
  ValidateNested,
  IsPositive,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderKenh } from '../entities/apipos-pos-orders.entity';

export class OrderItemOptionDto {
  @ApiProperty({ description: 'ID nhóm tuỳ chỉnh (option group)' })
  @IsUUID()
  optionId!: string;

  @ApiPropertyOptional({ description: 'ID lựa chọn cụ thể (NULL nếu text)' })
  @IsUUID()
  @IsOptional()
  choiceId?: string;

  @ApiPropertyOptional({ description: 'Ghi chú tự do (group_type=text)' })
  @IsString()
  @IsOptional()
  valueText?: string;
}

export class OrderItemDto {
  @ApiProperty({ description: 'ID món trong menu' })
  @IsUUID()
  menuItemId!: string;

  @ApiProperty({ description: 'Số lượng', minimum: 1 })
  @IsInt()
  @IsPositive()
  qty!: number;

  @ApiPropertyOptional({ description: 'Tuỳ chỉnh (đường, đá, topping...)' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemOptionDto)
  @IsOptional()
  options?: OrderItemOptionDto[];
}

export class PaymentDto {
  @ApiProperty({ description: 'ID ví thanh toán (TIEN_MAT, MOMO...)' })
  @IsUUID()
  walletId!: string;

  @ApiProperty({ description: 'Số tiền thanh toán qua ví này (đồng)', minimum: 1 })
  @IsInt()
  @IsPositive()
  soTien!: number;

  @ApiPropertyOptional({ description: 'Mã giao dịch từ cổng thanh toán' })
  @IsString()
  @IsOptional()
  refCode?: string;
}

export class CreateOrderDto {
  @ApiPropertyOptional({ description: 'ID chi nhánh (null = CN mặc định)' })
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional({ description: 'ID khách hàng VIP' })
  @IsUUID()
  @IsOptional()
  customerId?: string;

  @ApiPropertyOptional({ enum: OrderKenh, default: OrderKenh.POS })
  @IsEnum(OrderKenh)
  @IsOptional()
  kenh?: OrderKenh;

  @ApiProperty({ description: 'Danh sách món trong đơn', type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];

  @ApiProperty({ description: 'Phương thức thanh toán', type: [PaymentDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentDto)
  payments!: PaymentDto[];

  @ApiPropertyOptional({ description: 'Mã khuyến mãi nhập tay' })
  @IsString()
  @IsOptional()
  promoCode?: string;

  @ApiPropertyOptional({ description: 'Ghi chú đơn hàng' })
  @IsString()
  @IsOptional()
  ghiChu?: string;
}

export class CancelOrderDto {
  @ApiProperty({ description: 'Lý do huỷ đơn' })
  @IsString()
  lyDo!: string;
}

export class SplitPaymentDto {
  @ApiProperty({ description: 'Danh sách thanh toán chia', type: [PaymentDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentDto)
  payments!: PaymentDto[];
}

export class ApplyDiscountDto {
  @ApiProperty({ description: 'Số tiền giảm thủ công (đồng)', minimum: 0 })
  @IsInt()
  @Min(0)
  discount!: number;
}

export class OrderFiltersDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  trangThai?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dateFrom?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  dateTo?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsInt()
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsInt()
  @IsOptional()
  limit?: number;
}
