const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let app;
let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  // require app after setting env
  app = require('../server');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('exercise endpoints', () => {
  test('POST /exercises/log happy path', async () => {
    const payload = { username: 'testuser', exerciseType: 'walking', date: new Date().toISOString(), duration: 20 };
    const res = await request(app).post('/exercises/log').send(payload);
    expect(res.statusCode).toBe(201);
    expect(res.body.exercise).toBeTruthy();
  });

  test('POST /exercises/log missing fields returns 400', async () => {
    const res = await request(app).post('/exercises/log').send({});
    expect(res.statusCode).toBe(400);
  });

  test('GET /exercises/weekly returns aggregated weekly stats', async () => {
    const username = 'weekly-user';
    await request(app).post('/exercises/log').send({
      username,
      exerciseType: 'walking',
      date: '2026-05-28T12:00:00.000Z',
      duration: 20,
    });
    await request(app).post('/exercises/log').send({
      username,
      exerciseType: 'walking',
      date: '2026-05-29T12:00:00.000Z',
      duration: 10,
    });

    const response = await request(app)
      .get('/exercises/weekly')
      .query({ username, start: '2026-05-24', end: '2026-05-30' });

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body.stats)).toBe(true);
    expect(response.body.totalMinutes).toBe(30);
    expect(response.body.totalSessions).toBeGreaterThanOrEqual(2);
  });
});
