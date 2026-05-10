import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import { Request } from 'express';
import { NonceService } from '../services/nonce.service';
import { SKIP_HMAC_KEY } from '../decorators/skip-hmac.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

const NONCE_TTL_MS = 5 * 60 * 1000; // 5 phút — replay protection

/**
 * Guard xác thực HMAC-SHA256 (M-17.15) — verify mọi request từ Apps Script.
 *
 * Header chuẩn (Apps Script ApiClient.js):
 *   X-License-Key, X-Sheet-Id, X-Timestamp, X-Nonce
 *   X-Signature: base64 HMAC-SHA256(JSON(body)+timestamp+nonce, licenseKey:sheetId)
 *
 * Skip nếu route có @SkipHmac() / @Public() — vd /health, /admin/login, /license/activate.
 *
 * Backward-compat: vẫn accept header cũ (x-hmac-signature, secret HMAC_SECRET, formula
 * timestamp:nonce:body, hex) cho các controller hiện có.
 *
 * License + sheet binding KHÔNG verify ở đây — để LicenseGuard riêng (separation of concerns).
 */
@Injectable()
export class HmacGuard implements CanActivate {
  private readonly logger = new Logger(HmacGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    private readonly nonceService: NonceService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Bỏ qua nếu @SkipHmac() hoặc @Public()
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_HMAC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skip || isPublic) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const headers = request.headers;

    const signature =
      (headers['x-signature'] as string) ||
      (headers['x-hmac-signature'] as string);
    const nonce = headers['x-nonce'] as string;
    const timestamp = headers['x-timestamp'] as string;
    const licenseKey = (headers['x-license-key'] as string) || '';
    const sheetId = (headers['x-sheet-id'] as string) || '';

    if (!signature || !nonce || !timestamp) {
      throw new UnauthorizedException(
        'Thiếu HMAC headers (X-Signature, X-Nonce, X-Timestamp)',
      );
    }

    const tsMs = parseInt(timestamp, 10);
    if (!tsMs || Math.abs(Date.now() - tsMs) > NONCE_TTL_MS) {
      throw new UnauthorizedException(
        'Request đã hết hạn (timestamp lệch > 5 phút)',
      );
    }

    const isNew = await this.nonceService.checkAndMark(nonce);
    if (!isNew) {
      throw new UnauthorizedException('Nonce đã được sử dụng (replay attack)');
    }

    const body = JSON.stringify(request.body ?? {});
    let valid = false;

    // Formula 1 (chuẩn Apps Script): key = licenseKey:sheetId, base64
    if (licenseKey) {
      const expected = createHmac('sha256', `${licenseKey}:${sheetId}`)
        .update(`${body}${timestamp}${nonce}`)
        .digest('base64');
      if (this.timingSafeEqualStr(signature, expected)) valid = true;
    }

    // Formula 2 (legacy): key = HMAC_SECRET env, hex, message = ts:nonce:body
    if (!valid) {
      const legacySecret = this.configService.get<string>('HMAC_SECRET', '');
      if (legacySecret) {
        const expected = createHmac('sha256', legacySecret)
          .update(`${timestamp}:${nonce}:${body}`)
          .digest('hex');
        if (this.timingSafeEqualStr(signature, expected)) valid = true;
      }
    }

    if (!valid) {
      this.logger.warn(
        `HMAC mismatch IP=${request.ip} path=${request.path} license=${licenseKey.slice(0, 8)}…`,
      );
      throw new UnauthorizedException('HMAC signature không hợp lệ');
    }

    return true;
  }

  private timingSafeEqualStr(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }
}
