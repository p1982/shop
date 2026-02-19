export default {
  displayName: 'api-gateway',
  preset: '../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  moduleNameMapper: {
    '^@shop/shared$': '<rootDir>/../shared/src/index.ts',
    '^@shop/shared/(.*)$': '<rootDir>/../shared/src/$1',
  },
  coverageDirectory: '../coverage/api-gateway',
  collectCoverage: true,
  coverageReporters: ['text', 'lcov', 'cobertura'],
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  testMatch: ['<rootDir>/src/**/*.spec.ts'],
};
