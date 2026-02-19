import { Controller } from '@nestjs/common';
import {
  ProductResponse,
  ProductsResponse,
  ProductsPaginatedResponse,
  ProductSearchParams,
} from '@shop/shared';
import { ProductService } from './product.service';
import { MessagePattern } from '@nestjs/microservices';

/**
 * Product controller for handling microservice product requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * product operations to the ProductService. It handles:
 * - Product search by ID
 * - Retrieving all products
 * - Finding products by category
 * - Creating new products
 *
 * All methods use MessagePattern decorators to handle microservice communication
 * and return standardized responses with proper error handling.
 *
 * Logging is handled by LoggingMiddleware at the API Gateway level.
 */
@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * Handles product search by ID requests from API Gateway
   *
   * @param params - Object containing product ID parameter, optional locale and userId
   * @returns Promise<ProductResponse> - Product data
   */
  @MessagePattern('product.findById')
  async findById(params: { id: number; locale?: string; userId?: number }): Promise<ProductResponse> {
    const product = await this.productService.findById(params.id, params.locale, params.userId);
    return {
      success: true,
      data: product,
    };
  }

  /**
   * Handles get all products requests from API Gateway
   *
   * @param params - Optional object containing locale and userId
   * @returns Promise<ProductsResponse> - List of all products
   */
  @MessagePattern('product.findAll')
  async findAll(params?: { locale?: string; userId?: number }): Promise<ProductsResponse> {
    const products = await this.productService.findAll(params?.locale, params?.userId);
    return {
      success: true,
      data: products,
    };
  }

  /**
   * Handles get products by category requests from API Gateway
   *
   * @param params - Object containing category ID parameter
   * @returns Promise<ProductsResponse> - List of products in category
   */
  @MessagePattern('product.findByCategoryId')
  async findByCategoryId(params: {
    categoryId: number;
    locale?: string;
  }): Promise<ProductsResponse> {
    const products = await this.productService.findByCategoryId(
      params.categoryId,
      params.locale,
    );
    return {
      success: true,
      data: products,
    };
  }

  /**
   * Handles create product requests from API Gateway
   *
   * @param params - Object containing product data
   * @returns Promise<ProductResponse> - Created product data
   */
  @MessagePattern('product.create')
  async create(params: {
    title: string;
    description?: string;
    price: number;
    categoryId: number;
  }): Promise<ProductResponse> {
    const product = await this.productService.create(params);
    return {
      success: true,
      data: product,
    };
  }

  /**
   * Handles paginated product requests from API Gateway
   *
   * @param params - Object containing pagination parameters
   * @returns Promise<ProductsResponse> - Paginated list of products
   */
  @MessagePattern('product.findWithPagination')
  async findWithPagination(params: {
    skip?: number;
    take?: number;
  }): Promise<ProductsResponse> {
    const products = await this.productService.findWithPagination(
      params.skip,
      params.take,
    );
    return {
      success: true,
      data: products,
    };
  }

  /**
   * Handles product search requests from API Gateway
   *
   * Supports:
   * - Text search in title and description
   * - Filtering by category
   * - Sorting by various fields
   * - Pagination with metadata
   * - Favorite status for authenticated users
   *
   * @param params - Search parameters (search, categoryId, sortBy, sortOrder, page, limit, locale, userId)
   * @returns Promise<ProductsPaginatedResponse> - Paginated search results
   */
  @MessagePattern('product.search')
  async search(params: ProductSearchParams & { locale?: string; userId?: number }): Promise<ProductsPaginatedResponse> {
    const result = await this.productService.search(params);
    return {
      success: true,
      data: {
        data: result.data,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    };
  }
}
