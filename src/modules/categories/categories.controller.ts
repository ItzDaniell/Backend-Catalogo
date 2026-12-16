import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Category } from '../../database/entities/category.entity.js';
import { CategoriesService } from './categories.service.js';

@ApiTags('Public - Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar categorías activas' })
  findAll(): Promise<Category[]> {
    return this.categoriesService.findPublicAll();
  }
}
