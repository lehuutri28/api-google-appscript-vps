import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan } from 'typeorm';
import { createHmac, randomBytes } from 'crypto';
import { ApiposEvents, EventStatus } from './entities/apipos-events.entity';
import { ApiposWebhookEndpoints } from './entities/apipos-webhook-endpoints.entity';
import { CreateWebhookDto, TestWebhookDto } from './dto/webhook.dto';

// ─── Retry backoff — 30s / 2m / 5m / 15m / 30m ────────────────────────────
const RETRY_DELAYS_MS = [
  30 * 1000,
  2 * 60 * 1000,
  5 * 60 * 1000,
  15 * 60 * 1000,
  30 * 60 * 1000,
];
const MAX_RETRIES = 5;
const AUTO_DISABLE_FAILURES = 10; // auto disable endpoint sau N lần fail liên tiếp

/** Payload gửi đến webhook receiver */
interface WebhookPayload {
  event: string;
  timestamp: string;
  license_id: string | null;
  data: Record<string, unknown>;
  signature: string;
}

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @InjectRepository(ApiposEvents)
    private readonly eventsRepo: Repository<ApiposEvents>,
    @InjectRepository(ApiposWebhookEndpoints)
    private readonly endpointRepo: Repository<ApiposWebhookEndpoints>,
  ) {}

  // ──────────────────────────────────────────────────────────────────────────
  // Emit Event (ghi vào outbox)
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Ghi event vào outbox (apipos_events, status=PENDING).
   * Worker poll 30s sau sẽ pick up và gửi đến webhook endpoints.
   */
  async emit(
    type: string,
    payload: Record<string, unknown>,
    licenseId?: string | null,
  ): Promise<ApiposEvents> {
    const event = this.eventsRepo.create({
      type,
      payload,
      status: EventStatus.PENDING,
      licenseId: licenseId ?? null,
    });
    return this.eventsRepo.save(event);
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Webhook Endpoints CRUD
  // ──────────────────────────────────────────────────────────────────────────

  async createWebhook(dto: CreateWebhookDto): Promise<ApiposWebhookEndpoints & { plaintext_secret: string }> {
    const secret = randomBytes(32).toString('hex');

    const ep = this.endpointRepo.create({
      url: dto.url,
      secret,
      eventTypes: dto.event_types ?? ['*'],
      description: dto.description ?? null,
      isActive: true,
    });

    const saved = await this.endpointRepo.save(ep);

    // Trả về secret plaintext 1 lần — sau đó không xem lại được
    return { ...saved, plaintext_secret: secret };
  }

  async listWebhooks(): Promise<ApiposWebhookEndpoints[]> {
    return this.endpointRepo.find({ order: { createdAt: 'DESC' } });
  }

  async deleteWebhook(id: string): Promise<void> {
    const ep = await this.endpointRepo.findOne({ where: { id } });
    if (!ep) throw new NotFoundException(`Webhook ${id} không tồn tại`);
    await this.endpointRepo.remove(ep);
  }

  /**
   * Test fire 1 event mock đến endpoint.
   * Không ghi vào outbox, gửi trực tiếp.
   */
  async testWebhook(id: string, dto: TestWebhookDto): Promise<{
    status: number;
    ok: boolean;
    ms: number;
  }> {
    const ep = await this.endpointRepo.findOne({ where: { id } });
    if (!ep) throw new NotFoundException(`Webhook ${id} không tồn tại`);

    const eventType = dto.event_type ?? 'order.created';
    const mockData: Record<string, unknown> = {
      id: 'mock-order-id',
      ma_don: 'ORD-TEST-0001',
      tong_thanh_toan: 85000,
    };

    const start = Date.now();
    const result = await this.sendToEndpoint(ep, eventType, mockData, null);
    return { ...result, ms: Date.now() - start };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Worker — Poll và gửi events
  // ──────────────────────────────────────────────────────────────────────────

  /**
   * Cron 30 giây poll events PENDING và FAILED (cần retry).
   * Retry theo exponential backoff.
   */
  async processOutbox(): Promise<void> {
    const now = new Date();

    // Lấy PENDING events
    const pendingEvents = await this.eventsRepo.find({
      where: { status: EventStatus.PENDING },
      order: { createdAt: 'ASC' },
      take: 50, // batch 50 để không block quá lâu
    });

    // Lấy FAILED events cần retry (kiểm tra backoff window)
    const failedEvents = await this.eventsRepo
      .createQueryBuilder('e')
      .where('e.status = :st', { st: EventStatus.FAILED })
      .andWhere('e.retry_count < :max', { max: MAX_RETRIES })
      .orderBy('e.created_at', 'ASC')
      .take(20)
      .getMany();

    const toProcess = [...pendingEvents];

    // Lọc failed events đã đủ thời gian chờ retry
    for (const ev of failedEvents) {
      const delayMs = RETRY_DELAYS_MS[ev.retryCount - 1] ?? RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1];
      const nextRetryAt = new Date(ev.createdAt.getTime() + delayMs * ev.retryCount);
      if (now >= nextRetryAt) toProcess.push(ev);
    }

    if (toProcess.length === 0) return;

    // Lấy endpoints active
    const endpoints = await this.endpointRepo.find({ where: { isActive: true } });
    if (endpoints.length === 0) {
      // Không có endpoint → skip tất cả event
      await this.eventsRepo.update(
        { id: In(toProcess.map((e) => e.id)) },
        { status: EventStatus.SKIPPED, processedAt: new Date() },
      );
      return;
    }

    for (const event of toProcess) {
      // Đánh dấu đang xử lý để tránh double-process
      await this.eventsRepo.update({ id: event.id }, { status: EventStatus.PROCESSING });

      const matchingEndpoints = endpoints.filter(
        (ep) =>
          ep.eventTypes.includes('*') || ep.eventTypes.includes(event.type),
      );

      if (matchingEndpoints.length === 0) {
        await this.eventsRepo.update(
          { id: event.id },
          { status: EventStatus.SKIPPED, processedAt: new Date() },
        );
        continue;
      }

      // Gửi đến tất cả matching endpoints — tất cả phải thành công
      let allSuccess = true;
      let lastError = '';

      for (const ep of matchingEndpoints) {
        const result = await this.sendToEndpoint(ep, event.type, event.payload, event.licenseId);
        if (!result.ok) {
          allSuccess = false;
          lastError = `HTTP ${result.status} from ${ep.url}`;
          // Tăng consecutive_failures
          await this.endpointRepo.increment({ id: ep.id }, 'consecutiveFailures', 1);

          // Auto disable nếu fail quá nhiều lần
          const updated = await this.endpointRepo.findOne({ where: { id: ep.id } });
          if (updated && updated.consecutiveFailures >= AUTO_DISABLE_FAILURES) {
            await this.endpointRepo.update({ id: ep.id }, { isActive: false });
            this.logger.warn(`Webhook ${ep.url} auto-disabled sau ${AUTO_DISABLE_FAILURES} lần fail liên tiếp`);
          }
        } else {
          // Reset consecutive failures
          await this.endpointRepo.update(
            { id: ep.id },
            { consecutiveFailures: 0, lastSuccessAt: new Date() },
          );
        }
      }

      if (allSuccess) {
        await this.eventsRepo.update(
          { id: event.id },
          { status: EventStatus.DONE, processedAt: new Date() },
        );
      } else {
        const newRetryCount = (event.retryCount ?? 0) + 1;
        const isDead = newRetryCount >= MAX_RETRIES;

        await this.eventsRepo.update(
          { id: event.id },
          {
            status: isDead ? EventStatus.FAILED : EventStatus.FAILED,
            retryCount: newRetryCount,
            errorMessage: lastError,
            processedAt: isDead ? new Date() : undefined,
          },
        );

        if (isDead) {
          this.logger.error(`Event ${event.id} (${event.type}) dead after ${MAX_RETRIES} retries: ${lastError}`);
        }
      }
    }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Private — HTTP send
  // ──────────────────────────────────────────────────────────────────────────

  private async sendToEndpoint(
    ep: ApiposWebhookEndpoints,
    eventType: string,
    data: Record<string, unknown>,
    licenseId: string | null,
  ): Promise<{ status: number; ok: boolean }> {
    const body: Omit<WebhookPayload, 'signature'> = {
      event: eventType,
      timestamp: new Date().toISOString(),
      license_id: licenseId,
      data,
    };

    const bodyStr = JSON.stringify(body);
    const signature = createHmac('sha256', ep.secret).update(bodyStr).digest('hex');
    const fullPayload: WebhookPayload = { ...body, signature };

    try {
      const resp = await fetch(ep.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
        },
        body: JSON.stringify(fullPayload),
        signal: AbortSignal.timeout(10_000), // 10s timeout
      });

      if (!resp.ok) {
        this.logger.warn(`Webhook ${ep.url} responded ${resp.status} for event ${eventType}`);
        await this.endpointRepo.update({ id: ep.id }, { lastFailureAt: new Date() });
      }

      return { status: resp.status, ok: resp.ok };
    } catch (err) {
      this.logger.error(`Webhook ${ep.url} failed: ${(err as Error).message}`);
      await this.endpointRepo.update({ id: ep.id }, { lastFailureAt: new Date() });
      return { status: 0, ok: false };
    }
  }
}
