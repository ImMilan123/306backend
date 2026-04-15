const request = require('supertest');
const app = require('../src/app');

const API = 'http://98.81.52.13';

describe('Auth Endpoints', () => {
  test('POST /api/auth/login - valid credentials returns token', async () => {
    const res = await request(API)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'admin123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body).toHaveProperty('role', 'Admin');
    expect(res.body).toHaveProperty('username', 'admin');
  });

  test('POST /api/auth/login - wrong password returns 401', async () => {
    const res = await request(API)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'wrongpassword' });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error', 'Invalid credentials');
  });

  test('POST /api/auth/login - unknown user returns 401', async () => {
    const res = await request(API)
      .post('/api/auth/login')
      .send({ username: 'nobody', password: 'admin123' });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error', 'Invalid credentials');
  });
});
