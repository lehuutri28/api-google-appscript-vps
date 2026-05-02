import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiposPosAudit } from '../../modules/orders/entities/apipos-pos-audit.entity';
import { AuditService } from './audit.service';

/**
 * Global module — inject AuditService vào bất kỳ module nào mà không cần re-import.
 */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([ApiposPosAudit])],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
