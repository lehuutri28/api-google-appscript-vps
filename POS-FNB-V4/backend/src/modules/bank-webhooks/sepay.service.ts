import {
  Injectable,
  Logger,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ApiposBankTransactions } from './entities/apipos-bank-transactions.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { ApiposPosAudit } from '../orders/entities/apipos-pos-audit.entity';
import { SepayWebhookDto } from './dto/sepay-webhook.dto';
import { VietqrService } from '../vietqr/vietqr.service';
import {
  ILicenseIssuer,
  LICENSE_ISSUER,
} from '../../common/interfaces/license-issuer.interface';
import { MailerService } from '../mailer/mailer.service';
import { NotificationsService } from '../notifications/notifications.service';

/** Kết quả trả về từ handleWebhook */
export interface WebhookResult {
  status: 'ok' | 'error';
  message: string;
  matched?: boolean;
  license_key?: string;
}

@Injectable()
export class SepayService {
  private readonly logger = new Logger(SepayService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    private readonly vietqrService: VietqrService,
    @Inject(LICENSE_ISSUER) private readonly licenseIssuer: ILicenseIssuer,
    @InjectRepository(ApiposBankTransactions)
    private readonly bankTxnRepo: Repository<ApiposBankTransactions>,
    @InjectRepository(ApiposLicOrders)
    private readonly ordersRepo: Repository<ApiposLicOrders>,
    @InjectRepository(ApiposPosAudit)
    private readonly auditRepo: Repository<ApiposPosAudit>,
    private readonly mailerService: MailerService,
    private readonly notificationsService: NotificationsService,
  ) {}

  /**
   * Xử lý webhook từ Sepay.
   * Idempotent: gọi 2 lần cùng id+gateway → lần 2 return 200 "duplicate, skipped".
   * Race condition: dùng SELECT FOR UPDATE trong transaction.
   */
  async handleWebhook(
    payload: SepayWebhookDto,
    authHeader: string | undefined,
  ): Promise<WebhookResult> {
    // ── Step 1: Verify Authorization header ──────────────────────────────────
    this.verifyApiKey(authHeader);

    // ── Step 2: INSERT bank transaction (idempotent) ──────────────────────────
    const externalId = String(payload.id);
    const gateway = 'sepay';

    // ON CONFLICT DO NOTHING — nếu duplicate → findOne trả về bản ghi cũ
    const insertResult = await this.dataSource.query<{ id: string }[]>(
      `INSERT INTO apipos_bank_transactions
         (gateway, external_id, reference_code, account_number, amount, transfer_type, content, transaction_date, raw_payload)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (gateway, external_id) DO NOTHING
       RETURNING id`,
      [
        gateway,
        externalId,
        payload.referenceCode ?? null,
        payload.accountNumber ?? null,
        payload.amount,
        payload.transferType,
        payload.content ?? null,
        this.parseTransactionDate(payload.transactionDate),
        JSON.stringify(payload),
      ],
    );

    if (!insertResult || insertResult.length === 0) {
      // conflict — đã xử lý rồi
      this.logger.warn(
        `[Sepay] Duplicate webhook gateway=${gateway} external_id=${externalId}`,
      );
      return { status: 'ok', message: 'duplicate, skipped' };
    }

    const bankTxnId = insertResult[0].id;

    // ── Step 3: Chỉ xử lý giao dịch tiền vào ────────────────────────────────
    if (payload.transferType !== 'in') {
      this.logger.log(`[Sepay] transferType=${payload.transferType} — skipped`);
      return { status: 'ok', message: 'transfer_out_skipped' };
    }

    // ── Step 4: Parse memo để lấy token ──────────────────────────────────────
    const token = this.vietqrService.parseMemoToken(payload.content ?? '');

    if (!token) {
      this.logger.log(
        `[Sepay] No token in memo: "${payload.content}" — txn_id=${bankTxnId}`,
      );
      await this.markTxnProcessed(bankTxnId, null, null);
      return { status: 'ok', message: 'no_token_match' };
    }

    // ── Step 5: Lookup order ──────────────────────────────────────────────────
    const order = await this.ordersRepo.findOne({
      where: { orderToken: token, status: 'pending' },
    });

    if (!order) {
      // Order không tồn tại hoặc đã paid/expired
      this.logger.warn(
        `[Sepay] Order not found for token=${token} — may be paid or expired`,
      );
      await this.markTxnProcessed(bankTxnId, null, token);
      return { status: 'ok', message: 'order_not_found_or_already_paid' };
    }

    // ── Step 6: Kiểm tra số tiền ──────────────────────────────────────────────
    if (Number(order.finalAmount) !== Number(payload.amount)) {
      this.logger.warn(
        `[Sepay] Amount mismatch: expected=${order.finalAmount} got=${payload.amount} token=${token}`,
      );
      await this.markTxnProcessed(bankTxnId, null, token);
      await this.writeAudit('bank_txn' as any, bankTxnId, 'paid' as any, {
        reason: 'amount_mismatch',
        expected: order.finalAmount,
        got: payload.amount,
        token,
      });
      void this.notificationsService.notifyAdminBankWebhookError(
        `Amount mismatch: expected=${order.finalAmount} got=${payload.amount} token=${token}`,
      );
      return { status: 'ok', message: 'amount_mismatch' };
    }

    // ── Step 7: Match OK — transaction DB ────────────────────────────────────
    let licenseKey: string | undefined;

    await this.dataSource.transaction(async (em) => {
      // SELECT FOR UPDATE để chống race condition
      const lockedOrder = await em.query<ApiposLicOrders[]>(
        `SELECT * FROM apipos_lic_orders WHERE id = $1 FOR UPDATE`,
        [order.id],
      );

      if (!lockedOrder || lockedOrder.length === 0) {
        throw new Error(`Order not found in transaction: ${order.id}`);
      }

      const fresh = lockedOrder[0] as unknown as ApiposLicOrders;

      // Re-check status — race condition guard
      if (fresh.status !== 'pending') {
        this.logger.warn(
          `[Sepay] Order ${order.id} is no longer pending (status=${fresh.status}) — duplicate webhook`,
        );
        return;
      }

      // UPDATE order: status='paid'
      await em.query(
        `UPDATE apipos_lic_orders
         SET status='paid', paid_at=now(), bank_txn_id=$1, bank_txn_raw=$2, updated_at=now()
         WHERE id=$3`,
        [
          payload.referenceCode ?? externalId,
          JSON.stringify(payload),
          order.id,
        ],
      );

      // Cấp license qua ILicenseIssuer (Batch 4 implement)
      const issued = await this.licenseIssuer.issueFromOrder(order.id);
      licenseKey = issued.license_key;

      // Ghi FK pos_key_id vào order — dùng license_id từ issued result (không cần query lại)
      if (issued.license_id) {
        await em.query(
          `UPDATE apipos_lic_orders SET pos_key_id=$1, updated_at=now() WHERE id=$2`,
          [issued.license_id, order.id],
        );
      }

      // UPDATE bank_transaction: gắn order + token + processed_at
      await em.query(
        `UPDATE apipos_bank_transactions
         SET matched_order_id=$1, matched_token=$2, processed_at=now()
         WHERE id=$3`,
        [order.id, token, bankTxnId],
      );

      // Increment promo used_count nếu có promo_code
      if (order.promoCode) {
        await em.query(
          `UPDATE apipos_promo_codes
           SET used_count = used_count + 1
           WHERE code = $1`,
          [order.promoCode],
        );
      }

      // Audit log: order paid
      await em.query(
        `INSERT INTO apipos_pos_audit (entity, entity_id, action, actor, payload)
         VALUES ('order', $1, 'paid', 'system', $2)`,
        [
          order.id,
          JSON.stringify({
            amount: payload.amount,
            txn_id: payload.referenceCode ?? externalId,
            gateway,
          }),
        ],
      );
    });

    // ── Step 8: Trigger async (non-blocking) ─────────────────────────────────
    // Reload order để lấy data mới nhất
    const paidOrder = await this.ordersRepo.findOne({
      where: { id: order.id },
    });
    if (paidOrder) {
      // licenseKey sẽ có nếu transaction thành công
      (paidOrder as any)._issuedLicenseKey = licenseKey;
      void this.mailerService.sendKeyEmail(paidOrder).catch((err) =>
        this.logger.error('[Sepay] mailerService.sendKeyEmail error:', err),
      );
      void this.notificationsService.notifyAdminOrderPaid(paidOrder).catch((err: unknown) =>
        this.logger.error('[Sepay] notifyAdminOrderPaid error:', err),
      );
    }

    // ── Step 9: Return 200 OK ─────────────────────────────────────────────────
    const maskedKey = licenseKey
      ? `${licenseKey.substring(0, 8)}...`
      : 'issued';

    this.logger.log(
      `[Sepay] Order ${order.id} paid OK — license=${maskedKey} token=${token}`,
    );

    return {
      status: 'ok',
      message: 'matched',
      matched: true,
      license_key: maskedKey,
    };
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private verifyApiKey(authHeader: string | undefined): void {
    const expected = this.config.get<string>('SEPAY_API_KEY');
    if (!expected) {
      // Nếu env chưa set, skip verify (dev mode) nhưng log warning
      this.logger.warn('[Sepay] SEPAY_API_KEY not configured — skipping auth verify');
      return;
    }
    const token = authHeader?.replace(/^Apikey\s+/i, '').trim();
    if (!token || token !== expected) {
      throw new UnauthorizedException('Invalid Sepay API key');
    }
  }

  private async markTxnProcessed(
    bankTxnId: string,
    matchedOrderId: string | null,
    matchedToken: string | null,
  ): Promise<void> {
    try {
      await this.dataSource.query(
        `UPDATE apipos_bank_transactions
         SET processed_at=now(), matched_order_id=$1, matched_token=$2
         WHERE id=$3`,
        [matchedOrderId, matchedToken, bankTxnId],
      );
    } catch (err) {
      this.logger.error('[Sepay] markTxnProcessed error:', err);
    }
  }

  private async writeAudit(
    entity: 'order' | 'key' | 'promo',
    entityId: string,
    action: string,
    payload: object,
  ): Promise<void> {
    try {
      await this.auditRepo.save(
        this.auditRepo.create({
          entity: entity as any,
          entityId,
          action: action as any,
          actor: 'system',
          payload,
        }),
      );
    } catch (err) {
      this.logger.error('[Sepay] writeAudit error:', err);
    }
  }

  private parseTransactionDate(dateStr: string): Date {
    // Sepay format: "2026-05-02 10:30:00" — parse thành Date
    const d = new Date(dateStr.replace(' ', 'T') + '+07:00');
    return isNaN(d.getTime()) ? new Date() : d;
  }
}
