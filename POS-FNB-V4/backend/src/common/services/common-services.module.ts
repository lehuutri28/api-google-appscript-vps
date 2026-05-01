import { Global, Module } from '@nestjs/common';
import { NonceService } from './nonce.service';

/**
 * Module global cung cấp các service dùng chung (NonceService, v.v.).
 * @Global() để không cần import lại ở từng module.
 */
@Global()
@Module({
  providers: [NonceService],
  exports: [NonceService],
})
export class CommonServicesModule {}
