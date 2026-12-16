import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { QuoteItem } from './quote-item.entity.js';

export enum QuoteStatus {
  NEW = 'NEW',
  IN_REVIEW = 'IN_REVIEW',
  CONTACTED = 'CONTACTED',
  CLOSED = 'CLOSED',
  REJECTED = 'REJECTED',
}

@Entity('quotes')
export class Quote {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ name: 'reference_code', type: 'varchar', length: 50, unique: true })
  referenceCode!: string;

  @Column({ name: 'customer_name', type: 'varchar', length: 150 })
  customerName!: string;

  @Column({
    name: 'customer_email',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  customerEmail!: string | null;

  @Column({
    name: 'customer_phone',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  customerPhone!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Index()
  @Column({
    type: 'enum',
    enum: QuoteStatus,
    default: QuoteStatus.NEW,
  })
  status!: QuoteStatus;

  @OneToMany('QuoteItem', 'quote', { cascade: ['insert'] })
  items!: QuoteItem[];

  @Index()
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
