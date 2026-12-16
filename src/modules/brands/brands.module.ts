import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Brand } from '../../database/entities/brand.entity.js';
import { AuthModule } from '../auth/auth.module.js';
import { BrandsAdminController } from './brands-admin.controller.js';
import { BrandsController } from './brands.controller.js';
import { BrandsService } from './brands.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Brand]), AuthModule],
  controllers: [BrandsController, BrandsAdminController],
  providers: [BrandsService],
  exports: [BrandsService],
})
export class BrandsModule {}
