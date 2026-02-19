import type { Config } from 'jest';

const config: Config = {
  displayName: 'frontend',
  preset: '../jest.preset.js',
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      { tsconfig: '<rootDir>/tsconfig.spec.json' },
    ],
  },
  moduleNameMapper: {
    '^next/font/local$': '<rootDir>/__mocks__/next/font/local.ts',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  coverageDirectory: '../coverage/frontend',
  testEnvironment: 'jsdom',
  testMatch: [
    '<rootDir>/src/**/*.spec.{js,jsx,ts,tsx}',
    '<rootDir>/specs/**/*.spec.{js,jsx,ts,tsx}',
  ],
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.spec.json',
    },
  },
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
};

export default config;
