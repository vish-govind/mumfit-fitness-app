const Exercise = require('../models/exercise.model');
const { startOfDay, endOfDay, parseDateOrNow } = require('../utils/dateUtils');
const { ACTIVITY_TYPES, MOOD_TYPES, MAX_DURATION_MIN, MAX_NOTES_LENGTH } = require('../constants/healthConstants');
const streakCalculatorService = require('./streakCalculatorService');

function buildUserQuery(userContext = {}) {
  const userId = String(userContext.userId || '').trim();
  const username = String(userContext.username || '').trim();

  if (userId && username) {
    return { $or: [{ authUserId: userId }, { username }] };
  }

  if (userId) {
    return { authUserId: userId };
  }

  if (username) {
    return { username };
  }

  return null;
}

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_.-]{1,128}$/;
const SAFE_USERNAME_PATTERN = /^[a-zA-Z0-9_.-]{3,30}$/;
const SAFE_SESSION_ID_PATTERN = /^[a-zA-Z0-9_.-]{1,128}$/;

function extractSafeValue(value, pattern) {
  if (value) {
    if (pattern.test(value)) {
      return value.match(pattern)[0];
    }
  }

  return null;
}

function buildLogExerciseQuery({ authUserId, username, dayStart, dayEnd, sessionId }) {
  const safeAuthUserId = extractSafeValue(authUserId, SAFE_ID_PATTERN);
  const safeUsername = extractSafeValue(username, SAFE_USERNAME_PATTERN);
  const safeSessionId = extractSafeValue(sessionId, SAFE_SESSION_ID_PATTERN);

  if (safeAuthUserId || safeUsername) {
    const query = { date: { $gte: dayStart, $lte: dayEnd } };

    if (safeAuthUserId) {
      query.authUserId = safeAuthUserId;
    } else {
      query.username = safeUsername;
    }

    if (safeSessionId) {
      query.sessionId = safeSessionId;
    }

    return query;
  }

  const err = new Error('authenticated user is required');
  err.status = 400;
  throw err;
}

function buildLogExerciseUpdate({
  authUserId,
  username,
  exerciseType,
  description,
  duration,
  date,
  mood,
  withBaby,
  sessionId,
  sets,
  reps,
  calories,
}) {
  const safeAuthUserId = extractSafeValue(authUserId, SAFE_ID_PATTERN);
  const safeUsername = extractSafeValue(username, SAFE_USERNAME_PATTERN);
  const safeSessionId = extractSafeValue(sessionId, SAFE_SESSION_ID_PATTERN);

  const setFields = {
    exerciseType,
    description,
    duration,
    date,
    mood,
    withBaby,
    sessionId: safeSessionId,
  };

  if (safeAuthUserId) {
    setFields.authUserId = safeAuthUserId;
  }

  if (safeUsername) {
    setFields.username = safeUsername;
  }

  if (sets !== undefined) {
    setFields.sets = sets;
  }

  if (reps !== undefined) {
    setFields.reps = reps;
  }

  if (calories !== undefined) {
    setFields.calories = calories;
  }

  return {
    $set: setFields,
  };
}

/**
 * Validates required fields are present and non-empty.
 */
function validateRequiredFields(username, exerciseType, date, duration) {
  if (!username || !exerciseType || !date || duration === undefined) {
    const err = new Error('username, exerciseType, date and duration are required');
    err.status = 400;
    throw err;
  }
}

/**
 * Validates and coerces exercise type, duration, and mood against allowed enums.
 */
function validateEnumsAndRange(exerciseType, duration, mood) {
  // Validate exercise type against allowed values
  if (!ACTIVITY_TYPES.includes(exerciseType)) {
    const err = new Error(`Invalid exerciseType. Allowed values: ${ACTIVITY_TYPES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  // Validate and coerce duration
  const durationNum = Number(duration);
  if (!Number.isInteger(durationNum) || durationNum <= 0) {
    const err = new Error('Duration must be a positive integer');
    err.status = 400;
    throw err;
  }
  if (durationNum > MAX_DURATION_MIN) {
    const err = new Error(`Duration exceeds maximum of ${MAX_DURATION_MIN} minutes`);
    err.status = 400;
    throw err;
  }

  // Validate mood if provided
  if (mood && mood !== '' && !MOOD_TYPES.includes(mood)) {
    const err = new Error(`Invalid mood. Allowed values: ${MOOD_TYPES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  return durationNum;
}

/**
 * Validates and normalizes exercise payload (DTO).
 * @param {Object} payload - Raw payload from request
 * @throws {Error} If validation fails
 * @returns {Object} Normalized and validated payload
 */
function validateAndNormalizeExercisePayload(payload) {
  const {
    authUserId,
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

  // Validate required fields
  validateRequiredFields(username, exerciseType, date, duration);

  // Validate enums and numeric ranges
  const durationNum = validateEnumsAndRange(exerciseType, duration, mood);

  // Validate notes length if provided
  if (description && String(description).length > MAX_NOTES_LENGTH) {
    const err = new Error(`Notes exceed maximum length of ${MAX_NOTES_LENGTH} characters`);
    err.status = 400;
    throw err;
  }

  // Coerce optional numeric fields
  const coercedSets = (sets !== undefined && sets !== null) ? Number(sets) : undefined;
  const coercedReps = (reps !== undefined && reps !== null) ? Number(reps) : undefined;
  const coercedCalories = (calories !== undefined && calories !== null) ? Number(calories) : undefined;

  // Return normalized payload
  const normalizedUsername = username ? String(username).trim() : undefined;

  // Strict username validation to avoid unsafe characters being used in DB filters
  if (normalizedUsername && !/^[a-zA-Z0-9_.-]{3,30}$/.test(normalizedUsername)) {
    const err = new Error('Invalid username format');
    err.status = 400;
    throw err;
  }

  return {
    authUserId: authUserId ? String(authUserId).trim() : undefined,
    username: normalizedUsername,
    exerciseType,
    date,
    duration: durationNum,
    sets: coercedSets,
    reps: coercedReps,
    calories: coercedCalories,
    sessionId: sessionId || null,
    description: description ? String(description).trim() : undefined,
    mood: (mood && MOOD_TYPES.includes(mood)) ? mood : undefined,
    withBaby: !!withBaby,
  };
}

/**
 * Log an exercise entry. Uses an idempotency key (sessionId) combined with
 * username + exerciseType + date (day) to upsert and prevent duplicates within a session.
 */
async function logExercise(payload) {
  // Validate and normalize payload
  const normalized = validateAndNormalizeExercisePayload(payload);

  const {
    authUserId,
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
  } = normalized;

  const d = parseDateOrNow(date);
  const dayStart = startOfDay(d);
  const dayEnd = endOfDay(d);
  const query = buildLogExerciseQuery({ authUserId, username, dayStart, dayEnd, sessionId });
  const update = buildLogExerciseUpdate({
    authUserId,
    username,
    exerciseType,
    description,
    duration,
    date: d,
    mood,
    withBaby,
    sessionId,
    sets,
    reps,
    calories,
  });

  const options = { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true };

  const result = await Exercise.findOneAndUpdate(query, update, options).exec();
  // update user streak asynchronously (do not block response)
  try {
    if (result?.username || result?.authUserId) {
      await streakCalculatorService.recalculate({
        userId: result.authUserId,
        username: result.username,
      });
    }
  } catch (e) {
    // log and continue
    console.error('streak update failed', e);
  }
  return result;
}

async function getHistory(userContext, from, to) {
  const userQuery = buildUserQuery(userContext);
  if (!userQuery) {
    const err = new Error('authenticated user is required');
    err.status = 400;
    throw err;
  }
  const fromDate = from ? new Date(from) : new Date(0);
  const toDate = to ? new Date(to) : new Date();
  const docs = await Exercise.find({
    ...userQuery,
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

async function getWeeklyJournal(userContext, start, end) {
  const userQuery = buildUserQuery(userContext);
  if (!userQuery) {
    const err = new Error('authenticated user is required');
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
          ...userQuery,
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
      ...userQuery,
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

async function getActivitiesForDate(userContext, date) {
  const userQuery = buildUserQuery(userContext);
  if (!userQuery) {
    const err = new Error('authenticated user is required');
    err.status = 400;
    throw err;
  }

  const parsedDate = parseDateOrNow(date);
  const activities = await Exercise.find({
    ...userQuery,
    date: { $gte: startOfDay(parsedDate), $lte: endOfDay(parsedDate) },
  })
    .sort({ date: 1 })
    .lean()
    .exec();

  return activities.map((activity) => ({
    id: String(activity._id),
    activityType: activity.exerciseType,
    duration: Number(activity.duration) || 0,
    mood: activity.mood || '',
    withBaby: Boolean(activity.withBaby),
    notes: activity.description || '',
    date: activity.date,
    username: activity.username,
  }));
}

async function getExerciseById(userContext, id) {
  const userQuery = buildUserQuery(userContext);
  if (!userQuery) {
    const err = new Error('authenticated user is required');
    err.status = 400;
    throw err;
  }

  const exercise = await Exercise.findOne({ _id: id, ...userQuery }).exec();
  return exercise;
}

async function updateExercise(userContext, id, payload) {
  const exercise = await getExerciseById(userContext, id);
  if (!exercise) {
    const err = new Error('Exercise not found');
    err.status = 404;
    throw err;
  }

  const normalized = validateAndNormalizeExercisePayload({
    ...payload,
    username: exercise.username,
    authUserId: exercise.authUserId,
  });

  Object.assign(exercise, normalized, {
    authUserId: normalized.authUserId || exercise.authUserId,
  });
  const saved = await exercise.save();
  await streakCalculatorService.recalculate({ userId: saved.authUserId, username: saved.username });
  return saved;
}

async function deleteExercise(userContext, id) {
  const exercise = await getExerciseById(userContext, id);
  if (!exercise) {
    const err = new Error('Exercise not found');
    err.status = 404;
    throw err;
  }

  await Exercise.deleteOne({ _id: id }).exec();
  await streakCalculatorService.recalculate({ userId: exercise.authUserId, username: exercise.username });
  return exercise;
}

/**
 * Get week summary: total minutes and activity count per day for a user.
 * Returns array of objects: { date (YYYY-MM-DD), totalMinutes, activityCount }
 * 
 * @param {Object} userContext - { userId, username }
 * @param {Date|string} weekStart - Start of the ISO week (Monday)
 * @returns {Promise<Array>} Array with 7 entries (one per day of week)
 */
async function getWeekSummary(userContext, weekStart) {
  const userQuery = buildUserQuery(userContext);
  if (!userQuery) {
    const err = new Error('User context invalid');
    err.status = 401;
    throw err;
  }

  const startDate = startOfDay(parseDateOrNow(weekStart));
  const endDate = endOfDay(startDate.clone().add(6, 'days'));

  const exercises = await Exercise.find({
    ...userQuery,
    date: {
      $gte: startDate.toDate(),
      $lte: endDate.toDate(),
    },
  }).exec();

  // Build map of date -> { totalMinutes, activityCount }
  const dailyMap = {};
  for (let i = 0; i < 7; i += 1) {
    const dayDate = startDate.clone().add(i, 'days');
    const dayKey = dayDate.format('YYYY-MM-DD');
    dailyMap[dayKey] = { totalMinutes: 0, activityCount: 0 };
  }

  // Aggregate exercises by day
  exercises.forEach((exercise) => {
    const dayKey = new Date(exercise.date).toLocaleDateString('en-CA'); // YYYY-MM-DD
    if (dailyMap[dayKey]) {
      dailyMap[dayKey].totalMinutes += Number(exercise.duration) || 0;
      dailyMap[dayKey].activityCount += 1;
    }
  });

  // Convert to array
  const result = Object.entries(dailyMap).map(([date, data]) => ({
    date,
    totalMinutes: data.totalMinutes,
    activityCount: data.activityCount,
  }));

  return result;
}

module.exports = {
  logExercise,
  getHistory,
  getWeeklyJournal,
  getActivitiesForDate,
  getExerciseById,
  updateExercise,
  deleteExercise,
  getWeekSummary,
};
