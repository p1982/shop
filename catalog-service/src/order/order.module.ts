import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderRepository } from '../repository/order.repository';
import { OrderItemRepository } from '../repository/order-item.repository';
import { CartModule } from '../cart/cart.module';
import { EmailService } from '../email/email.service';
import { OrderEntity } from '../repository/Order.entity';
import { OrderItemEntity } from '../repository/OrderItem.entity';

/**
 * Order Module
 *
 * This module encapsulates all order-related functionality:
 * - Order creation and management
 * - Order confirmation
 * - Email notifications
 *
 * Dependencies:
 * - TypeORM: Database access for OrderEntity and OrderItemEntity
 * - CartModule: For cart operations
 * - EmailService: For sending order confirmation emails
 */
@Module({
  imports: [
    // Register entities for TypeORM repository injection
    TypeOrmModule.forFeature([OrderEntity, OrderItemEntity]),
    // Import CartModule to use CartService
    CartModule,
  ],
  // Service providers for dependency injection
  providers: [
    OrderRepository,
    OrderItemRepository,
    EmailService,
    OrderService,
  ],
  // Controller for handling microservice RPC calls
  controllers: [OrderController],
  // Export service for use in other modules
  exports: [OrderService],
})
export class OrderModule {}

