import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PosCustomerController } from './pos-customer.controller';
import { PosCustomerService } from './pos-customer.service';
import { ApiposPosCustomers } from '../entities/apipos-pos-customers.entity';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposPosCustomers, ApiposPosOrders]),
  ],
  controllers: [PosCustomerController],
  providers: [PosCustomerService],
  exports: [PosCustomerService],
})
export class PosCustomerModule {}
