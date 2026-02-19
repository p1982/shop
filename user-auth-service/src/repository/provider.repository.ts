import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions } from 'typeorm';
import { ProviderEntity } from './Provider.entity';

/**
 * Provider Repository for data access operations
 *
 * This repository encapsulates all database operations related to providers,
 * providing a clean abstraction layer between the service layer and data access.
 *
 * Benefits:
 * - Separation of Concerns: Data access logic separated from business logic
 * - Testability: Easy to mock in unit tests
 * - Maintainability: Changes to database schema don't affect service logic
 * - DRY Principle: Reusable repository methods
 */
@Injectable()
export class ProviderRepository {
  constructor(
    @InjectRepository(ProviderEntity)
    private readonly repo: Repository<ProviderEntity>,
  ) {}

  /**
   * Finds a provider by query options
   *
   * @param query - FindOneOptions query object
   * @returns Promise<ProviderEntity | null> - Provider entity if found, null otherwise
   */
  findOne(query: FindOneOptions<ProviderEntity>): Promise<ProviderEntity | null> {
    return this.repo.findOne(query);
  }

  /**
   * Creates a new provider entity (does not save to database)
   *
   * @param providerData - Provider data to create
   * @returns ProviderEntity - Created provider entity
   */
  create(providerData: Partial<ProviderEntity>): ProviderEntity {
    return this.repo.create(providerData);
  }

  /**
   * Saves a provider entity to the database
   *
   * @param provider - Provider entity to save
   * @returns Promise<ProviderEntity> - Saved provider entity
   */
  async save(provider: ProviderEntity): Promise<ProviderEntity> {
    return this.repo.save(provider);
  }

  /**
   * Finds a provider by ID
   *
   * @param id - Provider ID
   * @returns Promise<ProviderEntity | null> - Provider entity if found, null otherwise
   */
  async findById(id: number): Promise<ProviderEntity | null> {
    return this.repo.findOne({ where: { id } });
  }
}
