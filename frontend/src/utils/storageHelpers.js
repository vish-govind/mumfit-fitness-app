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
/**
 * Storage key for profile personal information (firstName, lastName, email, bio)
 */
const getProfileInfoStorageKey = (username) => `profile_info_${username}`;
const PENDING_PROFILE_KEY = 'profile_info_pending';

/**
 * Default profile information object
 */
export const defaultProfileInfo = {
  firstName: '',
  lastName: '',
  email: '',
  bio: '',
};

/**
 * Read profile personal information from localStorage
 */
export const readProfileInfo = (username) => {
  const storedUsername = localStorage.getItem('username') || '';
  const effectiveUsername = username || storedUsername || '';

  // If there's no username yet, but the user previously entered profile fields,
  // return the pending cache so the UI can show what was typed before auth.
  if (!effectiveUsername) {
    const pending = localStorage.getItem(PENDING_PROFILE_KEY);
    if (!pending) return { ...defaultProfileInfo };
    try {
      const parsedPending = JSON.parse(pending);
      return {
        firstName: parsedPending.firstName || '',
        lastName: parsedPending.lastName || '',
        email: parsedPending.email || '',
        bio: parsedPending.bio || '',
      };
    } catch {
      return { ...defaultProfileInfo };
    }
  }

  const saved = localStorage.getItem(getProfileInfoStorageKey(effectiveUsername));
  if (!saved) {
    // If no saved user-specific data exists, but a pending draft exists, migrate it.
    const pending = localStorage.getItem(PENDING_PROFILE_KEY);
    if (pending) {
      try {
        const parsedPending = JSON.parse(pending);
        // Persist migrated data under the user's key and remove pending
        localStorage.setItem(getProfileInfoStorageKey(effectiveUsername), JSON.stringify(parsedPending));
        localStorage.removeItem(PENDING_PROFILE_KEY);
        return {
          firstName: parsedPending.firstName || '',
          lastName: parsedPending.lastName || '',
          email: parsedPending.email || '',
          bio: parsedPending.bio || '',
        };
      } catch {
        return { ...defaultProfileInfo };
      }
    }
    return { ...defaultProfileInfo };
  }
  try {
    const parsed = JSON.parse(saved);
    return {
      firstName: parsed.firstName || '',
      lastName: parsed.lastName || '',
      email: parsed.email || '',
      bio: parsed.bio || '',
    };
  } catch {
    return { ...defaultProfileInfo };
  }
};

/**
 * Persist profile personal information to localStorage
 */
export const persistProfileInfo = (username, profileInfo) => {
  const storedUsername = localStorage.getItem('username') || '';
  const effectiveUsername = username || storedUsername || '';

  const payload = {
    firstName: profileInfo.firstName || '',
    lastName: profileInfo.lastName || '',
    email: profileInfo.email || '',
    bio: profileInfo.bio || '',
  };

  try {
    if (!effectiveUsername) {
      // Save to a pending draft until a username becomes available
      localStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify(payload));
      return;
    }

    // If a pending draft exists for an anonymous session, migrate it and remove pending
    const pending = localStorage.getItem(PENDING_PROFILE_KEY);
    if (pending) {
      try {
        const parsedPending = JSON.parse(pending);
        const merged = { ...parsedPending, ...payload };
        localStorage.setItem(getProfileInfoStorageKey(effectiveUsername), JSON.stringify(merged));
        localStorage.removeItem(PENDING_PROFILE_KEY);
        return;
      } catch {
        // ignore parse failures and fall back to writing payload below
      }
    }

    localStorage.setItem(getProfileInfoStorageKey(effectiveUsername), JSON.stringify(payload));
  } catch {
    console.warn('Failed to save profile info to localStorage');
  }
};

/**
 * Clear profile information from localStorage (called on logout)
 */
export const clearProfileInfo = (username) => {
  if (!username) return;
  try {
    localStorage.removeItem(getProfileInfoStorageKey(username));
  } catch {
    console.warn('Failed to clear profile info from localStorage');
  }
};
