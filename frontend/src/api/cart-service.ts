import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { ENDPOINTS, CartResponse } from '@shop/shared';

class CartService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  async getCart(): Promise<CartResponse> {
    return this.get(ENDPOINTS.CART);
  }

  async addItem(productId: number, quantity: number = 1): Promise<any> {
    return this.post(ENDPOINTS.CART_ADD_ITEM, { productId, quantity });
  }

  async updateItem(itemId: number, quantity: number): Promise<any> {
    const endpoint = ENDPOINTS.CART_UPDATE_ITEM.replace(':itemId', itemId.toString());
    return this.put(endpoint, { quantity });
  }

  async removeItem(itemId: number): Promise<any> {
    const endpoint = ENDPOINTS.CART_REMOVE_ITEM.replace(':itemId', itemId.toString());
    return this.delete(endpoint);
  }

  async clearCart(): Promise<any> {
    return this.delete(ENDPOINTS.CART_CLEAR);
  }
}

const cartService = new CartService();

export default cartService;

