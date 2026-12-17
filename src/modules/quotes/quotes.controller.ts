import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Quote } from '../../database/entities/quote.entity.js';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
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
  create(
    @Body() dto: CreateQuoteDto,
    @Req() req: { user?: AuthenticatedUser },
  ): Promise<CreateQuoteResponse> {
    return this.quotesService.createPublicQuote(dto, req.user?.userId);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar cotizaciones del cliente autenticado' })
  findMyQuotes(@CurrentUser() user: AuthenticatedUser): Promise<Quote[]> {
    return this.quotesService.findMyQuotes(user.userId);
  }
}
