import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { StoreService, type PublicStoreResponse } from './store.service.js';

@ApiTags('Public - Store')
@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener configuración pública de la tienda y SEO' })
  getPublicSettings(): Promise<PublicStoreResponse> {
    return this.storeService.getPublicSettings();
  }
}
