import walkingIcon from '../assets/activity-icons/walking.png';
import matPilatesIcon from '../assets/activity-icons/mat-pilates.png';
import pelvicFloorIcon from '../assets/activity-icons/pelvic-floor.png';
import stretchingIcon from '../assets/activity-icons/stretching.png';
import yogaIcon from '../assets/activity-icons/yoga.png';
import otherIcon from '../assets/activity-icons/other.png';

/*
 * Central activity catalog — single source of truth for the Activity Grid.
 *
 * `id` is sent to the backend as `exerciseType` and must match the enum in
 * activity-tracking/models/exercise.model.js (lowercase / underscore).
 *
 * Icons are illustrated PNGs that already include their own circular background,
 * so the grid renders them directly without a coloured well.
 */
export const ACTIVITIES = [
  {
    id: 'walking',
    label: 'Walking',
    subtitle: 'Gentle stroll',
    iconSrc: walkingIcon,
  },
  {
    id: 'mat_pilates',
    label: 'Mat Pilates',
    subtitle: 'Core work',
    iconSrc: matPilatesIcon,
  },
  {
    id: 'pelvic_floor',
    label: 'Pelvic Floor',
    subtitle: 'Recovery',
    iconSrc: pelvicFloorIcon,
  },
  {
    id: 'stretching',
    label: 'Stretching',
    subtitle: 'Flexibility',
    iconSrc: stretchingIcon,
  },
  {
    id: 'yoga',
    label: 'Yoga',
    subtitle: 'Mind & body',
    iconSrc: yogaIcon,
  },
  {
    id: 'other',
    label: 'Other',
    subtitle: 'Custom',
    iconSrc: otherIcon,
  },
];
