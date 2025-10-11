// Test utilities for common mocking patterns and helper functions

/**
 * Creates a mock Express request object
 * @param {Object} overrides - Properties to override in the mock request
 * @returns {Object} Mock request object
 */
const createMockReq = (overrides = {}) => ({
  params: {},
  body: {},
  query: {},
  headers: {},
  ...overrides,
});

/**
 * Creates a mock Express response object
 * @param {Object} overrides - Properties to override in the mock response
 * @returns {Object} Mock response object
 */
const createMockRes = (overrides = {}) => {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    setHeader: jest.fn().mockReturnThis(),
    ...overrides,
  };
  return res;
};

/**
 * Creates a mock MongoDB collection with common methods
 * @param {Object} overrides - Methods to override in the mock collection
 * @returns {Object} Mock collection object
 */
const createMockCollection = (overrides = {}) => ({
  find: jest.fn().mockReturnValue({
    toArray: jest.fn().mockResolvedValue([]),
  }),
  findOne: jest.fn().mockResolvedValue(null),
  insertOne: jest.fn().mockResolvedValue({ acknowledged: true }),
  replaceOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
  deleteOne: jest.fn().mockResolvedValue({ deletedCount: 1 }),
  updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
  ...overrides,
});

/**
 * Creates a mock database object
 * @param {Object} collection - Mock collection object
 * @returns {Object} Mock database object
 */
const createMockDatabase = (collection) => ({
  db: jest.fn().mockReturnThis(),
  collection: jest.fn().mockReturnValue(collection),
});

/**
 * Sample test data for events
 */
const sampleEvents = [
  {
    _id: '507f1f77bcf86cd799439011',
    title: 'Tech Conference 2025',
    description: 'Annual technology conference',
    date: '2025-06-15',
    endDate: '2025-06-17',
    time: '09:00',
    venueId: '507f1f77bcf86cd799439031',
    category: 'Conference',
    organizer: 'Tech Corp',
    price: 299,
    status: 'active',
    createdAt: new Date('2025-01-01'),
    updatedAt: null,
  },
  {
    _id: '507f1f77bcf86cd799439012',
    title: 'Music Festival',
    description: 'Summer music festival',
    date: '2025-07-20',
    endDate: '2025-07-22',
    time: '14:00',
    venueId: '507f1f77bcf86cd799439032',
    category: 'Music',
    organizer: 'Music Events Ltd',
    price: 150,
    status: 'active',
    createdAt: new Date('2025-01-15'),
    updatedAt: null,
  },
];

/**
 * Sample test data for venues
 */
const sampleVenues = [
  {
    _id: '507f1f77bcf86cd799439031',
    name: 'Convention Center',
    address: '123 Main Street',
    city: 'New York',
    state: 'NY',
    country: 'USA',
    zipcode: '10001',
    capacity: 5000,
    contactInfo: 'events@conventioncenter.com',
    createdAt: new Date('2025-01-01'),
    updatedAt: null,
  },
  {
    _id: '507f1f77bcf86cd799439032',
    name: 'Outdoor Amphitheater',
    address: '456 Park Avenue',
    city: 'Los Angeles',
    state: 'CA',
    country: 'USA',
    zipcode: '90210',
    capacity: 10000,
    contactInfo: 'booking@amphitheater.com',
    createdAt: new Date('2025-01-01'),
    updatedAt: null,
  },
];

/**
 * Validates ObjectId format
 * @param {string} id - ID to validate
 * @returns {boolean} True if valid ObjectId format
 */
const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * Custom Jest matcher to check if a value is a valid ObjectId
 */
expect.extend({
  toBeValidObjectId(received) {
    const pass = isValidObjectId(received);
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid ObjectId`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid ObjectId`,
        pass: false,
      };
    }
  },
});

module.exports = {
  createMockReq,
  createMockRes,
  createMockCollection,
  createMockDatabase,
  sampleEvents,
  sampleVenues,
  isValidObjectId,
};