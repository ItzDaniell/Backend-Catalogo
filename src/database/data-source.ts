import { DataSource } from 'typeorm';
import {
  AuditLog,
  Brand,
  Category,
  Product,
  ProductImage,
  Quote,
  QuoteItem,
  StoreSettings,
  User,
} from './entities/index.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  ...(process.env.DATABASE_URL
    ? { url: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5432),
        username: process.env.DB_USERNAME ?? 'postgres',
        password: process.env.DB_PASSWORD ?? 'postgres',
        database: process.env.DB_NAME ?? 'catalogo_comercial',
      }),
  entities: [
    User,
    Brand,
    Category,
    Product,
    ProductImage,
    Quote,
    QuoteItem,
    StoreSettings,
    AuditLog,
  ],
  migrations: ['dist/database/migrations/*.js'],
  synchronize: false,
  ssl:
    process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});
