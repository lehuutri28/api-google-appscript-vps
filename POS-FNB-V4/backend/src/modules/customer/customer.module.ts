import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiposCustomers } from './entities/apipos-customers.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ApiposCustomers])],
  exports: [TypeOrmModule],
})
export class CustomerModule {}
