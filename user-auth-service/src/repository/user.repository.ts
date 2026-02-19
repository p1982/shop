import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOneOptions } from 'typeorm';
import { UserEntity } from './User.entity';

/**
 * User Repository for data access operations
 *
 * This repository encapsulates all database operations related to users,
 * providing a clean abstraction layer between the service layer and data access.
 *
 * Benefits:
 * - Separation of Concerns: Data access logic separated from business logic
 * - Testability: Easy to mock in unit tests
 * - Maintainability: Changes to database schema don't affect service logic
 * - DRY Principle: Reusable repository methods
 */
@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  /**
   * Finds a user by email address
   *
   * @param query - FindOneOptions query object
   * @returns Promise<UserEntity | null> - User entity if found, null otherwise
   */
  findOne(query: FindOneOptions<UserEntity>): Promise<UserEntity | null> {
    return this.repo.findOne(query);
  }

  /**
   * Creates a new user entity (does not save to database)
   *
   * @param userData - User data to create
   * @returns UserEntity - Created user entity
   */
  create(userData: Partial<UserEntity>): UserEntity {
    return this.repo.create(userData);
  }

  /**
   * Saves a user entity to the database
   *
   * @param user - User entity to save
   * @returns Promise<UserEntity> - Saved user entity
   */
  async save(user: UserEntity): Promise<UserEntity> {
    return this.repo.save(user);
  }

  /**
   * Finds a user by ID
   *
   * @param id - User ID
   * @returns Promise<UserEntity | null> - User entity if found, null otherwise
   */
  async findById(id: number): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  /**
   * Updates the refresh token hash for a user
   *
   * @param id - User ID
   * @param refreshTokenHash - Hashed refresh token to store
   * @returns Promise<void>
   */
  async updateRefreshToken(
    id: number,
    refreshTokenHash: string,
  ): Promise<void> {
    await this.repo.update(id, { refreshTokenHash });
  }

  /**
   * Updates user profile information
   *
   * @param id - User ID
   * @param updateData - Partial user data to update (name, email, photoUrl)
   * @returns Promise<UserEntity> - Updated user entity
   */
  async updateProfile(
    id: number,
    updateData: Partial<Pick<UserEntity, 'name' | 'email' | 'photoUrl'>>,
  ): Promise<UserEntity> {
    const keys = Object.keys(updateData).filter(
      (k) => updateData[k as keyof typeof updateData] !== undefined,
    );
    if (keys.length > 0) {
      await this.repo.update(id, updateData);
    }
    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new Error('User not found after update');
    }
    return updatedUser;
  }

  /**
   * Updates password reset token for a user
   *
   * @param id - User ID
   * @param resetToken - Reset token to store
   * @param resetTokenExpiry - Token expiration date
   * @returns Promise<void>
   */
  async updateResetToken(
    id: number,
    resetToken: string,
    resetTokenExpiry: Date,
  ): Promise<void> {
    await this.repo.update(id, { resetToken, resetTokenExpiry });
  }

  /**
   * Finds a user by reset token
   *
   * @param resetToken - Reset token to search for
   * @returns Promise<UserEntity | null> - User entity if found, null otherwise
   */
  async findByResetToken(resetToken: string): Promise<UserEntity | null> {
    return this.repo.findOne({
      where: { resetToken },
    });
  }

  /**
   * Updates user password
   *
   * @param id - User ID
   * @param passwordHash - Hashed password to store
   * @returns Promise<void>
   */
  async updatePassword(id: number, passwordHash: string): Promise<void> {
    await this.repo.update(id, {
      password: passwordHash,
      resetToken: null,
      resetTokenExpiry: null,
    });
  }
}
