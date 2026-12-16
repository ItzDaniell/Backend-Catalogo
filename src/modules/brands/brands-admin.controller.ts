import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  PaginationQueryDto,
  type PaginatedResult,
} from '../../common/dto/pagination.dto.js';
import type { Brand } from '../../database/entities/brand.entity.js';
import { UserRole } from '../../database/entities/user.entity.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { BrandsService } from './brands.service.js';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto.js';

@ApiTags('Admin - Brands')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN)
@Controller('admin/brands')
export class BrandsAdminController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar marcas (administración)' })
  findAll(
    @Query() query: PaginationQueryDto,
    @Query('includeDeleted') includeDeleted?: string,
  ): Promise<PaginatedResult<Brand>> {
    return this.brandsService.findAdminAll(query, includeDeleted === 'true');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener marca por ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Brand> {
    return this.brandsService.findOneOrFail(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear marca' })
  create(@Body() dto: CreateBrandDto): Promise<Brand> {
    return this.brandsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar marca' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBrandDto,
  ): Promise<Brand> {
    return this.brandsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar lógicamente una marca' })
  softDelete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.brandsService.softDelete(id);
  }

  @Patch(':id/restore')
  @ApiOperation({ summary: 'Restaurar marca eliminada lógicamente' })
  restore(@Param('id', ParseUUIDPipe) id: string): Promise<Brand> {
    return this.brandsService.restore(id);
  }
}
