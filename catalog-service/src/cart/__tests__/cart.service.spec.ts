import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { CartService } from '../cart.service';
import { CartRepository } from '../../repository/cart.repository';
import { CartItemRepository } from '../../repository/cart-item.repository';
import { ProductRepository } from '../../repository/product.repository';
import { CartEntity } from '../../repository/Cart.entity';
import { CartItemEntity } from '../../repository/CartItem.entity';
import { ProductEntity } from '../../repository/Product.entity';

describe('CartService', () => {
  let service: CartService;
  let cartRepository: jest.Mocked<CartRepository>;
  let cartItemRepository: jest.Mocked<CartItemRepository>;
  let productRepository: jest.Mocked<ProductRepository>;

  const mockProduct: ProductEntity = {
    id: 1,
    title: 'Test Product',
    description: 'Test Description',
    price: 99.99,
    categoryId: 1,
    deleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ProductEntity;

  const mockCart: CartEntity = {
    id: 1,
    userId: 1,
    items: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  } as CartEntity;

  const mockCartItem: CartItemEntity = {
    id: 1,
    cartId: 1,
    productId: 1,
    quantity: 1,
    product: mockProduct,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as CartItemEntity;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CartService,
        {
          provide: CartRepository,
          useValue: {
            findByUserId: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: CartItemRepository,
          useValue: {
            findByCartAndProduct: jest.fn(),
            findByCartId: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            deleteByCartId: jest.fn(),
          },
        },
        {
          provide: ProductRepository,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CartService>(CartService);
    cartRepository = module.get(CartRepository);
    cartItemRepository = module.get(CartItemRepository);
    productRepository = module.get(ProductRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getCart', () => {
    it('should return existing cart', async () => {
      // Arrange
      const userId = 1;
      cartRepository.findByUserId.mockResolvedValue(mockCart);

      // Act
      const result = await service.getCart(userId);

      // Assert
      expect(result).toEqual(mockCart);
      expect(cartRepository.findByUserId).toHaveBeenCalledWith(userId);
    });

    it('should create cart if not exists', async () => {
      // Arrange
      const userId = 1;
      cartRepository.findByUserId.mockResolvedValue(null);
      cartRepository.create.mockReturnValue(mockCart);
      cartRepository.save.mockResolvedValue(mockCart);

      // Act
      const result = await service.getCart(userId);

      // Assert
      expect(result).toEqual(mockCart);
      expect(cartRepository.create).toHaveBeenCalledWith({ userId });
      expect(cartRepository.save).toHaveBeenCalledWith(mockCart);
    });
  });

  describe('addItem', () => {
    it('should add new item to cart', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;
      const quantity = 1;

      productRepository.findById.mockResolvedValue(mockProduct);
      cartRepository.findByUserId.mockResolvedValue(mockCart);
      cartItemRepository.findByCartAndProduct.mockResolvedValue(null);
      cartItemRepository.create.mockReturnValue(mockCartItem);
      cartItemRepository.save.mockResolvedValue(mockCartItem);

      // Act
      const result = await service.addItem(userId, productId, quantity);

      // Assert
      expect(result).toEqual(mockCartItem);
      expect(productRepository.findById).toHaveBeenCalledWith(productId);
      expect(cartItemRepository.create).toHaveBeenCalledWith({
        cartId: mockCart.id,
        productId,
        quantity,
      });
    });

    it('should update quantity if item already exists', async () => {
      // Arrange
      const userId = 1;
      const productId = 1;
      const quantity = 2;
      const existingItem = { ...mockCartItem, quantity: 1 };

      productRepository.findById.mockResolvedValue(mockProduct);
      cartRepository.findByUserId.mockResolvedValue(mockCart);
      cartItemRepository.findByCartAndProduct.mockResolvedValue(existingItem);
      cartItemRepository.save.mockResolvedValue({
        ...existingItem,
        quantity: 3,
      });

      // Act
      const result = await service.addItem(userId, productId, quantity);

      // Assert
      expect(result.quantity).toBe(3);
      expect(cartItemRepository.save).toHaveBeenCalled();
    });

    it('should throw RpcException when product not found', async () => {
      // Arrange
      const userId = 1;
      const productId = 999;
      productRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(service.addItem(userId, productId)).rejects.toThrow(
        RpcException,
      );
    });
  });

  describe('updateItemQuantity', () => {
    it('should update item quantity', async () => {
      // Arrange
      const userId = 1;
      const itemId = 1;
      const quantity = 5;

      cartRepository.findByUserId.mockResolvedValue(mockCart);
      cartItemRepository.findByCartId.mockResolvedValue([mockCartItem]);
      cartItemRepository.save.mockResolvedValue({
        ...mockCartItem,
        quantity,
      });

      // Act
      const result = await service.updateItemQuantity(
        userId,
        itemId,
        quantity,
      );

      // Assert
      expect(result.quantity).toBe(quantity);
      expect(cartItemRepository.save).toHaveBeenCalled();
    });

    it('should throw RpcException when quantity is invalid', async () => {
      // Arrange
      const userId = 1;
      const itemId = 1;
      const quantity = 0;

      // Act & Assert
      await expect(
        service.updateItemQuantity(userId, itemId, quantity),
      ).rejects.toThrow(RpcException);
    });

    it('should throw RpcException when item not found', async () => {
      // Arrange
      const userId = 1;
      const itemId = 999;
      const quantity = 5;

      cartRepository.findByUserId.mockResolvedValue(mockCart);
      cartItemRepository.findByCartId.mockResolvedValue([]);

      // Act & Assert
      await expect(
        service.updateItemQuantity(userId, itemId, quantity),
      ).rejects.toThrow(RpcException);
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', async () => {
      // Arrange
      const userId = 1;
      const itemId = 1;

      cartRepository.findByUserId.mockResolvedValue(mockCart);
      cartItemRepository.findByCartId.mockResolvedValue([mockCartItem]);
      cartItemRepository.delete.mockResolvedValue(undefined);

      // Act
      await service.removeItem(userId, itemId);

      // Assert
      expect(cartItemRepository.delete).toHaveBeenCalledWith(itemId);
    });

    it('should throw RpcException when item not found', async () => {
      // Arrange
      const userId = 1;
      const itemId = 999;

      cartRepository.findByUserId.mockResolvedValue(mockCart);
      cartItemRepository.findByCartId.mockResolvedValue([]);

      // Act & Assert
      await expect(service.removeItem(userId, itemId)).rejects.toThrow(
        RpcException,
      );
    });
  });

  describe('clearCart', () => {
    it('should clear all items from cart', async () => {
      // Arrange
      const userId = 1;

      cartRepository.findByUserId.mockResolvedValue(mockCart);
      cartItemRepository.deleteByCartId.mockResolvedValue(undefined);

      // Act
      await service.clearCart(userId);

      // Assert
      expect(cartItemRepository.deleteByCartId).toHaveBeenCalledWith(
        mockCart.id,
      );
    });
  });
});
