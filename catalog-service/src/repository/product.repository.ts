import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, In } from 'typeorm';
import { ProductEntity } from './Product.entity';
import { ProductSearchParams } from '@shop/shared';

/**
 * Product Repository for data access operations
 *
 * This repository encapsulates all database operations related to products,
 * providing a clean abstraction layer between the service layer and data access.
 *
 * Benefits:
 * - Separation of Concerns: Data access logic separated from business logic
 * - Testability: Easy to mock in unit tests
 * - Maintainability: Changes to database schema don't affect service logic
 * - DRY Principle: Reusable repository methods
 *
 * All queries automatically filter out soft-deleted products (deleted: true)
 * to ensure data integrity and prevent access to removed products.
 */
@Injectable()
export class ProductRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly repo: Repository<ProductEntity>,
  ) {}

  /**
   * Finds a product by ID
   *
   * @param id - Product ID
   * @returns Promise<ProductEntity | null> - Product entity if found, null otherwise
   */
  async findById(id: number): Promise<ProductEntity | null> {
    return this.repo.findOne({
      where: { id, deleted: false },
      relations: ['category', 'images'],
    });
  }

  /**
   * Finds multiple products by IDs
   *
   * @param ids - Array of product IDs
   * @returns Promise<ProductEntity[]> - Array of product entities
   */
  async findByIds(ids: number[]): Promise<ProductEntity[]> {
    if (ids.length === 0) {
      return [];
    }
    return this.repo.find({
      where: { id: In(ids), deleted: false },
      relations: ['category', 'images'],
    });
  }

  /**
   * Finds products by category ID
   *
   * @param categoryId - Category ID
   * @returns Promise<ProductEntity[]> - Array of products in the category
   */
  async findByCategoryId(categoryId: number): Promise<ProductEntity[]> {
    return this.repo.find({
      where: { categoryId, deleted: false },
      relations: ['category', 'images'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Retrieves all non-deleted products from the database
   *
   * @returns Promise<ProductEntity[]> - Array of all active product entities
   */
  async findAll(): Promise<ProductEntity[]> {
    return this.repo.find({
      where: { deleted: false },
      relations: ['category', 'images'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Creates a new product entity (does not save to database)
   *
   * @param productData - Product data to create
   * @returns ProductEntity - Created product entity
   */
  create(productData: Partial<ProductEntity>): ProductEntity {
    return this.repo.create(productData);
  }

  /**
   * Saves a product entity to the database
   *
   * @param product - Product entity to save
   * @returns Promise<ProductEntity> - Saved product entity
   */
  async save(product: ProductEntity): Promise<ProductEntity> {
    return this.repo.save(product);
  }

  /**
   * Finds products with pagination support
   *
   * @param skip - Number of records to skip
   * @param take - Number of records to take
   * @returns Promise<ProductEntity[]> - Array of products
   */
  async findWithPagination(
    skip = 0,
    take = 10,
  ): Promise<ProductEntity[]> {
    return this.repo.find({
      where: { deleted: false },
      relations: ['category', 'images'],
      order: { createdAt: 'DESC' },
      skip,
      take,
    });
  }

  /**
   * Searches products with filtering, sorting, and pagination
   *
   * Supports:
   * - Text search in title and description
   * - Filtering by category
   * - Sorting by various fields (title, price, createdAt, updatedAt)
   * - Pagination with total count
   *
   * @param params - Search parameters (search, categoryId, sortBy, sortOrder, page, limit)
   * @returns Promise with products array and total count
   */
  async search(params: ProductSearchParams): Promise<{
    products: ProductEntity[];
    total: number;
  }> {
    const {
      page = 1,
      limit = 10,
      search,
      categoryId,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    // Calculate pagination
    const skip = (page - 1) * limit;
    const take = limit;

    // If search is provided, use query builder for OR condition
    if (search) {
      const queryBuilder = this.repo
        .createQueryBuilder('product')
        .leftJoinAndSelect('product.category', 'category')
        .leftJoinAndSelect('product.images', 'images')
        .where('product.deleted = :deleted', { deleted: false })
        .andWhere(
          '(product.title LIKE :search OR product.description LIKE :search)',
          { search: `%${search}%` },
        );

      // Add category filter if provided
      if (categoryId) {
        queryBuilder.andWhere('product.categoryId = :categoryId', {
          categoryId,
        });
      }

      // Add sorting
      queryBuilder.orderBy(`product.${sortBy}`, sortOrder.toUpperCase() as 'ASC' | 'DESC');

      // Get total count
      const total = await queryBuilder.getCount();

      // Add pagination
      queryBuilder.skip(skip).take(take);

      // Execute query
      const products = await queryBuilder.getMany();

      return { products, total };
    }

    // Simple query without search
    const whereConditions: FindManyOptions<ProductEntity>['where'] = {
      deleted: false,
    };

    if (categoryId) {
      whereConditions.categoryId = categoryId;
    }

    const order: Record<string, 'ASC' | 'DESC'> = {};
    order[sortBy] = sortOrder.toUpperCase() as 'ASC' | 'DESC';

    const findOptions: FindManyOptions<ProductEntity> = {
      where: whereConditions,
      relations: ['category', 'images'],
      order,
      skip,
      take,
    };

    const [products, total] = await this.repo.findAndCount(findOptions);

    return { products, total };
  }
}
