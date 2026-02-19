// This file is for running migrations after TypeScript compilation
// Use connection.ts for development with ts-node

const { DataSource } = require('typeorm');
const { UserEntity } = require('../repository/User.entity');
const { ProviderEntity } = require('../repository/Provider.entity');

// Load environment variables
require('dotenv').config();

/**
 * DataSource configuration for TypeORM migrations (compiled JavaScript)
 * 
 * This is the compiled version of connection.ts for use with compiled migrations.
 */
const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || process.env.DB_NAME || 'shop_auth',
  synchronize: false,
  logging: true,
  entities: [UserEntity, ProviderEntity],
  migrations: ['dist/user-auth-service/src/migrations/**/*.js'],
  migrationsTableName: 'migrations',
});

module.exports = AppDataSource;

