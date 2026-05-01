import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { AdminJwtGuard } from '../../common/guards/admin-jwt.guard';
import { EventsService } from './events.service';
import { CreateWebhookDto, TestWebhookDto } from './dto/webhook.dto';

@ApiTags('Admin — Webhooks')
@ApiBearerAuth('admin-jwt')
@UseGuards(AdminJwtGuard)
@Controller('v1/admin/webhooks')
export class WebhookController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Đăng ký webhook endpoint',
    description: 'Secret plaintext chỉ trả về 1 lần sau khi tạo.',
  })
  create(@Body() dto: CreateWebhookDto) {
    return this.eventsService.createWebhook(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List tất cả webhook endpoints' })
  list() {
    return this.eventsService.listWebhooks();
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Unregister webhook endpoint' })
  @ApiParam({ name: 'id', description: 'UUID endpoint' })
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.deleteWebhook(id);
  }

  @Post(':id/test')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Test fire 1 event mock đến endpoint' })
  @ApiParam({ name: 'id', description: 'UUID endpoint' })
  test(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TestWebhookDto,
  ) {
    return this.eventsService.testWebhook(id, dto);
  }
}
