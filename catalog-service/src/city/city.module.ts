import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CityService } from './city.service';
import { CityController } from './city.controller';
import { CityRepository } from '../repository/city.repository';
import { CityEntity } from '../repository/City.entity';
import { CacheModule } from '../cache/cache.module';

/**
 * City Module
 *
 * This module encapsulates all city-related functionality:
 * - City management
 * - City data access (Repository Pattern)
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([CityEntity]),
    CacheModule,
  ],
  providers: [CityRepository, CityService],
  controllers: [CityController],
  exports: [CityService],
})
export class CityModule {}

