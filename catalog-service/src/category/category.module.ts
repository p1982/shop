import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { CategoryRepository } from '../repository/category.repository';
import { CategoryEntity } from '../repository/Category.entity';
import { CategoryTranslationEntity } from '../repository/CategoryTranslation.entity';
import { CategoryTranslationRepository } from '../repository/category-translation.repository';
import { ProductModule } from '../product/product.module';

/**
 * Category Module
 *
 * This module encapsulates all category-related functionality:
 * - Category management
 * - Category data access (Repository Pattern)
 *
 * Dependencies:
 * - TypeORM: Database access for CategoryEntity
 * - ProductModule: For accessing ProductService (used in category.getProducts)
 */
@Module({
  imports: [
    // Register CategoryEntity and CategoryTranslationEntity for TypeORM repository injection
    TypeOrmModule.forFeature([CategoryEntity, CategoryTranslationEntity]),
    // Import ProductModule to use ProductService in CategoryController
    ProductModule,
  ],
  // Service providers for dependency injection
  providers: [CategoryRepository, CategoryTranslationRepository, CategoryService],
  // Controller for handling microservice RPC calls
  controllers: [CategoryController],
})
export class CategoryModule {}
