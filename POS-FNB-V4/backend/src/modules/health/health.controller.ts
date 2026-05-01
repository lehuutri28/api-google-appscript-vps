import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
  ) {}

  /**
   * Health check endpoint — không cần auth.
   * Kiểm tra: DB connection + basic app status.
   * Redis health sẽ thêm Sprint 2 khi tích hợp ioredis provider.
   */
  @Public()
  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Health check (DB + app status)' })
  check() {
    return this.health.check([() => this.db.pingCheck('database')]);
  }
}
