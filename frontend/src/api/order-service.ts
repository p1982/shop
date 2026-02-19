import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { ENDPOINTS, ApiResponse } from '@shop/shared';
import { sessionStorage } from '@/store/user/session-storage';

/**
 * Order Service
 * 
 * Handles order-related API calls including:
 * - Confirming orders from user's cart
 * 
 * All methods require user authentication.
 * 
 * @example
 * ```typescript
 * import orderService from '@/api/order-service';
 * 
 * // Confirm order with address
 * const order = await orderService.confirmOrder(123);
 * ```
 */
class OrderService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  /**
   * Confirm order
   * 
   * Confirms an order from the user's cart. This operation:
   * - Creates an order from cart items
   * - Associates the order with the provided address (if any)
   * - Clears the user's cart
   * - Sends a confirmation email to the user
   * 
   * Requires user authentication. User data is automatically retrieved from session storage.
   * 
   * @param addressId - Optional address ID for delivery. If not provided, order will be created without address.
   * @returns Promise resolving to order confirmation data with order ID and message
   * @throws Error if user is not authenticated or cart is empty
   * 
   * @example
   * ```typescript
   * // Confirm order with delivery address
   * const order = await orderService.confirmOrder(123);
   * console.log(order.data.orderId); // Order ID
   * 
   * // Confirm order without address
   * const orderWithoutAddress = await orderService.confirmOrder();
   * ```
   */
  async confirmOrder(addressId?: number | null): Promise<ApiResponse<{ orderId: number; message: string }>> {
    const user = sessionStorage.getUser();
    if (!user || !user.id || !user.email) {
      throw new Error('User not authenticated');
    }
    return this.post(ENDPOINTS.ORDER_CONFIRM, {
      userId: user.id,
      userEmail: user.email,
      addressId: addressId || null,
    });
  }
}

const orderService = new OrderService();

export default orderService;

