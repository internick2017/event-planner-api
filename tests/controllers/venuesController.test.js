const venuesController = require('../../controllers/venuesController');
const mongodb = require('../../data/database');
const { ObjectId } = require('mongodb');

// Mock the database module
jest.mock('../../data/database');

describe('Venues Controller', () => {
  let mockReq, mockRes, mockDb, mockCollection;

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Mock request object
    mockReq = {
      params: {},
      body: {},
    };

    // Mock response object
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      send: jest.fn(),
      setHeader: jest.fn(),
    };

    // Mock database and collection
    mockCollection = {
      find: jest.fn(),
      findOne: jest.fn(),
      insertOne: jest.fn(),
      replaceOne: jest.fn(),
      deleteOne: jest.fn(),
    };

    mockDb = {
      db: jest.fn().mockReturnThis(),
      collection: jest.fn().mockReturnValue(mockCollection),
    };

    mongodb.getDatabase.mockReturnValue(mockDb);
  });

  describe('getAll', () => {
    it('should return all venues successfully', async () => {
      const mockVenues = [
        { _id: '507f1f77bcf86cd799439021', name: 'Test Venue 1' },
        { _id: '507f1f77bcf86cd799439022', name: 'Test Venue 2' },
      ];

      mockCollection.find.mockReturnValue({
        toArray: jest.fn().mockResolvedValue(mockVenues),
      });

      await venuesController.getAll(mockReq, mockRes);

      expect(mockCollection.find).toHaveBeenCalled();
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockVenues);
    });

    it('should handle database errors', async () => {
      const errorMessage = 'Database connection failed';
      mockCollection.find.mockReturnValue({
        toArray: jest.fn().mockRejectedValue(new Error(errorMessage)),
      });

      await venuesController.getAll(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ message: errorMessage });
    });
  });

  describe('getSingle', () => {
    it('should return a single venue successfully', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      const mockVenue = { 
        _id: venueId, 
        name: 'Test Venue',
        address: '123 Main St',
        city: 'Test City'
      };

      mockReq.params.id = venueId;
      mockCollection.findOne.mockResolvedValue(mockVenue);

      await venuesController.getSingle(mockReq, mockRes);

      expect(mockCollection.findOne).toHaveBeenCalledWith({ _id: new ObjectId(venueId) });
      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Type', 'application/json');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockVenue);
    });

    it('should return 400 for invalid ObjectId', async () => {
      mockReq.params.id = 'invalid-id';

      await venuesController.getSingle(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith('Must use a valid venue id to find a venue.');
    });

    it('should return 404 when venue not found', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      mockReq.params.id = venueId;
      mockCollection.findOne.mockResolvedValue(null);

      await venuesController.getSingle(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Venue not found' });
    });
  });

  describe('createVenue', () => {
    it('should create a new venue successfully', async () => {
      const mockVenueData = {
        name: 'New Venue',
        address: '456 Oak St',
        city: 'New City',
        state: 'NY',
        country: 'USA',
        zipcode: '12345',
        capacity: 500,
        contactInfo: 'contact@venue.com',
      };

      mockReq.body = mockVenueData;
      mockCollection.insertOne.mockResolvedValue({ 
        acknowledged: true, 
        insertedId: new ObjectId() 
      });

      await venuesController.createVenue(mockReq, mockRes);

      expect(mockCollection.insertOne).toHaveBeenCalledWith(
        expect.objectContaining({
          name: mockVenueData.name,
          address: mockVenueData.address,
          city: mockVenueData.city,
          createdAt: expect.any(Date),
          updatedAt: null,
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
    });

    it('should handle creation errors', async () => {
      mockReq.body = { name: 'Test Venue' };
      mockCollection.insertOne.mockResolvedValue({ 
        acknowledged: false, 
        error: 'Creation failed' 
      });

      await venuesController.createVenue(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('updateVenue', () => {
    it('should update a venue successfully', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      const mockVenueData = {
        name: 'Updated Venue',
        address: '789 Pine St',
        city: 'Updated City',
        state: 'CA',
        country: 'USA',
        zipcode: '54321',
        capacity: 1000,
        contactInfo: 'updated@venue.com',
      };

      mockReq.params.id = venueId;
      mockReq.body = mockVenueData;
      mockCollection.replaceOne.mockResolvedValue({ modifiedCount: 1 });

      await venuesController.updateVenue(mockReq, mockRes);

      expect(mockCollection.replaceOne).toHaveBeenCalledWith(
        { _id: new ObjectId(venueId) },
        expect.objectContaining({
          name: mockVenueData.name,
          address: mockVenueData.address,
          updatedAt: expect.any(Date),
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(204);
      expect(mockRes.send).toHaveBeenCalled();
    });

    it('should return 400 for invalid ObjectId', async () => {
      mockReq.params.id = 'invalid-id';

      await venuesController.updateVenue(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith('Must use a valid venue id to update a venue.');
    });

    it('should return 404 when no changes applied', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      mockReq.params.id = venueId;
      mockReq.body = { name: 'Test Venue' };
      mockCollection.replaceOne.mockResolvedValue({ modifiedCount: 0 });

      await venuesController.updateVenue(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ 
        message: 'Venue not found or no changes applied' 
      });
    });
  });

  describe('deleteVenue', () => {
    it('should delete a venue successfully', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      mockReq.params.id = venueId;
      mockCollection.deleteOne.mockResolvedValue({ deletedCount: 1 });

      await venuesController.deleteVenue(mockReq, mockRes);

      expect(mockCollection.deleteOne).toHaveBeenCalledWith({ _id: new ObjectId(venueId) });
      expect(mockRes.status).toHaveBeenCalledWith(204);
      expect(mockRes.send).toHaveBeenCalled();
    });

    it('should return 400 for invalid ObjectId', async () => {
      mockReq.params.id = 'invalid-id';

      await venuesController.deleteVenue(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith('Must use a valid venue id to delete a venue.');
    });

    it('should return 404 when venue not found', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      mockReq.params.id = venueId;
      mockCollection.deleteOne.mockResolvedValue({ deletedCount: 0 });

      await venuesController.deleteVenue(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Venue not found' });
    });
  });
});