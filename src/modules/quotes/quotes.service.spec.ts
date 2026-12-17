import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { DataSource, Repository } from 'typeorm';
import {
  Product,
  ProductStatus,
} from '../../database/entities/product.entity.js';
import type { Quote } from '../../database/entities/quote.entity.js';

import { QuotesService } from './quotes.service.js';

describe('QuotesService', () => {
  const createMocks = () => {
    const productRepo = {
      find: vi.fn(),
    } as unknown as Repository<Product>;

    const savedQuote = {
      id: 'quote-1',
      referenceCode: 'COT-20261216-ABCD',
      status: 'NEW',
      createdAt: new Date(),
    };

    const dataSource = {
      transaction: vi.fn(
        async (
          cb: (manager: {
            getRepository: () => {
              create: (x: unknown) => unknown;
              save: (x: unknown) => Promise<unknown>;
            };
          }) => Promise<unknown>,
        ) =>
          cb({
            getRepository: () => ({
              create: (x: unknown) => x,
              save: vi.fn().mockResolvedValue(savedQuote),
            }),
          }),
      ),
    } as unknown as DataSource;

    return { productRepo, dataSource };
  };

  it('should throw BadRequestException when neither email nor phone is provided', async () => {
    const { productRepo, dataSource } = createMocks();
    const quoteRepo = {} as unknown as Repository<Quote>;
    const service = new QuotesService(productRepo, quoteRepo, dataSource);

    await expect(
      service.createPublicQuote({
        customerName: 'Juan Pérez',
        items: [{ productId: 'prod-1', quantity: 1 }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException when a product is not found or not published', async () => {
    const { productRepo, dataSource } = createMocks();
    vi.mocked(productRepo.find).mockResolvedValueOnce([]);

    const quoteRepo = {} as unknown as Repository<Quote>;
    const service = new QuotesService(productRepo, quoteRepo, dataSource);

    await expect(
      service.createPublicQuote({
        customerName: 'Juan Pérez',
        customerEmail: 'juan@empresa.pe',
        items: [{ productId: 'prod-missing', quantity: 2 }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should create a quote using product price snapshot from database', async () => {
    const { productRepo, dataSource } = createMocks();
    vi.mocked(productRepo.find).mockResolvedValueOnce([
      {
        id: 'prod-1',
        name: 'Taladro Bosch',
        price: '389.00',
        status: ProductStatus.PUBLISHED,
      } as Product,
    ]);

    const quoteRepo = {} as unknown as Repository<Quote>;
    const service = new QuotesService(productRepo, quoteRepo, dataSource);
    const result = await service.createPublicQuote({
      customerName: 'Juan Pérez',
      customerPhone: '+51999888777',
      items: [{ productId: 'prod-1', quantity: 3 }],
    });

    expect(result.referenceCode).toBe('COT-20261216-ABCD');
    expect(result.status).toBe('NEW');
  });
});
