import { Controller } from '@nestjs/common';
import { OrderService } from './order.service';
import { MessagePattern } from '@nestjs/microservices';
import { OrderEntity } from '../repository/Order.entity';

/**
 * Order controller for handling microservice order requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * order operations to the OrderService.
 */
@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  /**
   * Handles order confirmation requests from API Gateway
   *
   * @param params - Object containing user ID, user email, and optional address ID
   * @returns Promise<OrderEntity> - Created order
   */
  @MessagePattern('order.confirm')
  async confirmOrder(params: {
    userId: number;
    userEmail: string;
    addressId?: number | null;
  }): Promise<OrderEntity> {
    return this.orderService.confirmOrder(params.userId, params.userEmail, params.addressId);
  }
}

