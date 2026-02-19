import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { AddressEntity } from './Address.entity';

/**
 * City Entity
 *
 * Represents a city in the database.
 * This entity stores information about cities, primarily in Ukraine.
 * This entity is used by TypeORM to map database records to TypeScript objects.
 */
@Entity()
export class CityEntity {
  /**
   * Primary key - Auto-generated unique identifier
   */
  @PrimaryGeneratedColumn()
  id: number;

  /**
   * City name in Ukrainian
   */
  @Column({ type: 'varchar', length: 100 })
  name: string;

  /**
   * City name in English (optional, for internationalization)
   */
  @Column({ type: 'varchar', length: 100, nullable: true })
  nameEn: string | null;

  /**
   * Region/oblast name where the city is located
   */
  @Column({ type: 'varchar', length: 100, nullable: true })
  region: string | null;

  /**
   * Postal code prefix (optional)
   */
  @Column({ type: 'varchar', length: 10, nullable: true })
  postalCode: string | null;

  /**
   * Soft delete flag
   * When true, city is disabled but data is retained
   */
  @Column({ type: 'boolean', default: false })
  deleted: boolean;

  /**
   * One-to-many relationship with Address
   * A city can have multiple addresses
   */
  @OneToMany(() => AddressEntity, (address) => address.city, {
    cascade: false,
  })
  addresses: AddressEntity[];

  /**
   * Timestamp when city was created
   * Automatically set by TypeORM on entity creation
   */
  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  /**
   * Timestamp when city was last updated
   * Automatically updated by TypeORM on entity modification
   */
  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

