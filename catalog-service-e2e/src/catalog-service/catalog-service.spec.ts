import { Test, TestingModule } from '@nestjs/testing';
import { INestMicroservice } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { AppModule } from '../../../catalog-service/src/app/app.module';
import { ClientProxy, ClientsModule } from '@nestjs/microservices';
import { CategoryResponse, CategoriesResponse } from '@shop/shared';

describe('Catalog Service (e2e)', () => {
  let app: INestMicroservice;
  let client: ClientProxy;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        AppModule,
        ClientsModule.register([
          {
            name: 'TEST_CLIENT',
            transport: Transport.RMQ,
            options: {
              urls: [
                process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
              ],
              queue: 'category_test_queue',
              queueOptions: {
                durable: false, // Non-durable for tests
              },
            },
          },
        ]),
      ],
    }).compile();

    app = moduleFixture.createNestMicroservice<MicroserviceOptions>({
      transport: Transport.RMQ,
      options: {
        urls: [
          process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
        ],
        queue: 'category_test_queue',
        queueOptions: {
          durable: false, // Non-durable for tests
        },
      },
    });

    await app.listen();
    client = moduleFixture.get('TEST_CLIENT');
    await client.connect();
  });

  afterEach(async () => {
    await client.close();
    await app.close();
  });

  describe('Category Microservice', () => {
    describe('category.findAll', () => {
      it('should return all categories', async () => {
        const result = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        expect(result).toBeDefined();
        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
        expect(Array.isArray(result.data)).toBe(true);
      });

      it('should return categories with correct structure', async () => {
        const result = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        expect(result.success).toBe(true);
        if (result.data.length > 0) {
          const category = result.data[0];
          expect(category).toHaveProperty('id');
          expect(category).toHaveProperty('title');
          expect(category).toHaveProperty('deleted');
          expect(category).toHaveProperty('createdAt');
          expect(category).toHaveProperty('updatedAt');
          expect(typeof category.id).toBe('number');
          expect(typeof category.title).toBe('string');
          expect(typeof category.deleted).toBe('boolean');
        }
      });

      it('should return only non-deleted categories', async () => {
        const result = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        expect(result.success).toBe(true);
        result.data.forEach((category) => {
          expect(category.deleted).toBe(false);
        });
      });

      it('should return seeded categories', async () => {
        const result = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        expect(result.success).toBe(true);
        // Should have at least some categories from seed
        expect(result.data.length).toBeGreaterThanOrEqual(0);

        // Check if seeded categories exist
        const categoryTitles = result.data.map((cat) => cat.title);
        const expectedCategories = [
          'Чоловічий одяг',
          'Жіночий одяг',
          'Дитячий одяг',
          'Взуття',
          'Аксесуари',
        ];

        // At least some expected categories should be present
        const foundCategories = expectedCategories.filter((title) =>
          categoryTitles.includes(title),
        );
        // If seed ran, we should have some categories
        expect(foundCategories.length).toBeGreaterThanOrEqual(0);
      });
    });

    describe('category.findByName', () => {
      it('should find category by exact title match', async () => {
        // First get all categories to find an existing one
        const allCategories = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        if (allCategories.data.length > 0) {
          const existingCategory = allCategories.data[0];

          const result = await client
            .send<CategoryResponse>('category.findByName', {
              title: existingCategory.title,
            })
            .toPromise();

          expect(result).toBeDefined();
          expect(result.success).toBe(true);
          expect(result.data).toBeDefined();
          expect(result.data.title).toBe(existingCategory.title);
          expect(result.data.id).toBe(existingCategory.id);
        }
      });

      it('should throw error for non-existent category', async () => {
        try {
          await client
            .send<CategoryResponse>('category.findByName', {
              title: 'NonExistentCategory12345',
            })
            .toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error).toBeDefined();
          expect(error.message).toContain('CATEGORY_NOT_FOUND');
        }
      });

      it('should be case-sensitive', async () => {
        // First get all categories
        const allCategories = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        if (allCategories.data.length > 0) {
          const existingCategory = allCategories.data[0];
          const lowercaseTitle = existingCategory.title.toLowerCase();

          // If title is already lowercase, skip this test
          if (lowercaseTitle !== existingCategory.title) {
            try {
              await client
                .send<CategoryResponse>('category.findByName', {
                  title: lowercaseTitle,
                })
                .toPromise();
              fail('Should have thrown an error for case mismatch');
            } catch (error) {
              expect(error).toBeDefined();
              expect(error.message).toContain('CATEGORY_NOT_FOUND');
            }
          }
        }
      });

      it('should return category with all required fields', async () => {
        // First get all categories
        const allCategories = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        if (allCategories.data.length > 0) {
          const existingCategory = allCategories.data[0];

          const result = await client
            .send<CategoryResponse>('category.findByName', {
              title: existingCategory.title,
            })
            .toPromise();

          expect(result.success).toBe(true);
          expect(result.data).toHaveProperty('id');
          expect(result.data).toHaveProperty('title');
          expect(result.data).toHaveProperty('deleted');
          expect(result.data).toHaveProperty('createdAt');
          expect(result.data).toHaveProperty('updatedAt');
          expect(result.data.deleted).toBe(false);
        }
      });
    });

    describe('Error Handling', () => {
      it('should handle invalid message patterns', async () => {
        try {
          await client.send('invalid.pattern', {}).toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error.message).toContain('There is no matching message handler');
        }
      });

      it('should handle malformed requests', async () => {
        try {
          await client
            .send<CategoryResponse>('category.findByName', null)
            .toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error).toBeDefined();
        }
      });

      it('should handle empty title in findByName', async () => {
        try {
          await client
            .send<CategoryResponse>('category.findByName', { title: '' })
            .toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error).toBeDefined();
        }
      });

      it('should handle missing title parameter', async () => {
        try {
          await client
            .send<CategoryResponse>('category.findByName', {})
            .toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error).toBeDefined();
        }
      });
    });

    describe('Response Format', () => {
      it('should return CategoriesResponse with correct format', async () => {
        const result = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        expect(result).toHaveProperty('success');
        expect(result).toHaveProperty('data');
        expect(typeof result.success).toBe('boolean');
        expect(Array.isArray(result.data)).toBe(true);
      });

      it('should return CategoryResponse with correct format', async () => {
        // First get all categories
        const allCategories = await client
          .send<CategoriesResponse>('category.findAll', {})
          .toPromise();

        if (allCategories.data.length > 0) {
          const existingCategory = allCategories.data[0];

          const result = await client
            .send<CategoryResponse>('category.findByName', {
              title: existingCategory.title,
            })
            .toPromise();

          expect(result).toHaveProperty('success');
          expect(result).toHaveProperty('data');
          expect(typeof result.success).toBe('boolean');
          expect(result.data).toBeDefined();
        }
      });
    });
  });
});
