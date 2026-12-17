import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CreateQuoteDto } from './dto/create-quote.dto.js';
import {
  QuotesService,
  type CreateQuoteResponse,
} from './quotes.service.js';

@ApiTags('Public - Quotes')
@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Enviar solicitud de cotización' })
  create(@Body() dto: CreateQuoteDto): Promise<CreateQuoteResponse> {
    return this.quotesService.createPublicQuote(dto);
  }
}
