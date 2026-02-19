import { ApiResponse } from './common';
import { CategoryEntity } from './entities';

// Category related types
export type Category = CategoryEntity;

// API response types
export type CategoryResponse = ApiResponse<Category>;
export type CategoriesResponse = ApiResponse<Category[]>;
