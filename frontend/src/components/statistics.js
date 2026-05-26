import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import { getServiceUrl } from '../utils/getServiceUrl';
import StatsTopCards from './StatsTopCards';
import ExerciseLog from './ExerciseLog';
import './statistics.css';

const getStatsStorageKey = (username) => `stats_${username}`;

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

const getActivityTrackingUrl = (path) => {
  const base = getServiceUrl(5300, process.env.REACT_APP_API_URL);
  return `${base}${path}`;
};

const Statistics = ({ currentUser }) => {
  const [exercises, setExercises] = useState([]);
  const [streak, setStreak] = useState(() => readStoredStreak(currentUser));

  useEffect(() => {
    setStreak(readStoredStreak(currentUser));
  }, [currentUser]);

  const fetchExercises = useCallback(async () => {
    if (!currentUser) return;
    try {
      const response = await axios.get(getActivityTrackingUrl('/exercises'));
      const all = Array.isArray(response.data) ? response.data : [];
      setExercises(all.filter((exercise) => exercise.username === currentUser));
    } catch (error) {
      console.error('Failed to fetch exercises', error);
      setExercises([]);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  const restDays = useMemo(() => computeRestDaysThisWeek(exercises), [exercises]);

  return (
    <div className="stats-page">
      <StatsTopCards currentUser={currentUser} streak={streak} restDays={restDays} />
      <ExerciseLog
        exercises={exercises}
        currentUser={currentUser}
        onChanged={fetchExercises}
      />
    </div>
  );
};

export default Statistics;
export { computeRestDaysThisWeek, readStoredStreak };
