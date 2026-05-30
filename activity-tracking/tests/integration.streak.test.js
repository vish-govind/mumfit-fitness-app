const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let app; let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  app = require('../server');
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('logging exercises updates streak and GET /streak returns values', async () => {
  const username = 'streakuser';
  // first log
  const res1 = await request(app).post('/exercises/log').send({ username, exerciseType: 'walking', date: new Date().toISOString(), duration: 10 });
  expect(res1.statusCode).toBe(201);
  const s1 = await request(app).get('/streak').query({ username });
  expect(s1.statusCode).toBe(200);
  expect(s1.body.currentStreak).toBe(1);

  // simulate next day by posting with tomorrow's date
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const res2 = await request(app).post('/exercises/log').send({ username, exerciseType: 'walking', date: tomorrow, duration: 15 });
  expect(res2.statusCode).toBe(201);
  const s2 = await request(app).get('/streak').query({ username });
  expect(s2.body.currentStreak).toBeGreaterThanOrEqual(1);
});

test('freezing a day preserves the streak on the next log', async () => {
  const username = 'freezeuser';
  const day1 = new Date('2026-05-27T12:00:00Z').toISOString();
  const frozenDay = new Date('2026-05-28T12:00:00Z').toISOString();
  const day3 = new Date('2026-05-29T12:00:00Z').toISOString();

  const res1 = await request(app).post('/exercises/log').send({ username, exerciseType: 'walking', date: day1, duration: 10 });
  expect(res1.statusCode).toBe(201);

  const freeze = await request(app).post('/streak/freeze').send({ username, date: frozenDay });
  expect(freeze.statusCode).toBe(200);
  expect(freeze.body.streakFreezeCount).toBeGreaterThanOrEqual(0);

  const res2 = await request(app).post('/exercises/log').send({ username, exerciseType: 'walking', date: day3, duration: 12 });
  expect(res2.statusCode).toBe(201);

  const summary = await request(app).get('/streak').query({ username });
  expect(summary.statusCode).toBe(200);
  expect(summary.body.currentStreak).toBe(2);
  expect(summary.body.longestStreak).toBe(2);
});
