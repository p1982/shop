import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { join } from 'path';
import { UserEntity } from '../repository/User.entity';
import { ProviderEntity } from '../repository/Provider.entity';

config();

const configService = new ConfigService();

/**
 * DataSource configuration for TypeORM migrations
 * 
 * This DataSource is used specifically for running migrations in user-auth-service.
 * It includes all entities used by this service.
 * 
 * Usage:
 *   npx typeorm migration:run -d src/database/connection.ts
 *   npx typeorm migration:revert -d src/database/connection.ts
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.get<string>('DB_HOST', 'localhost'),
  port: configService.get<number>('DB_PORT', 5432),
  username: configService.get<string>('DB_USERNAME', 'postgres'),
  password: configService.get<string>('DB_PASSWORD', 'password'),
  database: configService.get<string>('DB_DATABASE') || configService.get<string>('DB_NAME', 'shop_auth'),
  synchronize: false, // Disable synchronize for migrations
  logging: true,
  entities: [UserEntity, ProviderEntity],
  migrations: [
    join(__dirname, '../migrations/**/*.ts'),
    join(__dirname, '../../dist/user-auth-service/src/migrations/**/*.js'),
  ],
  migrationsTableName: 'migrations',
});

