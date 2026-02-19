import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CityEntity } from './City.entity';

/**
 * City Repository for data access operations
 *
 * This repository encapsulates all database operations related to cities,
 * providing a clean abstraction layer between the service layer and data access.
 */
@Injectable()
export class CityRepository {
  constructor(
    @InjectRepository(CityEntity)
    private readonly repo: Repository<CityEntity>,
  ) {}

  /**
   * Retrieves all non-deleted cities from the database
   *
   * Returns a list of all cities that have not been soft-deleted.
   * The query automatically filters out cities where deleted = true.
   * Returns an empty array if no active cities exist.
   *
   * @returns Promise<CityEntity[]> - Array of all active city entities
   */
  async findAll(): Promise<CityEntity[]> {
    return this.repo.find({ 
      where: { deleted: false },
      order: { name: 'ASC' },
    });
  }

  /**
   * Finds a city by its ID
   *
   * @param id - City ID to search for
   * @returns Promise<CityEntity | null> - City entity if found, null otherwise
   */
  async findById(id: number): Promise<CityEntity | null> {
    return this.repo.findOne({ where: { id, deleted: false } });
  }

  /**
   * Finds a city by its name
   *
   * @param name - City name to search for
   * @returns Promise<CityEntity | null> - City entity if found, null otherwise
   */
  async findByName(name: string): Promise<CityEntity | null> {
    return this.repo.findOne({ where: { name, deleted: false } });
  }

  /**
   * Creates a new city entity
   *
   * @param cityData - Partial city data
   * @returns CityEntity - Created city entity (not yet saved)
   */
  create(cityData: Partial<CityEntity>): CityEntity {
    return this.repo.create(cityData);
  }

  /**
   * Saves a city entity to the database
   *
   * @param city - City entity to save
   * @returns Promise<CityEntity> - Saved city entity
   */
  async save(city: CityEntity): Promise<CityEntity> {
    return this.repo.save(city);
  }
}

