const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let app;
let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  app = require('../server');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

describe('water endpoints', () => {
  test('POST /water/log and GET /water/today', async () => {
    const payload = { username: 'wuser', ml: 250 };
    const post = await request(app).post('/water/log').send(payload);
    expect(post.statusCode).toBe(201);
    const get = await request(app).get('/water/today').query({ username: 'wuser' });
    expect(get.statusCode).toBe(200);
    expect(get.body.totalMl).toBeGreaterThanOrEqual(250);
  });
  test('POST /water/log invalid ml returns 400', async () => {
    const res = await request(app).post('/water/log').send({ username: 'u' });
    expect(res.statusCode).toBe(400);
  });
});
