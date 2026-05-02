/**
 * Seed 5 mã khuyến mãi demo cho Letri test flow Auto-PosKey.
 * KHÔNG chạy tự động — phải gọi thủ công sau khi deploy migration:
 *   pnpm ts-node src/database/seeds/2026-05-02-promo-codes-demo.seed.ts
 *
 * Idempotent: dùng ON CONFLICT DO NOTHING — chạy lại không bị lỗi duplicate.
 */
import { DataSource } from 'typeorm';
import { ApiposPromoCodes } from '../../modules/promo-codes/entities/apipos-promo-codes.entity';
import { AppDataSource } from '../data-source';

export async function seedPromoCodesDemo(dataSource: DataSource): Promise<void> {
  const repo = dataSource.getRepository(ApiposPromoCodes);

  const now = new Date();
  /** Mốc hết hạn: 30 ngày kể từ khi seed */
  const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const demos: Array<Partial<ApiposPromoCodes>> = [
    {
      code: 'WELCOME1M',
      grantType: 'free_1m',
      grantValue: null,
      maxUses: 20,
      usedCount: 0,
      perEmailLimit: 1,
      validFrom: now,
      validUntil: null,       // không hết hạn
      isActive: true,
      notes: 'Tặng 1 tháng cho khách mới — marketing landing page',
      createdBy: 'seed-script',
    },
    {
      code: 'WECHAVIP6M',
      grantType: 'free_6m',
      grantValue: null,
      maxUses: 10,
      usedCount: 0,
      perEmailLimit: 1,
      validFrom: now,
      validUntil: null,
      isActive: true,
      notes: 'Tặng 6 tháng cho đối tác VIP / influencer',
      createdBy: 'seed-script',
    },
    {
      code: 'LIFEVIP',
      grantType: 'free_lifetime',
      grantValue: null,
      maxUses: 5,
      usedCount: 0,
      perEmailLimit: 1,
      validFrom: now,
      validUntil: null,
      isActive: true,
      notes: 'Tặng lifetime — chỉ dùng cho beta tester thân thiết',
      createdBy: 'seed-script',
    },
    {
      code: 'GIAM20',
      grantType: 'percent',
      grantValue: 20,         // giảm 20%
      maxUses: null,          // unlimited
      usedCount: 0,
      perEmailLimit: 1,
      validFrom: now,
      validUntil: in30Days,   // hết hạn sau 30 ngày
      isActive: true,
      notes: 'Giảm 20% — campaign tháng 5/2026',
      createdBy: 'seed-script',
    },
    {
      code: 'GIAM100K',
      grantType: 'amount',
      grantValue: 100000,     // giảm 100,000 VND
      maxUses: 50,
      usedCount: 0,
      perEmailLimit: 1,
      validFrom: now,
      validUntil: null,
      isActive: true,
      notes: 'Giảm 100k — dùng cho quảng cáo Facebook',
      createdBy: 'seed-script',
    },
  ];

  for (const promo of demos) {
    // Idempotent: chỉ insert nếu code chưa tồn tại
    await repo
      .createQueryBuilder()
      .insert()
      .into(ApiposPromoCodes)
      .values(promo)
      .orIgnore() // ON CONFLICT DO NOTHING
      .execute();
  }

  console.log(`[SeedPromoCodesDemo] Inserted/skipped ${demos.length} demo promo codes.`);
  console.log('Codes: WELCOME1M, WECHAVIP6M, LIFEVIP, GIAM20, GIAM100K');
}

// ─── Standalone runner ───────────────────────────────────────────────────────
// Chạy trực tiếp: pnpm ts-node src/database/seeds/2026-05-02-promo-codes-demo.seed.ts
if (require.main === module) {
  void (async () => {
    try {
      console.log('[SeedPromoCodesDemo] Đang kết nối database...');
      await AppDataSource.initialize();
      console.log('[SeedPromoCodesDemo] Kết nối OK\n');

      await seedPromoCodesDemo(AppDataSource);

      console.log('\n[SeedPromoCodesDemo] Xong!');
      process.exit(0);
    } catch (err) {
      console.error('[SeedPromoCodesDemo] Lỗi:', err);
      process.exit(1);
    }
  })();
}
