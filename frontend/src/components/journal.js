import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Button } from 'react-bootstrap';
import moment from 'moment';
import PropTypes from 'prop-types';
import { getServiceUrl } from '../utils/getServiceUrl';
import './journal.css';

const DEMO_EXERCISES = [
  { exerciseType: 'Walking', totalDuration: 30 },
  { exerciseType: 'Yoga', totalDuration: 45 },
  { exerciseType: 'Mat Pilates', totalDuration: 25 },
];

const Journal = ({ currentUser }) => {
  const [startDate, setStartDate] = useState(moment().startOf('week').toDate());
  const [endDate, setEndDate] = useState(moment().endOf('week').toDate());
  const [exercises, setExercises] = useState([]);

  const fetchExercises = useCallback(async () => {
    const effectiveUser = String(currentUser || localStorage.getItem('username') || '').trim();
    if (!effectiveUser) {
      setExercises(DEMO_EXERCISES);
      return;
    }

    try {
      const baseUrl = getServiceUrl(5300, process.env.REACT_APP_API_URL);
      // Authenticated request: no username query param needed, token provides context
      const url = `${baseUrl}/exercises/weekly?start=${moment(startDate).format('YYYY-MM-DD')}&end=${moment(endDate).format('YYYY-MM-DD')}`;
      const response = await axios.get(url);

      if (response.data.stats && Array.isArray(response.data.stats)) {
        setExercises(response.data.stats);
      } else {
        setExercises([]);
      }
    } catch (error) {
      console.error('Failed to fetch exercises', error);
      setExercises(DEMO_EXERCISES);
    }
  }, [currentUser, startDate, endDate]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  const goToPreviousWeek = () => {
    setStartDate(moment(startDate).subtract(1, 'weeks').startOf('week').toDate());
    setEndDate(moment(endDate).subtract(1, 'weeks').endOf('week').toDate());
  };

  const goToNextWeek = () => {
    setStartDate(moment(startDate).add(1, 'weeks').startOf('week').toDate());
    setEndDate(moment(endDate).add(1, 'weeks').endOf('week').toDate());
  };

  return (
    <div className="journal-container">
      <h4>Weekly Exercise Journal</h4>
      <br></br>
      <div className="date-range">
        <Button className="button-small" onClick={goToPreviousWeek}>&larr; Previous</Button>
        <span>{moment(startDate).format('YYYY-MM-DD')} to {moment(endDate).format('YYYY-MM-DD')}</span>
        <Button className="button-small" onClick={goToNextWeek}>Next &rarr;</Button>
        </div>
      <ul>
        {exercises && exercises.length > 0 ? (
          exercises.map((exercise) => (
            <li key={`${exercise.exerciseType}-${exercise.totalDuration}`} className="exercise-journal-data">
              {exercise.exerciseType} - {exercise.totalDuration} minutes
            </li>
          ))
        ) : (
          <li>No exercises found for this period.</li>
        )}
      </ul>
    </div>
  );
};

Journal.propTypes = {
  currentUser: PropTypes.string,
};

export default Journal;