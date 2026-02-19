import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { AppDataSource } from '../database/connection';

// Mock dotenv config
jest.mock('dotenv', () => ({
  config: jest.fn(),
}));

// Mock ConfigService
jest.mock('@nestjs/config', () => ({
  ConfigService: jest.fn().mockImplementation(() => ({
    get: jest.fn(),
  })),
}));

describe('Database Connection', () => {
  let mockConfigService: jest.Mocked<ConfigService>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockConfigService = new ConfigService() as jest.Mocked<ConfigService>;
  });

  describe('AppDataSource configuration', () => {
    it('should be defined', () => {
      expect(AppDataSource).toBeDefined();
    });

    it('should be an instance of DataSource', () => {
      expect(AppDataSource).toBeInstanceOf(DataSource);
    });

    it('should have correct database type', () => {
      expect(AppDataSource.options.type).toBe('postgres');
    });

    it('should have synchronize enabled', () => {
      expect(AppDataSource.options.synchronize).toBe(true);
    });

    it('should have logging enabled', () => {
      expect(AppDataSource.options.logging).toBe(true);
    });

    it('should have empty entities array', () => {
      expect(AppDataSource.options.entities).toEqual([]);
    });

    it('should have correct migrations path', () => {
      expect(AppDataSource.options.migrations).toEqual([
        'dist/src/migrations/**/*.js',
      ]);
    });
  });

  describe('Environment configuration', () => {
    it('should use ConfigService for database configuration', () => {
      // Verify that ConfigService is instantiated
      expect(ConfigService).toHaveBeenCalled();
    });

    it('should have database configuration options', () => {
      const options = AppDataSource.options;
      expect(options).toHaveProperty('host');
      expect(options).toHaveProperty('port');
      expect(options).toHaveProperty('username');
      expect(options).toHaveProperty('password');
      expect(options).toHaveProperty('database');
    });
  });

  describe('DataSource options', () => {
    it('should have all required database options', () => {
      const options = AppDataSource.options;

      expect(options).toHaveProperty('type');
      expect(options).toHaveProperty('host');
      expect(options).toHaveProperty('port');
      expect(options).toHaveProperty('username');
      expect(options).toHaveProperty('password');
      expect(options).toHaveProperty('database');
      expect(options).toHaveProperty('synchronize');
      expect(options).toHaveProperty('logging');
      expect(options).toHaveProperty('entities');
      expect(options).toHaveProperty('migrations');
    });

    it('should have correct option types', () => {
      const options = AppDataSource.options;

      expect(typeof options.type).toBe('string');
      expect(typeof options.synchronize).toBe('boolean');
      expect(typeof options.logging).toBe('boolean');
      expect(Array.isArray(options.entities)).toBe(true);
      expect(Array.isArray(options.migrations)).toBe(true);
    });
  });

  describe('DataSource methods', () => {
    it('should have initialize method', () => {
      expect(typeof AppDataSource.initialize).toBe('function');
    });

    it('should have destroy method', () => {
      expect(typeof AppDataSource.destroy).toBe('function');
    });

    it('should have isInitialized property', () => {
      expect(typeof AppDataSource.isInitialized).toBe('boolean');
    });
  });

  describe('Environment setup', () => {
    it('should have dotenv configuration', () => {
      // Verify that dotenv config is available
      const { config } = require('dotenv');
      expect(config).toBeDefined();
    });
  });
});
