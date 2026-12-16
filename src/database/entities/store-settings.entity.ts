import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('store_settings')
export class StoreSettings {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'store_name', type: 'varchar', length: 180 })
  storeName!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({
    name: 'logo_reference',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  logoReference!: string | null;

  @Column({ name: 'public_email', type: 'varchar', length: 255, nullable: true })
  publicEmail!: string | null;

  @Column({
    name: 'whatsapp_number',
    type: 'varchar',
    length: 30,
    nullable: true,
  })
  whatsappNumber!: string | null;

  @Column({ name: 'whatsapp_default_message', type: 'text', nullable: true })
  whatsappDefaultMessage!: string | null;

  @Column({ name: 'site_title', type: 'varchar', length: 255, nullable: true })
  siteTitle!: string | null;

  @Column({ name: 'site_description', type: 'text', nullable: true })
  siteDescription!: string | null;

  @Column({ name: 'site_url', type: 'varchar', length: 500, nullable: true })
  siteUrl!: string | null;

  @Column({
    name: 'default_meta_title',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  defaultMetaTitle!: string | null;

  @Column({ name: 'default_meta_description', type: 'text', nullable: true })
  defaultMetaDescription!: string | null;

  @Column({
    name: 'default_og_image',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  defaultOgImage!: string | null;

  @Column({ name: 'robots_indexing_enabled', type: 'boolean', default: false })
  robotsIndexingEnabled!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
