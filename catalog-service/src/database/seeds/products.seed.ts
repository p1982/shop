import { DataSource } from 'typeorm';
import { ProductEntity } from '../../repository/Product.entity';
import { CategoryEntity } from '../../repository/Category.entity';
import { CategoryTranslationEntity } from '../../repository/CategoryTranslation.entity';
import { ProductImageEntity } from '../../repository/ProductImage.entity';
import { ProductTranslationEntity } from '../../repository/ProductTranslation.entity';

/** Base path for seed images served by API Gateway (e.g. GET /api/uploads/seed/<filename>) */
const SEED_IMAGES_BASE = '/api/uploads/seed';

/** Filenames from uploads/seed/ — використовуються у довільному порядку з повторенням */
const SEED_IMAGE_FILENAMES: string[] = [
  '028028d2f9ae4f4d97e68d206317e5e6.jpeg',
  '045abb2aa3a14fbd95d7daafcd418978.jpeg',
  '0503d0a731854f99872c90f89e0cb4f4.jpeg',
  '071de09638b24ffe9c84329079612e6e.jpeg',
  '09945a8d9ab64f1ba47741976e3692ed.jpeg',
  '0deca8c7022d4f6b97d27e5379232436.jpeg',
  '0e142c5bde384f8c92eb818a5e2cb4b0.jpeg',
  '0e7aa45192fb4fe2b330649a4b8cf55c.jpeg',
  '136c3f5392eb4f13981ca441473ce108.jpeg',
  '19ec8ddfed514f5698a4224fb4b1bd7c.jpeg',
  '1a08bff8c9264fc5b5c8705140ba7991.jpeg',
  '1a4a9283be7e4f598596a199b0d9e2d7.jpeg',
  '2134818ef76b4f8bbd3aab51596d7f20.jpeg',
  '2489bcf764334f8aa819a9e5875f10e7.jpeg',
  '285fa3ef006d4f8285bfe1ed7c0ca4c5.jpeg',
  '286c8e12f24a4fb6ba215881a971d633.jpeg',
  '29c034de61834ff19fe56d61b88df3d8.jpeg',
  '2f8b26f210c14f38a83a03c565bb4f28.jpeg',
  '31e3a04bdc994fd3a2a646604d5236a9.jpeg',
  '338d4aec5e804f28916bcc1fbb34189b.jpeg',
  '345325eac82d4f209ba514c722dea0fa.jpeg',
  '361651263aee4fa0879cc6f1369ed081.jpeg',
  '378f02e87c314fefaa0e8739cc5d3778.jpeg',
  '3920f2e0049b4fdf91fd9922f24ea2db.jpeg',
  '3924e02ed4614f40a12cf7698d3427a5.jpeg',
  '3a102ff13cd24fc68f4f7c7733511db0.jpeg',
  '3ae4baabf19e4fa996c0e6b0cab578c0.jpeg',
  '3d211603bef74f1db4cdfedaa48f36c6 (1).jpeg',
  '3d211603bef74f1db4cdfedaa48f36c6.jpeg',
  '41b8e492dd814f31ae8c83581f80b3e5.jpeg',
  '4245c0b1f9cb4f108a05d44d839f4b4d.jpeg',
  '470c66807a444f0ba565c108c11205f9.jpeg',
  '48919a591a174f19bc85512a18a2232c.jpeg',
  '4a686172ef6a4fdb9e47e7fd57ab06de (1).jpeg',
  '4a686172ef6a4fdb9e47e7fd57ab06de.jpeg',
  '4a818ee9135c4fc5a7056ceb0c0e41e8.jpeg',
  '4b4f146248264fc880b5fd4da0e30489.jpeg',
  '5020115fc30c4fe1af52e3c54ec2a3bd.jpeg',
  '50a162ac5bb24f8f8261cca214ba8b71.jpeg',
  '54bf95c70e164ff9845264c2c9e218b8.jpeg',
  '54e2150c87494fa98dd987bd33c9c408.jpeg',
  '551357b39f884fc3a30377721889979b.jpeg',
  '568a836b85294f02adce1a514728c1ab.jpeg',
  '5961559c403d4f75b7db3ec2125c4723.jpeg',
  '5ad9104d37cd4fda863b3a14178d32b3.jpeg',
  '5b75e46dd1bc4fb0bd5e01de56b19640.jpeg',
  '5bd191bb79324fa29048546660e89bc6.jpeg',
  '64316432e6f44fa98f660b6a249e7a3f.jpeg',
  '64b7421c48074fa7bb97b91def52d087.jpeg',
  '693fa450a1134ff19a7290033686ea62.jpeg',
  '69e174a34bd34fdc98653619c12f641a.jpeg',
  '73274a09c01c4f1485acbc90370ee3da.jpeg',
  '77563f5c64374fb1b73b8c8a1018b41d.jpeg',
  '79d1cdc0cd3f4f65a5e98a1106947e7a.jpeg',
  '7dde4c01274b4fd9ba462f2d39240640.jpeg',
  '7e1150b71c674f6a887fd0ed0c352d2d.jpeg',
  '8138971491644f6d91b09772ef9d72a4.jpeg',
  '826aa6e211794f33a0ed17e1a615f83f.jpeg',
  '82d35584b45e4f77a6cf9852d5df859c.jpeg',
  '8989868bc50e4fd1996e0ff784c82cc4.jpeg',
  '89edce504b8e4fdbb1c9b4b151e999fe.jpeg',
  '8b2e777785f64fb8b35f98636e3e24b4.jpeg',
  '8ccf13d5f5684f40a5870668839903d6.jpeg',
  '8d9e6f42ef2d4f458bd0cff3a37e8759.jpeg',
  '906d45a32efe4f9586314830edf97760.jpeg',
  '91b1737da4224ff89a91c5127d81076f.jpeg',
  '9490989bb42c4fadb00f02c51a6dea0d.jpeg',
  '956d51eb3b8a4f848cd60bc090832b21.jpeg',
  '959ce43e6d594f0ab012782b2349ed17 (1).jpeg',
  '959ce43e6d594f0ab012782b2349ed17.jpeg',
  '9856f66c732e4fa6bda5f16f93c4faf4.jpeg',
  '98a3fe60810d4fbc948c106594d66e01.jpeg',
  '9aa28757b4b04f189ea47ad76b256a28.jpeg',
  '9f4ce3f261c94f2681a6b2a6672bfc95.jpeg',
  '9f7272e6880f4f1ea9dea32d94e10070.jpeg',
  'a0e17321add24f5bba651dc212855da9.jpeg',
  'a163dccbaf7e4f9e90762ef084c9b8ac.jpeg',
  'a6d9d12e443a4f80a4e2230a49cd212c.jpeg',
  'a752022600ea4f7a905cc43c575af692.jpeg',
  'a90ec15ed51c4f69a541892e2d235c84.jpeg',
  'a9a3e3eb09b24f1592b2c8ca60920ed6.jpeg',
  'ac39eb457b8a4f6fa78be7c69b46d35a.jpeg',
  'add43fe63e5a4f398cb26d7419a8da55.jpeg',
  'aef23b539a154f1d9f50e9a508cfba20.jpeg',
  'afa9eca5527e4f39ae6148f03a50e30f.jpeg',
  'b65908060bb24fffa9c88ac9bfc71c89.jpeg',
  'b7db0833de624fbe9b8a0d57d9ed81c9.jpeg',
  'bb1b6be24be64f598bd353440fad421b.jpeg',
  'bea61ba0cac34ff393c073eceb0d2d56.jpeg',
  'bf0a9645efb84f16a1891b9d60b91cf8.jpeg',
  'c1769f2035354fb0a5001b253eb2a9e5.jpeg',
  'c1bff3aa441e4fd7832d11c05fffe95b.jpeg',
  'c393a8f477724fbd92f88080d70cdc12.jpeg',
  'c4449bb687434fe39bc082a061525252.jpeg',
  'c6e4be79f6174f02aebbff47a461c73e.jpeg',
  'c71ef7ec62754fb1af32e801f4a7beef.jpeg',
  'c74b672735094fefa8e44ec3d0e22337.jpeg',
  'cf7b0197fdc94f2aaadae2a008e5ba5b.jpeg',
  'cfdfc37815364f8b8a6a013f572b724b.jpeg',
  'd09a587122ba4fde8214d281187a56e4.jpeg',
  'd6d6e813348e4fdb8def914ea1193b03.jpeg',
  'd6f753893a0a4f8d8f0450d2e215d0c3.jpeg',
  'd7f6add4108b4ff8a125a4f8f79c2408.jpeg',
  'db78b1103d984f66b5f66fc4f77bf365.jpeg',
  'dc66e5e3ef404fd68515474662604c66 (1).jpeg',
  'dc66e5e3ef404fd68515474662604c66.jpeg',
  'e04cb641156e4f1b8197c8442f78ae03.jpeg',
  'e0baeb47e6734feba2500b44b8e6ec1f.jpeg',
  'e183cae899564f00b49791ebf3490c3a.jpeg',
  'eb1d846093ce4fc3b582084211392d04 (1).jpeg',
  'eb1d846093ce4fc3b582084211392d04.jpeg',
  'eca1e96a81ae4fd08c62b1630f2b19c7.jpeg',
  'ecbffbac904e4f17aa7338854729d399.jpeg',
  'edd2294058424f809172e0833b055ad0.jpeg',
  'f0fcbe48e7974fd09e756d454b217491.jpeg',
  'f168412b40244f968619fb92d5713391.jpeg',
  'f257069bfadb4fbfaef1a59cde631b46.jpeg',
  'f323c4d99d1b4fa9bbdb74ef916fd8b0.jpeg',
  'f921237d8b664fc585a069683e5d2d5e.jpeg',
  'f960c7dda41a4f02aa2dfceb286d80a0.jpeg',
  'fb87735b1fcd4fdaabcae3d55fa129de.jpeg',
  'fda48d2ab9d44f958ec9f09d0a6b6f26.jpeg',
  'fe7c08340d054f4491c16a582ac8cd50.jpeg',
  'febd57a6b62f4f9b91e3dfdf7e7a8961.jpeg',
];

/** Повертає випадкове ім'я файлу з SEED_IMAGE_FILENAMES (з можливим повторенням). */
function pickRandomSeedImage(): string {
  const idx = Math.floor(Math.random() * SEED_IMAGE_FILENAMES.length);
  return SEED_IMAGE_FILENAMES[idx];
}

/** Формує URL зображення для сіду: відносний шлях /api/uploads/seed/<filename>. */
function getSeedImageUrl(filename: string): string {
  return `${SEED_IMAGES_BASE}/${filename}`;
}

/**
 * Seed file for creating initial products
 *
 * This seed creates sample products across different categories.
 * Products are linked to existing categories in the database.
 * Images use files from uploads/seed/ in random order with possible repetition.
 *
 * Note: This seed requires categories to exist first.
 * Run categories.seed.ts before running this seed.
 */
export async function seedProducts(dataSource: DataSource): Promise<void> {
  const productRepository = dataSource.getRepository(ProductEntity);
  const categoryRepository = dataSource.getRepository(CategoryEntity);
  const categoryTranslationRepository = dataSource.getRepository(CategoryTranslationEntity);

  // Check if products already exist
  const existingProducts = await productRepository.count({
    where: { deleted: false },
  });
  if (existingProducts > 0) {
    console.log(
      `✅ Products already exist (${existingProducts} active products). Skipping seed.`,
    );
    return;
  }

  // Get all categories to assign products to
  const categories = await categoryRepository.find({
    where: { deleted: false },
  });

  if (categories.length === 0) {
    console.log(
      '⚠️  No categories found. Please run categories seed first.',
    );
    return;
  }

  // Get all category translations
  const allCategoryTranslations = await categoryTranslationRepository.find();
  const translationsByCategoryId = new Map<number, Map<string, string>>();
  allCategoryTranslations.forEach((translation) => {
    if (!translationsByCategoryId.has(translation.categoryId)) {
      translationsByCategoryId.set(translation.categoryId, new Map());
    }
    const categoryMap = translationsByCategoryId.get(translation.categoryId);
    if (categoryMap) {
      categoryMap.set(translation.locale, translation.title);
    }
  });

  // Helper function to find category by Ukrainian title
  const findCategoryByTitle = (titleUk: string) => {
    return categories.find((c) => c.title === titleUk)?.id || categories[0].id;
  };

  // Helper function to generate products for a category (20 products per category)
  const generateProductsForCategory = (
    categoryTitleUk: string,
    categoryTitleEn: string,
    basePrice: number,
  ): Array<{
    titleUk: string;
    titleEn: string;
    descriptionUk: string;
    descriptionEn: string;
    price: number;
    categoryTitleUk: string;
  }> => {
    const products: Array<{
      titleUk: string;
      titleEn: string;
      descriptionUk: string;
      descriptionEn: string;
      price: number;
      categoryTitleUk: string;
    }> = [];

    const productTemplates = [
      { uk: 'базовий', en: 'basic', priceMultiplier: 1.0 },
      { uk: 'класичний', en: 'classic', priceMultiplier: 1.2 },
      { uk: 'преміум', en: 'premium', priceMultiplier: 1.5 },
      { uk: 'економ', en: 'economy', priceMultiplier: 0.8 },
      { uk: 'люкс', en: 'luxury', priceMultiplier: 2.0 },
      { uk: 'стандартний', en: 'standard', priceMultiplier: 1.0 },
      { uk: 'елегантний', en: 'elegant', priceMultiplier: 1.3 },
      { uk: 'стильний', en: 'stylish', priceMultiplier: 1.1 },
      { uk: 'модний', en: 'fashionable', priceMultiplier: 1.4 },
      { uk: 'трендовий', en: 'trendy', priceMultiplier: 1.2 },
      { uk: 'комфортний', en: 'comfortable', priceMultiplier: 1.0 },
      { uk: 'якісний', en: 'quality', priceMultiplier: 1.3 },
      { uk: 'універсальний', en: 'versatile', priceMultiplier: 1.1 },
      { uk: 'практичний', en: 'practical', priceMultiplier: 1.0 },
      { uk: 'оригінальний', en: 'original', priceMultiplier: 1.2 },
      { uk: 'ексклюзивний', en: 'exclusive', priceMultiplier: 1.6 },
      { uk: 'сучасний', en: 'modern', priceMultiplier: 1.2 },
      { uk: 'традиційний', en: 'traditional', priceMultiplier: 1.0 },
      { uk: 'унікальний', en: 'unique', priceMultiplier: 1.4 },
      { uk: 'популярний', en: 'popular', priceMultiplier: 1.1 },
    ];

    for (let i = 0; i < 20; i++) {
      const template = productTemplates[i];
      const price = Math.round(basePrice * template.priceMultiplier * 100) / 100;
      products.push({
        titleUk: `${categoryTitleUk} ${template.uk} ${i + 1}`,
        titleEn: `${template.en} ${categoryTitleEn} ${i + 1}`,
        descriptionUk: `Якісний товар з категорії "${categoryTitleUk}". ${template.uk} модель номер ${i + 1}.`,
        descriptionEn: `Quality product from "${categoryTitleEn}" category. ${template.en} model number ${i + 1}.`,
        price,
        categoryTitleUk,
      });
    }

    return products;
  };

  // Generate products for all categories (20 products per category)
  const productsData: Array<{
    titleUk: string;
    titleEn: string;
    descriptionUk: string;
    descriptionEn: string;
    price: number;
    categoryTitleUk: string;
  }> = [];

  // Base prices for each category
  const categoryBasePrices: Record<string, number> = {
    'Чоловічий одяг': 500,
    'Жіночий одяг': 600,
    'Дитячий одяг': 300,
    'Взуття': 1500,
    'Аксесуари': 800,
    'Спортивний одяг': 700,
    'Верхній одяг': 2000,
    'Білизна': 200,
    'Одяг для дому': 400,
    'Спеціальний одяг': 1000,
    'Костюми': 2500,
    'Штани': 900,
    'Спідниці': 500,
    'Светри та кардигани': 1200,
    'Шорти': 400,
    'Плаття': 800,
    'Блузки та сорочки': 600,
    'Куртки та пальто': 2200,
    'Сумки та рюкзаки': 1000,
    'Головні убори': 300,
  };

  // Generate 20 products for each category
  categories.forEach((category) => {
    // Get translations from database
    const categoryTranslations = translationsByCategoryId.get(category.id || 0);
    const categoryTitleEn = categoryTranslations?.get('en') || category.title || 'Product';
    const categoryTitleUk = categoryTranslations?.get('uk') || category.title || 'Товар';
    
    // Find base price by Ukrainian title (from translations or fallback)
    const basePrice = categoryBasePrices[categoryTitleUk] || categoryBasePrices[category.title || ''] || 500;

    const categoryProducts = generateProductsForCategory(
      categoryTitleUk,
      categoryTitleEn,
      basePrice,
    );
    productsData.push(...categoryProducts);
  });

  // Create products (with title/description as fallback)
  const products: Partial<ProductEntity>[] = productsData.map(data => ({
    title: data.titleUk, // Fallback for backward compatibility
    description: data.descriptionUk, // Fallback for backward compatibility
    price: data.price,
    categoryId: findCategoryByTitle(data.categoryTitleUk),
    deleted: false,
  }));

  // Insert products
  const createdProducts = productRepository.create(products);
  await productRepository.save(createdProducts);

  // Create translations for each product
  const productTranslationRepository = dataSource.getRepository(ProductTranslationEntity);
  const translations: Partial<ProductTranslationEntity>[] = [];
  createdProducts.forEach((product, index) => {
    if (!product.id) {
      console.warn(`⚠️  Product at index ${index} has no ID, skipping translation`);
      return;
    }
    const productData = productsData[index];
    // Ukrainian translation
    translations.push({
      productId: product.id,
      locale: 'uk',
      title: productData.titleUk,
      description: productData.descriptionUk,
    });
    // English translation
    translations.push({
      productId: product.id,
      locale: 'en',
      title: productData.titleEn,
      description: productData.descriptionEn,
    });
  });

  // Insert translations
  const createdTranslations = productTranslationRepository.create(translations);
  await productTranslationRepository.save(createdTranslations);

  // Create images for products (файли з uploads/seed/ у довільному порядку з повторенням)
  const imageRepository = dataSource.getRepository(ProductImageEntity);
  const productImages: Partial<ProductImageEntity>[] = [];

  createdProducts.forEach((product, productIndex) => {
    // Головне зображення (order: 0)
    const mainFilename = pickRandomSeedImage();
    productImages.push({
      imgUrl: getSeedImageUrl(mainFilename),
      alt: `${product.title} - головне зображення`,
      productId: product.id,
      order: 0,
      deleted: false,
    });

    // Додаткові зображення для кожного третього продукту (order: 1, 2)
    if (productIndex % 3 === 0) {
      productImages.push({
        imgUrl: getSeedImageUrl(pickRandomSeedImage()),
        alt: `${product.title} - зображення 2`,
        productId: product.id,
        order: 1,
        deleted: false,
      });
      productImages.push({
        imgUrl: getSeedImageUrl(pickRandomSeedImage()),
        alt: `${product.title} - зображення 3`,
        productId: product.id,
        order: 2,
        deleted: false,
      });
    }
  });

  // Insert images
  const createdImages = imageRepository.create(productImages);
  await imageRepository.save(createdImages);

  console.log(
    `✅ Successfully seeded ${createdProducts.length} products`,
  );
  console.log(
    `✅ Successfully seeded ${createdTranslations.length} product translations (${createdTranslations.length / 2} products × 2 locales)`,
  );
  console.log(
    `✅ Successfully seeded ${createdImages.length} product images`,
  );
  console.log('Products created:');
  createdProducts.forEach((product, index) => {
    const productData = productsData[index];
    const productImageCount = createdImages.filter(
      (img) => img.productId === product.id,
    ).length;
    console.log(
      `  ${index + 1}. ${productData.titleUk} / ${productData.titleEn} - ${product.price} грн (Category ID: ${product.categoryId}, Images: ${productImageCount})`,
    );
  });
}

/**
 * Main seed function that can be run independently
 * Usage: npx ts-node src/database/seeds/products.seed.ts
 */
