import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Brand } from '../../database/entities/brand.entity.js';
import { BrandsService } from './brands.service.js';

@ApiTags('Public - Brands')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar marcas activas' })
  findAll(): Promise<Brand[]> {
    return this.brandsService.findPublicAll();
  }
}
