import { ID, Timestamp } from './common';

/**
 * Base Entity Interface
 * 
 * All database entities should extend this interface to ensure consistency.
 * Provides common fields for all entities.
 * 
 * @property id - Unique identifier
 * @property createdAt - Creation timestamp
 * @property updatedAt - Last update timestamp
 * @property deleted - Soft delete flag
 */
export interface BaseEntity {
  id: ID;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deleted: boolean;
}

/**
 * User Entity
 * 
 * Represents a user in the system.
 * 
 * @property name - User's full name
 * @property email - User's email address (unique)
 * @property password - Hashed password (never exposed in API responses)
 * @property role - User role: 'admin', 'customer', or 'seller'
 * @property photoUrl - Optional profile photo URL
 */
export interface UserEntity extends BaseEntity {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'customer' | 'seller';
  photoUrl?: string | null;
}

/**
 * Product Entity
 * 
 * Represents a product in the catalog.
 * 
 * @property title - Product title/name
 * @property description - Product description
 * @property price - Product price (in smallest currency unit, e.g., cents)
 * @property categoryId - ID of the category this product belongs to
 */
export interface ProductEntity extends BaseEntity {
  title: string;
  description: string;
  price: number;
  categoryId: ID;
}

/**
 * Category Entity
 * 
 * Represents a product category.
 * 
 * @property title - Category name/title
 */
export interface CategoryEntity extends BaseEntity {
  title: string;
}

/**
 * Image Entity
 * 
 * Represents a product image.
 * 
 * @property imgUrl - URL or path to the image
 * @property productId - ID of the product this image belongs to
 * @property alt - Alternative text for accessibility
 */
export interface ImageEntity extends BaseEntity {
  imgUrl: string;
  productId: ID;
  alt: string;
}

/**
 * City Entity
 * 
 * Represents a city for address management.
 * 
 * @property name - City name (primary language)
 * @property nameEn - Optional English name
 * @property region - Optional region/oblast name
 * @property postalCode - Optional postal code
 */
export interface CityEntity extends BaseEntity {
  name: string;
  nameEn: string | null;
  region: string | null;
  postalCode: string | null;
}

/**
 * Address Entity
 * 
 * Represents a user's delivery address.
 * 
 * @property userId - ID of the user who owns this address
 * @property cityId - ID of the city
 * @property street - Street name
 * @property building - Building/house number
 * @property apartment - Optional apartment/unit number
 * @property postalCode - Optional postal code
 * @property label - Optional address label (e.g., "Home", "Work")
 * @property isDefault - Whether this is the user's default address
 */
export interface AddressEntity extends BaseEntity {
  userId: ID;
  cityId: ID;
  street: string;
  building: string;
  apartment: string | null;
  postalCode: string | null;
  label: string | null;
  isDefault: boolean;
}
