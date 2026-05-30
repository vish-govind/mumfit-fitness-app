/**
 * Storage utilities for managing user stats and streak data in localStorage
 */

const getStatsStorageKey = (username) => `stats_${username}`;

/**
 * Persist streak summary to localStorage
 */
export const persistStreakSummary = (username, summary) => {
  if (!username) return;

  const nextSummary = {
    currentStreak: Number(summary.currentStreak) || 0,
    longestStreak: Number(summary.longestStreak) || 0,
    streakFreezeCount: Number(summary.streakFreezeCount) || 0,
    streak: Number(summary.currentStreak) || 0,
  };

  try {
    const saved = localStorage.getItem(getStatsStorageKey(username));
    const parsed = saved ? JSON.parse(saved) : {};
    localStorage.setItem(
      getStatsStorageKey(username),
      JSON.stringify({
        ...parsed,
        ...nextSummary,
      }),
    );
  } catch {
    localStorage.setItem(getStatsStorageKey(username), JSON.stringify(nextSummary));
  }
};

/**
 * Read current streak from localStorage
 */
export const readStoredStreak = (username) => {
  const saved = localStorage.getItem(getStatsStorageKey(username));
  if (!saved) return 0;
  try {
    const parsed = JSON.parse(saved);
    return Number(parsed.streak) || 0;
  } catch {
    return 0;
  }
};

/**
 * Read full streak summary from localStorage
 */
export const readStoredStreakSummary = (username) => {
  const saved = localStorage.getItem(getStatsStorageKey(username));
  if (!saved) {
    return { currentStreak: 0, longestStreak: 0, streakFreezeCount: 0 };
  }
  try {
    const parsed = JSON.parse(saved);
    return {
      currentStreak: Number(parsed.currentStreak ?? parsed.streak) || 0,
      longestStreak: Number(parsed.longestStreak ?? parsed.currentStreak ?? parsed.streak) || 0,
      streakFreezeCount: Number(parsed.streakFreezeCount) || 0,
    };
  } catch {
    return { currentStreak: 0, longestStreak: 0, streakFreezeCount: 0 };
  }
};

/**
 * Normalize a value to a number or null
 */
export const normalizeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * Read stored stats from localStorage with defaults
 */
export const readStoredStats = (username, defaultStats) => {
  const saved = localStorage.getItem(getStatsStorageKey(username));
  if (!saved) {
    return { ...defaultStats };
  }

  try {
    const parsed = JSON.parse(saved);
    const currentStreak = normalizeNumber(parsed.currentStreak ?? parsed.streak) ?? 0;
    const longestStreak = normalizeNumber(parsed.longestStreak ?? parsed.currentStreak ?? parsed.streak) ?? 0;
    return {
      ...defaultStats,
      ...parsed,
      currentStreak,
      longestStreak,
      streak: normalizeNumber(parsed.streak ?? currentStreak) ?? currentStreak,
    };
  } catch {
    return { ...defaultStats };
  }
};

/**
 * Persist stats to localStorage
 */
export const persistStats = (username, stats) => {
  if (!username) return;
  try {
    localStorage.setItem(getStatsStorageKey(username), JSON.stringify(stats));
  } catch {
    console.warn('Failed to save stats to localStorage');
  }
};

/**
 * Get the storage key (exported for direct use if needed)
 */
export const getStorageKey = (username) => getStatsStorageKey(username);
