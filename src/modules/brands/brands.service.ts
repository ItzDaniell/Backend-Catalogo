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
import { Brand } from '../../database/entities/brand.entity.js';
import type { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto.js';

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
  ) {}

  async findPublicAll(): Promise<Brand[]> {
    return this.brandRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findAdminAll(
    query: PaginationQueryDto,
    includeDeleted = false,
  ): Promise<PaginatedResult<Brand>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [data, total] = await this.brandRepository.findAndCount({
      withDeleted: includeDeleted,
      order: { createdAt: 'DESC' },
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

  async findOneOrFail(id: string, withDeleted = false): Promise<Brand> {
    const brand = await this.brandRepository.findOne({
      where: { id },
      withDeleted,
    });
    if (!brand) {
      throw new NotFoundException(`Marca con id ${id} no encontrada`);
    }
    return brand;
  }

  async create(dto: CreateBrandDto): Promise<Brand> {
    const existing = await this.brandRepository.findOne({
      where: { slug: dto.slug },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException(`El slug "${dto.slug}" ya está en uso`);
    }
    const brand = this.brandRepository.create(dto);
    return this.brandRepository.save(brand);
  }

  async update(id: string, dto: UpdateBrandDto): Promise<Brand> {
    const brand = await this.findOneOrFail(id);
    if (dto.slug && dto.slug !== brand.slug) {
      const existing = await this.brandRepository.findOne({
        where: { slug: dto.slug },
        withDeleted: true,
      });
      if (existing) {
        throw new ConflictException(`El slug "${dto.slug}" ya está en uso`);
      }
    }
    Object.assign(brand, dto);
    return this.brandRepository.save(brand);
  }

  async softDelete(id: string): Promise<void> {
    await this.findOneOrFail(id);
    await this.brandRepository.softDelete(id);
  }

  async restore(id: string): Promise<Brand> {
    const brand = await this.findOneOrFail(id, true);
    if (!brand.deletedAt) {
      return brand;
    }
    await this.brandRepository.restore(id);
    return this.findOneOrFail(id);
  }
}
