import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

const NONCE_TTL_SEC = 5 * 60; // 5 phút — khớp với HmacGuard

/**
 * NonceService — lưu nonce đã dùng vào Redis (db 2).
 * Thay thế in-memory Map trong HmacGuard để scale nhiều instance.
 *
 * Sprint 5 (D): 2 instance backend dùng chung Redis → replay attack bị phát hiện đúng.
 */
@Injectable()
export class NonceService implements OnModuleDestroy {
  private readonly logger = new Logger(NonceService.name);
  private readonly redis: Redis;

  constructor(private readonly config: ConfigService) {
    this.redis = new Redis({
      host: config.get<string>('REDIS_HOST', 'localhost'),
      port: config.get<number>('REDIS_PORT', 6379),
      db: config.get<number>('REDIS_DB', 2),
      lazyConnect: true,
    });

    this.redis.on('error', (err: Error) => {
      // Chỉ log — không throw để không crash server khi Redis tạm thời down
      this.logger.error(`Redis nonce error: ${err.message}`);
    });
  }

  /**
   * Kiểm tra và đánh dấu nonce đã dùng.
   * @returns true nếu nonce CHƯA dùng (ok), false nếu ĐÃ dùng (replay)
   *
   * Dùng SET NX EX để atomic check-and-set, tránh race condition.
   */
  async checkAndMark(nonce: string): Promise<boolean> {
    const key = `nonce:${nonce}`;
    // SET key 1 EX ttl NX — chỉ set nếu key chưa tồn tại
    const result = await this.redis.set(key, '1', 'EX', NONCE_TTL_SEC, 'NX');
    // result = 'OK' nếu set thành công (chưa dùng), null nếu key đã tồn tại
    return result === 'OK';
  }

  /** Kiểm tra Redis có kết nối được không (dùng cho health check) */
  async ping(): Promise<boolean> {
    try {
      const r = await this.redis.ping();
      return r === 'PONG';
    } catch {
      return false;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit().catch(() => void 0);
  }
}
