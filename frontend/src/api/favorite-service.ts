import apiInstance from '.';
import ApiServices from './abstract-api-services';
import { ENDPOINTS } from '@shop/shared';

class FavoriteService extends ApiServices {
  constructor() {
    super(apiInstance);
  }

  async getFavorites(): Promise<any> {
    return this.get(ENDPOINTS.FAVORITES);
  }

  async addFavorite(productId: number): Promise<any> {
    const endpoint = ENDPOINTS.FAVORITE_ADD.replace(':productId', productId.toString());
    return this.post(endpoint);
  }

  async removeFavorite(productId: number): Promise<any> {
    const endpoint = ENDPOINTS.FAVORITE_REMOVE.replace(':productId', productId.toString());
    return this.delete(endpoint);
  }

  async checkFavorite(productId: number): Promise<{ data: boolean }> {
    const endpoint = ENDPOINTS.FAVORITE_CHECK.replace(':productId', productId.toString());
    return this.get(endpoint);
  }
}

const favoriteService = new FavoriteService();

export default favoriteService;

