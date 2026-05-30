import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import PropTypes from 'prop-types';
import { getServiceUrl } from '../utils/getServiceUrl';
import StatsTopCards from './StatsTopCards';
import ExerciseLog from './ExerciseLog';
import './statistics.css';

const getStatsStorageKey = (username) => `stats_${username}`;

const persistStreakSummary = (username, summary) => {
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

const readStoredStreak = (username) => {
  const saved = localStorage.getItem(getStatsStorageKey(username));
  if (!saved) return 0;
  try {
    const parsed = JSON.parse(saved);
    return Number(parsed.streak) || 0;
  } catch {
    return 0;
  }
};

const readStoredStreakSummary = (username) => {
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

const computeRestDaysThisWeek = (exercises) => {
  if (!Array.isArray(exercises) || exercises.length === 0) return 0;

  const weekStart = moment().startOf('isoWeek');
  const today = moment().startOf('day');

  const activeDates = new Set(
    exercises
      .filter((exercise) => exercise.date)
      .map((exercise) => moment(exercise.date).startOf('day').format('YYYY-MM-DD')),
  );

  let restDays = 0;
  const cursor = weekStart.clone();
  while (cursor.isSameOrBefore(today, 'day')) {
    if (!activeDates.has(cursor.format('YYYY-MM-DD'))) {
      restDays += 1;
    }
    cursor.add(1, 'day');
  }

  return restDays;
};

const deriveStreakSummaryFromExercises = (exercises) => {
  if (!Array.isArray(exercises) || exercises.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const uniqueDays = [...new Set(
    exercises
      .filter((exercise) => exercise.date)
      .map((exercise) => moment(exercise.date).startOf('day').format('YYYY-MM-DD')),
  )].sort((a, b) => a.localeCompare(b));

  if (uniqueDays.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longestStreak = 1;
  let currentRun = 1;

  for (let i = 1; i < uniqueDays.length; i += 1) {
    const prev = moment(uniqueDays[i - 1], 'YYYY-MM-DD');
    const curr = moment(uniqueDays[i], 'YYYY-MM-DD');
    currentRun = curr.diff(prev, 'days') === 1 ? currentRun + 1 : 1;
    longestStreak = Math.max(longestStreak, currentRun);
  }

  let currentStreak = 1;
  for (let i = uniqueDays.length - 1; i > 0; i -= 1) {
    const current = moment(uniqueDays[i], 'YYYY-MM-DD');
    const previous = moment(uniqueDays[i - 1], 'YYYY-MM-DD');
    if (current.diff(previous, 'days') === 1) {
      currentStreak += 1;
    } else {
      break;
    }
  }

  return { currentStreak, longestStreak };
};

const getActivityTrackingUrl = (path) => {
  const base = getServiceUrl(5300, process.env.REACT_APP_API_URL);
  return `${base}${path}`;
};

const getUsernameFromToken = () => {
  const token = localStorage.getItem('authToken');
  if (!token) return '';

  try {
    const payload = token.split('.')[1];
    if (!payload) return '';

    const normalizedPayload = payload.replaceAll('-', '+').replaceAll('_', '/');
    const paddedPayload = normalizedPayload.padEnd(Math.ceil(normalizedPayload.length / 4) * 4, '=');
    const decoded = JSON.parse(atob(paddedPayload));
    return String(decoded.username || '').trim();
  } catch {
    return '';
  }
};

const getEffectiveUsername = (currentUser) => {
  return String(currentUser || localStorage.getItem('username') || getUsernameFromToken() || '').trim();
};

const Statistics = ({ currentUser }) => {
  const [exercises, setExercises] = useState([]);
  const [streakSummary, setStreakSummary] = useState({ currentStreak: 0, longestStreak: 0, streakFreezeCount: 0 });
  const derivedStreakSummary = useMemo(() => deriveStreakSummaryFromExercises(exercises), [exercises]);
  const effectiveStreakSummary = useMemo(() => {
    if (streakSummary.currentStreak > 0 || streakSummary.longestStreak > 0) {
      return streakSummary;
    }

    return {
      currentStreak: derivedStreakSummary.currentStreak,
      longestStreak: derivedStreakSummary.longestStreak,
      streakFreezeCount: streakSummary.streakFreezeCount,
    };
  }, [streakSummary, derivedStreakSummary]);

  const fetchStreak = useCallback(async () => {
    const userToFetch = getEffectiveUsername(currentUser);
    console.log('[Statistics] fetchStreak called - currentUser:', currentUser, 'userToFetch:', userToFetch);
    
    if (!userToFetch || userToFetch.trim() === '') {
      console.log('[Statistics] No user available, skipping streak fetch');
      setStreakSummary({ currentStreak: 0, longestStreak: 0, streakFreezeCount: 0 });
      return;
    }
    try {
      const url = getActivityTrackingUrl(`/streak?username=${encodeURIComponent(userToFetch)}`);
      console.log('[Statistics] Fetching streak from URL:', url);
      const response = await axios.get(url);
      console.log('[Statistics] ✅ Streak API response received:', response.data);
      if (response.data && typeof response.data.currentStreak === 'number') {
        const newSummary = {
          currentStreak: response.data.currentStreak,
          longestStreak: Number(response.data.longestStreak) || response.data.currentStreak,
          streakFreezeCount: Number(response.data.streakFreezeCount) || 0,
        };
        console.log('[Statistics] ✅ Setting streak summary:', newSummary);
        setStreakSummary(newSummary);
        persistStreakSummary(userToFetch, newSummary);
      } else {
        console.warn('[Statistics] ⚠️ Invalid streak response format:', response.data);
      }
    } catch (error) {
      console.error('[Statistics] ❌ Failed to fetch streak:', error.message, error.response?.status);
      // Fall back to localStorage if backend call fails
      setStreakSummary(readStoredStreakSummary(userToFetch));
    }
  }, [currentUser]);

  useEffect(() => {
    console.log('[Statistics] useEffect triggered - fetching streak because currentUser changed to:', currentUser);
    fetchStreak();
  }, [fetchStreak, currentUser]);

  const handleFreeze = useCallback(async () => {
    const userToFreeze = getEffectiveUsername(currentUser);
    if (!userToFreeze) return;
    try {
      const response = await axios.post(getActivityTrackingUrl('/streak/freeze'), {
        username: userToFreeze,
      });
      setStreakSummary({
        currentStreak: Number(response.data.currentStreak) || 0,
        longestStreak: Number(response.data.longestStreak) || 0,
        streakFreezeCount: Number(response.data.streakFreezeCount) || 0,
      });
      persistStreakSummary(userToFreeze, {
        currentStreak: Number(response.data.currentStreak) || 0,
        longestStreak: Number(response.data.longestStreak) || 0,
        streakFreezeCount: Number(response.data.streakFreezeCount) || 0,
      });
    } catch (error) {
      console.error('Failed to freeze streak', error);
    }
  }, [currentUser]);

  const fetchExercises = useCallback(async () => {
    const userToFetch = getEffectiveUsername(currentUser);
    if (!userToFetch) return;
    try {
      const response = await axios.get(getActivityTrackingUrl('/exercises'));
      const all = Array.isArray(response.data) ? response.data : [];
      setExercises(all.filter((exercise) => exercise.username === userToFetch));
    } catch (error) {
      console.error('Failed to fetch exercises', error);
      setExercises([]);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  useEffect(() => {
    if (!currentUser) {
      console.warn('[Statistics] No currentUser available, streak will not be fetched');
      console.log('[Statistics] currentUser value:', currentUser);
      console.log('[Statistics] localStorage username:', localStorage.getItem('username'));
      console.log('[Statistics] token-derived username:', getUsernameFromToken());
    }
  }, [currentUser]);

  const restDays = useMemo(() => computeRestDaysThisWeek(exercises), [exercises]);

  return (
    <div className="stats-page">
      <StatsTopCards
        currentUser={currentUser}
        streak={effectiveStreakSummary.currentStreak}
        longestStreak={effectiveStreakSummary.longestStreak}
        freezeCount={streakSummary.streakFreezeCount}
        onFreeze={handleFreeze}
        restDays={restDays}
      />
      <ExerciseLog
        exercises={exercises}
        currentUser={currentUser}
        onChanged={fetchExercises}
      />
    </div>
  );
};

Statistics.propTypes = {
  currentUser: PropTypes.string,
};

export default Statistics;
export { computeRestDaysThisWeek, readStoredStreak, readStoredStreakSummary };
