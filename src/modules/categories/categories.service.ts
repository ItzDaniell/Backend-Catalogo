import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  PaginatedResult,
  PaginationQueryDto,
} from '../../common/dto/pagination.dto.js';
import { Category } from '../../database/entities/category.entity.js';
import type {
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async findPublicAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
  }

  async findAdminAll(
    query: PaginationQueryDto,
    includeDeleted = false,
  ): Promise<PaginatedResult<Category>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [data, total] = await this.categoryRepository.findAndCount({
      withDeleted: includeDeleted,
      order: { sortOrder: 'ASC', createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOneOrFail(id: string, withDeleted = false): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      withDeleted,
    });
    if (!category) {
      throw new NotFoundException(`Categoría con id ${id} no encontrada`);
    }
    return category;
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoryRepository.findOne({
      where: { slug: dto.slug },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException(`El slug "${dto.slug}" ya está en uso`);
    }
    const category = this.categoryRepository.create(dto);
    return this.categoryRepository.save(category);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOneOrFail(id);
    if (dto.slug && dto.slug !== category.slug) {
      const existing = await this.categoryRepository.findOne({
        where: { slug: dto.slug },
        withDeleted: true,
      });
      if (existing) {
        throw new ConflictException(`El slug "${dto.slug}" ya está en uso`);
      }
    }
    Object.assign(category, dto);
    return this.categoryRepository.save(category);
  }

  async softDelete(id: string): Promise<void> {
    await this.findOneOrFail(id);
    await this.categoryRepository.softDelete(id);
  }

  async restore(id: string): Promise<Category> {
    const category = await this.findOneOrFail(id, true);
    if (!category.deletedAt) {
      return category;
    }
    await this.categoryRepository.restore(id);
    return this.findOneOrFail(id);
  }
}
