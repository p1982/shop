# Routes Comparison: Backend vs Frontend

## Summary
This document compares all API endpoints between backend (API Gateway) and frontend to ensure everything is connected and working.

## Backend Routes (API Gateway)

### Authentication Routes
- ✅ `POST /api/auth/signup` - User registration
- ✅ `POST /api/auth/signin` - User authentication  
- ✅ `GET /api/auth/profile` - Get user profile
- ✅ `POST /api/auth/profile/update` - Update user profile ✅ **IMPLEMENTED**
- ✅ `POST /api/auth/forgot-password` - Forgot password
- ✅ `POST /api/auth/reset-password` - Reset password

### Product Routes
- ✅ `GET /api/products` - Get all products (with search, pagination, filters)
- ✅ `GET /api/products/:id` - Get single product

### Category Routes
- ✅ `GET /api/categories` - Get all categories
- ⚠️ `GET /api/categories/:id` - **NOT IMPLEMENTED** in API Gateway (exists in shared types)

### Cart Routes
- ⚠️ All cart routes are **NOT IMPLEMENTED** in API Gateway:
  - `GET /api/cart` - Get user cart
  - `POST /api/cart/items` - Add item to cart
  - `PUT /api/cart/items/:itemId` - Update cart item
  - `DELETE /api/cart/items/:itemId/remove` - Remove cart item
  - `POST /api/cart/clear` - Clear cart

### Order Routes
- ✅ `POST /api/orders/confirm` - Confirm order

### City Routes
- ✅ `GET /api/cities` - Get all cities
- ✅ `POST /api/cities/:id` - Get city by ID (should be GET, but implemented as POST)
- ✅ `POST /api/cities` - Create city

### Address Routes
- ✅ `POST /api/addresses` - Create address
- ✅ `POST /api/addresses/user/:userId` - Get user addresses (should be GET, but implemented as POST)
- ✅ `POST /api/addresses/:id` - Get address by ID (should be GET, but implemented as POST)

### Favorite Routes
- ⚠️ All favorite routes are **NOT IMPLEMENTED** in API Gateway:
  - `GET /api/favorites` - Get user favorites
  - `POST /api/favorites/:productId` - Add favorite
  - `DELETE /api/favorites/:productId/remove` - Remove favorite
  - `GET /api/favorites/:productId/check` - Check if favorite

## Frontend API Services

### Auth Service (`auth-service.ts`)
- ✅ `signup()` - Uses `POST /api/auth/signup`
- ✅ `signin()` - Uses `POST /api/auth/signin`
- ✅ `getProfile()` - Uses `GET /api/auth/profile` ✅ **ADDED**
- ✅ `forgotPassword()` - Uses `POST /api/auth/forgot-password`
- ✅ `resetPassword()` - Uses `POST /api/auth/reset-password`
- ✅ `updateProfile()` - Uses `POST /api/auth/profile/update` ✅ **ADDED**

### User Service
- ❌ **MISSING** - No user service exists, but profile is accessed via auth service

### Product Service (`product-services.ts`)
- ✅ `getProducts()` - Uses `GET /api/products`
- ✅ `getProductById()` - Uses `GET /api/products/:id` ✅ **ADDED**
- ✅ Supports search, pagination, filters via query parameters

### Category Service (`category-services.ts`)
- ✅ `getCategories()` - Uses `GET /api/categories`
- ⚠️ `getCategoryById()` - Uses `GET /api/categories/:id` - **NOT IMPLEMENTED in backend** (kept for compatibility)

### Cart Service (`cart-service.ts`)
- ⚠️ All methods exist but routes are **NOT IMPLEMENTED** in API Gateway:
  - `getCart()` - Uses `GET /api/cart`
  - `addItem()` - Uses `POST /api/cart/items`
  - `updateItem()` - Uses `PUT /api/cart/items/:itemId`
  - `removeItem()` - Uses `DELETE /api/cart/items/:itemId/remove`
  - `clearCart()` - Uses `POST /api/cart/clear`

### Order Service (`order-service.ts`)
- ✅ `confirmOrder()` - Uses `POST /api/orders/confirm`

### City Service (`city-service.ts`)
- ✅ `getCities()` - Uses `GET /api/cities`
- ✅ `getCityById()` - Uses `POST /api/cities/:id` (should be GET)
- ✅ `createCity()` - Uses `POST /api/cities`

### Address Service (`address-service.ts`)
- ✅ `createAddress()` - Uses `POST /api/addresses`
- ✅ `getUserAddresses()` - Uses `POST /api/addresses/user/:userId` (should be GET)
- ✅ `getAddressById()` - Uses `POST /api/addresses/:id` (should be GET)

### Favorite Service (`favorite-service.ts`)
- ⚠️ All methods exist but routes are **NOT IMPLEMENTED** in API Gateway:
  - `getFavorites()` - Uses `GET /api/favorites`
  - `addFavorite()` - Uses `POST /api/favorites/:productId`
  - `removeFavorite()` - Uses `DELETE /api/favorites/:productId/remove`
  - `checkFavorite()` - Uses `GET /api/favorites/:productId/check`

## Issues Found

### ✅ Fixed Issues
1. **Update Profile** - `POST /api/auth/profile/update` ✅ **FIXED**
   - Backend microservice has `auth.updateProfile` message pattern ✅
   - Frontend has `updateProfile()` method in auth-service ✅
   - DTO exists: `UpdateProfileDto` with `name`, `email`, `photoUrl` ✅

2. **Get Profile** - `GET /api/auth/profile` ✅ **ADDED**
   - Frontend has `getProfile()` method in auth-service ✅

3. **Get Product By ID** - `GET /api/products/:id` ✅ **ADDED**
   - Frontend has `getProductById()` method in product-service ✅

### Missing Routes (Not Critical)
1. **Cart Routes** - All cart routes missing in API Gateway
   - Frontend has cart service but routes don't exist
   - May be handled internally or via microservice

2. **Favorite Routes** - All favorite routes missing in API Gateway
   - Frontend has favorite service but routes don't exist
   - May be handled internally or via microservice

3. **Category by ID** - `GET /api/categories/:id` missing
   - Exists in shared types but not implemented

### HTTP Method Issues
1. **City by ID** - Should be `GET` but implemented as `POST`
2. **Address by ID** - Should be `GET` but implemented as `POST`
3. **User Addresses** - Should be `GET` but implemented as `POST`

## Recommendations

1. ✅ **Update Profile Endpoint** - ✅ **COMPLETED**
   - Backend has `POST /api/auth/profile/update` in API Gateway ✅
   - Frontend has `updateProfile()` method in auth-service ✅
   - UpdateProfile component is connected to API ✅

2. **Fix HTTP Methods** (Priority: MEDIUM)
   - Change city/address routes to use GET instead of POST for read operations
   - Follow RESTful conventions

3. **Add Missing Routes** (Priority: LOW)
   - Implement cart routes if needed
   - Implement favorite routes if needed
   - Add category by ID route if needed

## Database Migration Needed

### User Photo URL Field
- ✅ User entity already has `photoUrl` field defined
- ⚠️ Migration needed to add `photoUrl` column to database if it doesn't exist
- Field type: `varchar(500)`, nullable: `true`

