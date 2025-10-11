const request = require('supertest');
const express = require('express');
const eventsRoutes = require('../../routes/events');
const venuesRoutes = require('../../routes/venues');

// Create test app
const app = express();
app.use(express.json());
app.use('/events', eventsRoutes);
app.use('/venues', venuesRoutes);

// Mock the database module for integration tests
jest.mock('../../data/database', () => ({
  getDatabase: jest.fn(() => ({
    db: jest.fn(() => ({
      collection: jest.fn((collectionName) => {
        // Return different mock collections based on name
        if (collectionName === 'events') {
          return mockEventsCollection;
        }
        if (collectionName === 'venues') {
          return mockVenuesCollection;
        }
        return {};
      })
    }))
  })),
  initDb: jest.fn().mockResolvedValue(true)
}));

// Mock the validation middleware
jest.mock('../../middleware/validate', () => ({
  saveEvent: jest.fn((req, res, next) => next()),
  saveVenue: jest.fn((req, res, next) => next()),
}));

// Mock collections
const mockEventsCollection = {
  find: jest.fn(),
  findOne: jest.fn(),
  insertOne: jest.fn(),
  replaceOne: jest.fn(),
  deleteOne: jest.fn(),
};

const mockVenuesCollection = {
  find: jest.fn(),
  findOne: jest.fn(),
  insertOne: jest.fn(),
  replaceOne: jest.fn(),
  deleteOne: jest.fn(),
};

describe('API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Events API', () => {
    describe('GET /api/events', () => {
      it('should return all events', async () => {
        const mockEvents = [
          { _id: '507f1f77bcf86cd799439011', title: 'Event 1' },
          { _id: '507f1f77bcf86cd799439012', title: 'Event 2' },
        ];

        mockEventsCollection.find.mockReturnValue({
          toArray: jest.fn().mockResolvedValue(mockEvents),
        });

        const response = await request(app)
          .get('/events')
          .expect(200);

        expect(response.body).toEqual(mockEvents);
        expect(mockEventsCollection.find).toHaveBeenCalled();
      });

      it('should handle database errors gracefully', async () => {
        mockEventsCollection.find.mockReturnValue({
          toArray: jest.fn().mockRejectedValue(new Error('Database error')),
        });

        const response = await request(app)
          .get('/events')
          .expect(500);

        expect(response.body).toHaveProperty('message', 'Database error');
      });
    });

    describe('GET /api/events/:id', () => {
      it('should return a specific event', async () => {
        const eventId = '507f1f77bcf86cd799439011';
        const mockEvent = { _id: eventId, title: 'Test Event' };

        mockEventsCollection.findOne.mockResolvedValue(mockEvent);

        const response = await request(app)
          .get(`/events/${eventId}`)
          .expect(200);

        expect(response.body).toEqual(mockEvent);
      });

      it('should return 404 for non-existent event', async () => {
        const eventId = '507f1f77bcf86cd799439011';
        mockEventsCollection.findOne.mockResolvedValue(null);

        await request(app)
          .get(`/events/${eventId}`)
          .expect(404);
      });

      it('should return 400 for invalid event ID', async () => {
        await request(app)
          .get('/events/invalid-id')
          .expect(400);
      });
    });

    describe('POST /api/events', () => {
      it('should create a new event', async () => {
        const newEvent = {
          title: 'New Event',
          description: 'Event description',
          date: '2025-12-01',
          endDate: '2025-12-01',
          time: '18:00',
          venueId: '507f1f77bcf86cd799439013',
          category: 'Conference',
          organizer: 'Test Organizer',
          price: 50,
          status: 'active'
        };

        mockEventsCollection.insertOne.mockResolvedValue({
          acknowledged: true,
          insertedId: 'new-event-id'
        });

        await request(app)
          .post('/events')
          .send(newEvent)
          .expect(201);

        expect(mockEventsCollection.insertOne).toHaveBeenCalled();
      });
    });

    describe('PUT /api/events/:id', () => {
      it('should update an existing event', async () => {
        const eventId = '507f1f77bcf86cd799439011';
        const updatedEvent = {
          title: 'Updated Event',
          description: 'Updated description',
          date: '2025-12-01',
          endDate: '2025-12-01',
          time: '19:00',
          venueId: '507f1f77bcf86cd799439013',
          category: 'Workshop',
          organizer: 'Updated Organizer',
          price: 75,
          status: 'active'
        };

        mockEventsCollection.replaceOne.mockResolvedValue({ modifiedCount: 1 });

        await request(app)
          .put(`/events/${eventId}`)
          .send(updatedEvent)
          .expect(204);

        expect(mockEventsCollection.replaceOne).toHaveBeenCalled();
      });
    });

    describe('DELETE /api/events/:id', () => {
      it('should delete an existing event', async () => {
        const eventId = '507f1f77bcf86cd799439011';
        mockEventsCollection.deleteOne.mockResolvedValue({ deletedCount: 1 });

        await request(app)
          .delete(`/events/${eventId}`)
          .expect(204);

        expect(mockEventsCollection.deleteOne).toHaveBeenCalled();
      });
    });
  });

  describe('Venues API', () => {
    describe('GET /api/venues', () => {
      it('should return all venues', async () => {
        const mockVenues = [
          { _id: '507f1f77bcf86cd799439021', name: 'Venue 1' },
          { _id: '507f1f77bcf86cd799439022', name: 'Venue 2' },
        ];

        mockVenuesCollection.find.mockReturnValue({
          toArray: jest.fn().mockResolvedValue(mockVenues),
        });

        const response = await request(app)
          .get('/venues')
          .expect(200);

        expect(response.body).toEqual(mockVenues);
        expect(mockVenuesCollection.find).toHaveBeenCalled();
      });
    });

    describe('POST /api/venues', () => {
      it('should create a new venue', async () => {
        const newVenue = {
          name: 'New Venue',
          address: '123 Main St',
          city: 'Test City',
          state: 'NY',
          country: 'USA',
          zipcode: '12345',
          capacity: 500,
          contactInfo: 'contact@venue.com'
        };

        mockVenuesCollection.insertOne.mockResolvedValue({
          acknowledged: true,
          insertedId: 'new-venue-id'
        });

        await request(app)
          .post('/venues')
          .send(newVenue)
          .expect(201);

        expect(mockVenuesCollection.insertOne).toHaveBeenCalled();
      });
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent routes', async () => {
      await request(app)
        .get('/non-existent')
        .expect(404);
    });

    it('should handle empty request body', async () => {
      // Mock validation to fail for empty data
      const validate = require('../../middleware/validate');
      validate.saveEvent.mockImplementationOnce((req, res, next) => {
        res.status(400).json({ errors: { title: ['Title is required'] } });
      });

      await request(app)
        .post('/events')
        .send({}) // Send empty object which should fail validation
        .expect(400);
    });
  });

  describe('Basic API functionality', () => {
    it('should respond to GET requests', async () => {
      mockEventsCollection.find.mockReturnValue({
        toArray: jest.fn().mockResolvedValue([]),
      });

      await request(app)
        .get('/events')
        .expect(200);
    });
  });
});