import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Form } from 'react-bootstrap';
import { trackExercise } from '../api';
import 'bootstrap/dist/css/bootstrap.min.css';
import DateHeader from './DateHeader';
import ActivityGrid from './ActivityGrid';
import DurationSelector from './DurationSelector';
import WithBabyToggle from './WithBabyToggle';
import MoodSelector from './MoodSelector';
import NotesField, { NOTES_MAX_LENGTH } from './NotesField';
import LogActivityButton from './LogActivityButton';

const isValidDuration = (value) =>
  typeof value === 'number' && Number.isInteger(value) && value > 0;

const INITIAL_STATE = {
  exerciseType: '',
  duration: null,
  withBaby: false,
  mood: null,
  notes: '',
  otherActivity: '',
  date: new Date(),
};

const TrackExercise = ({ currentUser }) => {
  const [state, setState] = useState(INITIAL_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const canSubmit =
    !isSubmitting && !!state.exerciseType && isValidDuration(state.duration);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    setMessage('');
    setError('');

    // For "Other" activities the inline name becomes the description so the
    // user-named activity surfaces in the Exercise Log; otherwise use notes.
    const description =
      state.exerciseType === 'other' && state.otherActivity.trim()
        ? state.otherActivity.trim()
        : state.notes;

    const dataToSubmit = {
      // username is derived server-side from authenticated context
      exerciseType: state.exerciseType,
      duration: state.duration,
      withBaby: state.withBaby,
      mood: state.mood ?? '',
      description,
      date: state.date,
    };

    try {
      const response = await trackExercise(dataToSubmit);
      console.log(response.data);
      setState({ ...INITIAL_STATE, date: new Date() });
      setMessage('Activity logged successfully! Well done!');
      setTimeout(() => setMessage(''), 2500);
    } catch (err) {
      console.error('There was an error logging your activity!', err);
      const apiMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Something went wrong. Please try again.';
      setError(apiMessage);
    } finally {
      setIsSubmitting(false);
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
          otherActivity={state.otherActivity}
          onOtherActivityChange={(otherActivity) =>
            setState({ ...state, otherActivity })
          }
        />
        <DurationSelector
          value={state.duration}
          onChange={(duration) => setState({ ...state, duration })}
        />
        <WithBabyToggle
          value={state.withBaby}
          onChange={(withBaby) => setState({ ...state, withBaby })}
        />
        <MoodSelector
          value={state.mood}
          onChange={(mood) => setState({ ...state, mood })}
        />
        <NotesField
          value={state.notes}
          onChange={(notes) => setState({ ...state, notes })}
          maxLength={NOTES_MAX_LENGTH}
        />
        <LogActivityButton
          duration={state.duration}
          disabled={!canSubmit}
          isSubmitting={isSubmitting}
        />
      </Form>
      {message && (
        <output className="track-exercise__success">
          {message}
        </output>
      )}
      {error && (
        <p role="alert" className="track-exercise__error">
          {error}
        </p>
      )}
    </div>
  );
};

TrackExercise.propTypes = {
  currentUser: PropTypes.string,
};

TrackExercise.defaultProps = {
  currentUser: '',
};

export default TrackExercise;
