// Health-related numeric limits and defaults
const ACTIVITY_TYPES = Object.freeze(['walking', 'mat_pilates', 'pelvic_floor', 'stretching', 'yoga', 'other']);

const MOOD_TYPES = Object.freeze(['energized', 'good', 'tired', 'tired_but_did_it', 'pushing', 'pushing_through']);

module.exports = {
  DAILY_WATER_GOAL_ML: 2000,
  MAX_REPS: 10000,
  MAX_SETS: 1000,
  MAX_CALORIES: 20000,
  MAX_DURATION_MIN: 600,
  MAX_NOTES_LENGTH: 500,
  ACTIVITY_TYPES,
  MOOD_TYPES,
};
