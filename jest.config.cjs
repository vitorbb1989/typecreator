// jest.config.cjs
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts'],
  transform: {
    '^.+\\.tsx?$': 'ts-jest', // garante que .ts/.tsx vão pro ts-jest, não pro Babel
  },
  moduleFileExtensions: ['ts', 'js', 'json', 'node'],
};
