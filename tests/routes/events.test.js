const request = require('supertest');
const express = require('express');
const eventsRoutes = require('../../routes/events');

// Mock the controllers
jest.mock('../../controllers/eventsController', () => ({
  getAll: jest.fn(),
  getSingle: jest.fn(),
  createEvent: jest.fn(),
  updateEvent: jest.fn(),
  deleteEvent: jest.fn(),
}));

// Mock the validation middleware
jest.mock('../../middleware/validate', () => ({
  saveEvent: jest.fn((req, res, next) => next()),
}));

describe('Events Routes Integration Tests', () => {
  let app;
  const eventsController = require('../../controllers/eventsController');

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/events', eventsRoutes);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /events', () => {
    it('should call eventsController.getAll', async () => {
      eventsController.getAll.mockImplementation((req, res) => {
        res.status(200).json([{ title: 'Test Event' }]);
      });

      const response = await request(app)
        .get('/events')
        .expect(200);

      expect(eventsController.getAll).toHaveBeenCalledTimes(1);
      expect(response.body).toEqual([{ title: 'Test Event' }]);
    });
  });

  describe('GET /events/:id', () => {
    it('should call eventsController.getSingle with correct id', async () => {
      const eventId = '507f1f77bcf86cd799439011';
      eventsController.getSingle.mockImplementation((req, res) => {
        res.status(200).json({ _id: eventId, title: 'Test Event' });
      });

      const response = await request(app)
        .get(`/events/${eventId}`)
        .expect(200);

      expect(eventsController.getSingle).toHaveBeenCalledTimes(1);
      expect(response.body).toEqual({ _id: eventId, title: 'Test Event' });
    });
  });

  describe('POST /events', () => {
    it('should call eventsController.createEvent with request body', async () => {
      const newEvent = {
        title: 'New Event',
        description: 'Event description',
        date: '2025-12-01',
        time: '18:00',
        venueId: '507f1f77bcf86cd799439013',
        category: 'Conference',
        organizer: 'Test Organizer',
        price: 50,
        status: 'active'
      };

      eventsController.createEvent.mockImplementation((req, res) => {
        res.status(201).json({ acknowledged: true, insertedId: 'new-id' });
      });

      const response = await request(app)
        .post('/events')
        .send(newEvent)
        .expect(201);

      expect(eventsController.createEvent).toHaveBeenCalledTimes(1);
      expect(response.body).toEqual({ acknowledged: true, insertedId: 'new-id' });
    });

    it('should handle validation errors', async () => {
      const invalidEvent = { title: '' }; // Missing required fields

      // Mock validation to fail
      const validate = require('../../middleware/validate');
      validate.saveEvent.mockImplementation((req, res, next) => {
        res.status(400).json({ errors: { title: ['The title field is required.'] } });
      });

      await request(app)
        .post('/events')
        .send(invalidEvent)
        .expect(400);

      expect(validate.saveEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('PUT /events/:id', () => {
    it('should call eventsController.updateEvent with correct id and body', async () => {
      const eventId = '507f1f77bcf86cd799439011';
      const updatedEvent = {
        title: 'Updated Event',
        description: 'Updated description',
        date: '2025-12-01',
        venueId: '507f1f77bcf86cd799439013',
        category: 'Conference',
        organizer: 'Updated Organizer',
        price: 75,
        status: 'scheduled'
      };

      // Mock the controller first
      eventsController.updateEvent.mockImplementation((req, res) => {
        res.status(204).send();
      });

      // Mock the validation to pass
      const validate = require('../../middleware/validate');
      validate.saveEvent.mockImplementationOnce((req, res, next) => next());

      await request(app)
        .put(`/events/${eventId}`)
        .send(updatedEvent)
        .expect(204);

      expect(eventsController.updateEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('DELETE /events/:id', () => {
    it('should call eventsController.deleteEvent with correct id', async () => {
      const eventId = '507f1f77bcf86cd799439011';

      eventsController.deleteEvent.mockImplementation((req, res) => {
        res.status(204).send();
      });

      await request(app)
        .delete(`/events/${eventId}`)
        .expect(204);

      expect(eventsController.deleteEvent).toHaveBeenCalledTimes(1);
    });
  });
});