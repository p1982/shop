import { ApiResponse } from './common';
import { CityEntity } from './entities';

// City related types
export type City = CityEntity;

// API response types
export type CityResponse = ApiResponse<City>;
export type CitiesResponse = ApiResponse<City[]>;

