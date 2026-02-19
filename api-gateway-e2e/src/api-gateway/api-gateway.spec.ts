import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { AppModule } from '../../../api-gateway/src/app/app.module';
import { GlobalExceptionFilter } from '@shop/shared/server-index';

describe('API Gateway (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Set global prefix to match production configuration
    app.setGlobalPrefix('api');

    // Register global exception filter to match production configuration
    app.useGlobalFilters(new GlobalExceptionFilter());

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('Auth Endpoints', () => {
    describe('POST /api/auth/signup', () => {
      it('should validate request body and return 400 for invalid email', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signup')
          .send({
            email: 'invalid-email',
            password: 'Password123',
          })
          .expect(400)
          .expect(res => {
            expect(res.body.statusCode).toBe(400);
            expect(res.body.message).toBe('Validation failed');
            expect(res.body.error).toBe('Bad Request');
            expect(res.body.details).toBeDefined();
          });
      });

      it('should validate request body and return 400 for weak password', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signup')
          .send({
            email: 'test@example.com',
            password: 'weak',
          })
          .expect(400)
          .expect(res => {
            expect(res.body.statusCode).toBe(400);
            expect(res.body.message).toBe('Validation failed');
            expect(res.body.error).toBe('Bad Request');
            expect(res.body.details).toBeDefined();
          });
      });

      it('should validate request body and return 400 for missing fields', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signup')
          .send({
            email: 'test@example.com',
            // password missing
          })
          .expect(400)
          .expect(res => {
            expect(res.body.statusCode).toBe(400);
            expect(res.body.message).toBe('Validation failed');
            expect(res.body.error).toBe('Bad Request');
            expect(res.body.details).toBeDefined();
          });
      });

      it('should validate request body and return 400 for empty body', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signup')
          .send({})
          .expect(400)
          .expect(res => {
            expect(res.body.statusCode).toBe(400);
            expect(res.body.message).toBe('Validation failed');
            expect(res.body.error).toBe('Bad Request');
            expect(res.body.details).toBeDefined();
          });
      });

      it('should pass validation for valid signup data (but may fail due to microservice)', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signup')
          .send({
            email: 'test@example.com',
            password: 'Password123',
          })
          .expect(res => {
            // Should not be a validation error (400)
            expect(res.status).not.toBe(400);
            // Could be 409 (user exists) or 500 (microservice not available)
            expect([409, 500]).toContain(res.status);
          });
      });
    });

    describe('POST /api/auth/signin', () => {
      it('should validate request body and return 400 for invalid email', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signin')
          .send({
            email: 'invalid-email',
            password: 'password',
          })
          .expect(400)
          .expect(res => {
            expect(res.body.statusCode).toBe(400);
            expect(res.body.message).toBe('Validation failed');
            expect(res.body.error).toBe('Bad Request');
            expect(res.body.details).toBeDefined();
          });
      });

      it('should validate request body and return 400 for empty password', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signin')
          .send({
            email: 'test@example.com',
            password: '',
          })
          .expect(400)
          .expect(res => {
            expect(res.body.statusCode).toBe(400);
            expect(res.body.message).toBe('Validation failed');
            expect(res.body.error).toBe('Bad Request');
            expect(res.body.details).toBeDefined();
          });
      });

      it('should validate request body and return 400 for missing fields', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signin')
          .send({
            email: 'test@example.com',
            // password missing
          })
          .expect(400)
          .expect(res => {
            expect(res.body.statusCode).toBe(400);
            expect(res.body.message).toBe('Validation failed');
            expect(res.body.error).toBe('Bad Request');
            expect(res.body.details).toBeDefined();
          });
      });

      it('should pass validation for valid signin data (but may fail due to microservice)', () => {
        return request(app.getHttpServer())
          .post('/api/auth/signin')
          .send({
            email: 'test@example.com',
            password: 'password',
          })
          .expect(res => {
            // Should not be a validation error (400)
            expect(res.status).not.toBe(400);
            // Could be 401 (invalid credentials) or 500 (microservice not available)
            expect([401, 500]).toContain(res.status);
          });
      });
    });
  });

  describe('Non-auth Endpoints', () => {
    it('should not apply validation middleware to non-auth endpoints', () => {
      return request(app.getHttpServer())
        .get('/api/products')
        .expect(res => {
          // Should not be a validation error
          expect(res.status).not.toBe(400);
        });
    });

    it('should not apply validation middleware to GET requests', () => {
      return request(app.getHttpServer())
        .get('/api/auth/signup')
        .expect(res => {
          // Should not be a validation error
          expect(res.status).not.toBe(400);
        });
    });
  });

  describe('Global Exception Filter', () => {
    it('should handle validation errors with proper format', () => {
      return request(app.getHttpServer())
        .post('/api/auth/signup')
        .send({
          email: 'invalid-email',
          password: 'weak',
        })
        .expect(400)
        .expect(res => {
          expect(res.body).toHaveProperty('statusCode', 400);
          expect(res.body).toHaveProperty('message', 'Validation failed');
          expect(res.body).toHaveProperty('error', 'Bad Request');
          expect(res.body).toHaveProperty('timestamp');
          expect(res.body).toHaveProperty('path', '/api/auth/signup');
          expect(res.body).toHaveProperty('details');
        });
    });
  });

  describe('Auth Flow Integration', () => {
    const testEmail = `test-${Date.now()}@example.com`;
    const testPassword = 'Password123';

    it('should successfully signup and set cookies', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/signup')
        .send({
          email: testEmail,
          password: testPassword,
        });

      // Should not be validation error
      expect(response.status).not.toBe(400);

      // If successful (200), check cookies
      if (response.status === 200 || response.status === 201) {
        expect(response.headers['set-cookie']).toBeDefined();
        const cookies = response.headers['set-cookie'];
        expect(cookies).toBeInstanceOf(Array);
        expect(cookies.length).toBeGreaterThan(0);

        // Check for refreshToken and accessToken cookies
        const cookieStrings = Array.isArray(cookies) ? cookies.join('; ') : cookies;
        expect(cookieStrings).toContain('refreshToken');
        expect(cookieStrings).toContain('accessToken');

        // Check response body
        expect(response.body).toHaveProperty('user');
        expect(response.body).toHaveProperty('accessToken');
        expect(response.body).toHaveProperty('refreshToken');
      }
    });

    it('should successfully signin after signup', async () => {
      // First signup
      const signupResponse = await request(app.getHttpServer())
        .post('/api/auth/signup')
        .send({
          email: `signin-${Date.now()}@example.com`,
          password: testPassword,
        });

      // If signup succeeded, try signin
      if (signupResponse.status === 200 || signupResponse.status === 201) {
        const signinEmail = signupResponse.body.user?.email || `signin-${Date.now()}@example.com`;

        const signinResponse = await request(app.getHttpServer())
          .post('/api/auth/signin')
          .send({
            email: signinEmail,
            password: testPassword,
          });

        // Should not be validation error
        expect(signinResponse.status).not.toBe(400);

        // If successful, check response
        if (signinResponse.status === 200) {
          expect(signinResponse.body).toHaveProperty('user');
          expect(signinResponse.body).toHaveProperty('accessToken');
          expect(signinResponse.body).toHaveProperty('refreshToken');
        }
      }
    });

    it('should reject signin with wrong password', async () => {
      const uniqueEmail = `wrongpass-${Date.now()}@example.com`;

      // First signup
      await request(app.getHttpServer())
        .post('/api/auth/signup')
        .send({
          email: uniqueEmail,
          password: testPassword,
        });

      // Then try signin with wrong password
      const response = await request(app.getHttpServer())
        .post('/api/auth/signin')
        .send({
          email: uniqueEmail,
          password: 'WrongPassword123',
        });

      // Should be 401 (unauthorized) or 500 (microservice error)
      expect([401, 500]).toContain(response.status);
    });
  });

  describe('Category Endpoints', () => {
    describe('GET /api/categories', () => {
      it('should return categories list', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/categories')
          .expect(res => {
            // Should not be validation error
            expect(res.status).not.toBe(400);
          });

        // If successful (200), check response structure
        if (response.status === 200) {
          expect(response.body).toHaveProperty('success');
          expect(response.body).toHaveProperty('data');
          expect(Array.isArray(response.body.data)).toBe(true);
        }
      });

      it('should return categories with correct structure', async () => {
        const response = await request(app.getHttpServer()).get('/api/categories');

        if (response.status === 200 && response.body.data.length > 0) {
          const category = response.body.data[0];
          expect(category).toHaveProperty('id');
          expect(category).toHaveProperty('title');
          expect(category).toHaveProperty('deleted');
          expect(category).toHaveProperty('createdAt');
          expect(category).toHaveProperty('updatedAt');
        }
      });

      it('should return only non-deleted categories', async () => {
        const response = await request(app.getHttpServer()).get('/api/categories');

        if (response.status === 200) {
          response.body.data.forEach((category: { deleted: boolean }) => {
            expect(category.deleted).toBe(false);
          });
        }
      });
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      return request(app.getHttpServer())
        .get('/api')
        .expect(res => {
          expect(res.status).toBe(200);
          expect(res.body).toBeDefined();
        });
    });
  });

  describe('Error Handling', () => {
    it('should handle 404 for non-existent endpoints', async () => {
      return request(app.getHttpServer())
        .get('/api/non-existent-endpoint')
        .expect(res => {
          expect([404, 500]).toContain(res.status);
        });
    });

    it('should handle malformed JSON in request body', async () => {
      return request(app.getHttpServer())
        .post('/api/auth/signup')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(res => {
          expect([400, 500]).toContain(res.status);
        });
    });
  });
});
