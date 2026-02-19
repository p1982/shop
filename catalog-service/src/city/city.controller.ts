import { Controller } from '@nestjs/common';
import { CityResponse, CitiesResponse } from '@shop/shared';
import { CityService } from './city.service';
import { MessagePattern } from '@nestjs/microservices';

/**
 * City controller for handling microservice city requests
 *
 * This controller receives RPC calls from the API Gateway and delegates
 * city operations to the CityService.
 */
@Controller()
export class CityController {
  constructor(private readonly cityService: CityService) {}

  /**
   * Handles get all cities requests from API Gateway
   *
   * @returns Promise<CitiesResponse> - List of all cities
   */
  @MessagePattern('city.findAll')
  async findAll(): Promise<CitiesResponse> {
    const cities = await this.cityService.findAll();
    return {
      success: true,
      data: cities,
    };
  }

  /**
   * Handles get city by ID requests from API Gateway
   *
   * @param params - Object containing city ID
   * @returns Promise<CityResponse> - City data
   */
  @MessagePattern('city.findById')
  async findById(params: { id: number }): Promise<CityResponse> {
    const city = await this.cityService.findById(params.id);
    return {
      success: true,
      data: city,
    };
  }

  /**
   * Handles create city requests from API Gateway
   *
   * @param params - Object containing city data
   * @returns Promise<CityResponse> - Created city data
   */
  @MessagePattern('city.create')
  async create(params: {
    name: string;
    nameEn?: string | null;
    region?: string | null;
    postalCode?: string | null;
  }): Promise<CityResponse> {
    const city = await this.cityService.create(params);
    return {
      success: true,
      data: city,
    };
  }
}

