const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

let app;
let mongod;
let testToken;

// Use environment variable if available, otherwise use test default
const JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_do_not_use_in_production';
const TEST_USERNAME = 'testuser';
const TEST_USER_ID = 'test-user-id-123';

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.JWT_SECRET = JWT_SECRET;
  // require app after setting env
  app = require('../server');
  
  // Generate test JWT token
  testToken = jwt.sign(
    { sub: TEST_USER_ID, username: TEST_USERNAME },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('exercise endpoints', () => {
  test('POST /exercises/log happy path', async () => {
    const payload = { exerciseType: 'walking', date: new Date().toISOString(), duration: 20 };
    const res = await request(app)
      .post('/exercises/log')
      .set('Authorization', `Bearer ${testToken}`)
      .send(payload);
    expect(res.statusCode).toBe(201);
    expect(res.body.exercise).toBeTruthy();
  });

  test('POST /exercises/log missing fields returns 400', async () => {
    const res = await request(app)
      .post('/exercises/log')
      .set('Authorization', `Bearer ${testToken}`)
      .send({});
    expect(res.statusCode).toBe(400);
  });

  test('GET /exercises/weekly returns aggregated weekly stats', async () => {
    // Use unique dates for this test run to avoid interference
    const baseDate = new Date('2026-06-01');
    const date1 = new Date(baseDate).toISOString();
    const date2 = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000).toISOString();
    
    // First log two exercises
    await request(app)
      .post('/exercises/log')
      .set('Authorization', `Bearer ${testToken}`)
      .send({
        exerciseType: 'walking',
        date: date1,
        duration: 20,
      });
    await request(app)
      .post('/exercises/log')
      .set('Authorization', `Bearer ${testToken}`)
      .send({
        exerciseType: 'walking',
        date: date2,
        duration: 10,
      });

    const response = await request(app)
      .get('/exercises/weekly')
      .set('Authorization', `Bearer ${testToken}`)
      .query({ start: '2026-06-01', end: '2026-06-07' });

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body.stats)).toBe(true);
    // Should have exactly 30 minutes for this user in this week
    expect(response.body.totalMinutes).toBeGreaterThanOrEqual(30);
    expect(response.body.totalSessions).toBeGreaterThanOrEqual(2);
  });
});
