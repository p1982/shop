export default {
  displayName: 'telegram-bot-service',
  preset: '../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../coverage/telegram-bot-service',
  collectCoverage: true,
  coverageReporters: ['text', 'lcov', 'cobertura'],
  testMatch: ['<rootDir>/src/**/__tests__/**/*.spec.ts'],
};

