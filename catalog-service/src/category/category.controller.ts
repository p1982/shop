import { Controller } from '@nestjs/common';
import { CategoryResponse, CategoriesResponse, ProductsPaginatedResponse, ProductSearchParams } from '@shop/shared';
import { CategoryService } from './category.service';
import { ProductService } from '../product/product.service';
import { MessagePattern } from '@nestjs/microservices';

/**
 * Category controller for handling microservice category requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * category operations to the CategoryService. It handles:
 * - Category search by name
 * - Retrieving all categories
 *
 * All methods use MessagePattern decorators to handle microservice communication
 * and return standardized responses with proper error handling.
 *
 * Logging is handled by LoggingMiddleware at the API Gateway level.
 */
@Controller()
export class CategoryController {
  constructor(
    private readonly categoryService: CategoryService,
    private readonly productService: ProductService,
  ) {}

  /**
   * Handles category search by name requests from API Gateway
   *
   * Receives category name via RPC call, processes search through CategoryService,
   * and returns category data with localization.
   *
   * @param params - Object containing category name and optional locale
   * @returns Promise<CategoryResponse> - Category data
   */
  @MessagePattern('category.findByName')
  async findByName(params: { title: string; locale?: string }): Promise<CategoryResponse> {
    const category = await this.categoryService.findByName(params.title, params.locale);
    return {
      success: true,
      data: category,
    };
  }

  /**
   * Handles get all categories requests from API Gateway
   *
   * Retrieves a list of all available categories from the database
   * via CategoryService with localization and returns them in a standardized response format.
   *
   * @param params - Optional object containing locale
   * @returns Promise<CategoriesResponse> - List of all categories
   * @throws RpcException - If category service is unavailable or database error occurs
   */
  @MessagePattern('category.findAll')
  async findAllCategory(params?: { locale?: string }): Promise<CategoriesResponse> {
    const categories = await this.categoryService.findAllCategory(params?.locale);
    return {
      success: true,
      data: categories,
    };
  }

  /**
   * Handles get all products requests from API Gateway
   *
   * This method is provided for backward compatibility with API Gateway
   * that uses 'category.getProducts' pattern instead of 'product.findAll'.
   * 
   * Supports pagination parameters and returns metadata (total, page, limit, totalPages).
   * Also includes favorite status for authenticated users.
   *
   * @param params - Optional pagination parameters (page, limit, sortBy, sortOrder, locale, userId)
   * @returns Promise<ProductsPaginatedResponse> - Paginated list of products with metadata
   */
  @MessagePattern('category.getProducts')
  async getProducts(params?: Partial<ProductSearchParams> & { locale?: string; userId?: number }): Promise<ProductsPaginatedResponse> {
    // Use search method with default parameters to get all products with metadata
    const searchParams: ProductSearchParams & { locale?: string; userId?: number } = {
      page: params?.page || 1,
      limit: params?.limit || 100, // Default to 100 items if no limit specified
      sortBy: params?.sortBy || 'createdAt',
      sortOrder: params?.sortOrder || 'desc',
      locale: params?.locale,
      userId: params?.userId,
      ...params,
    };
    
    const result = await this.productService.search(searchParams);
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
