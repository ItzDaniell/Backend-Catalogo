import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { Repository } from 'typeorm';
import type { Brand } from '../../database/entities/brand.entity.js';
import { BrandsService } from './brands.service.js';

describe('BrandsService', () => {
  const createMockRepo = () =>
    ({
      find: vi.fn(),
      findAndCount: vi.fn(),
      findOne: vi.fn(),
      create: vi.fn((dto) => dto),
      save: vi.fn((entity) => Promise.resolve(entity)),
      softDelete: vi.fn(),
      restore: vi.fn(),
    }) as unknown as Repository<Brand>;

  it('should throw ConflictException when creating a brand with an existing slug', async () => {
    const repo = createMockRepo();
    vi.mocked(repo.findOne).mockResolvedValueOnce({
      id: '1',
      slug: 'bosch',
    } as Brand);

    const service = new BrandsService(repo);
    await expect(
      service.create({ name: 'Bosch', slug: 'bosch' }),
    ).rejects.toThrow(ConflictException);
  });

  it('should soft-delete an existing brand', async () => {
    const repo = createMockRepo();
    vi.mocked(repo.findOne).mockResolvedValueOnce({
      id: 'brand-1',
      name: 'Bosch',
    } as Brand);

    const service = new BrandsService(repo);
    await service.softDelete('brand-1');

    expect(repo.softDelete).toHaveBeenCalledWith('brand-1');
  });

  it('should restore a soft-deleted brand', async () => {
    const repo = createMockRepo();
    const deletedBrand = {
      id: 'brand-1',
      name: 'Bosch',
      deletedAt: new Date(),
    } as Brand;
    const restoredBrand = {
      id: 'brand-1',
      name: 'Bosch',
      deletedAt: null,
    } as Brand;

    vi.mocked(repo.findOne)
      .mockResolvedValueOnce(deletedBrand)
      .mockResolvedValueOnce(restoredBrand);

    const service = new BrandsService(repo);
    const result = await service.restore('brand-1');

    expect(repo.restore).toHaveBeenCalledWith('brand-1');
    expect(result.deletedAt).toBeNull();
  });
});
