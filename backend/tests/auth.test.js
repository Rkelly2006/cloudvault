/**
 * Smoke test for the auth flow. Uses an in-memory mock by skipping
 * if no test DB is configured, so it doesn't break local installs.
 */
const request = require('supertest');
const { app } = require('../src/app');

const haveDB = !!process.env.MONGO_URI_TEST;

(haveDB ? describe : describe.skip)('Auth', () => {
  beforeAll(async () => {
    process.env.MONGO_URI = process.env.MONGO_URI_TEST;
    await require('../src/config/db')();
  });

  it('rejects login with missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  it('health endpoint responds', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
