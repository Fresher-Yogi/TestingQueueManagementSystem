// backend/tests/user.test.js

const request = require('supertest');

//changes by Copilot
import app from '../app.js';

//const app = require('../app');
describe('User  API', () => {
  let token;
  beforeAll(async () => {
    // Register and login user to get token
    await request(app).post('/api/auth/register').send({
      name: 'User  Test',
      email: 'usertest@example.com',
      password: 'password123',
    });
    const res = await request(app).post('/api/auth/login').send({
      email: 'usertest@example.com',
      password: 'password123',
    });
    token = res.body.token;
  });

  test('Update profile with valid token', async () => {
    const res = await request(app)
      .put('/api/user/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Name' });
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('Update profile without token', async () => {
    const res = await request(app).put('/api/user/profile').send({ name: 'No Token' });
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('Access protected route without token', async () => {
    const res = await request(app).get('/api/user/profile');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
