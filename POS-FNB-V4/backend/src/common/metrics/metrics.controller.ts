import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import * as client from 'prom-client';

// ---- Init Prometheus registry một lần duy nhất ----
let initialized = false;

// Business counters — export để các module khác gọi .inc()
export const posOrdersTotal = new client.Counter({
  name: 'phache_pos_orders_total',
  help: 'Tổng số đơn hàng POS đã tạo',
  labelNames: ['branch'],
});

export const taxInvoicesTotal = new client.Counter({
  name: 'phache_tax_invoices_total',
  help: 'Tổng số phiếu thuế đã tính',
  labelNames: ['type'],
});

export const webhooksSentTotal = new client.Counter({
  name: 'phache_webhooks_sent_total',
  help: 'Tổng số webhook đã gửi',
  labelNames: ['event'],
});

export const webhooksFailedTotal = new client.Counter({
  name: 'phache_webhooks_failed_total',
  help: 'Tổng số webhook gửi thất bại',
  labelNames: ['event'],
});

function initMetrics(): void {
  if (initialized) return;
  initialized = true;

  // Thu thập default Node.js metrics: memory, CPU, event loop lag, etc.
  client.collectDefaultMetrics({
    prefix: 'nodejs_',
    labels: { app: 'phache-pos', env: process.env.NODE_ENV ?? 'development' },
    gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5],
  });
}

@Controller('metrics')
export class MetricsController {
  constructor() {
    initMetrics();
  }

  /**
   * GET /metrics
   * Prometheus scrape endpoint.
   * SECURITY: nginx chặn external access — chỉ localhost:3110/metrics.
   */
  @Get()
  async getMetrics(@Res() res: Response): Promise<void> {
    const metrics = await client.register.metrics();
    res.set('Content-Type', client.register.contentType);
    res.end(metrics);
  }
}
