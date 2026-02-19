import { ApiResponse } from './common';
import { AddressEntity } from './entities';

// Address related types
export type Address = AddressEntity;

// API response types
export type AddressResponse = ApiResponse<Address>;
export type AddressesResponse = ApiResponse<Address[]>;

