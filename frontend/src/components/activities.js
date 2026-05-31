import {
  Activity,
  Dumbbell,
  Flower2,
  Footprints,
  HeartPulse,
  PersonStanding,
} from 'lucide-react';

/*
 * Central activity catalog — single source of truth for both the Log Activity
 * grid (ActivityGrid) and the Statistics page (ExerciseLog).
 *
 * `id` is sent to the backend as `exerciseType` and must match the enum in
 * activity-tracking/models/exercise.model.js (lowercase / underscore).
 *
 * `Icon` is a lucide-react component so the same exercise type renders with the
 * same visual identity everywhere. Icons inherit `currentColor`, so colour is
 * controlled by CSS (theme tokens) and works in light and dark mode.
 */
export const ACTIVITIES = [
  {
    id: 'walking',
    label: 'Walking',
    subtitle: 'Gentle stroll',
    Icon: Footprints,
  },
  {
    id: 'mat_pilates',
    label: 'Mat Pilates',
    subtitle: 'Core work',
    Icon: Dumbbell,
  },
  {
    id: 'pelvic_floor',
    label: 'Pelvic Floor',
    subtitle: 'Recovery',
    Icon: HeartPulse,
  },
  {
    id: 'stretching',
    label: 'Stretching',
    subtitle: 'Flexibility',
    Icon: PersonStanding,
  },
  {
    id: 'yoga',
    label: 'Yoga',
    subtitle: 'Mind & body',
    Icon: Flower2,
  },
  {
    id: 'other',
    label: 'Other',
    subtitle: 'Custom',
    Icon: Activity,
  },
];

export const ACTIVITY_LABELS = ACTIVITIES.reduce((map, activity) => {
  map[activity.id] = activity.label;
  return map;
}, {});

export const ACTIVITY_ICON = ACTIVITIES.reduce((map, activity) => {
  map[activity.id] = activity.Icon;
  return map;
}, {});

export const getActivityLabel = (exerciseType) =>
  ACTIVITY_LABELS[exerciseType] || exerciseType || 'Activity';

export const getActivityIcon = (exerciseType) =>
  ACTIVITY_ICON[exerciseType] || Activity;
