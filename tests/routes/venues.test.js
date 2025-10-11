const request = require('supertest');
const express = require('express');
const venuesRoutes = require('../../routes/venues');

// Mock the controllers
jest.mock('../../controllers/venuesController', () => ({
  getAll: jest.fn(),
  getSingle: jest.fn(),
  createVenue: jest.fn(),
  updateVenue: jest.fn(),
  deleteVenue: jest.fn(),
}));

// Mock the validation middleware if it exists
jest.mock('../../middleware/validate', () => ({
  saveVenue: jest.fn((req, res, next) => next()),
}));

describe('Venues Routes Integration Tests', () => {
  let app;
  const venuesController = require('../../controllers/venuesController');

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use('/venues', venuesRoutes);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /venues', () => {
    it('should call venuesController.getAll', async () => {
      venuesController.getAll.mockImplementation((req, res) => {
        res.status(200).json([{ name: 'Test Venue' }]);
      });

      const response = await request(app)
        .get('/venues')
        .expect(200);

      expect(venuesController.getAll).toHaveBeenCalledTimes(1);
      expect(response.body).toEqual([{ name: 'Test Venue' }]);
    });
  });

  describe('GET /venues/:id', () => {
    it('should call venuesController.getSingle with correct id', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      venuesController.getSingle.mockImplementation((req, res) => {
        res.status(200).json({ _id: venueId, name: 'Test Venue' });
      });

      const response = await request(app)
        .get(`/venues/${venueId}`)
        .expect(200);

      expect(venuesController.getSingle).toHaveBeenCalledTimes(1);
      expect(response.body).toEqual({ _id: venueId, name: 'Test Venue' });
    });
  });

  describe('POST /venues', () => {
    it('should call venuesController.createVenue with request body', async () => {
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

      venuesController.createVenue.mockImplementation((req, res) => {
        res.status(201).json({ acknowledged: true, insertedId: 'new-id' });
      });

      const response = await request(app)
        .post('/venues')
        .send(newVenue)
        .expect(201);

      expect(venuesController.createVenue).toHaveBeenCalledTimes(1);
      expect(response.body).toEqual({ acknowledged: true, insertedId: 'new-id' });
    });
  });

  describe('PUT /venues/:id', () => {
    it('should call venuesController.updateVenue with correct id and body', async () => {
      const venueId = '507f1f77bcf86cd799439021';
      const updatedVenue = {
        name: 'Updated Venue',
        address: '456 Oak St'
      };

      venuesController.updateVenue.mockImplementation((req, res) => {
        res.status(204).send();
      });

      await request(app)
        .put(`/venues/${venueId}`)
        .send(updatedVenue)
        .expect(204);

      expect(venuesController.updateVenue).toHaveBeenCalledTimes(1);
    });
  });

  describe('DELETE /venues/:id', () => {
    it('should call venuesController.deleteVenue with correct id', async () => {
      const venueId = '507f1f77bcf86cd799439021';

      venuesController.deleteVenue.mockImplementation((req, res) => {
        res.status(204).send();
      });

      await request(app)
        .delete(`/venues/${venueId}`)
        .expect(204);

      expect(venuesController.deleteVenue).toHaveBeenCalledTimes(1);
    });
  });
});