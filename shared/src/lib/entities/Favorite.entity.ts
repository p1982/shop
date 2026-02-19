import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

@Entity()
export class FavoriteEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  userId!: number;

  @Column()
  productId!: number;

  // Relations - можуть бути використані в конкретних мікросервісах
  // @ManyToOne(() => UserEntity, user => user.favorites)
  // @JoinColumn({ name: 'userId' })
  // user?: UserEntity;

  // @ManyToOne(() => ProductEntity, product => product.favorites)
  // @JoinColumn({ name: 'productId' })
  // product?: ProductEntity;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
}
