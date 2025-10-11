# Testing Guide for Event Planner API

This guide explains how to set up and run unit tests for the Event Planner API using Jest.

## Setup

### 1. Install Dependencies

```bash
npm install
```

This will install Jest and related testing dependencies:
- `jest`: The main testing framework
- `@types/jest`: TypeScript definitions for Jest (helpful for IDE support)
- `supertest`: For testing HTTP endpoints (useful for integration tests)

### 2. Test Structure

The tests are organized in the `tests/` directory:

```
tests/
├── controllers/           # Controller unit tests
│   ├── eventsController.test.js
│   └── venuesController.test.js
└── utils/                # Test utilities and setup
    ├── setup.js          # Global test configuration
    └── testHelpers.js    # Common test helper functions
```

## Running Tests

### Basic Commands

```bash
# Run all tests
npm test

# Run tests in watch mode (re-runs when files change)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

### Advanced Jest Commands

```bash
# Run specific test file
npx jest tests/controllers/eventsController.test.js

# Run tests matching a pattern
npx jest --testNamePattern="should create"

# Run tests with verbose output
npx jest --verbose

# Update snapshots (if using snapshot testing)
npx jest --updateSnapshot
```

## Test Features

### 1. Mocking

The tests use Jest's mocking capabilities to:
- Mock the MongoDB database connection
- Mock external dependencies
- Create isolated unit tests

Example:
```javascript
// Mock the database module
jest.mock('../../data/database');

// Setup mock implementation
mongodb.getDatabase.mockReturnValue(mockDb);
```

### 2. Test Helpers

Common test utilities are available in `tests/utils/testHelpers.js`:

```javascript
const { createMockReq, createMockRes, sampleEvents } = require('../utils/testHelpers');

// Use helpers in your tests
const mockReq = createMockReq({ params: { id: 'test-id' } });
const mockRes = createMockRes();
```

### 3. Custom Matchers

Custom Jest matchers for domain-specific assertions:

```javascript
expect('507f1f77bcf86cd799439011').toBeValidObjectId();
```

### 4. Coverage Reports

Coverage reports show which parts of your code are tested:
- Text summary in terminal
- HTML report in `coverage/` directory
- LCOV format for CI/CD integration

## Writing New Tests

### 1. Test File Naming

- Name test files with `.test.js` suffix
- Place in appropriate subdirectory under `tests/`
- Mirror the structure of your source code

### 2. Test Structure

```javascript
describe('ControllerName', () => {
  let mockReq, mockRes;

  beforeEach(() => {
    // Setup mocks before each test
    mockReq = createMockReq();
    mockRes = createMockRes();
  });

  describe('methodName', () => {
    it('should do something successfully', async () => {
      // Arrange
      const expectedResult = { success: true };
      
      // Act
      await controller.methodName(mockReq, mockRes);
      
      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(expectedResult);
    });

    it('should handle errors', async () => {
      // Test error scenarios
    });
  });
});
```

### 3. Testing Best Practices

1. **AAA Pattern**: Arrange, Act, Assert
2. **One assertion per test**: Focus on testing one behavior
3. **Descriptive test names**: Clearly describe what is being tested
4. **Mock external dependencies**: Keep tests isolated
5. **Test both success and error cases**: Ensure comprehensive coverage

## Integration with CI/CD

The test configuration is set up for easy integration with continuous integration:

```bash
# In your CI pipeline
npm ci
npm run test:coverage
```

## Common Jest Matchers

```javascript
// Equality
expect(actual).toBe(expected);          // Strict equality (===)
expect(actual).toEqual(expected);       // Deep equality

// Truthiness
expect(actual).toBeTruthy();
expect(actual).toBeFalsy();
expect(actual).toBeNull();
expect(actual).toBeUndefined();

// Numbers
expect(actual).toBeGreaterThan(3);
expect(actual).toBeCloseTo(4.2, 1);

// Strings
expect('Hello World').toMatch(/World/);
expect('Hello World').toContain('World');

// Arrays
expect(['A', 'B', 'C']).toContain('A');
expect(['A', 'B', 'C']).toHaveLength(3);

// Exceptions
expect(() => {
  throw new Error('Wrong!');
}).toThrow('Wrong!');

// Async
await expect(promise).resolves.toBe('success');
await expect(promise).rejects.toThrow('error');

// Mock functions
expect(mockFunction).toHaveBeenCalled();
expect(mockFunction).toHaveBeenCalledWith(arg1, arg2);
expect(mockFunction).toHaveBeenCalledTimes(1);
```

## Debugging Tests

### 1. Debug Mode
```bash
# Run Jest in debug mode
node --inspect-brk node_modules/.bin/jest --runInBand
```

### 2. Console Output
```javascript
// Add debug output in tests
console.log('Debug info:', mockRes.status.mock.calls);
```

### 3. VS Code Debugging
Add to `.vscode/launch.json`:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Jest Tests",
  "program": "${workspaceFolder}/node_modules/.bin/jest",
  "args": ["--runInBand"],
  "console": "integratedTerminal",
  "internalConsoleOptions": "neverOpen"
}
```

## Additional Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Jest Matchers](https://jestjs.io/docs/expect)
- [Mocking with Jest](https://jestjs.io/docs/mock-functions)
- [Testing Async Code](https://jestjs.io/docs/asynchronous)