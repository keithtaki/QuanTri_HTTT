module.exports = {
  ...require('./jest.config.cjs'),
  testMatch: ['**/test/api/**/*.spec.ts'],
  testTimeout: 30000,
};
