import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createRpcException } from '@shop/shared/server-index';
import { OrderRepository } from '../repository/order.repository';
import { OrderItemRepository } from '../repository/order-item.repository';
import { CartService } from '../cart/cart.service';
import { EmailService } from '../email/email.service';
import { OrderEntity } from '../repository/Order.entity';
import { OrderItemEntity } from '../repository/OrderItem.entity';
import { CartItemEntity } from '../repository/CartItem.entity';

/**
 * Order service responsible for order operations
 *
 * This service handles:
 * - Creating orders from cart
 * - Order confirmation
 * - Sending order confirmation emails
 *
 * Uses Repository Pattern for data access and standardized error handling
 * through RpcException for consistent error responses across microservices.
 */
@Injectable()
export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly orderItemRepository: OrderItemRepository,
    private readonly cartService: CartService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Confirms an order from user's cart
   *
   * Creates an order from cart items, clears the cart, and sends confirmation email.
   *
   * @param userId - User ID
   * @param userEmail - User email for sending confirmation
   * @param addressId - Optional address ID for shipping
   * @returns Promise<OrderEntity> - Created order
   */
  async confirmOrder(userId: number, userEmail: string, addressId?: number | null): Promise<OrderEntity> {
    // Step 1: Get user's cart with items
    const cart = await this.cartService.getCart(userId);

    if (!cart || !cart.items || cart.items.length === 0) {
      throw new RpcException(createRpcException('CART_EMPTY'));
    }

    // Step 2: Calculate total
    let total = 0;
    const orderItems: OrderItemEntity[] = [];

    for (const cartItem of cart.items) {
      const product = (cartItem as any).product;
      if (!product) {
        throw new RpcException(createRpcException('PRODUCT_NOT_FOUND'));
      }

      const itemPrice = parseFloat(product.price.toString());
      const itemTotal = itemPrice * cartItem.quantity;
      total += itemTotal;

      // Create order item
      const orderItem = this.orderItemRepository.create({
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        price: itemPrice,
      });

      orderItems.push(orderItem);
    }

    // Step 3: Create order
    const order = this.orderRepository.create({
      userId,
      addressId: addressId || null,
      status: 'confirmed',
      total: parseFloat(total.toFixed(2)),
      items: orderItems,
    });

    const savedOrder = await this.orderRepository.save(order);

    // Step 4: Clear cart
    await this.cartService.clearCart(userId);

    // Step 5: Send confirmation email
    try {
      const emailItems = cart.items.map((item: CartItemEntity) => {
        const product = (item as any).product;
        return {
          productTitle: product?.title || 'Невідомий товар',
          quantity: item.quantity,
          price: parseFloat(product?.price?.toString() || '0') * item.quantity,
        };
      });

      await this.emailService.sendOrderConfirmation(userEmail, {
        orderId: savedOrder.id,
        items: emailItems,
        total,
        orderDate: savedOrder.createdAt,
      });
    } catch (error) {
      console.error('Failed to send order confirmation email:', error);
      // Don't fail order creation if email fails
    }

    // Step 6: Return order with items
    return this.orderRepository.findById(savedOrder.id) as Promise<OrderEntity>;
  }
}

