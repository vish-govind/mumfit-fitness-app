const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

let app;
let mongod;
let testToken;

// Use environment variable if available, otherwise use test default
const JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_do_not_use_in_production';
const TEST_USERNAME = 'wuser';
const TEST_USER_ID = 'water-user-id-123';

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.JWT_SECRET = JWT_SECRET;
  app = require('../server');
  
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

describe('water endpoints', () => {
  test('POST /water/log and GET /water/today', async () => {
    const payload = { ml: 250 };
    const post = await request(app)
      .post('/water/log')
      .set('Authorization', `Bearer ${testToken}`)
      .send(payload);
    expect(post.statusCode).toBe(201);
    const get = await request(app)
      .get('/water/today')
      .set('Authorization', `Bearer ${testToken}`);
    expect(get.statusCode).toBe(200);
    expect(get.body.totalMl).toBeGreaterThanOrEqual(250);
  });
  test('POST /water/log invalid ml returns 400', async () => {
    const res = await request(app)
      .post('/water/log')
      .set('Authorization', `Bearer ${testToken}`)
      .send({});
    expect(res.statusCode).toBe(400);
  });
});
