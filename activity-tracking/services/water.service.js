const Water = require('../models/water.model');
const { startOfDay, endOfDay, parseDateOrNow } = require('../utils/dateUtils');
const constants = require('../constants/healthConstants');

async function logWater({ username, ml, date }) {
  if (!username || ml === undefined) {
    const err = new Error('username and ml are required');
    err.status = 400;
    throw err;
  }
  const amount = Number(ml);
  if (Number.isNaN(amount) || amount < 0) {
    const err = new Error('ml must be a non-negative number');
    err.status = 400;
    throw err;
  }

  const d = parseDateOrNow(date);
  const entry = new Water({ username, ml: amount, date: d });
  await entry.save();
  return entry;
}

async function getTodayTotal({ username }) {
  if (!username) {
    const err = new Error('username is required');
    err.status = 400;
    throw err;
  }
  const now = new Date();
  const docs = await Water.aggregate([
    {
      $match: {
        username,
        date: { $gte: startOfDay(now), $lte: endOfDay(now) },
      },
    },
    { $group: { _id: '$username', totalMl: { $sum: '$ml' } } },
  ]).exec();
  const total = docs.length ? docs[0].totalMl : 0;
  return { totalMl: total, goalMl: constants.DAILY_WATER_GOAL_ML, meetsGoal: total >= constants.DAILY_WATER_GOAL_ML };
}

module.exports = { logWater, getTodayTotal };
