import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

// Load .env trước khi DataSource khởi tạo (dùng cho CLI migration)
config({ path: join(__dirname, '../../.env') });

/**
 * TypeORM DataSource dành cho CLI migration.
 * Không dùng trong app runtime — app dùng TypeOrmModule.forRootAsync() trong app.module.ts.
 *
 * Cách dùng:
 *   pnpm migration:generate -- src/database/migrations/TenMigration
 *   pnpm migration:run
 *   pnpm migration:revert
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env['DB_HOST'] ?? 'localhost',
  port: parseInt(process.env['DB_PORT'] ?? '5432', 10),
  database: process.env['DB_NAME'] ?? 'phache_pos_db',
  username: process.env['DB_USER'],
  password: process.env['DB_PASS'],
  synchronize: false,
  logging: true,
  entities: [join(__dirname, '../modules/**/*.entity{.ts,.js}')],
  migrations: [join(__dirname, 'migrations/*{.ts,.js}')],
  migrationsTableName: 'apipos_migrations',
});
