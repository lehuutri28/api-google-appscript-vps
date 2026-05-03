import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposZaloOaConfig } from './zalo-oa.entity';
import { ApiposCanhBaoLog, CanhBaoLoai } from './canh-bao-log.entity';

interface ZaloOaConfig {
  accessToken: string;
  oaId: string;
  templateTax: string;
  templateLowStock: string;
  templateBigOrder: string;
}

export interface SendResult {
  success: boolean;
  channel: 'zalo' | 'telegram' | 'both' | 'none';
  messageId?: string;
  error?: string;
}

/**
 * ZaloOaSendService — Gửi message Zalo OA template tới follower.
 *
 * API: POST https://openapi.zalo.me/v3.0/oa/message/cs
 * Auth: access_token trong header 'access_token'
 *
 * Refresh token khi hết hạn (error -216 hoặc -124):
 *   → Log warning + gửi Telegram thay thế. Token phải refresh thủ công qua OA Manager.
 */
@Injectable()
export class ZaloOaSendService {
  private readonly logger = new Logger(ZaloOaSendService.name);
  private readonly ZALO_API_URL = 'https://openapi.zalo.me/v3.0/oa/message/cs';

  constructor(
    @InjectRepository(ApiposZaloOaConfig)
    private readonly configRepo: Repository<ApiposZaloOaConfig>,
    @InjectRepository(ApiposCanhBaoLog)
    private readonly logRepo: Repository<ApiposCanhBaoLog>,
  ) {}

  // =========================================================================
  // PUBLIC: getConfig — đọc cấu hình Zalo OA
  // =========================================================================

  async getConfig(customerId?: string): Promise<ZaloOaConfig> {
    const rows = await this.configRepo.find({
      where: customerId ? { customerId } : {},
    });

    const map = new Map<string, string>();
    for (const r of rows) {
      if (r.gia_tri) map.set(r.khoa, r.gia_tri);
    }

    return {
      accessToken: map.get('access_token') ?? '',
      oaId: map.get('oa_id') ?? '',
      templateTax: map.get('template_tax') ?? '',
      templateLowStock: map.get('template_low_stock') ?? '',
      templateBigOrder: map.get('template_big_order') ?? '',
    };
  }

  async getOwnerZaloId(branchId: string, customerId?: string): Promise<string> {
    const key = `owner_zalo_${branchId}`;
    const row = await this.configRepo.findOne({
      where: customerId ? { customerId, khoa: key } : { khoa: key },
    });
    if (row?.gia_tri) return row.gia_tri;
    // Fallback: owner mặc định
    const def = await this.configRepo.findOne({
      where: customerId
        ? { customerId, khoa: 'owner_zalo_default' }
        : { khoa: 'owner_zalo_default' },
    });
    return def?.gia_tri ?? '';
  }

  // =========================================================================
  // PUBLIC: sendOaMessage — gửi Zalo OA CS message
  // =========================================================================

  /**
   * Gửi message Zalo OA tới 1 user_id.
   * Template type = transaction_invoice (CS message).
   *
   * @param zaloUserId - Zalo user_id của người nhận (follower OA)
   * @param templateId - ID template Zalo OA
   * @param templateData - key/value tham số template
   * @param customerId - filter config (optional)
   */
  async sendOaMessage(
    zaloUserId: string,
    templateId: string,
    templateData: Record<string, string>,
    customerId?: string,
  ): Promise<SendResult> {
    const cfg = await this.getConfig(customerId);

    if (!cfg.accessToken || !templateId) {
      this.logger.warn('[ZaloOA] Chưa cấu hình access_token hoặc templateId — bỏ qua');
      return { success: false, channel: 'none', error: 'Chưa cấu hình Zalo OA' };
    }

    const payload = {
      recipient: { user_id: zaloUserId },
      message: {
        attachment: {
          type: 'template',
          payload: {
            template_type: 'transaction_invoice',
            language: 'VI',
            elements: [templateData],
          },
        },
      },
    };

    try {
      const res = await fetch(this.ZALO_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'access_token': cfg.accessToken,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10_000),
      });

      const body = (await res.json()) as { error: number | string; message?: string; data?: { message_id?: string } };

      if (body.error === 0 || body.error === '0') {
        return { success: true, channel: 'zalo', messageId: body.data?.message_id };
      }

      // Token hết hạn
      if (body.error === -216 || body.error === -124) {
        this.logger.warn('[ZaloOA] Token hết hạn (error ' + body.error + ') — cần refresh OAuth thủ công qua OA Manager');
      }
      this.logger.warn('[ZaloOA] API error: ' + JSON.stringify(body));
      return { success: false, channel: 'zalo', error: body.message ?? 'Zalo API error' };
    } catch (err) {
      this.logger.error('[ZaloOA] Exception:', err);
      return { success: false, channel: 'zalo', error: (err as Error).message };
    }
  }

  // =========================================================================
  // PUBLIC: isDuplicate / writeLog — dedup qua DB
  // =========================================================================

  /**
   * Kiểm tra đã gửi cảnh báo này chưa (trong ttl_hours giờ).
   * Dùng UNIQUE INDEX (customer_id, dedup_key) — không cần full table scan.
   */
  async isDuplicate(
    customerId: string | null,
    dedupKey: string,
    ttlHours = 720, // 30 ngày
  ): Promise<boolean> {
    const cutoff = new Date(Date.now() - ttlHours * 3_600_000);
    const row = await this.logRepo
      .createQueryBuilder('l')
      .where('l.dedup_key = :key', { key: dedupKey })
      .andWhere(customerId ? 'l.customer_id = :cid' : '1=1', { cid: customerId ?? undefined })
      .andWhere('l.sent_at > :cutoff', { cutoff })
      .getOne();
    return !!row;
  }

  /**
   * Ghi log cảnh báo đã gửi (ON CONFLICT DO NOTHING — idempotent).
   */
  async writeLog(params: {
    customerId: string | null;
    branchId: string | null;
    loai: CanhBaoLoai;
    dedupKey: string;
    sentTo: string;
    payload?: Record<string, unknown>;
  }): Promise<void> {
    try {
      await this.logRepo
        .createQueryBuilder()
        .insert()
        .into(ApiposCanhBaoLog)
        .values({
          customerId: params.customerId,
          branchId: params.branchId,
          loai: params.loai,
          dedupKey: params.dedupKey,
          sentTo: params.sentTo,
          payload: (params.payload ?? null) as any,
        })
        .orIgnore() // ON CONFLICT DO NOTHING (unique dedup_key)
        .execute();
    } catch (err) {
      // Non-critical — log rồi tiếp tục
      this.logger.error('[ZaloOA] writeLog error:', err);
    }
  }
}
