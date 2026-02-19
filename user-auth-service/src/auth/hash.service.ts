import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

/**
 * Hash Service for password hashing and verification
 *
 * This service encapsulates all password hashing operations,
 * providing a clean abstraction layer for password management.
 *
 * Benefits:
 * - Separation of Concerns: Hashing logic separated from business logic
 * - Testability: Easy to mock in unit tests
 * - Maintainability: Changes to hashing algorithm don't affect service logic
 * - Single Responsibility: Focused solely on password operations
 */
@Injectable()
export class HashService {
  private readonly saltRounds = 10;

  /**
   * Hashes a password using bcrypt
   *
   * @param password - Plain text password to hash
   * @returns Promise<string> - Hashed password
   */
  async hash(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(this.saltRounds);
    return bcrypt.hash(password, salt);
  }

  /**
   * Compares a plain text password with a hashed password
   *
   * @param plainPassword - Plain text password to compare
   * @param hashedPassword - Hashed password to compare against
   * @returns Promise<boolean> - True if passwords match, false otherwise
   */
  async compare(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}
