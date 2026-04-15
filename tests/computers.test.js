const request = require('supertest');

const API = 'http://98.81.52.13';
let token;

beforeAll(async () => {
  const res = await request(API)
    .post('/api/auth/login')
    .send({ username: 'admin', password: 'admin123' });
  token = res.body.token;
});

describe('Computers Endpoints', () => {
  test('GET /api/computers - returns 10 PCs', async () => {
    const res = await request(API)
      .get('/api/computers')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(10);
    expect(res.body[0]).toHaveProperty('name');
    expect(res.body[0]).toHaveProperty('status');
  });

  test('GET /api/computers - without token returns 401', async () => {
    const res = await request(API).get('/api/computers');

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error', 'No token provided');
  });

  test('PATCH /api/computers/:id/status - updates status', async () => {
    // Get a PC
    const pcs = await request(API)
      .get('/api/computers')
      .set('Authorization', `Bearer ${token}`);
    const pc = pcs.body[0];

    // Set to Maintenance
    const res = await request(API)
      .patch(`/api/computers/${pc.id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Maintenance' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Maintenance');

    // Reset back to Available
    await request(API)
      .patch(`/api/computers/${pc.id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Available' });
  });
});
