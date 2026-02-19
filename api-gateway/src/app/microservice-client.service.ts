import { Injectable, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ResilientMicroserviceClient } from './resilient-microservice-client.service';

/**
 * Microservice Client Service
 *
 * This service provides a clean interface for calling microservices
 * with circuit breaker protection. It wraps the ResilientMicroserviceClient
 * and provides typed methods for each microservice.
 */
@Injectable()
export class MicroserviceClientService {
  constructor(
    @Inject('USER_AUTH_SERVICE')
    private readonly userAuthClient: ClientProxy,
    @Inject('CATEGORY_SERVICE')
    private readonly categoryClient: ClientProxy,
    private readonly resilientClient: ResilientMicroserviceClient,
  ) {}

  /**
   * Calls user authentication service with circuit breaker protection
   *
   * @param pattern - Message pattern (e.g., 'auth.signin')
   * @param data - Request data
   * @returns Promise with response
   */
  async callUserAuthService<T = unknown>(
    pattern: string,
    data: unknown,
  ): Promise<T> {
    return this.resilientClient.send<T>(
      this.userAuthClient,
      'USER_AUTH_SERVICE',
      pattern,
      data,
    );
  }

  /**
   * Calls category service with circuit breaker protection
   *
   * @param pattern - Message pattern (e.g., 'category.getProducts')
   * @param data - Request data
   * @returns Promise with response
   */
  async callCategoryService<T = unknown>(
    pattern: string,
    data: unknown,
  ): Promise<T> {
    return this.resilientClient.send<T>(
      this.categoryClient,
      'CATEGORY_SERVICE',
      pattern,
      data,
    );
  }
}
