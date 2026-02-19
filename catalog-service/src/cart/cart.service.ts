import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { createRpcException } from '@shop/shared/server-index';
import { CartRepository } from '../repository/cart.repository';
import { CartItemRepository } from '../repository/cart-item.repository';
import { ProductRepository } from '../repository/product.repository';
import { CartEntity } from '../repository/Cart.entity';
import { CartItemEntity } from '../repository/CartItem.entity';

/**
 * Cart service responsible for shopping cart operations
 *
 * This service handles:
 * - Getting user's cart
 * - Adding items to cart
 * - Updating item quantities
 * - Removing items from cart
 * - Clearing cart
 *
 * Uses Repository Pattern for data access and standardized error handling
 * through RpcException for consistent error responses across microservices.
 */
@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly cartItemRepository: CartItemRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  /**
   * Gets or creates a cart for a user
   *
   * @param userId - User ID
   * @returns Promise<CartEntity> - User's cart
   */
  async getOrCreateCart(userId: number): Promise<CartEntity> {
    let cart = await this.cartRepository.findByUserId(userId);

    if (!cart) {
      cart = this.cartRepository.create({ userId });
      cart = await this.cartRepository.save(cart);
    }

    return cart;
  }

  /**
   * Gets user's cart with all items
   *
   * @param userId - User ID
   * @returns Promise<CartEntity> - User's cart with items
   */
  async getCart(userId: number): Promise<CartEntity> {
    const cart = await this.getOrCreateCart(userId);
    return cart;
  }

  /**
   * Adds a product to the cart or updates quantity if already exists
   *
   * @param userId - User ID
   * @param productId - Product ID
   * @param quantity - Quantity to add (default: 1)
   * @returns Promise<CartItemEntity> - Cart item
   */
  async addItem(
    userId: number,
    productId: number,
    quantity = 1,
  ): Promise<CartItemEntity> {
    // Step 1: Validate product exists
    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new RpcException(createRpcException('PRODUCT_NOT_FOUND'));
    }

    // Step 2: Get or create cart
    const cart = await this.getOrCreateCart(userId);

    // Step 3: Check if item already exists in cart
    let cartItem = await this.cartItemRepository.findByCartAndProduct(
      cart.id,
      productId,
    );

    if (cartItem) {
      // Update quantity if item already exists
      cartItem.quantity += quantity;
      return this.cartItemRepository.save(cartItem);
    } else {
      // Create new cart item
      cartItem = this.cartItemRepository.create({
        cartId: cart.id,
        productId,
        quantity,
      });
      return this.cartItemRepository.save(cartItem);
    }
  }

  /**
   * Updates the quantity of an item in the cart
   *
   * @param userId - User ID
   * @param itemId - Cart item ID
   * @param quantity - New quantity
   * @returns Promise<CartItemEntity> - Updated cart item
   */
  async updateItemQuantity(
    userId: number,
    itemId: number,
    quantity: number,
  ): Promise<CartItemEntity> {
    if (quantity <= 0) {
      throw new RpcException(createRpcException('INVALID_QUANTITY'));
    }

    // Step 1: Get user's cart
    const cart = await this.getOrCreateCart(userId);

    // Step 2: Find item in cart
    const items = await this.cartItemRepository.findByCartId(cart.id);
    const item = items.find((i) => i.id === itemId);

    if (!item) {
      throw new RpcException(createRpcException('CART_ITEM_NOT_FOUND'));
    }

    // Step 3: Update quantity
    item.quantity = quantity;
    return this.cartItemRepository.save(item);
  }

  /**
   * Removes an item from the cart
   *
   * @param userId - User ID
   * @param itemId - Cart item ID
   * @returns Promise<void>
   */
  async removeItem(userId: number, itemId: number): Promise<void> {
    // Step 1: Get user's cart
    const cart = await this.getOrCreateCart(userId);

    // Step 2: Verify item belongs to user's cart
    const items = await this.cartItemRepository.findByCartId(cart.id);
    const item = items.find((i) => i.id === itemId);

    if (!item) {
      throw new RpcException(createRpcException('CART_ITEM_NOT_FOUND'));
    }

    // Step 3: Delete item
    await this.cartItemRepository.delete(itemId);
  }

  /**
   * Clears all items from the cart
   *
   * @param userId - User ID
   * @returns Promise<void>
   */
  async clearCart(userId: number): Promise<void> {
    const cart = await this.getOrCreateCart(userId);
    await this.cartItemRepository.deleteByCartId(cart.id);
  }
}
