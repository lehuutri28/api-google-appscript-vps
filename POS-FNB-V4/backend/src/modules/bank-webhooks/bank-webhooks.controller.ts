import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { SepayService, WebhookResult } from './sepay.service';
import { SepayWebhookDto } from './dto/sepay-webhook.dto';
import { SkipHmac } from '../../common/decorators/skip-hmac.decorator';

/**
 * Nhận webhook từ bank gateway.
 * Path: /v1/webhooks/bank
 *
 * SkipThrottle vì Sepay gọi từ server-to-server với tần suất không kiểm soát được.
 * Auth được thực hiện bên trong mỗi service (verify API key).
 */
@SkipThrottle()
@SkipHmac() // Sepay server-to-server, verify API key bên trong service
@Controller('v1/webhooks/bank')
export class BankWebhooksController {
  private readonly logger = new Logger(BankWebhooksController.name);

  constructor(private readonly sepayService: SepayService) {}

  /**
   * POST /v1/webhooks/bank/sepay
   * Nhận webhook từ Sepay khi có giao dịch mới.
   * Auth: Authorization: Apikey <SEPAY_API_KEY>
   */
  @Post('sepay')
  @HttpCode(HttpStatus.OK)
  async handleSepay(
    @Body() payload: SepayWebhookDto,
    @Headers('authorization') authHeader: string | undefined,
  ): Promise<WebhookResult> {
    this.logger.log(
      `[BankWebhook] Sepay received — id=${payload.id} type=${payload.transferType} amount=${payload.amount}`,
    );
    return this.sepayService.handleWebhook(payload, authHeader);
  }

  /**
   * POST /v1/webhooks/bank/casso
   * Placeholder — Casso integration defer v2.
   */
  @Post('casso')
  @HttpCode(HttpStatus.NOT_IMPLEMENTED)
  handleCasso(): { message: string } {
    this.logger.log('[BankWebhook] Casso endpoint called — not implemented');
    return { message: 'Casso integration coming in v2' };
  }
}
