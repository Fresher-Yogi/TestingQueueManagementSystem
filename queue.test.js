// backend/tests/queue.test.js

const request = require('supertest');

//changes by Copilot
import app from '../app.js';

//const app = require('../app');

describe('Queue API', () => {
  test('Generate ticket with valid service', async () => {
    // Assume service with id 1 exists
    const res = await request(app).post('/api/queue/ticket').send({ serviceId: 1 });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.ticket).toBeDefined();
  });

  test('Generate ticket with invalid service', async () => {
    const res = await request(app).post('/api/queue/ticket').send({ serviceId: 9999 });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid service/i);
  });

  test('Generate ticket without serviceId', async () => {
    const res = await request(app).post('/api/queue/ticket').send({});
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/service id is required/i);
  });
});
