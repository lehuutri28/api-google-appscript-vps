import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Sprint 5 — Thêm bảng apipos_webhook_endpoints.
 * Không sửa bảng cũ, chỉ thêm mới.
 */
export class Sprint5WebhookEndpoints1778000000000 implements MigrationInterface {
    name = 'Sprint5WebhookEndpoints1778000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "apipos_webhook_endpoints" (
                "id"                     uuid NOT NULL DEFAULT uuid_generate_v4(),
                "url"                    character varying(500) NOT NULL,
                "secret"                 character varying(100) NOT NULL,
                "event_types"            jsonb NOT NULL DEFAULT '["*"]',
                "description"            character varying(200),
                "is_active"              boolean NOT NULL DEFAULT true,
                "last_success_at"        TIMESTAMP WITH TIME ZONE,
                "last_failure_at"        TIMESTAMP WITH TIME ZONE,
                "consecutive_failures"   integer NOT NULL DEFAULT 0,
                "created_at"             TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updated_at"             TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_apipos_webhook_endpoints" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS "idx_webhook_ep_active"
            ON "apipos_webhook_endpoints" ("is_active")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS "idx_webhook_ep_active"`);
        await queryRunner.query(`DROP TABLE IF EXISTS "apipos_webhook_endpoints"`);
    }
}
