const Exercise = require('../models/exercise.model');
const { startOfDay, endOfDay, parseDateOrNow } = require('../utils/dateUtils');
const constants = require('../constants/healthConstants');
const streakService = require('./streak.service');

/**
 * Log an exercise entry. Uses an idempotency key (sessionId) combined with
 * username + exerciseType + date (day) to upsert and prevent duplicates within a session.
 */
async function logExercise(payload) {
  const {
    username,
    exerciseType,
    date,
    duration,
    sets,
    reps,
    calories,
    sessionId,
    description,
    mood,
    withBaby,
  } = payload;

  if (!username || !exerciseType || !date || !duration) {
    const err = new Error('username, exerciseType, date and duration are required');
    err.status = 400;
    throw err;
  }

  const d = parseDateOrNow(date);
  const dayStart = startOfDay(d);
  const dayEnd = endOfDay(d);

  const query = {
    username,
    exerciseType,
    date: { $gte: dayStart, $lte: dayEnd },
  };

  if (sessionId) query.sessionId = sessionId;

  const update = {
    $set: {
      username,
      exerciseType,
      description,
      duration: Number(duration),
      date: d,
      mood,
      withBaby: !!withBaby,
      sessionId: sessionId || null,
      sets: sets !== undefined ? Number(sets) : undefined,
      reps: reps !== undefined ? Number(reps) : undefined,
      calories: calories !== undefined ? Number(calories) : undefined,
    },
  };

  const options = { upsert: true, new: true, setDefaultsOnInsert: true };

  const result = await Exercise.findOneAndUpdate(query, update, options).exec();
  // update user streak asynchronously (do not block response)
  try {
    if (result && result.username) {
      await streakService.updateUserStreak(result.username, result.date);
    }
  } catch (e) {
    // log and continue
    console.error('streak update failed', e);
  }
  return result;
}

async function getHistory({ username, from, to }) {
  if (!username) {
    const err = new Error('username is required');
    err.status = 400;
    throw err;
  }
  const fromDate = from ? new Date(from) : new Date(0);
  const toDate = to ? new Date(to) : new Date();
  const docs = await Exercise.find({
    username,
    date: { $gte: startOfDay(fromDate), $lte: endOfDay(toDate) },
  }).sort({ date: -1 });
  return docs;
}

module.exports = {
  logExercise,
  getHistory,
};
