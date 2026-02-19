export default {
  displayName: 'catalog-service',
  preset: '../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../coverage/catalog-service',
  coverageReporters: ['text', 'lcov', 'cobertura'],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.spec.ts',
    '<rootDir>/src/**/*.spec.ts',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/../../$1',
    '^@shop/shared$': '<rootDir>/../shared/src/index.ts',
    '^@shop/shared/(.*)$': '<rootDir>/../shared/src/$1',
  },
  roots: ['<rootDir>/src'],
  moduleDirectories: ['node_modules', '<rootDir>/../..'],
};

