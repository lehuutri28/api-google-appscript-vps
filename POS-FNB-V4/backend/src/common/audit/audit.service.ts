import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiposPosAudit, AuditAction, AuditEntity } from '../../modules/orders/entities/apipos-pos-audit.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(ApiposPosAudit)
    private readonly auditRepo: Repository<ApiposPosAudit>,
  ) {}

  /**
   * Ghi 1 row audit. Fire-and-forget — không throw nếu lỗi để tránh phá flow chính.
   */
  async log(
    entity: AuditEntity,
    entityId: string,
    action: AuditAction,
    payload?: object | null,
    actor?: string | null,
  ): Promise<void> {
    try {
      const row = this.auditRepo.create({
        entity,
        entityId,
        action,
        actor: actor ?? 'system',
        payload: payload ?? null,
      });
      await this.auditRepo.save(row);
    } catch (err) {
      // Log nhưng không rethrow — audit failure KHÔNG được phá business flow
      console.error('[AuditService] Failed to write audit log:', err);
    }
  }
}
