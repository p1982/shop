import {
    Entity,
    Column,
    PrimaryGeneratedColumn,
    OneToOne,
    CreateDateColumn,
    UpdateDateColumn,
  } from 'typeorm';
  import { UserEntity } from './User.entity';
  
  @Entity()
  export class ProviderEntity {
    @PrimaryGeneratedColumn()
    id: number;
  
    @Column()
    name: string;
  
    @Column({ nullable: true })
    externalProviderId: string;
  
    @OneToOne(() => UserEntity, (user) => user.provider, { onDelete: 'CASCADE' })
    user: UserEntity;
  
    @CreateDateColumn({ type: 'timestamp' })
    createdAt: Date;
  
    @UpdateDateColumn({ type: 'timestamp' })
    updatedAt: Date;
  }
  