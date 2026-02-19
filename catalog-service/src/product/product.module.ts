import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { ProductRepository } from '../repository/product.repository';
import { ProductEntity } from '../repository/Product.entity';
import { ProductImageEntity } from '../repository/ProductImage.entity';
import { ProductImageRepository } from '../repository/product-image.repository';
import { ProductTranslationEntity } from '../repository/ProductTranslation.entity';
import { ProductTranslationRepository } from '../repository/product-translation.repository';
import { FavoriteRepository } from '../repository/favorite.repository';
import { FavoriteEntity } from '@shop/shared/server-index';

/**
 * Product Module
 *
 * This module encapsulates all product-related functionality:
 * - Product management
 * - Product data access (Repository Pattern)
 * - Product images management
 *
 * Dependencies:
 * - TypeORM: Database access for ProductEntity and ProductImageEntity
 */
@Module({
  imports: [
    // Register ProductEntity, ProductImageEntity, ProductTranslationEntity, and FavoriteEntity for TypeORM repository injection
    TypeOrmModule.forFeature([ProductEntity, ProductImageEntity, ProductTranslationEntity, FavoriteEntity]),
  ],
  // Service providers for dependency injection
  providers: [ProductRepository, ProductImageRepository, ProductTranslationRepository, FavoriteRepository, ProductService],
  // Controller for handling microservice RPC calls
  controllers: [ProductController],
  // Export service for use in other modules
  exports: [ProductService],
})
export class ProductModule {}
