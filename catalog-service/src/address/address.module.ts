import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AddressService } from './address.service';
import { AddressController } from './address.controller';
import { AddressRepository } from '../repository/address.repository';
import { AddressEntity } from '../repository/Address.entity';
import { CityModule } from '../city/city.module';
import { CityRepository } from '../repository/city.repository';
import { CityEntity } from '../repository/City.entity';
import { CacheModule } from '../cache/cache.module';

/**
 * Address Module
 *
 * This module encapsulates all address-related functionality:
 * - Address management
 * - Address data access (Repository Pattern)
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([AddressEntity, CityEntity]),
    CityModule,
    CacheModule,
  ],
  providers: [AddressRepository, CityRepository, AddressService],
  controllers: [AddressController],
  exports: [AddressService],
})
export class AddressModule {}

