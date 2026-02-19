import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheService } from './cache.service';

/**
 * Cache Module
 *
 * Provides Redis caching functionality for the catalog service.
 * Marked as @Global() to make CacheService available across all modules.
 *
 * Dependencies:
 * - ConfigModule: For Redis configuration (REDIS_HOST, REDIS_PORT)
 * - ioredis: Redis client library
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [CacheService],
  exports: [CacheService],
})
export class CacheModule {}
