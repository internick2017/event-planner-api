const eventsController = require('../../controllers/eventsController');
const mongodb = require('../../data/database');
const { ObjectId } = require('mongodb');

// Mock the database module
jest.mock('../../data/database');

describe('Events Controller', () => {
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
    it('should return all events successfully', async () => {
      const mockEvents = [
        { _id: '507f1f77bcf86cd799439011', title: 'Test Event 1' },
        { _id: '507f1f77bcf86cd799439012', title: 'Test Event 2' },
      ];

      mockCollection.find.mockReturnValue({
        toArray: jest.fn().mockResolvedValue(mockEvents),
      });

      await eventsController.getAll(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockEvents);
    });

    it('should handle database errors', async () => {
      const errorMessage = 'Database connection failed';
      mockCollection.find.mockReturnValue({
        toArray: jest.fn().mockRejectedValue(new Error(errorMessage)),
      });

      await eventsController.getAll(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ message: errorMessage });
    });
  });

  describe('getSingle', () => {
    it('should return a single event successfully', async () => {
      const eventId = '507f1f77bcf86cd799439011';
      const mockEvent = { _id: eventId, title: 'Test Event' };

      mockReq.params.id = eventId;
      mockCollection.findOne.mockResolvedValue(mockEvent);

      await eventsController.getSingle(mockReq, mockRes);

      expect(mockCollection.findOne).toHaveBeenCalledWith({ _id: new ObjectId(eventId) });
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockEvent);
    });

    it('should return 400 for invalid ObjectId', async () => {
      mockReq.params.id = 'invalid-id';

      await eventsController.getSingle(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith('Must use a valid event id to find an event.');
    });

    it('should return 404 when event not found', async () => {
      const eventId = '507f1f77bcf86cd799439011';
      mockReq.params.id = eventId;
      mockCollection.findOne.mockResolvedValue(null);

      await eventsController.getSingle(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Event not found' });
    });
  });

  describe('createEvent', () => {
    it('should create a new event successfully', async () => {
      const mockEventData = {
        title: 'New Event',
        description: 'Event description',
        date: '2025-12-01',
        endDate: '2025-12-01',
        time: '18:00',
        venueId: '507f1f77bcf86cd799439013',
        category: 'Conference',
        organizer: 'Test Organizer',
        price: 50,
        status: 'active',
      };

      mockReq.body = mockEventData;
      mockCollection.insertOne.mockResolvedValue({ acknowledged: true, insertedId: new ObjectId() });

      await eventsController.createEvent(mockReq, mockRes);

      expect(mockCollection.insertOne).toHaveBeenCalledWith(
        expect.objectContaining({
          title: mockEventData.title,
          description: mockEventData.description,
          venueId: new ObjectId(mockEventData.venueId),
          createdAt: expect.any(Date),
          updatedAt: null,
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
    });

    it('should handle creation errors', async () => {
      mockReq.body = { title: 'Test Event' };
      mockCollection.insertOne.mockResolvedValue({ acknowledged: false, error: 'Creation failed' });

      await eventsController.createEvent(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });

  describe('updateEvent', () => {
    it('should update an event successfully', async () => {
      const eventId = '507f1f77bcf86cd799439011';
      const mockEventData = {
        title: 'Updated Event',
        description: 'Updated description',
        date: '2025-12-01',
        endDate: '2025-12-01',
        time: '19:00',
        venueId: '507f1f77bcf86cd799439013',
        category: 'Workshop',
        organizer: 'Updated Organizer',
        price: 75,
        status: 'active',
      };

      mockReq.params.id = eventId;
      mockReq.body = mockEventData;
      mockCollection.replaceOne.mockResolvedValue({ modifiedCount: 1 });

      await eventsController.updateEvent(mockReq, mockRes);

      expect(mockCollection.replaceOne).toHaveBeenCalledWith(
        { _id: new ObjectId(eventId) },
        expect.objectContaining({
          title: mockEventData.title,
          updatedAt: expect.any(Date),
        })
      );
      expect(mockRes.status).toHaveBeenCalledWith(204);
      expect(mockRes.send).toHaveBeenCalled();
    });

    it('should return 400 for invalid ObjectId', async () => {
      mockReq.params.id = 'invalid-id';

      await eventsController.updateEvent(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith('Must use a valid event id to update an event.');
    });
  });

  describe('deleteEvent', () => {
    it('should delete an event successfully', async () => {
      const eventId = '507f1f77bcf86cd799439011';
      mockReq.params.id = eventId;
      mockCollection.deleteOne.mockResolvedValue({ deletedCount: 1 });

      await eventsController.deleteEvent(mockReq, mockRes);

      expect(mockCollection.deleteOne).toHaveBeenCalledWith({ _id: new ObjectId(eventId) });
      expect(mockRes.status).toHaveBeenCalledWith(204);
      expect(mockRes.send).toHaveBeenCalled();
    });

    it('should return 400 for invalid ObjectId', async () => {
      mockReq.params.id = 'invalid-id';

      await eventsController.deleteEvent(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith('Must use a valid event id to delete an event.');
    });

    it('should handle deletion failure', async () => {
      const eventId = '507f1f77bcf86cd799439011';
      mockReq.params.id = eventId;
      mockCollection.deleteOne.mockResolvedValue({ deletedCount: 0 });

      await eventsController.deleteEvent(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });
  });
});