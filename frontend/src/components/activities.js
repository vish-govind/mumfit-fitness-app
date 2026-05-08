import walkingIcon from '../assets/activity-icons/walking.png';
import matPilatesIcon from '../assets/activity-icons/mat-pilates.png';
import pelvicFloorIcon from '../assets/activity-icons/pelvic-floor.png';
import stretchingIcon from '../assets/activity-icons/stretching.png';
import yogaIcon from '../assets/activity-icons/yoga.png';
import otherIcon from '../assets/activity-icons/other.png';

/*
 * Central activity catalog — single source of truth for the Activity Grid.
 *
 * `id` is sent to the backend as `exerciseType`. Backend enum will be widened
 * to accept these values via SCRUM-40 / SCRUM-41. Until then, submission will
 * fail validation, but the grid UI works in isolation.
 *
 * Icons are illustrated PNGs that already include their own circular background,
 * so the grid renders them directly without a coloured well.
 */
export const ACTIVITIES = [
  {
    id: 'Walking',
    label: 'Walking',
    subtitle: 'Gentle stroll',
    iconSrc: walkingIcon,
  },
  {
    id: 'Mat Pilates',
    label: 'Mat Pilates',
    subtitle: 'Core work',
    iconSrc: matPilatesIcon,
  },
  {
    id: 'Pelvic Floor',
    label: 'Pelvic Floor',
    subtitle: 'Recovery',
    iconSrc: pelvicFloorIcon,
  },
  {
    id: 'Stretching',
    label: 'Stretching',
    subtitle: 'Flexibility',
    iconSrc: stretchingIcon,
  },
  {
    id: 'Yoga',
    label: 'Yoga',
    subtitle: 'Mind & body',
    iconSrc: yogaIcon,
  },
  {
    id: 'Other',
    label: 'Other',
    subtitle: 'Custom',
    iconSrc: otherIcon,
  },
];
