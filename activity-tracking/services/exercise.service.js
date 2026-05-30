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

  const hasSets = sets === undefined;
  const hasReps = reps === undefined;
  const hasCalories = calories === undefined;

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
      sets: hasSets ? undefined : Number(sets),
      reps: hasReps ? undefined : Number(reps),
      calories: hasCalories ? undefined : Number(calories),
    },
  };

  const options = { upsert: true, new: true, setDefaultsOnInsert: true };

  const result = await Exercise.findOneAndUpdate(query, update, options).exec();
  // update user streak asynchronously (do not block response)
  try {
    if (result?.username) {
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

function parseRequiredDate(rawDate, fieldName) {
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    const err = new Error(`${fieldName} must be a valid date in YYYY-MM-DD format`);
    err.status = 400;
    throw err;
  }
  return parsed;
}

async function getWeeklyJournal({ username, start, end }) {
  if (!username) {
    const err = new Error('username is required');
    err.status = 400;
    throw err;
  }

  if (!start || !end) {
    const err = new Error('start and end are required in YYYY-MM-DD format');
    err.status = 400;
    throw err;
  }

  const startDate = startOfDay(parseRequiredDate(start, 'start'));
  const endDate = endOfDay(parseRequiredDate(end, 'end'));

  if (endDate < startDate) {
    const err = new Error('end must be greater than or equal to start');
    err.status = 400;
    throw err;
  }

  const [stats, entries] = await Promise.all([
    Exercise.aggregate([
      {
        $match: {
          username,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$exerciseType',
          totalDuration: { $sum: '$duration' },
        },
      },
      {
        $project: {
          _id: 0,
          exerciseType: '$_id',
          totalDuration: 1,
        },
      },
      {
        $sort: { exerciseType: 1 },
      },
    ]).exec(),
    Exercise.find({
      username,
      date: { $gte: startDate, $lte: endDate },
    })
      .sort({ date: -1 })
      .lean()
      .exec(),
  ]);

  const totalMinutes = stats.reduce((total, item) => total + (Number(item.totalDuration) || 0), 0);

  return {
    period: {
      start: startDate,
      end: endDate,
    },
    stats,
    entries,
    totalMinutes,
    totalSessions: entries.length,
  };
}

module.exports = {
  logExercise,
  getHistory,
  getWeeklyJournal,
};
