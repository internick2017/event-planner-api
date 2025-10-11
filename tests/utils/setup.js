/**
 * Jest setup file for global test configuration
 * This file runs before all test files
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/event-planner-test';

// Global test timeout (30 seconds)
jest.setTimeout(30000);

// Mock console methods to reduce noise during tests
global.console = {
  ...console,
  // Uncomment the following lines if you want to suppress console output during tests
  // log: jest.fn(),
  // warn: jest.fn(),
  // error: jest.fn(),
};

// Global beforeEach for all tests
beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
});

// Global afterEach for all tests
afterEach(() => {
  // Clean up any side effects after each test
  jest.restoreAllMocks();
});

// Handle unhandled promise rejections in tests
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Global test utilities
global.testUtils = {
  // Add any global test utilities here
  sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Helper to generate random test data
  generateRandomId: () => Math.random().toString(36).substr(2, 9),
  
  // Helper to create test dates
  createTestDate: (daysFromNow = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date;
  },
};