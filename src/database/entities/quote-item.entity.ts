import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Product } from './product.entity.js';
import type { Quote } from './quote.entity.js';

@Entity('quote_items')
export class QuoteItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'quote_id', type: 'uuid' })
  quoteId!: string;

  @ManyToOne('Quote', 'items', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'quote_id' })
  quote!: Quote;

  @Index()
  @Column({ name: 'product_id', type: 'uuid' })
  productId!: string;

  @ManyToOne('Product', { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @Column({ name: 'product_name_snapshot', type: 'varchar', length: 220 })
  productNameSnapshot!: string;

  @Column({
    name: 'unit_price_snapshot',
    type: 'numeric',
    precision: 12,
    scale: 2,
  })
  unitPriceSnapshot!: string;

  @Column({ type: 'int' })
  quantity!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
