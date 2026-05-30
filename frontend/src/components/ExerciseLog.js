import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import PropTypes from 'prop-types';
import { Button, Modal } from 'react-bootstrap';
import {
  Activity,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Dumbbell,
  Flower2,
  Footprints,
  HeartPulse,
  Pencil,
  PersonStanding,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { getServiceUrl } from '../utils/getServiceUrl';
import { getStatisticsDayActivities, getStatisticsWeekSummary } from '../api';
import { getIntensityClass } from '../constants/exerciseIntensity';
import './ExerciseLog.css';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const ACTIVITY_LABELS = {
  walking: 'Walking',
  mat_pilates: 'Mat Pilates',
  pelvic_floor: 'Pelvic Floor',
  stretching: 'Stretching',
  yoga: 'Yoga',
  other: 'Other',
};

const ACTIVITY_ICON = {
  walking: Footprints,
  mat_pilates: Dumbbell,
  pelvic_floor: HeartPulse,
  stretching: PersonStanding,
  yoga: Flower2,
  other: Activity,
};

const MOOD_NOTES = {
  energized: 'Felt energized!',
  good: 'Felt strong today!',
  tired: 'A gentle session',
  pushing: 'Pushed through!',
};

const getActivityTrackingUrl = (path) => {
  const base = getServiceUrl(5300, process.env.REACT_APP_API_URL);
  return `${base}${path}`;
};

const getActivityLabel = (exerciseType) =>
  ACTIVITY_LABELS[exerciseType] || exerciseType || 'Activity';

const getActivityIcon = (exerciseType) => ACTIVITY_ICON[exerciseType] || Activity;

const derivePill = (exercise) => {
  if (exercise.withBaby) return 'Baby came along!';
  if (exercise.mood && MOOD_NOTES[exercise.mood]) return MOOD_NOTES[exercise.mood];
  return null;
};

const groupExercisesByDay = (exercises) =>
  exercises.reduce((map, exercise) => {
    if (!exercise.date) return map;
    const key = moment(exercise.date).format('YYYY-MM-DD');
    if (!map[key]) map[key] = [];
    map[key].push(exercise);
    return map;
  }, {});

const buildWeekDays = (weekOffset) => {
  const monday = moment().startOf('isoWeek').add(weekOffset, 'weeks');
  return Array.from({ length: 7 }, (_, i) => monday.clone().add(i, 'days'));
};

const buildMonthCells = (monthOffset) => {
  const target = moment().add(monthOffset, 'months').startOf('month');
  const daysInMonth = target.daysInMonth();
  const firstDayWeekday = (target.isoWeekday() + 6) % 7;
  const leadingBlanks = Array.from({ length: firstDayWeekday }, () => null);
  const dates = Array.from({ length: daysInMonth }, (_, i) =>
    target.clone().add(i, 'days'),
  );
  return [...leadingBlanks, ...dates];
};

const renderSelectedDayDetail = ({
  selectedDate,
  selectedLabel,
  selectedExercises,
  selectedTotalMinutes,
  selectedDayLoading,
  editingId,
  editDescription,
  editDuration,
  isSavingEdit,
  expandedNotes,
  toggleNote,
  saveEdit,
  cancelEdit,
  startEdit,
  setEditDescription,
  setEditDuration,
  requestDelete,
}) => {
  if (!selectedDate) {
    return <p className="exercise-log__hint">Tap a day to view your activities</p>;
  }

  if (selectedDayLoading) {
    return (
      <div className="exercise-log__day-detail">
        <p className="exercise-log__day-label">{selectedLabel}</p>
        <div className="exercise-log__rest-day">
          <p>Loading activities…</p>
        </div>
      </div>
    );
  }

  if (selectedExercises.length === 0) {
    return (
      <div className="exercise-log__day-detail">
        <p className="exercise-log__day-label">{selectedLabel}</p>
        <div className="exercise-log__rest-day">
          <p>No activities logged for this day.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="exercise-log__day-detail">
      <p className="exercise-log__day-label">
        {selectedLabel}
        <span className="exercise-log__day-total">{' '}– {selectedTotalMinutes} min total</span>
      </p>

      <ul className="exercise-log__items">
        {selectedExercises.map((exercise) => {
          const activityType = exercise.activityType || exercise.exerciseType;
          const Icon = getActivityIcon(activityType);
          const isEditing = editingId === exercise._id || editingId === exercise.id;
          const pill = derivePill(exercise);
          const noteText = exercise.notes || exercise.description || '';
          const hasNote = Boolean(noteText?.trim());
          const noteKey = exercise._id || exercise.id;
          const isNoteOpen = expandedNotes.has(noteKey);
          const activityLabel = getActivityLabel(activityType);

          return (
            <li key={noteKey || `${activityLabel}-${exercise.duration}`} className="exercise-item">
              <div className="exercise-item__row">
                <span className="exercise-item__icon" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.8} />
                </span>

                <div className="exercise-item__body">
                  <p className="exercise-item__title">{activityLabel}</p>
                  {isEditing ? (
                    <input
                      type="text"
                      className="exercise-item__edit-input exercise-item__edit-input--note"
                      value={editDescription}
                      onChange={(event) => setEditDescription(event.target.value)}
                      placeholder="Add a note…"
                      aria-label="Edit description"
                    />
                  ) : (
                    pill && <span className="exercise-item__pill">{pill}</span>
                  )}
                </div>

                {isEditing ? (
                  <div className="exercise-item__duration-edit">
                    <input
                      type="number"
                      min="1"
                      className="exercise-item__edit-input exercise-item__edit-input--duration"
                      value={editDuration}
                      onChange={(event) => setEditDuration(event.target.value)}
                      aria-label="Edit duration"
                    />
                    <span className="exercise-item__duration-unit">min</span>
                  </div>
                ) : (
                  <p className="exercise-item__duration">{exercise.duration} min</p>
                )}

                <div className="exercise-item__actions">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        className="exercise-item__action exercise-item__action--save"
                        onClick={() => saveEdit({ ...exercise, _id: noteKey, exerciseType: activityType, description: noteText })}
                        disabled={isSavingEdit}
                        aria-label="Save changes"
                      >
                        <Check size={16} strokeWidth={2.2} />
                      </button>
                      <button
                        type="button"
                        className="exercise-item__action"
                        onClick={cancelEdit}
                        disabled={isSavingEdit}
                        aria-label="Cancel edit"
                      >
                        <X size={16} strokeWidth={2.2} />
                      </button>
                    </>
                  ) : (
                    <>
                      {hasNote && (
                        <button
                          type="button"
                          className={`exercise-item__action${isNoteOpen ? ' exercise-item__action--active' : ''}`}
                          onClick={() => toggleNote(noteKey)}
                          aria-expanded={isNoteOpen}
                          aria-label={`${isNoteOpen ? 'Hide' : 'Show'} note for ${activityLabel}`}
                        >
                          <StickyNote size={16} strokeWidth={2} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="exercise-item__action"
                        onClick={() => startEdit({ ...exercise, _id: noteKey, exerciseType: activityType, description: noteText })}
                        aria-label={`Edit ${activityLabel}`}
                      >
                        <Pencil size={16} strokeWidth={2} />
                      </button>
                      <button
                        type="button"
                        className="exercise-item__action exercise-item__action--danger"
                        onClick={() => requestDelete({ ...exercise, _id: noteKey, exerciseType: activityType, description: noteText })}
                        aria-label={`Delete ${activityLabel}`}
                      >
                        <Trash2 size={16} strokeWidth={2} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {hasNote && isNoteOpen && !isEditing && (
                <p className="exercise-item__note">{noteText}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

const ExerciseLog = ({ exercises = [], currentUser, onChanged }) => {
  const [view, setView] = useState('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(null);
  const [weekSummary, setWeekSummary] = useState([]);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editDuration, setEditDuration] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [expandedNotes, setExpandedNotes] = useState(() => new Set());
  const [selectedDayActivities, setSelectedDayActivities] = useState([]);
  const [selectedDayLoading, setSelectedDayLoading] = useState(false);

  const toggleNote = (exerciseId) => {
    setExpandedNotes((prev) => {
      const next = new Set(prev);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return next;
    });
  };

  const groups = useMemo(() => groupExercisesByDay(exercises), [exercises]);

  const visibleDates = useMemo(() => {
    if (view === 'week') return buildWeekDays(weekOffset);
    return buildMonthCells(monthOffset).filter(Boolean);
  }, [view, weekOffset, monthOffset]);

  const headerStats = useMemo(() => {
    let totalMinutes = 0;
    let activeDays = 0;
    
    // Use week summary when in week view AND data is available
    if (view === 'week' && Array.isArray(weekSummary) && weekSummary.length > 0) {
      weekSummary.forEach((daySummary) => {
        if (daySummary.totalMinutes > 0) {
          activeDays += 1;
        }
        totalMinutes += daySummary.totalMinutes;
      });
    } else {
      // Fall back to local exercises for month view or when week summary not ready
      visibleDates.forEach((date) => {
        const key = date.format('YYYY-MM-DD');
        const items = groups[key] || [];
        const dayMinutes = items.reduce(
          (sum, item) => sum + (Number(item.duration) || 0),
          0,
        );
        if (items.length > 0) activeDays += 1;
        totalMinutes += dayMinutes;
      });
    }
    
    return { totalMinutes, activeDays };
  }, [view, weekSummary, visibleDates, groups]);

  const rangeLabel = useMemo(() => {
    if (view === 'week') {
      const days = buildWeekDays(weekOffset);
      const start = days[0];
      const end = days[6];
      if (start.month() === end.month()) {
        return `${start.date()} – ${end.date()} ${start.format('MMM')}`;
      }
      return `${start.format('D MMM')} – ${end.format('D MMM')}`;
    }
    return moment().add(monthOffset, 'months').format('MMMM YYYY');
  }, [view, weekOffset, monthOffset]);

  const canGoNext = view === 'week' ? weekOffset < 0 : monthOffset < 0;

  const handlePrev = () => {
    setSelectedDate(null);
    if (view === 'week') setWeekOffset((o) => o - 1);
    else setMonthOffset((o) => o - 1);
  };

  const handleNext = () => {
    if (!canGoNext) return;
    setSelectedDate(null);
    if (view === 'week') setWeekOffset((o) => o + 1);
    else setMonthOffset((o) => o + 1);
  };

  const handleSelectDate = (date) => {
    if (!date) return;
    const key = date.format('YYYY-MM-DD');
    if (selectedDate === key) {
      setSelectedDate(null);
      setSelectedDayActivities([]);
    } else {
      setSelectedDate(key);
      setEditingId(null);
      setSelectedDayActivities([]);
    }
  };

  useEffect(() => {
    const loadSelectedDayActivities = async () => {
      if (!selectedDate) {
        setSelectedDayActivities([]);
        return;
      }

      setSelectedDayLoading(true);
      try {
        const response = await getStatisticsDayActivities(selectedDate);
        const activities = Array.isArray(response?.activities) ? response.activities : [];
        setSelectedDayActivities(activities);
      } catch (error) {
        console.error('Failed to load day activities', error);
        setSelectedDayActivities([]);
      } finally {
        setSelectedDayLoading(false);
      }
    };

    loadSelectedDayActivities();
  }, [selectedDate, onChanged]);

  useEffect(() => {
    const loadWeekSummary = async () => {
      try {
        const weekStart = moment().startOf('isoWeek').add(weekOffset, 'weeks').format('YYYY-MM-DD');
        const response = await getStatisticsWeekSummary(weekStart);
        const summary = Array.isArray(response?.summary) ? response.summary : [];
        setWeekSummary(summary);
      } catch (error) {
        console.error('Failed to load week summary', error);
        setWeekSummary([]);
      }
    };

    loadWeekSummary();
  }, [weekOffset]);

  const startEdit = (exercise) => {
    setEditingId(exercise._id);
    setEditDuration(String(exercise.duration ?? ''));
    setEditDescription(exercise.description || '');
  };

  const cancelEdit = () => {
    if (isSavingEdit) return;
    setEditingId(null);
  };

  const saveEdit = async (exercise) => {
    const parsedDuration = Number.parseInt(editDuration, 10);
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setErrorMessage('Duration must be a positive whole number.');
      return;
    }
    setErrorMessage('');
    setIsSavingEdit(true);
    try {
      const payload = {
        username: exercise.username,
        exerciseType: exercise.exerciseType,
        description: editDescription || exercise.description || '',
        duration: parsedDuration,
        date: exercise.date,
        mood: exercise.mood,
        withBaby: exercise.withBaby,
      };
      await axios.put(
        getActivityTrackingUrl(`/exercises/update/${exercise._id}`),
        payload,
      );
      setEditingId(null);
      if (onChanged) onChanged();
    } catch (error) {
      console.error('Failed to update exercise', error);
      setErrorMessage('We could not save that change. Please try again.');
    } finally {
      setIsSavingEdit(false);
    }
  };

  const requestDelete = (exercise) => {
    setErrorMessage('');
    setPendingDelete(exercise);
  };

  const cancelDelete = () => {
    if (isDeleting) return;
    setPendingDelete(null);
    setErrorMessage('');
  };

  const confirmDelete = async () => {
    if (!pendingDelete?._id) return;
    setIsDeleting(true);
    setErrorMessage('');
    try {
      await axios.delete(getActivityTrackingUrl(`/exercises/${pendingDelete._id}`));
      setPendingDelete(null);
      if (onChanged) onChanged();
    } catch (error) {
      console.error('Failed to delete exercise', error);
      setErrorMessage('We could not delete that activity. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedExercises = selectedDate ? selectedDayActivities : [];
  const selectedTotalMinutes = selectedExercises.reduce(
    (sum, item) => sum + (Number(item.duration) || 0),
    0,
  );
  const selectedLabel = selectedDate
    ? moment(selectedDate).format('dddd D MMMM')
    : '';

  const pendingMeta = pendingDelete
    ? getActivityLabel(pendingDelete.exerciseType)
    : null;

  const renderDayCell = (date, index) => {
    if (!date) {
      return <div key={`empty-${index}`} className="day-cell empty" aria-hidden="true" />;
    }
    const key = date.format('YYYY-MM-DD');
    
    // Use week summary data when in week view AND data is available, otherwise fall back to local exercises
    let activityCount = 0;
    let minutes = 0;
    if (view === 'week' && Array.isArray(weekSummary) && weekSummary.length > 0) {
      const daySummary = weekSummary.find((d) => d.date === key);
      activityCount = daySummary ? Number(daySummary.activityCount) || 0 : 0;
      minutes = daySummary ? daySummary.totalMinutes : 0;
    } else {
      const items = groups[key] || [];
      activityCount = items.length;
      minutes = items.reduce(
        (sum, item) => sum + (Number(item.duration) || 0),
        0,
      );
    }
    
    const isSelected = selectedDate === key;
    const isToday = date.isSame(moment(), 'day');
    const classes = [
      'day-cell',
      view === 'week' ? 'week-cell' : 'month-cell',
      getIntensityClass(activityCount),
      isSelected ? 'selected' : '',
      isToday ? 'today' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        key={key}
        type="button"
        className={classes}
        onClick={() => handleSelectDate(date)}
        aria-pressed={isSelected}
        aria-label={`${date.format('dddd D MMMM')}, ${activityCount} activities and ${minutes} minutes logged`}
      >
        <span className="day-number">{date.date()}</span>
        {minutes > 0 && view === 'week' && (
          <span className="day-minutes">{minutes}m</span>
        )}
      </button>
    );
  };

  const gridCells = view === 'week' ? buildWeekDays(weekOffset) : buildMonthCells(monthOffset);

  const dayDetail = renderSelectedDayDetail({
    selectedDate,
    selectedLabel,
    selectedExercises,
    selectedTotalMinutes,
    selectedDayLoading,
    editingId,
    editDescription,
    editDuration,
    isSavingEdit,
    expandedNotes,
    toggleNote,
    saveEdit,
    cancelEdit,
    startEdit,
    setEditDescription,
    setEditDuration,
    requestDelete,
  });

  return (
    <section className="exercise-log" aria-labelledby="exercise-log-title">
      <header className="exercise-log__header">
        <div className="exercise-log__title-group">
          <span className="exercise-log__title-icon" aria-hidden="true">
            <ClipboardList size={18} strokeWidth={2} />
          </span>
          <h2 id="exercise-log-title" className="exercise-log__title">Exercise Log</h2>
        </div>
        <div className="exercise-log__stats">
          <span className="exercise-log__stats-active">
            {headerStats.activeDays} active
          </span>
          <span className="exercise-log__stats-minutes">
            {headerStats.totalMinutes} min
          </span>
        </div>
      </header>

      <div className="exercise-log__content">
        <div className="exercise-log__view-toggle" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'month'}
            className={`view-btn${view === 'month' ? ' view-btn--active' : ''}`}
            onClick={() => {
              setView('month');
              setSelectedDate(null);
            }}
          >
            Month
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'week'}
            className={`view-btn${view === 'week' ? ' view-btn--active' : ''}`}
            onClick={() => {
              setView('week');
              setSelectedDate(null);
            }}
          >
            Week
          </button>
        </div>

        <div className="exercise-log__nav">
          <button
            type="button"
            className="exercise-log__nav-btn"
            onClick={handlePrev}
            aria-label={`Previous ${view}`}
          >
            <ChevronLeft size={18} strokeWidth={2} />
          </button>
          <span className="exercise-log__nav-label">{rangeLabel}</span>
          <button
            type="button"
            className={`exercise-log__nav-btn${canGoNext ? '' : ' exercise-log__nav-btn--disabled'}`}
            onClick={handleNext}
            disabled={!canGoNext}
            aria-label={`Next ${view}`}
          >
            <ChevronRight size={18} strokeWidth={2} />
          </button>
        </div>

        <div className={`exercise-log__grid exercise-log__grid--${view}`}>
          {DAY_LABELS.map((label) => (
            <div key={label} className="day-header">
              {view === 'week' ? label : label.charAt(0)}
            </div>
          ))}
          {gridCells.map((date, index) => renderDayCell(date, index))}
        </div>

        <div className="exercise-log__legend">
          <span className="exercise-log__legend-label">Less</span>
          <div className="exercise-log__legend-boxes">
            <span className="legend-box intensity-0" />
            <span className="legend-box intensity-1" />
            <span className="legend-box intensity-2" />
            <span className="legend-box intensity-3" />
            <span className="legend-box intensity-4" />
          </div>
          <span className="exercise-log__legend-label">More</span>
        </div>

        {dayDetail}

        {errorMessage && (
          <p className="exercise-log__error" role="alert">
            {errorMessage}
          </p>
        )}
      </div>

      <Modal
        show={Boolean(pendingDelete)}
        onHide={cancelDelete}
        centered
        className="logout-modal exercise-log-modal"
        aria-labelledby="exercise-log-delete-title"
        aria-describedby="exercise-log-delete-description"
      >
        <Modal.Header closeButton className="logout-modal__header">
          <Modal.Title id="exercise-log-delete-title" className="logout-modal__title">
            Delete this activity?
          </Modal.Title>
        </Modal.Header>
        <Modal.Body id="exercise-log-delete-description" className="logout-modal__body">
          {pendingMeta ? (
            <>
              This action cannot be undone. Your <strong>{pendingMeta}</strong>{' '}
              activity will be permanently removed from your log.
            </>
          ) : (
            <>This action cannot be undone. The activity will be permanently removed from your log.</>
          )}
          {errorMessage && (
            <p className="exercise-log-modal__error" role="alert">{errorMessage}</p>
          )}
        </Modal.Body>
        <Modal.Footer className="logout-modal__footer">
          <Button
            variant="outline-secondary"
            className="logout-modal__cancel"
            onClick={cancelDelete}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            className="logout-modal__confirm"
            onClick={confirmDelete}
            disabled={isDeleting}
            autoFocus
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  );
};

export default ExerciseLog;
ExerciseLog.propTypes = {
  exercises: PropTypes.array,
  currentUser: PropTypes.string,
  onChanged: PropTypes.func,
};

export {
  groupExercisesByDay,
  buildWeekDays,
  buildMonthCells,
  derivePill,
};
