import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppDataSource, FavoriteEntity } from '@shop/shared/server-index';
import { AppController } from './app.controller';
import { HealthService } from './health.service';
import { CategoryModule } from '../category/category.module';
import { ProductModule } from '../product/product.module';
import { CartModule } from '../cart/cart.module';
import { FavoriteModule } from '../favorite/favorite.module';
import { OrderModule } from '../order/order.module';
import { DatabaseSeedService } from '../database/database-seed.service';
import { CacheModule } from '../cache/cache.module';
import { CityModule } from '../city/city.module';
import { AddressModule } from '../address/address.module';
import { CategoryEntity } from '../repository/Category.entity';
import { CategoryTranslationEntity } from '../repository/CategoryTranslation.entity';
import { ProductEntity } from '../repository/Product.entity';
import { ProductImageEntity } from '../repository/ProductImage.entity';
import { ProductTranslationEntity } from '../repository/ProductTranslation.entity';
import { CartEntity } from '../repository/Cart.entity';
import { CartItemEntity } from '../repository/CartItem.entity';
import { OrderEntity } from '../repository/Order.entity';
import { OrderItemEntity } from '../repository/OrderItem.entity';
import { CityEntity } from '../repository/City.entity';
import { AddressEntity } from '../repository/Address.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        ...AppDataSource.options,
        entities: [
          CategoryEntity,
          CategoryTranslationEntity,
          ProductEntity,
          ProductImageEntity,
          ProductTranslationEntity,
          CartEntity,
          CartItemEntity,
          OrderEntity,
          OrderItemEntity,
          FavoriteEntity,
          CityEntity,
          AddressEntity,
        ],
      }),
    }),
    CacheModule,
    CategoryModule,
    ProductModule,
    CartModule,
    OrderModule,
    FavoriteModule,
    CityModule,
    AddressModule,
  ],
  controllers: [AppController],
  providers: [HealthService, DatabaseSeedService],
})
export class AppModule {}
