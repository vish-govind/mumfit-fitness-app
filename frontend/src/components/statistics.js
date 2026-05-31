import React, { useCallback, useEffect, useMemo, useState } from 'react';
import moment from 'moment';
import PropTypes from 'prop-types';
import { freezeStreak, getExercises, getProfile } from '../api';
import StatsTopCards from './StatsTopCards';
import ExerciseLog from './ExerciseLog';
import './statistics.css';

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

const Statistics = ({ currentUser }) => {
  const [exercises, setExercises] = useState([]);
  const [profileSummary, setProfileSummary] = useState({ currentStreak: 0, bestStreak: 0, streakFreezeCount: 0 });

  const fetchProfileSummary = useCallback(async () => {
    try {
      const profile = await getProfile();
      setProfileSummary({
        currentStreak: Number(profile.currentStreak) || 0,
        bestStreak: Number(profile.bestStreak) || 0,
        streakFreezeCount: Number(profile.streakFreezeCount) || 0,
      });
    } catch (error) {
      console.error('[Statistics] Failed to fetch profile summary', error);
      setProfileSummary({ currentStreak: 0, bestStreak: 0, streakFreezeCount: 0 });
    }
  }, []);

  useEffect(() => {
    fetchProfileSummary();
  }, [fetchProfileSummary, currentUser]);

  const handleFreeze = useCallback(async () => {
    try {
      const response = await freezeStreak();
      setProfileSummary({
        currentStreak: Number(response.currentStreak) || 0,
        bestStreak: Number(response.bestStreak || response.longestStreak) || 0,
        streakFreezeCount: Number(response.streakFreezeCount) || 0,
      });
    } catch (error) {
      console.error('Failed to freeze streak', error);
    }
  }, []);

  const fetchExercises = useCallback(async () => {
    try {
      const response = await getExercises();
      setExercises(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Failed to fetch exercises', error);
      setExercises([]);
    }
  }, []);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  const restDays = useMemo(() => computeRestDaysThisWeek(exercises), [exercises]);

  return (
    <div className="stats-page">
      <StatsTopCards
        currentUser={currentUser}
        currentStreak={profileSummary.currentStreak}
        bestStreak={profileSummary.bestStreak}
        freezeCount={profileSummary.streakFreezeCount}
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
export { computeRestDaysThisWeek };
