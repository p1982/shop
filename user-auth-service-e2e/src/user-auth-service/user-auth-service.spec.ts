import { Test, TestingModule } from '@nestjs/testing';
import { INestMicroservice } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { AppModule } from '../../../user-auth-service/src/app/app.module';
import { ClientProxy, ClientsModule } from '@nestjs/microservices';
import { config } from '@shop/shared';

describe('User Auth Service (e2e)', () => {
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
                config<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672'),
              ],
              queue: 'user_auth_test_queue',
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
        urls: [config<string>('RABBITMQ_URL', 'amqp://guest:guest@localhost:5672')],
        queue: 'user_auth_test_queue',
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

  describe('Auth Microservice', () => {
    describe('auth.signup', () => {
      it('should handle signup request', async () => {
        const signupData = {
          body: {
            email: 'test@example.com',
            password: 'Password123',
          },
        };

        try {
          const result = await client
            .send('auth.signup', signupData)
            .toPromise();
          // If successful, should return user data with tokens
          expect(result).toHaveProperty('user');
          expect(result).toHaveProperty('accessToken');
          expect(result).toHaveProperty('refreshToken');
        } catch (error) {
          // Could fail due to user already exists or database issues
          expect(error.message).toContain('User already exists');
        }
      });

      it('should reject signup for existing user', async () => {
        const signupData = {
          body: {
            email: 'existing@example.com',
            password: 'Password123',
          },
        };

        // First signup should succeed
        try {
          await client.send('auth.signup', signupData).toPromise();
        } catch (error) {
          // Ignore first attempt errors
        }

        // Second signup should fail
        try {
          await client.send('auth.signup', signupData).toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error.message).toContain('User already exists');
        }
      });
    });

    describe('auth.signin', () => {
      it('should handle signin request', async () => {
        const signinData = {
          body: {
            email: 'test@example.com',
            password: 'password',
          },
        };

        try {
          const result = await client
            .send('auth.signin', signinData)
            .toPromise();
          // If successful, should return user data with tokens
          expect(result).toHaveProperty('user');
          expect(result).toHaveProperty('accessToken');
          expect(result).toHaveProperty('refreshToken');
        } catch (error) {
          // Could fail due to user not found or invalid credentials
          expect(['User not found', 'Invalid credentials']).toContain(
            error.message,
          );
        }
      });

      it('should reject signin for non-existent user', async () => {
        const signinData = {
          body: {
            email: 'nonexistent@example.com',
            password: 'password',
          },
        };

        try {
          await client.send('auth.signin', signinData).toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error.message).toContain('User not found');
        }
      });

      it('should reject signin with invalid password', async () => {
        const signupData = {
          body: {
            email: 'test@example.com',
            password: 'Password123',
          },
        };

        const signinData = {
          body: {
            email: 'test@example.com',
            password: 'WrongPassword',
          },
        };

        // First create a user
        try {
          await client.send('auth.signup', signupData).toPromise();
        } catch (error) {
          // Ignore signup errors
        }

        // Then try to signin with wrong password
        try {
          await client.send('auth.signin', signinData).toPromise();
          fail('Should have thrown an error');
        } catch (error) {
          expect(error.message).toContain('Invalid credentials');
        }
      });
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
        await client.send('auth.signup', null).toPromise();
        fail('Should have thrown an error');
      } catch (error) {
        // Should handle null/undefined requests gracefully
        expect(error).toBeDefined();
      }
    });
  });
});
