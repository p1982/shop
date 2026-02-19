import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AddressEntity } from './Address.entity';

/**
 * Address Repository for data access operations
 *
 * This repository encapsulates all database operations related to addresses,
 * providing a clean abstraction layer between the service layer and data access.
 */
@Injectable()
export class AddressRepository {
  constructor(
    @InjectRepository(AddressEntity)
    private readonly repo: Repository<AddressEntity>,
  ) {}

  /**
   * Creates a new address entity
   *
   * @param addressData - Partial address data
   * @returns AddressEntity - Created address entity (not yet saved)
   */
  create(addressData: Partial<AddressEntity>): AddressEntity {
    return this.repo.create(addressData);
  }

  /**
   * Saves an address entity to the database
   *
   * @param address - Address entity to save
   * @returns Promise<AddressEntity> - Saved address entity
   */
  async save(address: AddressEntity): Promise<AddressEntity> {
    return this.repo.save(address);
  }

  /**
   * Finds an address by its ID
   *
   * @param id - Address ID to search for
   * @returns Promise<AddressEntity | null> - Address entity if found, null otherwise
   */
  async findById(id: number): Promise<AddressEntity | null> {
    return this.repo.findOne({ 
      where: { id, deleted: false },
      relations: ['city'],
    });
  }

  /**
   * Finds all addresses for a specific user
   *
   * @param userId - User ID
   * @returns Promise<AddressEntity[]> - Array of user's addresses
   */
  async findByUserId(userId: number): Promise<AddressEntity[]> {
    return this.repo.find({
      where: { userId, deleted: false },
      relations: ['city'],
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  /**
   * Finds the default address for a user
   *
   * @param userId - User ID
   * @returns Promise<AddressEntity | null> - Default address if found, null otherwise
   */
  async findDefaultByUserId(userId: number): Promise<AddressEntity | null> {
    return this.repo.findOne({
      where: { userId, isDefault: true, deleted: false },
      relations: ['city'],
    });
  }
}

