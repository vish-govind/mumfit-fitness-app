const User = require('../models/user.model');
const { startOfDay, toDayKey, getDateKeySet, daysBetween } = require('../utils/dateUtils');

/**
 * calculateStreak
 * Pure function computing new streak values based on UTC dates.
 *
 * @param {Date|null} lastLoggedDate - Previously stored last logged date, or null if first log
 * @param {number} currentStreak - Previous current streak count
 * @param {number} longestStreak - Previous longest streak count
 * @param {number} bestStreak - Previous best streak count
 * @param {Date} newLogDate - UTC date of the new exercise log
 * @param {Date[]|null} frozenDates - The UTC dates the user activated streak freezes, or empty array
 * @returns {{ currentStreak: number, longestStreak: number, bestStreak: number, lastLoggedDate: Date }}
 */
function calculateStreak({ lastLoggedDate, currentStreak, longestStreak, bestStreak, newLogDate, frozenDates = [] }) {
  const priorBest = Number(bestStreak ?? longestStreak ?? 0) || 0;
  const newDay = startOfDay(newLogDate);

  if (!lastLoggedDate) {
    const cs = 1;
    return { currentStreak: cs, longestStreak: Math.max(priorBest, cs), bestStreak: Math.max(priorBest, cs), lastLoggedDate: newDay };
  }

  const prevDay = startOfDay(new Date(lastLoggedDate));
  const diff = daysBetween(prevDay, newDay);
  const frozenDayKeys = getDateKeySet(frozenDates);

  if (diff === 0) {
    return { currentStreak, longestStreak: Math.max(priorBest, currentStreak), bestStreak: Math.max(priorBest, currentStreak), lastLoggedDate: newDay };
  }

  if (diff === 1) {
    const cs = (currentStreak || 0) + 1;
    return { currentStreak: cs, longestStreak: Math.max(priorBest, cs), bestStreak: Math.max(priorBest, cs), lastLoggedDate: newDay };
  }

  if (diff > 1) {
    const missingDaysCovered = Array.from({ length: diff - 1 }, (_unused, index) => {
      const missingDay = new Date(prevDay);
      missingDay.setUTCDate(prevDay.getUTCDate() + index + 1);
      return frozenDayKeys.has(toDayKey(missingDay));
    }).every(Boolean);

    if (missingDaysCovered) {
      const cs = (currentStreak || 0) + 1;
      return { currentStreak: cs, longestStreak: Math.max(priorBest, cs), bestStreak: Math.max(priorBest, cs), lastLoggedDate: newDay };
    }
  }

  return { currentStreak: 1, longestStreak: Math.max(priorBest, 1), bestStreak: Math.max(priorBest, 1), lastLoggedDate: newDay };
}

async function updateUserStreak(username, newLogDate) {
  if (!username || !newLogDate) return null;
  let user = await User.findOne({ username }).exec();
  const prev = user
    ? {
        lastLoggedDate: user.lastLoggedDate,
        currentStreak: user.current_streak ?? user.currentStreak ?? 0,
        longestStreak: user.best_streak ?? user.bestStreak ?? user.longestStreak ?? 0,
        bestStreak: user.best_streak ?? user.bestStreak ?? user.longestStreak ?? 0,
        frozenDates: user.streakFreezeDates || [],
      }
    : { lastLoggedDate: null, currentStreak: 0, longestStreak: 0, bestStreak: 0 };

  const next = calculateStreak({ ...prev, newLogDate });
  if (user === null) {
    user = new User({
      username,
      current_streak: next.currentStreak,
      best_streak: next.bestStreak ?? next.longestStreak,
      lastLoggedDate: next.lastLoggedDate,
      streakFreezeCount: 1,
      streakFreezeDates: [],
    });
  } else {
    user.current_streak = next.currentStreak;
    user.best_streak = next.bestStreak ?? next.longestStreak;
    user.lastLoggedDate = next.lastLoggedDate;
  }

  await user.save();
  return {
    currentStreak: user.current_streak ?? user.currentStreak,
    longestStreak: user.best_streak ?? user.bestStreak,
    bestStreak: user.best_streak ?? user.bestStreak,
    lastLoggedDate: user.lastLoggedDate,
    streakFreezeCount: user.streakFreezeCount ?? 1,
    streakFreezeDates: user.streakFreezeDates || [],
  };
}

async function freezeStreak(username, freezeDate = new Date()) {
  if (!username) return null;

  const user = await User.findOne({ username }).exec();
  if (user === null) {
    throw new Error('user not found');
  }

  const day = startOfDay(freezeDate);
  const dayKey = toDayKey(day);
  const existingFreezeKeys = getDateKeySet(user.streakFreezeDates || []);

  if (!existingFreezeKeys.has(dayKey)) {
    user.streakFreezeDates = [...(user.streakFreezeDates || []), day];
    user.streakFreezeCount = Math.max(0, (user.streakFreezeCount || 0) - 1);
  }

  const recalculated = calculateStreak({
    lastLoggedDate: user.lastLoggedDate,
    currentStreak: user.current_streak ?? user.currentStreak ?? 0,
    longestStreak: user.best_streak ?? user.bestStreak ?? user.longestStreak ?? 0,
    bestStreak: user.best_streak ?? user.bestStreak ?? user.longestStreak ?? 0,
    newLogDate: user.lastLoggedDate || new Date(),
    frozenDates: user.streakFreezeDates,
  });

  user.current_streak = recalculated.currentStreak;
  user.best_streak = recalculated.bestStreak ?? recalculated.longestStreak;
  user.lastLoggedDate = recalculated.lastLoggedDate;
  await user.save();

  return {
    currentStreak: user.current_streak ?? user.currentStreak ?? 0,
    longestStreak: user.best_streak ?? user.bestStreak ?? user.longestStreak ?? 0,
    bestStreak: user.best_streak ?? user.bestStreak ?? user.longestStreak ?? 0,
    lastLoggedDate: user.lastLoggedDate,
    streakFreezeCount: user.streakFreezeCount ?? 1,
    streakFreezeDates: user.streakFreezeDates || [],
  };
}

module.exports = { calculateStreak, updateUserStreak, freezeStreak };
