import { Test, TestingModule } from '@nestjs/testing';
import { RpcException } from '@nestjs/microservices';
import { CartController } from '../cart.controller';
import { CartService } from '../cart.service';
import { CartEntity } from '../../repository/Cart.entity';
import { CartItemEntity } from '../../repository/CartItem.entity';

describe('CartController', () => {
  let controller: CartController;
  let cartService: jest.Mocked<CartService>;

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
    createdAt: new Date(),
    updatedAt: new Date(),
  } as CartItemEntity;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CartController],
      providers: [
        {
          provide: CartService,
          useValue: {
            getCart: jest.fn(),
            addItem: jest.fn(),
            updateItemQuantity: jest.fn(),
            removeItem: jest.fn(),
            clearCart: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CartController>(CartController);
    cartService = module.get(CartService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getCart', () => {
    it('should return user cart', async () => {
      // Arrange
      const params = { userId: 1 };
      cartService.getCart.mockResolvedValue(mockCart);

      // Act
      const result = await controller.getCart(params);

      // Assert
      expect(result).toEqual(mockCart);
      expect(cartService.getCart).toHaveBeenCalledWith(1);
    });
  });

  describe('addItem', () => {
    it('should add item to cart', async () => {
      // Arrange
      const params = { userId: 1, productId: 1, quantity: 1 };
      cartService.addItem.mockResolvedValue(mockCartItem);

      // Act
      const result = await controller.addItem(params);

      // Assert
      expect(result).toEqual(mockCartItem);
      expect(cartService.addItem).toHaveBeenCalledWith(1, 1, 1);
    });

    it('should use default quantity when not provided', async () => {
      // Arrange
      const params = { userId: 1, productId: 1 };
      cartService.addItem.mockResolvedValue(mockCartItem);

      // Act
      const result = await controller.addItem(params);

      // Assert
      expect(result).toEqual(mockCartItem);
      expect(cartService.addItem).toHaveBeenCalledWith(1, 1, undefined);
    });
  });

  describe('updateItemQuantity', () => {
    it('should update item quantity', async () => {
      // Arrange
      const params = { userId: 1, itemId: 1, quantity: 5 };
      cartService.updateItemQuantity.mockResolvedValue({
        ...mockCartItem,
        quantity: 5,
      });

      // Act
      const result = await controller.updateItemQuantity(params);

      // Assert
      expect(result.quantity).toBe(5);
      expect(cartService.updateItemQuantity).toHaveBeenCalledWith(1, 1, 5);
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart', async () => {
      // Arrange
      const params = { userId: 1, itemId: 1 };
      cartService.removeItem.mockResolvedValue(undefined);

      // Act
      await controller.removeItem(params);

      // Assert
      expect(cartService.removeItem).toHaveBeenCalledWith(1, 1);
    });
  });

  describe('clearCart', () => {
    it('should clear all items from cart', async () => {
      // Arrange
      const params = { userId: 1 };
      cartService.clearCart.mockResolvedValue(undefined);

      // Act
      await controller.clearCart(params);

      // Assert
      expect(cartService.clearCart).toHaveBeenCalledWith(1);
    });
  });
});
