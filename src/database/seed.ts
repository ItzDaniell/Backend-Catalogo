import { AppDataSource } from './data-source.js';
import {
  Brand,
  Category,
  Product,
  ProductStatus,
  StoreSettings,
} from './entities/index.js';

async function seed() {
  await AppDataSource.initialize();

  const storeRepo = AppDataSource.getRepository(StoreSettings);
  const brandRepo = AppDataSource.getRepository(Brand);
  const categoryRepo = AppDataSource.getRepository(Category);
  const productRepo = AppDataSource.getRepository(Product);

  const existingStore = await storeRepo.findOne({ where: {} });
  if (!existingStore) {
    await storeRepo.save(
      storeRepo.create({
        storeName: 'Catálogo Comercial Perú',
        description:
          'Soluciones y equipamiento comercial con atención personalizada por cotización.',
        publicEmail: 'ventas@catalogocomercial.pe',
        whatsappNumber: '51999999999',
        whatsappDefaultMessage:
          'Hola, deseo solicitar una cotización sobre sus productos.',
        siteTitle: 'Catálogo Comercial Perú',
        siteDescription:
          'Explora nuestro catálogo de productos y solicita tu cotización.',
        robotsIndexingEnabled: false,
      }),
    );
  }

  let bosch = await brandRepo.findOne({ where: { slug: 'bosch' } });
  if (!bosch) {
    bosch = await brandRepo.save(
      brandRepo.create({
        name: 'Bosch',
        slug: 'bosch',
        description: 'Herramientas profesionales e industriales.',
        isActive: true,
      }),
    );
  }

  let makita = await brandRepo.findOne({ where: { slug: 'makita' } });
  if (!makita) {
    makita = await brandRepo.save(
      brandRepo.create({
        name: 'Makita',
        slug: 'makita',
        description: 'Equipos eléctricos e inalámbricos de alto rendimiento.',
        isActive: true,
      }),
    );
  }

  let herramientas = await categoryRepo.findOne({
    where: { slug: 'herramientas-electricas' },
  });
  if (!herramientas) {
    herramientas = await categoryRepo.save(
      categoryRepo.create({
        name: 'Herramientas Eléctricas',
        slug: 'herramientas-electricas',
        description: 'Taladros, amoladoras y sierras para trabajo continuo.',
        isActive: true,
        sortOrder: 1,
      }),
    );
  }

  const sampleProducts = [
    {
      brandId: bosch.id,
      categoryId: herramientas.id,
      name: 'Taladro Percutor Bosch GSB 16 RE 750W',
      slug: 'taladro-percutor-bosch-gsb-16-re-750w',
      shortDescription:
        'Taladro percutor compacto de 750W para concreto, acero y madera.',
      description:
        'Motor potente de 750W con velocidad variable, empuñadura ergonómica y carcasa robusta para uso profesional.',
      technicalDetails: [
        { name: 'Potencia', value: '750 W', position: 1 },
        { name: 'Velocidad sin carga', value: '0 - 2,800 rpm', position: 2 },
        { name: 'Mandril', value: '13 mm (1/2")', position: 3 },
      ],
      price: '389.00',
      status: ProductStatus.PUBLISHED,
      isFeatured: true,
    },
    {
      brandId: makita.id,
      categoryId: herramientas.id,
      name: 'Amoladora Angular Makita GA4530 4-1/2" 720W',
      slug: 'amoladora-angular-makita-ga4530-720w',
      shortDescription:
        'Amoladora angular ligera de 720W con cuerpo estrecho para fácil agarre.',
      description:
        'Diseño ergonómico de circunferencia pequeña, protección contra polvo y engranajes cónicos espirales para mayor durabilidad.',
      technicalDetails: [
        { name: 'Potencia', value: '720 W', position: 1 },
        { name: 'Diámetro de disco', value: '115 mm (4-1/2")', position: 2 },
        { name: 'Peso', value: '1.8 kg', position: 3 },
      ],
      price: '329.00',
      status: ProductStatus.PUBLISHED,
      isFeatured: true,
    },
  ];

  for (const item of sampleProducts) {
    const exists = await productRepo.findOne({ where: { slug: item.slug } });
    if (!exists) {
      await productRepo.save(productRepo.create(item));
    }
  }

  console.log('Seed completado correctamente.');
  await AppDataSource.destroy();
}

seed().catch((err: unknown) => {
  console.error('Error ejecutando seed:', err);
  process.exit(1);
});
