import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * Cache Service for Redis operations
 *
 * This service provides:
 * - Key-value caching with TTL support
 * - Cache invalidation
 * - Connection management
 *
 * Used for caching frequently accessed data like products and categories
 * to reduce database load and improve response times.
 */
@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private client: Redis;
  private isConnected = false;
  private isEnabled = true;
  private maxRetryAttempts = 10;
  private retryCount = 0;
  private hasReachedMaxRetries = false;
  private reconnectCheckInterval: NodeJS.Timeout | null = null;
  private readonly reconnectCheckIntervalMs = 30000; // Check every 30 seconds

  constructor(private readonly configService: ConfigService) {}

  /**
   * Initialize Redis connection on module initialization
   */
  async onModuleInit() {
    // Check if Redis is enabled via environment variable
    const redisEnabled = this.configService.get<string>('REDIS_ENABLED');
    if (redisEnabled === 'false' || redisEnabled === '0') {
      this.isEnabled = false;
      this.logger.warn('Redis caching is disabled via REDIS_ENABLED environment variable');
      return;
    }

    const host = this.configService.get<string>('REDIS_HOST') || 'localhost';
    const port = this.configService.get<number>('REDIS_PORT') || 6379;

    this.logger.log(`Attempting to connect to Redis at ${host}:${port}`);

    this.client = new Redis({
      host,
      port,
      retryStrategy: (times) => {
        this.retryCount = times;
        
        // After max attempts, stop aggressive retrying but set up periodic check
        if (times > this.maxRetryAttempts) {
          if (!this.hasReachedMaxRetries) {
            this.hasReachedMaxRetries = true;
            this.logger.warn(
              `Redis connection failed after ${this.maxRetryAttempts} attempts. ` +
              `Cache service will continue without Redis. ` +
              `Will check Redis availability every ${this.reconnectCheckIntervalMs / 1000} seconds.`,
            );
            this.isConnected = false;
            this.startPeriodicReconnectCheck(host, port);
          }
          return null; // Stop aggressive retrying
        }

        const delay = Math.min(times * 50, 2000);
        if (times <= 3 || times % 5 === 0) {
          // Log first 3 attempts and every 5th attempt to avoid log spam
          this.logger.warn(
            `Redis connection retry attempt ${times}/${this.maxRetryAttempts} to ${host}:${port} (delay: ${delay}ms)`,
          );
        }
        return delay;
      },
      maxRetriesPerRequest: 3,
      connectTimeout: 10000,
      lazyConnect: false,
      enableOfflineQueue: false, // Don't queue commands when disconnected
    });

    this.client.on('connect', () => {
      this.logger.log(`Connected to Redis at ${host}:${port}`);
      this.isConnected = true;
      this.retryCount = 0; // Reset retry count on successful connection
      this.hasReachedMaxRetries = false; // Reset flag on successful connection
      this.stopPeriodicReconnectCheck(); // Stop periodic checks once connected
    });

    this.client.on('ready', () => {
      this.logger.log(`Redis client ready at ${host}:${port}`);
      this.isConnected = true;
    });

    this.client.on('error', (error: Error & { errors?: Error[]; code?: string }) => {
      this.isConnected = false;
      
      // Don't log errors if we've already reached max retries and are in periodic check mode
      if (this.hasReachedMaxRetries) {
        return; // Silently ignore errors during periodic check phase
      }
      
      // Only log errors during initial connection attempts
      if (this.retryCount <= this.maxRetryAttempts) {
        let errorDetails = '';
        
        // Handle AggregateError (contains multiple errors)
        if (error.name === 'AggregateError' && Array.isArray(error.errors)) {
          const errors = error.errors.map((err, index) => {
            const errMsg = err?.message || err?.toString() || 'Unknown error';
            const errCode = (err as Error & { code?: string })?.code || 'NO_CODE';
            return `  Error ${index + 1}: ${errMsg} (code: ${errCode})`;
          }).join('\n');
          
          errorDetails = `AggregateError with ${error.errors.length} error(s):\n${errors}`;
        } else {
          const errorMessage = error?.message || error?.toString() || 'Unknown error';
          const errorCode = error?.code || 'NO_CODE';
          errorDetails = `${errorMessage} (code: ${errorCode})`;
        }

        // Only log first few errors to avoid spam
        if (this.retryCount <= 3 || this.retryCount % 5 === 0) {
          this.logger.error(
            `Redis connection error at ${host}:${port}: ${errorDetails}`,
          );
        }
      }
    });

    this.client.on('close', () => {
      this.isConnected = false;
      // Don't log close events - they're too frequent during connection failures
      // Error events already provide sufficient information
    });

    this.client.on('reconnecting', () => {
      // Don't log reconnecting events - they're too frequent during connection failures
      // Retry attempts are already logged in retryStrategy
    });
  }

  /**
   * Start periodic check for Redis availability
   */
  private startPeriodicReconnectCheck(host: string, port: number) {
    if (this.reconnectCheckInterval) {
      return; // Already running
    }

    this.reconnectCheckInterval = setInterval(async () => {
      if (this.isConnected || !this.client) {
        return;
      }

      try {
        // Try to ping Redis - this will trigger reconnection if available
        await this.client.ping();
        // If ping succeeds, connection is established
        this.retryCount = 0; // Reset retry count
        this.logger.log(`Redis became available at ${host}:${port}. Reconnected successfully.`);
      } catch {
        // Redis still not available, silently continue
        // Connection will be retried on next interval
      }
    }, this.reconnectCheckIntervalMs);
  }

  /**
   * Stop periodic reconnect check
   */
  private stopPeriodicReconnectCheck() {
    if (this.reconnectCheckInterval) {
      clearInterval(this.reconnectCheckInterval);
      this.reconnectCheckInterval = null;
    }
  }

  /**
   * Close Redis connection on module destruction
   */
  async onModuleDestroy() {
    this.stopPeriodicReconnectCheck();
    
    if (this.client) {
      await this.client.quit();
      this.logger.log('Redis connection closed');
    }
  }

  /**
   * Get value from cache by key
   *
   * @param key - Cache key
   * @returns Promise<string | null> - Cached value or null if not found
   */
  async get(key: string): Promise<string | null> {
    if (!this.isEnabled || !this.client || !this.isConnected) {
      return null;
    }
    try {
      return await this.client.get(key);
    } catch {
      // Silently fail - cache is optional
      return null;
    }
  }

  /**
   * Set value in cache with optional TTL
   *
   * @param key - Cache key
   * @param value - Value to cache
   * @param ttlSeconds - Time to live in seconds (optional)
   * @returns Promise<'OK' | null> - 'OK' on success, null on error
   */
  async set(
    key: string,
    value: string,
    ttlSeconds?: number,
  ): Promise<'OK' | null> {
    if (!this.isEnabled || !this.client || !this.isConnected) {
      return null;
    }
    try {
      if (ttlSeconds) {
        return await this.client.setex(key, ttlSeconds, value);
      }
      return await this.client.set(key, value);
    } catch {
      // Silently fail - cache is optional
      return null;
    }
  }

  /**
   * Delete a key from cache
   *
   * @param key - Cache key to delete
   * @returns Promise<number> - Number of keys deleted
   */
  async del(key: string): Promise<number> {
    if (!this.isEnabled || !this.client || !this.isConnected) {
      return 0;
    }
    try {
      return await this.client.del(key);
    } catch {
      // Silently fail - cache is optional
      return 0;
    }
  }

  /**
   * Delete multiple keys matching a pattern
   *
   * @param pattern - Pattern to match keys (e.g., 'product:*')
   * @returns Promise<number> - Number of keys deleted
   */
  async delPattern(pattern: string): Promise<number> {
    if (!this.isEnabled || !this.client || !this.isConnected) {
      return 0;
    }
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length === 0) {
        return 0;
      }
      return await this.client.del(...keys);
    } catch {
      // Silently fail - cache is optional
      return 0;
    }
  }

  /**
   * Check if a key exists in cache
   *
   * @param key - Cache key to check
   * @returns Promise<boolean> - True if key exists
   */
  async exists(key: string): Promise<boolean> {
    if (!this.isEnabled || !this.client || !this.isConnected) {
      return false;
    }
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch {
      // Silently fail - cache is optional
      return false;
    }
  }

  /**
   * Get and parse JSON value from cache
   *
   * @param key - Cache key
   * @returns Promise<T | null> - Parsed JSON object or null
   */
  async getJSON<T>(key: string): Promise<T | null> {
    try {
      const value = await this.get(key);
      if (!value) {
        return null;
      }
      return JSON.parse(value) as T;
    } catch (error) {
      const errorMessage = error?.message || error?.toString() || 'Unknown error';
      this.logger.error(`Error parsing JSON from cache key ${key}: ${errorMessage}`);
      return null;
    }
  }

  /**
   * Set JSON value in cache
   *
   * @param key - Cache key
   * @param value - Object to cache
   * @param ttlSeconds - Time to live in seconds (optional)
   * @returns Promise<'OK' | null> - 'OK' on success, null on error
   */
  async setJSON<T>(
    key: string,
    value: T,
    ttlSeconds?: number,
  ): Promise<'OK' | null> {
    try {
      const jsonString = JSON.stringify(value);
      return await this.set(key, jsonString, ttlSeconds);
    } catch (error) {
      const errorMessage = error?.message || error?.toString() || 'Unknown error';
      this.logger.error(`Error setting JSON to cache key ${key}: ${errorMessage}`);
      return null;
    }
  }
}
