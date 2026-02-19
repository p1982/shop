import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FavoriteService } from './favorite.service';
import { FavoriteController } from './favorite.controller';
import { FavoriteRepository } from '../repository/favorite.repository';
import { ProductRepository } from '../repository/product.repository';
import { ProductTranslationRepository } from '../repository/product-translation.repository';
import { FavoriteEntity } from '@shop/shared/server-index';
import { ProductEntity } from '../repository/Product.entity';
import { ProductTranslationEntity } from '../repository/ProductTranslation.entity';

/**
 * Favorite Module
 *
 * This module encapsulates all favorite-related functionality:
 * - Favorite products management
 * - Favorite data access (Repository Pattern)
 *
 * Dependencies:
 * - TypeORM: Database access for FavoriteEntity
 * - ProductModule: For product validation
 */
@Module({
  imports: [
    // Register entities for TypeORM repository injection
    TypeOrmModule.forFeature([FavoriteEntity, ProductEntity, ProductTranslationEntity]),
  ],
  // Service providers for dependency injection
  providers: [FavoriteRepository, ProductRepository, ProductTranslationRepository, FavoriteService],
  // Controller for handling microservice RPC calls
  controllers: [FavoriteController],
  // Export service for use in other modules
  exports: [FavoriteService],
})
export class FavoriteModule {}
