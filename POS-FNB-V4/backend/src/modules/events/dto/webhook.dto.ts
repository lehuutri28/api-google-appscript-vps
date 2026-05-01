import { IsUrl, IsArray, IsString, IsOptional, ArrayNotEmpty, IsUUID, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateWebhookDto {
  @ApiProperty({ description: 'URL nhận webhook' })
  @IsUrl({ require_tld: false }) // allow localhost cho dev
  url!: string;

  @ApiPropertyOptional({
    description: 'Danh sách event type nhận. ["*"] = tất cả',
    example: ['order.created', 'order.cancelled'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  event_types?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}

export class TestWebhookDto {
  @ApiPropertyOptional({
    description: 'Event type để test fire',
    default: 'order.created',
  })
  @IsOptional()
  @IsString()
  event_type?: string;
}
