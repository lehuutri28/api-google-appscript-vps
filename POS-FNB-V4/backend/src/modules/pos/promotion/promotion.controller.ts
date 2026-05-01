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
import { PromotionService } from './promotion.service';
import {
  CreatePromotionDto,
  UpdatePromotionDto,
  GiftDto,
  PromotionFiltersDto,
  PeriodDto,
} from './promotion.dto';

@ApiTags('POS - Khuyến mãi')
@Controller('v1/pos/promotions')
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  @Get()
  @ApiOperation({ summary: 'Danh sách khuyến mãi 6 loại' })
  listPromotions(@Query() filters: PromotionFiltersDto) {
    return this.promotionService.listPromotions(filters);
  }

  @Get('top')
  @ApiOperation({ summary: 'Top KM được dùng nhiều nhất' })
  @ApiQuery({ name: 'limit', required: false, example: 5 })
  getTopPromotions(@Query() period: PeriodDto, @Query('limit') limit = 5) {
    return this.promotionService.getTopPromotions(period, +limit);
  }

  @Post()
  @ApiOperation({ summary: 'Tạo khuyến mãi mới (6 loại)' })
  createPromotion(@Body() dto: CreatePromotionDto) {
    return this.promotionService.createPromotion(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật khuyến mãi' })
  updatePromotion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePromotionDto,
  ) {
    return this.promotionService.updatePromotion(id, dto);
  }

  @Patch(':id/pause')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tạm dừng KM' })
  pausePromotion(@Param('id', ParseUUIDPipe) id: string) {
    return this.promotionService.pausePromotion(id);
  }

  @Patch(':id/resume')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kích hoạt lại KM' })
  resumePromotion(@Param('id', ParseUUIDPipe) id: string) {
    return this.promotionService.resumePromotion(id);
  }

  @Post(':id/gifts')
  @ApiOperation({ summary: 'Thêm kho quà tặng cho KM' })
  addGift(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GiftDto,
  ) {
    return this.promotionService.addPromotionGift(id, dto);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Thống kê hiệu quả KM (ROI, lượt áp, DT)' })
  getStats(@Param('id', ParseUUIDPipe) id: string, @Query() period: PeriodDto) {
    return this.promotionService.getPromotionStats(id, period);
  }
}
