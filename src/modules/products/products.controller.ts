import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { PaginatedResult } from '../../common/dto/pagination.dto.js';
import type { Product } from '../../database/entities/product.entity.js';
import { ProductQueryDto } from './dto/product.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('Public - Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar productos publicados' })
  findAll(@Query() query: ProductQueryDto): Promise<PaginatedResult<Product>> {
    return this.productsService.findPublicAll(query);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Obtener detalle de producto publicado por slug' })
  findBySlug(@Param('slug') slug: string): Promise<Product> {
    return this.productsService.findPublicBySlug(slug);
  }
}
