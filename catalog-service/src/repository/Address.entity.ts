import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CityEntity } from './City.entity';

/**
 * Address Entity
 *
 * Represents a user address in the database.
 * Each address belongs to one user and one city.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 */
@Entity()
export class AddressEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * User ID - Foreign key reference to user
   * Each address belongs to one user
   */
  @Column()
  userId: number;

  /**
   * Foreign key reference to city
   */
  @Column()
  cityId: number;

  /**
   * Many-to-one relationship with City
   * An address belongs to one city
   */
  @ManyToOne(() => CityEntity, { nullable: false })
  @JoinColumn({ name: 'cityId' })
  city: CityEntity;

  /**
   * Street name
   */
  @Column({ type: 'varchar', length: 200 })
  street: string;

  /**
   * Building/house number
   */
  @Column({ type: 'varchar', length: 20 })
  building: string;

  /**
   * Apartment/unit number (optional)
   */
  @Column({ type: 'varchar', length: 20, nullable: true })
  apartment: string | null;

  /**
   * Postal code
   */
  @Column({ type: 'varchar', length: 10, nullable: true })
  postalCode: string | null;

  /**
   * Address label/name (e.g., "Home", "Work", "Office")
   */
  @Column({ type: 'varchar', length: 50, nullable: true })
  label: string | null;

  /**
   * Is this the default address for the user?
   */
  @Column({ type: 'boolean', default: false })
  isDefault: boolean;

  /**
   * Soft delete flag
   * When true, address is disabled but data is retained
   */
  @Column({ type: 'boolean', default: false })
  deleted: boolean;

  /**
   * Timestamp when address was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when address was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

