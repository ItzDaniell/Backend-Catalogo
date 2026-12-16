import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { PaginatedResult } from '../../common/dto/pagination.dto.js';
import { Product, ProductStatus } from '../../database/entities/product.entity.js';
import type {
  CreateProductDto,
  ProductQueryDto,
  UpdateProductDto,
} from './dto/product.dto.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findPublicAll(
    query: ProductQueryDto,
  ): Promise<PaginatedResult<Product>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.images', 'images')
      .where('product.status = :status', { status: ProductStatus.PUBLISHED });

    if (query.brandId) {
      qb.andWhere('product.brandId = :brandId', { brandId: query.brandId });
    }
    if (query.categoryId) {
      qb.andWhere('product.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }
    if (query.search) {
      qb.andWhere(
        '(product.name ILIKE :search OR product.shortDescription ILIKE :search)',
        { search: `%${query.search.trim()}%` },
      );
    }

    qb.orderBy('product.isFeatured', 'DESC')
      .addOrderBy('product.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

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

  async findPublicBySlug(slug: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { slug, status: ProductStatus.PUBLISHED },
      relations: { brand: true, category: true, images: true },
    });
    if (!product) {
      throw new NotFoundException(`Producto "${slug}" no encontrado`);
    }
    return product;
  }

  async findAdminAll(
    query: ProductQueryDto,
    includeDeleted = false,
  ): Promise<PaginatedResult<Product>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category');

    if (includeDeleted) {
      qb.withDeleted();
    }
    if (query.status) {
      qb.andWhere('product.status = :status', { status: query.status });
    }
    if (query.brandId) {
      qb.andWhere('product.brandId = :brandId', { brandId: query.brandId });
    }
    if (query.categoryId) {
      qb.andWhere('product.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }
    if (query.search) {
      qb.andWhere('product.name ILIKE :search', {
        search: `%${query.search.trim()}%`,
      });
    }

    qb.orderBy('product.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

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

  async findOneOrFail(id: string, withDeleted = false): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: { brand: true, category: true, images: true },
      withDeleted,
    });
    if (!product) {
      throw new NotFoundException(`Producto con id ${id} no encontrado`);
    }
    return product;
  }

  async create(dto: CreateProductDto): Promise<Product> {
    const existing = await this.productRepository.findOne({
      where: { slug: dto.slug },
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException(`El slug "${dto.slug}" ya está en uso`);
    }
    const product = this.productRepository.create(dto);
    return this.productRepository.save(product);
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOneOrFail(id);
    if (dto.slug && dto.slug !== product.slug) {
      const existing = await this.productRepository.findOne({
        where: { slug: dto.slug },
        withDeleted: true,
      });
      if (existing) {
        throw new ConflictException(`El slug "${dto.slug}" ya está en uso`);
      }
    }
    Object.assign(product, dto);
    return this.productRepository.save(product);
  }

  async softDelete(id: string): Promise<void> {
    await this.findOneOrFail(id);
    await this.productRepository.softDelete(id);
  }

  async restore(id: string): Promise<Product> {
    const product = await this.findOneOrFail(id, true);
    if (!product.deletedAt) {
      return product;
    }
    await this.productRepository.restore(id);
    return this.findOneOrFail(id);
  }
}
