import { Exclude } from 'class-transformer';
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ProviderEntity } from './Provider.entity';

/**
 * User Entity
 *
 * Represents a user in the database with authentication and authorization data.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 *
 * Security considerations:
 * - Password and refreshTokenHash are excluded from serialization (@Exclude)
 * - Email is unique to prevent duplicate accounts
 * - Soft delete pattern (deleted flag) for data retention
 */
@Entity()
export class UserEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * User password hash (bcrypt)
   * Excluded from JSON serialization for security
   */
  @Column({ nullable: true })
  @Exclude()
  password: string | null;

  /**
   * User full name
   */
  @Column({ nullable: true })
  name: string | null;

  /**
   * User email address (unique, normalized to lowercase)
   * Used for authentication and account identification
   */
  @Column({ nullable: true, unique: true })
  email: string | null;

  /**
   * User profile photo URL
   * Stores the URL/path to the user's profile photo
   */
  @Column({ type: 'varchar', length: 500, nullable: true })
  photoUrl: string | null;

  /**
   * Soft delete flag
   * When true, user account is disabled but data is retained
   */
  @Column({ type: 'boolean', default: false })
  deleted: boolean;

  /**
   * User role for authorization
   * Default: 'customer'
   * Options: 'admin', 'customer', 'seller'
   */
  @Column({ type: 'varchar', length: 20, default: 'customer' })
  role: 'admin' | 'customer' | 'seller';

  /**
   * Hashed refresh token for token invalidation
   * Excluded from JSON serialization for security
   * Used to invalidate refresh tokens on logout or security events
   */
  @Column({ nullable: true })
  @Exclude()
  refreshTokenHash: string | null;

  @Column({ nullable: true })
  @Exclude()
  providerId: number;

  @Column({ type: 'boolean', default: false })
  @Exclude()
  isEmailConfirmed: boolean;

  /**
   * Password reset token
   * Used for password reset flow
   * Excluded from JSON serialization for security
   */
  @Column({ nullable: true })
  @Exclude()
  resetToken: string | null;

  /**
   * Password reset token expiration date
   * Token is valid for 1 hour
   */
  @Column({ type: 'timestamp', nullable: true })
  @Exclude()
  resetTokenExpiry: Date | null;

  @OneToOne(() => ProviderEntity, (provider) => provider.user, { cascade: true })
  @Exclude()
  @JoinColumn({ name: 'providerId' })
  provider: ProviderEntity;

  /**
   * Timestamp when user was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when user was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
