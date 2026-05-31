const Exercise = require('../models/exercise.model');
const User = require('../models/user.model');
const UserProfileService = require('./userProfileService');
const { startOfDay, daysBetween, toDayKey } = require('../utils/dateUtils');

const STREAK_CURRENT_DAY_WINDOW = 1;

function normalizeAuthContext(authContext = {}) {
  return {
    userId: String(authContext.userId || '').trim(),
    username: String(authContext.username || '').trim(),
  };
}

function buildExerciseQuery(authContext = {}) {
  const { userId, username } = normalizeAuthContext(authContext);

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

function dedupeSortedDaysDescending(dates = []) {
  const seen = new Set();
  const uniqueDays = [];

  for (const date of dates) {
    const dayKey = toDayKey(date);
    if (seen.has(dayKey)) {
      continue;
    }
    seen.add(dayKey);
    uniqueDays.push(new Date(startOfDay(date)));
  }

  return uniqueDays;
}

function calculateCurrentStreak(uniqueDaysDescending = []) {
  if (uniqueDaysDescending.length === 0) {
    return 0;
  }

  const todayStart = startOfDay(new Date());
  const latestDay = startOfDay(uniqueDaysDescending[0]);
  const latestDiff = daysBetween(latestDay, todayStart);

  if (latestDiff > STREAK_CURRENT_DAY_WINDOW) {
    return 0;
  }

  let streak = 1;
  for (let i = 1; i < uniqueDaysDescending.length; i += 1) {
    const previous = startOfDay(uniqueDaysDescending[i - 1]);
    const current = startOfDay(uniqueDaysDescending[i]);
    if (daysBetween(current, previous) === 1) {
      streak += 1;
      continue;
    }
    break;
  }

  return streak;
}

function buildFreezeDaySet(frozenDates = []) {
  return new Set(frozenDates.filter(Boolean).map((date) => toDayKey(date)));
}

function missingDaysCovered(previousDay, currentDay, freezeDaySet) {
  const gap = daysBetween(previousDay, currentDay);
  if (gap <= 1) {
    return true;
  }

  return Array.from({ length: gap - 1 }, (_unused, index) => {
    const missingDay = new Date(previousDay);
    missingDay.setUTCDate(previousDay.getUTCDate() + index + 1);
    return freezeDaySet.has(toDayKey(missingDay));
  }).every(Boolean);
}

async function recalculate(authContext = {}) {
  const query = buildExerciseQuery(authContext);
  if (!query) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const result = Exercise.find(query);
  if (result == null || typeof result.select !== 'function') {
    return { currentStreak: 0, bestStreak: 0 };
  }

  const exercises = await result
    .select('date')
    .sort({ date: -1 })
    .lean()
    .exec();

  const uniqueDaysDescending = dedupeSortedDaysDescending(exercises.map((exercise) => exercise.date));
  const user = await User.findOne(buildExerciseQuery(authContext)).exec();
  const freezeDaySet = buildFreezeDaySet(user?.streakFreezeDates || []);

  let bestStreak = 0;
  let currentStreak = 0;

  for (let i = 0; i < uniqueDaysDescending.length; i += 1) {
    if (i === 0) {
      currentStreak = 1;
      bestStreak = 1;
      continue;
    }

    const previous = uniqueDaysDescending[i - 1];
    const current = uniqueDaysDescending[i];

    if (daysBetween(current, previous) === 1 || missingDaysCovered(current, previous, freezeDaySet)) {
      currentStreak += 1;
      bestStreak = Math.max(bestStreak, currentStreak);
      continue;
    }

    currentStreak = 1;
  }

  const latestDiff = daysBetween(uniqueDaysDescending[0], startOfDay(new Date()));
  const finalCurrentStreak = latestDiff > 1 ? 0 : currentStreak;
  const finalBestStreak = Math.max(bestStreak, finalCurrentStreak);

  await UserProfileService.updateStreakSummary(authContext, {
    currentStreak: finalCurrentStreak,
    bestStreak: finalBestStreak,
  });

  return { currentStreak: finalCurrentStreak, bestStreak: finalBestStreak };
}

module.exports = {
  recalculate,
  calculateCurrentStreak,
};