import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StoreSettings } from '../../database/entities/store-settings.entity.js';

export interface PublicStoreResponse {
  storeName: string;
  description: string | null;
  logoReference: string | null;
  publicEmail: string | null;
  whatsappNumber: string | null;
  whatsappDefaultMessage: string | null;
  siteTitle: string | null;
  siteDescription: string | null;
  siteUrl: string | null;
  defaultMetaTitle: string | null;
  defaultMetaDescription: string | null;
  defaultOgImage: string | null;
  robotsIndexingEnabled: boolean;
}

@Injectable()
export class StoreService {
  constructor(
    @InjectRepository(StoreSettings)
    private readonly storeSettingsRepository: Repository<StoreSettings>,
  ) {}

  async getPublicSettings(): Promise<PublicStoreResponse> {
    const settings = await this.storeSettingsRepository.findOne({
      where: {},
      order: { createdAt: 'ASC' },
    });

    if (!settings) {
      return {
        storeName: 'Catálogo Comercial',
        description: null,
        logoReference: null,
        publicEmail: null,
        whatsappNumber: null,
        whatsappDefaultMessage: null,
        siteTitle: 'Catálogo Comercial',
        siteDescription: null,
        siteUrl: null,
        defaultMetaTitle: null,
        defaultMetaDescription: null,
        defaultOgImage: null,
        robotsIndexingEnabled: false,
      };
    }

    return {
      storeName: settings.storeName,
      description: settings.description,
      logoReference: settings.logoReference,
      publicEmail: settings.publicEmail,
      whatsappNumber: settings.whatsappNumber,
      whatsappDefaultMessage: settings.whatsappDefaultMessage,
      siteTitle: settings.siteTitle,
      siteDescription: settings.siteDescription,
      siteUrl: settings.siteUrl,
      defaultMetaTitle: settings.defaultMetaTitle,
      defaultMetaDescription: settings.defaultMetaDescription,
      defaultOgImage: settings.defaultOgImage,
      robotsIndexingEnabled: settings.robotsIndexingEnabled,
    };
  }
}
