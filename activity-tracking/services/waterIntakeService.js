const Water = require('../models/water.model');
const { startOfDay, endOfDay } = require('../utils/dateUtils');
const { createError } = require('../utils/errorHandler');

const WATER_GLASSES_MIN = 0;
const WATER_GLASSES_MAX = 8;
const WATER_GLASSES_TARGET = 8;
const WATER_ML_PER_GLASS = 250;

function normalizeAuthContext(authContext = {}) {
  return {
    userId: String(authContext.userId || '').trim(),
    username: String(authContext.username || '').trim(),
  };
}

function buildWaterQuery(authContext = {}, date = new Date()) {
  const { userId, username } = normalizeAuthContext(authContext);
  const day = startOfDay(date);

  if (userId && username) {
    return {
      $or: [{ authUserId: userId }, { username }],
      date: { $gte: day, $lte: endOfDay(day) },
    };
  }

  if (userId) {
    return {
      authUserId: userId,
      date: { $gte: day, $lte: endOfDay(day) },
    };
  }

  if (username) {
    return {
      username,
      date: { $gte: day, $lte: endOfDay(day) },
    };
  }

  throw createError('Authenticated user not found', 401);
}

function toWaterDto(doc, targetDate = new Date()) {
  const glasses = Number(doc?.glasses) || 0;
  return {
    id: doc?._id ? String(doc._id) : null,
    date: startOfDay(doc?.date || targetDate).toISOString(),
    glasses,
    targetGlasses: WATER_GLASSES_TARGET,
    totalMl: glasses * WATER_ML_PER_GLASS,
    meetsGoal: glasses >= WATER_GLASSES_TARGET,
  };
}

async function getToday(authContext = {}) {
  const query = buildWaterQuery(authContext, new Date());
  const record = await Water.findOne(query).sort({ updatedAt: -1 }).lean().exec();

  if (!record) {
    return {
      id: null,
      date: startOfDay(new Date()).toISOString(),
      glasses: 0,
      targetGlasses: WATER_GLASSES_TARGET,
      totalMl: 0,
      meetsGoal: false,
    };
  }

  return toWaterDto(record, record.date);
}

async function adjust(authContext = {}, adjustment = 0, date = new Date()) {
  const { userId, username } = normalizeAuthContext(authContext);
  if (!userId && !username) {
    throw createError('Authenticated user not found', 401);
  }

  const day = startOfDay(date);
  const lookup = buildWaterQuery(authContext, day);
  const current = await Water.findOne(lookup).exec();

  const nextGlasses = Math.min(
    WATER_GLASSES_MAX,
    Math.max(WATER_GLASSES_MIN, Number(current?.glasses || 0) + adjustment),
  );

  if (!current && adjustment <= 0) {
    return {
      id: null,
      date: day.toISOString(),
      glasses: 0,
      targetGlasses: WATER_GLASSES_TARGET,
      totalMl: 0,
      meetsGoal: false,
    };
  }

  if (!current) {
    try {
      const created = await Water.create({
        authUserId: userId || undefined,
        username: username || userId,
        date: day,
        glasses: nextGlasses,
      });
      return toWaterDto(created, day);
    } catch (err) {
      // A concurrent request (e.g. React StrictMode double-fire, double-click)
      // may have created today's record first, tripping the unique
      // { authUserId, date } index. Only handle that race; rethrow anything else.
      if (err?.code !== 11000) {
        throw err;
      }
      const existing = await Water.findOne(lookup).exec();
      const reGlasses = Math.min(
        WATER_GLASSES_MAX,
        Math.max(WATER_GLASSES_MIN, Number(existing?.glasses || 0) + adjustment),
      );
      existing.authUserId = existing.authUserId || userId || undefined;
      existing.username = existing.username || username || userId;
      existing.date = day;
      existing.glasses = reGlasses;
      const saved = await existing.save();
      return toWaterDto(saved, day);
    }
  }

  current.authUserId = current.authUserId || userId || undefined;
  current.username = current.username || username || userId;
  current.date = day;
  current.glasses = nextGlasses;
  const saved = await current.save();
  return toWaterDto(saved, day);
}

async function increment(authContext = {}, date = new Date()) {
  return adjust(authContext, 1, date);
}

async function decrement(authContext = {}, date = new Date()) {
  return adjust(authContext, -1, date);
}

async function logWater({ authContext = {}, ml, date } = {}) {
  const amount = Number(ml);
  if (!Number.isFinite(amount) || amount < 0) {
    throw createError('ml must be a non-negative number', 400);
  }

  const glasses = Math.max(1, Math.round(amount / WATER_ML_PER_GLASS));
  let snapshot = null;
  for (let i = 0; i < glasses; i += 1) {
    snapshot = await increment(authContext, date ? new Date(date) : new Date());
  }
  return snapshot;
}

module.exports = {
  WATER_GLASSES_MIN,
  WATER_GLASSES_MAX,
  WATER_GLASSES_TARGET,
  getToday,
  increment,
  decrement,
  logWater,
};