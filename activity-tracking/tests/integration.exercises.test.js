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
});
