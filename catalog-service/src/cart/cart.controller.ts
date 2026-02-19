import { Controller } from '@nestjs/common';
import { CartService } from './cart.service';
import { MessagePattern } from '@nestjs/microservices';
import { CartEntity } from '../repository/Cart.entity';
import { CartItemEntity } from '../repository/CartItem.entity';

/**
 * Cart controller for handling microservice cart requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * cart operations to the CartService.
 */
@Controller()
export class CartController {
  constructor(private readonly cartService: CartService) {}

  /**
   * Handles get cart requests from API Gateway
   *
   * @param params - Object containing user ID
   * @returns Promise<CartEntity> - User's cart
   */
  @MessagePattern('cart.get')
  async getCart(params: { userId: number }): Promise<CartEntity> {
    return this.cartService.getCart(params.userId);
  }

  /**
   * Handles add item to cart requests from API Gateway
   *
   * @param params - Object containing user ID, product ID, and optional quantity
   * @returns Promise<CartItemEntity> - Added cart item
   */
  @MessagePattern('cart.addItem')
  async addItem(params: {
    userId: number;
    productId: number;
    quantity?: number;
  }): Promise<CartItemEntity> {
    return this.cartService.addItem(
      params.userId,
      params.productId,
      params.quantity,
    );
  }

  /**
   * Handles update item quantity requests from API Gateway
   *
   * @param params - Object containing user ID, item ID, and quantity
   * @returns Promise<CartItemEntity> - Updated cart item
   */
  @MessagePattern('cart.updateItemQuantity')
  async updateItemQuantity(params: {
    userId: number;
    itemId: number;
    quantity: number;
  }): Promise<CartItemEntity> {
    return this.cartService.updateItemQuantity(
      params.userId,
      params.itemId,
      params.quantity,
    );
  }

  /**
   * Handles remove item from cart requests from API Gateway
   *
   * @param params - Object containing user ID and item ID
   * @returns Promise<void>
   */
  @MessagePattern('cart.removeItem')
  async removeItem(params: {
    userId: number;
    itemId: number;
  }): Promise<void> {
    return this.cartService.removeItem(params.userId, params.itemId);
  }

  /**
   * Handles clear cart requests from API Gateway
   *
   * @param params - Object containing user ID
   * @returns Promise<void>
   */
  @MessagePattern('cart.clear')
  async clearCart(params: { userId: number }): Promise<void> {
    return this.cartService.clearCart(params.userId);
  }
}
