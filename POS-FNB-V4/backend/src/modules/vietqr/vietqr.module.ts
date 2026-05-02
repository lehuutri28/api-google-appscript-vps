import { Module } from '@nestjs/common';
import { VietqrService } from './vietqr.service';

@Module({
  providers: [VietqrService],
  exports: [VietqrService],
})
export class VietqrModule {}
