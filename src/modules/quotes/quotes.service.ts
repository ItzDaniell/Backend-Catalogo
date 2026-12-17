import { randomBytes } from 'node:crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import {
  Product,
  ProductStatus,
} from '../../database/entities/product.entity.js';
import { QuoteItem } from '../../database/entities/quote-item.entity.js';
import { Quote, QuoteStatus } from '../../database/entities/quote.entity.js';
import type { CreateQuoteDto } from './dto/create-quote.dto.js';

export interface CreateQuoteResponse {
  id: string;
  referenceCode: string;
  status: QuoteStatus;
  createdAt: Date;
}

@Injectable()
export class QuotesService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Quote)
    private readonly quoteRepository: Repository<Quote>,
    private readonly dataSource: DataSource,
  ) {}

  async createPublicQuote(
    dto: CreateQuoteDto,
    userId?: string,
  ): Promise<CreateQuoteResponse> {
    const email = dto.customerEmail?.trim() || null;
    const phone = dto.customerPhone?.trim() || null;

    if (!email && !phone) {
      throw new BadRequestException(
        'Debe proporcionar al menos un medio de contacto: correo electrónico o teléfono.',
      );
    }

    const productIds = [...new Set(dto.items.map((item) => item.productId))];
    const products = await this.productRepository.find({
      where: {
        id: In(productIds),
        status: ProductStatus.PUBLISHED,
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    for (const productId of productIds) {
      if (!productMap.has(productId)) {
        throw new BadRequestException(
          `El producto ${productId} no existe o no está publicado.`,
        );
      }
    }

    const referenceCode = this.generateReferenceCode();

    const savedQuote = await this.dataSource.transaction(async (manager) => {
      const quoteRepo = manager.getRepository(Quote);
      const itemRepo = manager.getRepository(QuoteItem);

      const quote = quoteRepo.create({
        referenceCode,
        userId: userId ?? null,
        customerName: dto.customerName.trim(),
        customerEmail: email,
        customerPhone: phone,
        notes: dto.notes?.trim() || null,
        status: QuoteStatus.NEW,
      });

      const persistedQuote = await quoteRepo.save(quote);

      const quoteItems = dto.items.map((item) => {
        const product = productMap.get(item.productId)!;
        return itemRepo.create({
          quoteId: persistedQuote.id,
          productId: product.id,
          productNameSnapshot: product.name,
          unitPriceSnapshot: product.price,
          quantity: item.quantity,
        });
      });

      await itemRepo.save(quoteItems);
      return persistedQuote;
    });

    return {
      id: savedQuote.id,
      referenceCode: savedQuote.referenceCode,
      status: savedQuote.status,
      createdAt: savedQuote.createdAt,
    };
  }

  async findMyQuotes(userId: string): Promise<Quote[]> {
    return this.quoteRepository.find({
      where: { userId },
      relations: { items: true },
      order: { createdAt: 'DESC' },
    });
  }

  private generateReferenceCode(): string {
    const now = new Date();
    const datePart = now.toISOString().slice(0, 10).replaceAll('-', '');
    const randomPart = randomBytes(2).toString('hex').toUpperCase();
    return `COT-${datePart}-${randomPart}`;
  }
}
