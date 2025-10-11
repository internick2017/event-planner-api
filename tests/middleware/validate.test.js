const validate = require('../../middleware/validate');

describe('Validation Middleware', () => {
  let mockReq, mockRes, mockNext;

  beforeEach(() => {
    mockReq = {
      body: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
  });

  describe('saveEvent', () => {
    it('should pass validation with valid event data', () => {
      mockReq.body = {
        title: 'Test Event',
        description: 'Test Description',
        date: '2025-12-01',
        endDate: '2025-12-01',
        time: '18:00',
        venueId: '507f1f77bcf86cd799439013',
        category: 'Conference',
        organizer: 'Test Organizer',
        price: 50,
        status: 'scheduled'
      };

      validate.saveEvent(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should fail validation with missing required fields', () => {
      mockReq.body = {
        title: '', // Empty title
        description: 'Test Description'
      };

      validate.saveEvent(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          errors: expect.any(Object)
        })
      );
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should fail validation with invalid date format', () => {
      mockReq.body = {
        title: 'Test Event',
        description: 'Test Description',
        date: 'invalid-date',
        time: '18:00',
        venueId: '507f1f77bcf86cd799439013',
        category: 'Conference',
        organizer: 'Test Organizer',
        price: 50,
        status: 'active'
      };

      validate.saveEvent(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should fail validation with invalid price', () => {
      mockReq.body = {
        title: 'Test Event',
        description: 'Test Description',
        date: '2025-12-01',
        time: '18:00',
        venueId: '507f1f77bcf86cd799439013',
        category: 'Conference',
        organizer: 'Test Organizer',
        price: -10, // Negative price
        status: 'scheduled'
      };

      validate.saveEvent(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });

  describe('saveVenue', () => {
    it('should pass validation with valid venue data', () => {
      mockReq.body = {
        name: 'Test Venue',
        address: '123 Main St',
        city: 'Test City',
        state: 'NY',
        country: 'USA',
        zipcode: '12345',
        capacity: 500
      };

      validate.saveVenue(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockNext).toHaveBeenCalledWith();
    });

    it('should fail validation with missing required fields', () => {
      mockReq.body = {
        name: '', // Empty name
        address: '123 Main St'
      };

      validate.saveVenue(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should fail validation with invalid capacity', () => {
      mockReq.body = {
        name: 'Test Venue',
        address: '123 Main St',
        city: 'Test City',
        state: 'NY',
        country: 'USA',
        zipcode: '12345',
        capacity: 0 // Invalid capacity
      };

      validate.saveVenue(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockNext).not.toHaveBeenCalled();
    });
  });
});