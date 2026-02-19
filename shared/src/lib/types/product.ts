import { ApiResponse, PaginatedResponse } from './common';
import { ProductEntity } from './entities';

// Product related types
export type Product = ProductEntity;

// API response types
export type ProductResponse = ApiResponse<ProductEntity>;
export type ProductsResponse = ApiResponse<ProductEntity[]>;
export type ProductsPaginatedResponse = ApiResponse<PaginatedResponse<ProductEntity>>;
