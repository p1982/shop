import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { CartRepository } from '../repository/cart.repository';
import { CartItemRepository } from '../repository/cart-item.repository';
import { ProductRepository } from '../repository/product.repository';
import { CartEntity } from '../repository/Cart.entity';
import { CartItemEntity } from '../repository/CartItem.entity';
import { ProductEntity } from '../repository/Product.entity';

/**
 * Cart Module
 *
 * This module encapsulates all cart-related functionality:
 * - Shopping cart management
 * - Cart items management
 * - Cart data access (Repository Pattern)
 *
 * Dependencies:
 * - TypeORM: Database access for CartEntity and CartItemEntity
 * - ProductModule: For product validation
 */
@Module({
  imports: [
    // Register entities for TypeORM repository injection
    TypeOrmModule.forFeature([CartEntity, CartItemEntity, ProductEntity]),
  ],
  // Service providers for dependency injection
  providers: [
    CartRepository,
    CartItemRepository,
    ProductRepository,
    CartService,
  ],
  // Controller for handling microservice RPC calls
  controllers: [CartController],
  // Export service for use in other modules
  exports: [CartService],
})
export class CartModule {}
