const User = require('../models/user.model');
const { startOfDay, toDayKey, getDateKeySet, daysBetween } = require('../utils/dateUtils');

/**
 * calculateStreak
 * Pure function computing new streak values based on UTC dates.
 *
 * @param {Date|null} lastLoggedDate - Previously stored last logged date, or null if first log
 * @param {number} currentStreak - Previous current streak count
 * @param {number} longestStreak - Previous longest streak count
 * @param {Date} newLogDate - UTC date of the new exercise log
 * @param {Date[]|null} frozenDates - The UTC dates the user activated streak freezes, or empty array
 * @returns {{ currentStreak: number, longestStreak: number, lastLoggedDate: Date }}
 *
 * Rules:
 *  - If no previous log → currentStreak = 1 (first entry)
 *  - If newLogDate is the same UTC day as lastLoggedDate → no change (duplicate log)
 *  - If newLogDate is exactly 1 day after lastLoggedDate → increment streak
 *  - If newLogDate is exactly 2 days after lastLoggedDate AND all missing days are frozen →
 *    increment streak (freeze consumed)
 *  - Otherwise (gap > 1 day, or gap is 2 days but not all missing days covered by freeze) → reset to 1
 *  - longestStreak is updated whenever currentStreak exceeds it
 *  - A freeze can only protect consecutive missed days (all must be covered)
 */
function calculateStreak({ lastLoggedDate, currentStreak, longestStreak, newLogDate, frozenDates = [] }) {
  const newDay = startOfDay(newLogDate);
  if (!lastLoggedDate) {
    const cs = 1;
    return { currentStreak: cs, longestStreak: Math.max(longestStreak || 0, cs), lastLoggedDate: newDay };
  }
  const prevDay = startOfDay(new Date(lastLoggedDate));
  const diff = daysBetween(prevDay, newDay);
  const frozenDayKeys = getDateKeySet(frozenDates);

  if (diff === 0) {
    // same day — do not increment, update lastLoggedDate to newDay
    return { currentStreak, longestStreak: Math.max(longestStreak || 0, currentStreak), lastLoggedDate: newDay };
  }
  if (diff === 1) {
    const cs = (currentStreak || 0) + 1;
    return { currentStreak: cs, longestStreak: Math.max(longestStreak || 0, cs), lastLoggedDate: newDay };
  }
  if (diff > 1) {
    const missingDaysCovered = Array.from({ length: diff - 1 }, (_unused, index) => {
      const missingDay = new Date(prevDay);
      missingDay.setUTCDate(prevDay.getUTCDate() + index + 1);
      return frozenDayKeys.has(toDayKey(missingDay));
    }).every(Boolean);

    if (missingDaysCovered) {
      const cs = (currentStreak || 0) + 1;
      return { currentStreak: cs, longestStreak: Math.max(longestStreak || 0, cs), lastLoggedDate: newDay };
    }
  }
  // gap >1 day — reset to 1
  return { currentStreak: 1, longestStreak: Math.max(longestStreak || 0, 1), lastLoggedDate: newDay };
}

async function updateUserStreak(username, newLogDate) {
  if (!username || !newLogDate) return null;
  let user = await User.findOne({ username }).exec();
  const prev = user
    ? {
        lastLoggedDate: user.lastLoggedDate,
        currentStreak: user.currentStreak || 0,
        longestStreak: user.longestStreak || 0,
        frozenDates: user.streakFreezeDates || [],
      }
    : { lastLoggedDate: null, currentStreak: 0, longestStreak: 0 };
  const next = calculateStreak({ ...prev, newLogDate });
  if (user === null) {
    user = new User({
      username,
      currentStreak: next.currentStreak,
      longestStreak: next.longestStreak,
      lastLoggedDate: next.lastLoggedDate,
      streakFreezeCount: 1,
      streakFreezeDates: [],
    });
  } else {
    user.currentStreak = next.currentStreak;
    user.longestStreak = next.longestStreak;
    user.lastLoggedDate = next.lastLoggedDate;
  }
  await user.save();
  return {
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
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

  // Recalculate streak after freeze is added
  const recalculated = calculateStreak({
    lastLoggedDate: user.lastLoggedDate,
    currentStreak: user.currentStreak || 0,
    longestStreak: user.longestStreak || 0,
    newLogDate: user.lastLoggedDate || new Date(),
    frozenDates: user.streakFreezeDates,
  });

  user.currentStreak = recalculated.currentStreak;
  user.longestStreak = recalculated.longestStreak;
  user.lastLoggedDate = recalculated.lastLoggedDate;
  await user.save();

  return {
    currentStreak: user.currentStreak || 0,
    longestStreak: user.longestStreak || 0,
    lastLoggedDate: user.lastLoggedDate,
    streakFreezeCount: user.streakFreezeCount ?? 1,
    streakFreezeDates: user.streakFreezeDates || [],
  };
}

module.exports = { calculateStreak, updateUserStreak, freezeStreak };
