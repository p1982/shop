import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { seedCategories } from './seeds/categories.seed';
import { seedProducts } from './seeds/products.seed';
import { seedCities } from './seeds/cities.seed';

/**
 * Database Seed Service
 *
 * Automatically seeds the database with initial data when the module initializes.
 * This service runs once when the application starts and checks if data already exists
 * before seeding to avoid duplicates.
 *
 * Seeds are run in order:
 * 1. Cities (required for addresses)
 * 2. Categories (required for products)
 * 3. Products (depends on categories)
 */
@Injectable()
export class DatabaseSeedService implements OnModuleInit {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Lifecycle hook that runs after the module is initialized
   * Seeds cities, categories and products if they don't exist
   */
  async onModuleInit() {
    try {
      console.log('🌱 Starting database seed check...');
      
      // Step 1: Seed cities first (addresses depend on cities)
      await seedCities(this.dataSource);
      
      // Step 2: Seed categories (products depend on categories)
      await seedCategories(this.dataSource);
      
      // Step 3: Seed products (after categories are created)
      await seedProducts(this.dataSource);
      
      console.log('✅ Database seed check completed');
    } catch (error) {
      console.error('⚠️  Warning: Failed to seed database:', error);
      // Don't throw error to allow service to continue running
      // Seed can be run manually if needed
    }
  }
}

