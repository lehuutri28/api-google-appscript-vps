import { Module } from '@nestjs/common';
import { PosEngineController } from './pos-engine.controller';

/**
 * M-18.0: POS Engine module — chứa logic CORE ẨN VPS (80% theo rule 80/20).
 * Apps Script khách chỉ POST data → backend compute → trả result.
 *
 * Endpoints:
 *  - POST /v1/pos/engine/auth/hash-password   → hash SHA-256 + salt
 *  - POST /v1/pos/engine/auth/verify-password → verify hash
 *  - POST /v1/pos/engine/promo/calc-discount  → tính discount theo loại/min/max
 *  - POST /v1/pos/engine/order/calc-total     → tổng tiền + thuế + giảm
 *  - POST /v1/pos/engine/cost/calc-recipe     → giá vốn từ công thức + giá NL
 */
@Module({
  controllers: [PosEngineController],
})
export class PosEngineModule {}
