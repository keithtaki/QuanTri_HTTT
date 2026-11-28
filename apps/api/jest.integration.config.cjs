module.exports = {
  ...require('./jest.config.cjs'),
  testMatch: ['**/test/integration/**/*.spec.ts'],
  setupFiles: ['<rootDir>/test/assert-test-db.ts'],
  testTimeout: 30000,
};
