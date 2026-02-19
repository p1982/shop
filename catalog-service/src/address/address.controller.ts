import { Controller } from '@nestjs/common';
import { AddressResponse, AddressesResponse } from '@shop/shared';
import { AddressService } from './address.service';
import { MessagePattern } from '@nestjs/microservices';

/**
 * Address controller for handling microservice address requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * address operations to the AddressService.
 */
@Controller()
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  /**
   * Handles create address requests from API Gateway
   *
   * @param params - Object containing userId and address data
   * @returns Promise<AddressResponse> - Created address
   */
  @MessagePattern('address.create')
  async create(params: {
    userId: number;
    cityId: number;
    street: string;
    building: string;
    apartment?: string | null;
    postalCode?: string | null;
    label?: string | null;
    isDefault?: boolean;
  }): Promise<AddressResponse> {
    const address = await this.addressService.create(params.userId, {
      cityId: params.cityId,
      street: params.street,
      building: params.building,
      apartment: params.apartment,
      postalCode: params.postalCode,
      label: params.label,
      isDefault: params.isDefault,
    });
    return {
      success: true,
      data: address,
    };
  }

  /**
   * Handles get user addresses requests from API Gateway
   *
   * @param params - Object containing userId
   * @returns Promise<AddressesResponse> - List of user's addresses
   */
  @MessagePattern('address.findByUserId')
  async findByUserId(params: { userId: number }): Promise<AddressesResponse> {
    const addresses = await this.addressService.findByUserId(params.userId);
    return {
      success: true,
      data: addresses,
    };
  }

  /**
   * Handles create address with optional city creation requests from API Gateway
   *
   * Creates a city (if provided) and an address in a single transaction.
   * If city creation fails, the entire operation is rolled back.
   *
   * @param params - Object containing userId, address data, and optional city data
   * @returns Promise<AddressResponse> - Created address
   */
  @MessagePattern('address.createWithCity')
  async createWithCity(params: {
    userId: number;
    cityId?: number;
    street: string;
    building: string;
    apartment?: string | null;
    postalCode?: string | null;
    label?: string | null;
    isDefault?: boolean;
    city?: {
      name: string;
      nameEn?: string | null;
      region?: string | null;
      postalCode?: string | null;
    };
  }): Promise<AddressResponse> {
    const result = await this.addressService.createWithCity(
      params.userId,
      {
        cityId: params.cityId,
        street: params.street,
        building: params.building,
        apartment: params.apartment,
        postalCode: params.postalCode,
        label: params.label,
        isDefault: params.isDefault,
      },
      params.city,
    );
    return {
      success: true,
      data: result.address,
    };
  }

  /**
   * Handles get address by ID requests from API Gateway
   *
   * @param params - Object containing address ID and userId
   * @returns Promise<AddressResponse> - Address data
   */
  @MessagePattern('address.findById')
  async findById(params: { id: number; userId: number }): Promise<AddressResponse> {
    const address = await this.addressService.findById(params.id, params.userId);
    return {
      success: true,
      data: address,
    };
  }
}

