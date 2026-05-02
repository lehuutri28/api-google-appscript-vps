/**
 * auto-poskey.e2e-spec.ts — E2E smoke tests for auto-poskey flow
 * Batch 5 — 2026-05-02
 *
 * SKIP nếu DB_HOST không set (CI unit-test mode).
 * Requires: PG database running + migrations applied.
 *
 * Flow tested:
 * 1. POST /v1/public/orders → 201 + order_token
 * 2. POST /v1/public/orders/:token/promo → final_amount giảm
 * 3. GET  /v1/public/orders/:token/qr → VietQR URL
 * 4. POST /v1/bank-webhooks/sepay → paid + license issued
 * 5. GET  /v1/public/orders/:token/status → paid + pos_key
 *
 * Free promo flow:
 * 1. POST order plan=trial
 * 2. Apply WELCOME1M → final_amount=0 → license issued ngay
 * 3. GET status → paid
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';

// ─── Skip guard ───────────────────────────────────────────────────────────────

const DB_HOST = process.env.DB_HOST;
const SKIP_E2E = !DB_HOST;

if (SKIP_E2E) {
  console.warn('[E2E] Skipped — DB_HOST not set (CI unit-test mode)');
}

// ─── Conditional describe ─────────────────────────────────────────────────────

const describeE2E = SKIP_E2E ? describe.skip : describe;

// ─── Suite ────────────────────────────────────────────────────────────────────

describeE2E('Auto PosKey E2E Flow', () => {
  let app: INestApplication;
  let orderToken: string;
  let freeOrderToken: string;

  // Dynamic import AppModule only when DB is available to avoid
  // breaking unit test runs that don't have postgres.
  beforeAll(async () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { AppModule } = require('../../src/app.module');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    app.setGlobalPrefix('v1');
    await app.init();

    // Seed promo codes for test
    // Uses direct DB via TypeORM DataSource
    const { DataSource } = await import('typeorm');
    const dataSource = app.get(DataSource);

    // Insert test promo codes (ON CONFLICT DO NOTHING để idempotent)
    await dataSource.query(`
      INSERT INTO apipos_promo_codes
        (code, grant_type, grant_value, max_uses, used_count, per_email_limit, valid_from, is_active)
      VALUES
        ('GIAM20', 'percent', 20, NULL, 0, 99, now() - interval '1 day', true),
        ('WELCOME1M', 'free_1m', NULL, NULL, 0, 99, now() - interval '1 day', true)
      ON CONFLICT (code) DO NOTHING
    `);
  });

  afterAll(async () => {
    await app.close();
  });

  // ─── Standard paid flow ───────────────────────────────────────────────────

  describe('Standard paid flow (6m plan)', () => {
    it('Step 1: POST /v1/public/orders → 201 + order_token', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/public/orders')
        .send({
          email: `e2e-${Date.now()}@test.vn`,
          phone: '0909000001',
          shop_name: 'E2E Test Shop',
          plan_code: '6m',
        })
        .expect(201);

      expect(res.body).toHaveProperty('order_token');
      expect(res.body.order_token).toMatch(/^[A-Z0-9]{8}$/);
      expect(res.body.status).toBe('pending');
      expect(Number(res.body.base_amount)).toBe(250000);

      orderToken = res.body.order_token;
    });

    it('Step 2: POST /v1/public/orders/:token/promo → final_amount = 200000 (GIAM20)', async () => {
      const res = await request(app.getHttpServer())
        .post(`/v1/public/orders/${orderToken}/promo`)
        .send({ code: 'GIAM20' })
        .expect(200);

      expect(Number(res.body.final_amount)).toBe(200000);
      expect(Number(res.body.promo_discount)).toBe(50000);
      expect(res.body.promo_grant).toBe('percent');
      expect(res.body.status).toBe('pending');
    });

    it('Step 3: GET /v1/public/orders/:token/qr → VietQR URL', async () => {
      const res = await request(app.getHttpServer())
        .get(`/v1/public/orders/${orderToken}/qr`)
        .expect(200);

      expect(res.body.qr_url).toMatch(/^https:\/\/img\.vietqr\.io\/image\//);
      expect(res.body.content).toContain(orderToken);
      expect(Number(res.body.amount)).toBe(200000); // sau giảm giá
    });

    it('Step 4: POST /v1/bank-webhooks/sepay → status=ok + matched', async () => {
      const sepayKey = process.env.SEPAY_API_KEY ?? 'test-sepay-key';

      const res = await request(app.getHttpServer())
        .post('/v1/bank-webhooks/sepay')
        .set('Authorization', `Apikey ${sepayKey}`)
        .send({
          id: Math.floor(Math.random() * 1000000),
          gateway: 'VPB',
          transactionDate: new Date().toISOString().replace('T', ' ').slice(0, 19),
          accountNumber: process.env.BANK_ACCOUNT_NUMBER ?? '1152189999',
          amount: 200000,
          content: `WECHA ${orderToken}`,
          transferType: 'in',
          referenceCode: `FT26E2E${Date.now()}`,
        })
        .expect(200);

      expect(res.body.status).toBe('ok');
      expect(res.body.matched).toBe(true);
    });

    it('Step 5: GET /v1/public/orders/:token/status → paid + pos_key', async () => {
      // Wait briefly for async ops to settle
      await new Promise((resolve) => setTimeout(resolve, 500));

      const res = await request(app.getHttpServer())
        .get(`/v1/public/orders/${orderToken}/status`)
        .expect(200);

      expect(res.body.status).toBe('paid');
      expect(res.body.pos_key).toMatch(/^WECHA-/);
    });
  });

  // ─── Free promo flow ──────────────────────────────────────────────────────

  describe('Free promo flow (trial + WELCOME1M)', () => {
    it('Step 1: POST /v1/public/orders → plan=trial, base_amount=0', async () => {
      const res = await request(app.getHttpServer())
        .post('/v1/public/orders')
        .send({
          email: `e2e-free-${Date.now()}@test.vn`,
          phone: '0909000002',
          shop_name: 'E2E Free Shop',
          plan_code: 'trial',
        })
        .expect(201);

      expect(Number(res.body.base_amount)).toBe(0);
      freeOrderToken = res.body.order_token;
    });

    it('Step 2: Apply WELCOME1M → final_amount=0 + license issued ngay', async () => {
      const res = await request(app.getHttpServer())
        .post(`/v1/public/orders/${freeOrderToken}/promo`)
        .send({ code: 'WELCOME1M' })
        .expect(200);

      expect(Number(res.body.final_amount)).toBe(0);
      expect(res.body.promo_grant).toBe('free_1m');
      // Nếu promo free → order phải được paid ngay
      expect(res.body.status).toBe('paid');
    });

    it('Step 3: GET status → paid + pos_key', async () => {
      await new Promise((resolve) => setTimeout(resolve, 300));

      const res = await request(app.getHttpServer())
        .get(`/v1/public/orders/${freeOrderToken}/status`)
        .expect(200);

      expect(res.body.status).toBe('paid');
      expect(res.body.pos_key).toMatch(/^WECHA-/);
    });
  });
});
