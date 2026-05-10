import React, { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { trackExercise } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
import DateHeader from './DateHeader';
import ActivityGrid from './ActivityGrid';
import DurationSelector from './DurationSelector';
import WithBabyToggle from './WithBabyToggle';

const isValidDuration = (value) =>
  typeof value === 'number' && Number.isInteger(value) && value > 0;

const TrackExercise = ({ currentUser }) => {
  const [state, setState] = useState({
    exerciseType: '',
    duration: null,
    withBaby: false,
    date: new Date(),
  });
  const [message, setMessage] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!isValidDuration(state.duration)) {
      setMessage('Please choose a duration before logging your activity.');
      return;
    }

    const dataToSubmit = {
      username: currentUser,
      ...state,
    };

    try {
      const response = await trackExercise(dataToSubmit);
      console.log(response.data);

      setState({
        exerciseType: '',
        duration: null,
        withBaby: false,
        date: new Date(),
      });

      setMessage('Activity logged successfully! Well done!');
      setTimeout(() => setMessage(''), 2000);

    } catch (error) {
      console.error('There was an error logging your activity!', error);
    }
  };

  return (
    <div>
      <DateHeader
        selectedDate={state.date}
        onChange={(date) => setState({ ...state, date })}
      />
      <p className="track-exercise__prompt">
        Every movement matters. What did you do today?
      </p>
      <Form onSubmit={onSubmit} style={{ maxWidth: '600px', margin: 'auto' }}>
        <h4 className="activity-grid-heading">Choose Activity</h4>
        <ActivityGrid
          selectedId={state.exerciseType}
          onSelect={(id) => setState({ ...state, exerciseType: id })}
        />
        <DurationSelector
          value={state.duration}
          onChange={(duration) => setState({ ...state, duration })}
        />
        <WithBabyToggle
          value={state.withBaby}
          onChange={(withBaby) => setState({ ...state, withBaby })}
        />
        <Button
          variant="success"
          type="submit"
          disabled={!isValidDuration(state.duration)}
        >
          Save activity
        </Button>
      </Form>
      {message && <p style={{ color: 'green' }}>{message}</p>}
    </div>
  );
};

export default TrackExercise;
