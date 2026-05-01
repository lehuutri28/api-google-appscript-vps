import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import { Request } from 'express';
import { NonceService } from '../services/nonce.service';

const NONCE_TTL_MS = 5 * 60 * 1000; // 5 phút — replay protection

/**
 * Guard xác thực HMAC-SHA256 cho request từ Google Apps Script.
 * Header yêu cầu:
 *   x-hmac-signature: <hex HMAC-SHA256(timestamp:nonce:body, HMAC_SECRET)>
 *   x-nonce: <uuid ngẫu nhiên>
 *   x-timestamp: <unix timestamp ms>
 *
 * Sprint 5 (D): nonce lưu Redis (NonceService) thay vì in-memory Map.
 * Scale nhiều instance backend → vẫn phát hiện replay attack đúng.
 */
@Injectable()
export class HmacGuard implements CanActivate {
  private readonly logger = new Logger(HmacGuard.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly nonceService: NonceService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const signature = request.headers['x-hmac-signature'] as string;
    const nonce = request.headers['x-nonce'] as string;
    const timestamp = request.headers['x-timestamp'] as string;

    if (!signature || !nonce || !timestamp) {
      throw new UnauthorizedException('Thiếu HMAC headers (x-hmac-signature, x-nonce, x-timestamp)');
    }

    // Kiểm tra timestamp — chống replay quá cũ (±5 phút)
    const tsMs = parseInt(timestamp, 10);
    const now = Date.now();
    if (Math.abs(now - tsMs) > NONCE_TTL_MS) {
      throw new UnauthorizedException('Request đã hết hạn (timestamp lệch > 5 phút)');
    }

    // Kiểm tra nonce chưa dùng (replay protection qua Redis)
    const isNew = await this.nonceService.checkAndMark(nonce);
    if (!isNew) {
      throw new UnauthorizedException('Nonce đã được sử dụng (replay attack)');
    }

    // Xác thực HMAC
    const secret = this.configService.get<string>('HMAC_SECRET', '');
    const body = JSON.stringify(request.body ?? {});
    const message = `${timestamp}:${nonce}:${body}`;
    const expected = createHmac('sha256', secret).update(message).digest('hex');

    if (!this.timingSafeEqual(signature, expected)) {
      this.logger.warn(`HMAC mismatch từ IP: ${request.ip}`);
      throw new UnauthorizedException('HMAC signature không hợp lệ');
    }

    return true;
  }

  /** So sánh string constant-time để chống timing attack */
  private timingSafeEqual(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }
}
