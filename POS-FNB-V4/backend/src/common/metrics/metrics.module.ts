import { Module } from '@nestjs/common';
import { MetricsController } from './metrics.controller';

/**
 * MetricsModule — expose /metrics endpoint cho Prometheus
 *
 * Dùng prom-client để collect Node.js default metrics + custom business metrics.
 * Endpoint /metrics chỉ accessible từ localhost (nginx block external traffic).
 *
 * Custom metrics:
 *   - phache_pos_orders_total: counter số đơn POS
 *   - phache_tax_invoices_total: counter phiếu thuế
 *   - phache_webhooks_sent_total: counter webhook gửi
 *   - phache_webhooks_failed_total: counter webhook fail
 */
@Module({
  controllers: [MetricsController],
})
export class MetricsModule {}
