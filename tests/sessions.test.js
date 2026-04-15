const request = require('supertest');

const API = 'http://98.81.52.13';
let token;
let testPcId;

beforeAll(async () => {
  const res = await request(API)
    .post('/api/auth/login')
    .send({ username: 'admin', password: 'admin123' });
  token = res.body.token;

  // Get first available PC
  const pcs = await request(API)
    .get('/api/computers')
    .set('Authorization', `Bearer ${token}`);
  testPcId = pcs.body.find((pc) => pc.status === 'Available').id;
});

describe('Sessions Endpoints', () => {
  let sessionId;

  test('POST /api/sessions/start - starts a session', async () => {
    const res = await request(API)
      .post('/api/sessions/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ computer_id: testPcId });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('computer_id', testPcId);
    expect(res.body).toHaveProperty('started_at');
    sessionId = res.body.id;
  });

  test('POST /api/sessions/start - occupied PC returns 400', async () => {
    const res = await request(API)
      .post('/api/sessions/start')
      .set('Authorization', `Bearer ${token}`)
      .send({ computer_id: testPcId });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'Computer is already occupied');
  });

  test('POST /api/sessions/:id/stop - stops session with cost', async () => {
    const res = await request(API)
      .post(`/api/sessions/${sessionId}/stop`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('ended_at');
    expect(res.body).toHaveProperty('duration_minutes');
    expect(res.body).toHaveProperty('cost');
    expect(parseFloat(res.body.cost)).toBeGreaterThanOrEqual(0);
  });

  test('POST /api/sessions/:id/stop - already ended returns 400', async () => {
    const res = await request(API)
      .post(`/api/sessions/${sessionId}/stop`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'Session already ended');
  });

  test('GET /api/sessions - lists all sessions', async () => {
    const res = await request(API)
      .get('/api/sessions')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toHaveProperty('computer_name');
  });

  test('GET /api/sessions/revenue - returns daily revenue', async () => {
    const res = await request(API)
      .get('/api/sessions/revenue')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('date');
    expect(res.body).toHaveProperty('completed_sessions');
    expect(res.body).toHaveProperty('total_revenue');
  });
});
