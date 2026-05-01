import { AppDataSource } from '../data-source';
import { seedIndustryGroups } from './industry-groups.seed';
import { seedTaxConfig } from './tax-config.seed';
import { seedTaxThresholds } from './tax-thresholds.seed';
import { seedFinanceCategories } from './finance-categories.seed';
import { seedFinanceWallets } from './finance-wallets.seed';
import { seedPermissions } from './permissions.seed';

/**
 * Runner seed cho tất cả dữ liệu mặc định.
 * Chạy: pnpm seed
 * Idempotent — chạy nhiều lần không bị lỗi duplicate.
 */
async function runSeeds(): Promise<void> {
  console.log('[Seed] Đang kết nối database...');
  await AppDataSource.initialize();
  console.log('[Seed] Kết nối OK\n');

  try {
    console.log('[Seed] 1/5 — Nhóm ngành TT 40');
    await seedIndustryGroups(AppDataSource);

    console.log('[Seed] 2/5 — Tax config NĐ 141');
    await seedTaxConfig(AppDataSource);

    console.log('[Seed] 3/5 — Mốc cảnh báo thuế');
    await seedTaxThresholds(AppDataSource);

    console.log('[Seed] 4/5 — Danh mục thu/chi');
    await seedFinanceCategories(AppDataSource);

    console.log('[Seed] 5/5 — Ví mặc định');
    await seedFinanceWallets(AppDataSource);

    await seedPermissions();

    console.log('\n[Seed] Hoàn thành tất cả seeds!');
  } catch (err) {
    console.error('[Seed] LỖI:', err);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
  }
}

void runSeeds();
