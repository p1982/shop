import { DataSource } from 'typeorm';
import { CityEntity } from '../../repository/City.entity';

/**
 * Seed file for creating initial cities of Ukraine
 *
 * This seed creates 30 major cities of Ukraine with their regions.
 * Each city includes:
 * - Ukrainian name (name)
 * - English name (nameEn) for internationalization
 * - Region/oblast name (region)
 * - Postal code (postalCode)
 */
export async function seedCities(dataSource: DataSource): Promise<void> {
  const cityRepository = dataSource.getRepository(CityEntity);

  // Check if cities already exist
  const existingCities = await cityRepository.count({
    where: { deleted: false },
  });
  if (existingCities > 0) {
    console.log(
      `✅ Cities already exist (${existingCities} active cities). Skipping seed.`,
    );
    return;
  }

  // City data with Ukrainian and English names
  const cities: Partial<CityEntity>[] = [
    {
      name: 'Київ',
      nameEn: 'Kyiv',
      region: 'Київська область',
      postalCode: '01000',
      deleted: false,
    },
    {
      name: 'Харків',
      nameEn: 'Kharkiv',
      region: 'Харківська область',
      postalCode: '61000',
      deleted: false,
    },
    {
      name: 'Одеса',
      nameEn: 'Odesa',
      region: 'Одеська область',
      postalCode: '65000',
      deleted: false,
    },
    {
      name: 'Дніпро',
      nameEn: 'Dnipro',
      region: 'Дніпропетровська область',
      postalCode: '49000',
      deleted: false,
    },
    {
      name: 'Донецьк',
      nameEn: 'Donetsk',
      region: 'Донецька область',
      postalCode: '83000',
      deleted: false,
    },
    {
      name: 'Запоріжжя',
      nameEn: 'Zaporizhzhia',
      region: 'Запорізька область',
      postalCode: '69000',
      deleted: false,
    },
    {
      name: 'Львів',
      nameEn: 'Lviv',
      region: 'Львівська область',
      postalCode: '79000',
      deleted: false,
    },
    {
      name: 'Кривий Ріг',
      nameEn: 'Kryvyi Rih',
      region: 'Дніпропетровська область',
      postalCode: '50000',
      deleted: false,
    },
    {
      name: 'Миколаїв',
      nameEn: 'Mykolaiv',
      region: 'Миколаївська область',
      postalCode: '54000',
      deleted: false,
    },
    {
      name: 'Маріуполь',
      nameEn: 'Mariupol',
      region: 'Донецька область',
      postalCode: '87500',
      deleted: false,
    },
    {
      name: 'Луганськ',
      nameEn: 'Luhansk',
      region: 'Луганська область',
      postalCode: '91000',
      deleted: false,
    },
    {
      name: 'Вінниця',
      nameEn: 'Vinnytsia',
      region: 'Вінницька область',
      postalCode: '21000',
      deleted: false,
    },
    {
      name: 'Севастополь',
      nameEn: 'Sevastopol',
      region: 'Автономна Республіка Крим',
      postalCode: '99000',
      deleted: false,
    },
    {
      name: 'Сімферополь',
      nameEn: 'Simferopol',
      region: 'Автономна Республіка Крим',
      postalCode: '95000',
      deleted: false,
    },
    {
      name: 'Херсон',
      nameEn: 'Kherson',
      region: 'Херсонська область',
      postalCode: '73000',
      deleted: false,
    },
    {
      name: 'Полтава',
      nameEn: 'Poltava',
      region: 'Полтавська область',
      postalCode: '36000',
      deleted: false,
    },
    {
      name: 'Чернігів',
      nameEn: 'Chernihiv',
      region: 'Чернігівська область',
      postalCode: '14000',
      deleted: false,
    },
    {
      name: 'Черкаси',
      nameEn: 'Cherkasy',
      region: 'Черкаська область',
      postalCode: '18000',
      deleted: false,
    },
    {
      name: 'Хмельницький',
      nameEn: 'Khmelnytskyi',
      region: 'Хмельницька область',
      postalCode: '29000',
      deleted: false,
    },
    {
      name: 'Чернівці',
      nameEn: 'Chernivtsi',
      region: 'Чернівецька область',
      postalCode: '58000',
      deleted: false,
    },
    {
      name: 'Житомир',
      nameEn: 'Zhytomyr',
      region: 'Житомирська область',
      postalCode: '10000',
      deleted: false,
    },
    {
      name: 'Суми',
      nameEn: 'Sumy',
      region: 'Сумська область',
      postalCode: '40000',
      deleted: false,
    },
    {
      name: 'Рівне',
      nameEn: 'Rivne',
      region: 'Рівненська область',
      postalCode: '33000',
      deleted: false,
    },
    {
      name: 'Івано-Франківськ',
      nameEn: 'Ivano-Frankivsk',
      region: 'Івано-Франківська область',
      postalCode: '76000',
      deleted: false,
    },
    {
      name: 'Кам\'янське',
      nameEn: 'Kamianske',
      region: 'Дніпропетровська область',
      postalCode: '51900',
      deleted: false,
    },
    {
      name: 'Кропивницький',
      nameEn: 'Kropyvnytskyi',
      region: 'Кіровоградська область',
      postalCode: '25000',
      deleted: false,
    },
    {
      name: 'Тернопіль',
      nameEn: 'Ternopil',
      region: 'Тернопільська область',
      postalCode: '46000',
      deleted: false,
    },
    {
      name: 'Кременчук',
      nameEn: 'Kremenchuk',
      region: 'Полтавська область',
      postalCode: '39600',
      deleted: false,
    },
    {
      name: 'Луцьк',
      nameEn: 'Lutsk',
      region: 'Волинська область',
      postalCode: '43000',
      deleted: false,
    },
    {
      name: 'Біла Церква',
      nameEn: 'Bila Tserkva',
      region: 'Київська область',
      postalCode: '09100',
      deleted: false,
    },
  ];

  // Insert cities
  const createdCities = cityRepository.create(cities);
  await cityRepository.save(createdCities);

  console.log(
    `✅ Successfully seeded ${createdCities.length} cities with English translations`,
  );
  console.log('Cities created:');
  createdCities.forEach((city, index) => {
    console.log(`  ${index + 1}. ${city.name} / ${city.nameEn} (${city.region}) (ID: ${city.id})`);
  });
  
  // Count cities with English translations
  const citiesWithEn = createdCities.filter(city => city.nameEn).length;
  console.log(`\n📊 Translation summary:`);
  console.log(`   - Total cities: ${createdCities.length}`);
  console.log(`   - Cities with English translations: ${citiesWithEn}`);
  if (citiesWithEn === createdCities.length) {
    console.log(`   ✅ All cities have English translations`);
  } else {
    console.log(`   ⚠️  ${createdCities.length - citiesWithEn} cities missing English translations`);
  }
}

/**
 * Main seed function that can be run independently
 * Usage: npx ts-node src/database/seeds/cities.seed.ts
 */
export async function runSeed(): Promise<void> {
  const { DataSource } = await import('typeorm');
  const { ConfigService } = await import('@nestjs/config');
  const { config } = await import('dotenv');
  const { CityEntity } = await import('../../repository/City.entity');

  config();
  const configService = new ConfigService();

  // Create DataSource with CityEntity
  const dataSource = new DataSource({
    type: 'postgres',
    host: configService.get<string>('DB_HOST') || 'localhost',
    port: configService.get<number>('DB_PORT') || 5432,
    username: configService.get<string>('DB_USER') || 'postgres',
    password: configService.get<string>('DB_PASSWORD') || 'postgres',
    database: configService.get<string>('DB_NAME') || 'shop_catalog',
    synchronize: false, // Don't auto-sync in seed
    logging: true,
    entities: [CityEntity],
  });

  try {
    await dataSource.initialize();
    console.log('📦 Database connection established');

    await seedCities(dataSource);

    await dataSource.destroy();
    console.log('✅ Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error running seed:', error);
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
    process.exit(1);
  }
}

// Run seed if this file is executed directly
if (require.main === module) {
  runSeed();
}

