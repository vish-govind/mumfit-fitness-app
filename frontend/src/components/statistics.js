import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import moment from 'moment';
import { getServiceUrl } from '../utils/getServiceUrl';
import StatsTopCards from './StatsTopCards';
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

const computeRestDaysThisWeek = (exercises, username) => {
  if (!Array.isArray(exercises) || !username) return 0;

  const weekStart = moment().startOf('isoWeek');
  const today = moment().startOf('day');

  const activeDates = new Set(
    exercises
      .filter((exercise) => exercise.username === username && exercise.date)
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

function getAnalyticsUrl(path) {
  const base = getServiceUrl(5050, process.env.REACT_APP_ANALYTICS_URL);
  return `${base}${path}`;
}

function getActivityTrackingUrl(path) {
  const base = getServiceUrl(5300, process.env.REACT_APP_API_URL);
  return `${base}${path}`;
}

const Statistics = ({ currentUser }) => {
  const [data, setData] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [streak, setStreak] = useState(() => readStoredStreak(currentUser));

  useEffect(() => {
    setStreak(readStoredStreak(currentUser));
  }, [currentUser]);

  useEffect(() => {
    const statsUrl = getAnalyticsUrl(`/stats/${currentUser}`);
    const exercisesUrl = getActivityTrackingUrl('/exercises');

    Promise.all([axios.get(statsUrl), axios.get(exercisesUrl)])
      .then(([statsResponse, exercisesResponse]) => {
        setData(statsResponse.data.stats);
        setExercises(Array.isArray(exercisesResponse.data) ? exercisesResponse.data : []);
      })
      .catch((error) => {
        console.error('There was an error fetching the data!', error);
      });
  }, [currentUser]);

  const restDays = useMemo(
    () => computeRestDaysThisWeek(exercises, currentUser),
    [exercises, currentUser],
  );

  const currentUserData = data.find((item) => item.username === currentUser);

  return (
    <div className="stats-page">
      <StatsTopCards currentUser={currentUser} streak={streak} restDays={restDays} />

      <div className="stats-container">
        <h4>Well done, {currentUser}! This is your overall effort:</h4>
        {currentUserData ? (
          currentUserData.exercises.map((item, index) => (
            <div key={index} className="exercise-data">
              <div><strong>{item.exerciseType}</strong></div>
              <div>Total Duration: {item.totalDuration} min</div>
            </div>
          ))
        ) : (
          <p className="no-data-message">No data available</p>
        )}
      </div>
    </div>
  );
};

export default Statistics;
export { computeRestDaysThisWeek, readStoredStreak };
