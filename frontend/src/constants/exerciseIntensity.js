// Exercise intensity thresholds for calendar heatmap colours.
// Count-based thresholds that determine shading intensity by number of exercises logged.
export const INTENSITY_THRESHOLDS = {
  LOW: 2,       // 1 exercise: intensity-1
  MEDIUM: 3,    // 2 exercises: intensity-2
  HIGH: 4,      // 3 exercises: intensity-3
  // 4+ exercises: intensity-4
};

export const INTENSITY_THRESHOLDS_FULL = {
  INTENSITY_0: { min: 0, max: 0, class: 'intensity-0' },
  INTENSITY_1: { min: 1, max: 1, class: 'intensity-1' },
  INTENSITY_2: { min: 2, max: 2, class: 'intensity-2' },
  INTENSITY_3: { min: 3, max: 3, class: 'intensity-3' },
  INTENSITY_4: { min: 4, max: Infinity, class: 'intensity-4' },
};

/**
 * Get the intensity CSS class based on total exercises logged
 * @param {number} count - Total exercises for the day
 * @returns {string} CSS class name (intensity-0 through intensity-4)
 */
export const getIntensityClass = (count) => {
  const total = Number(count) || 0;

  if (total === 0) return INTENSITY_THRESHOLDS_FULL.INTENSITY_0.class;
  if (total <= INTENSITY_THRESHOLDS.LOW - 1) return INTENSITY_THRESHOLDS_FULL.INTENSITY_1.class;
  if (total <= INTENSITY_THRESHOLDS.MEDIUM - 1) return INTENSITY_THRESHOLDS_FULL.INTENSITY_2.class;
  if (total <= INTENSITY_THRESHOLDS.HIGH - 1) return INTENSITY_THRESHOLDS_FULL.INTENSITY_3.class;
  return INTENSITY_THRESHOLDS_FULL.INTENSITY_4.class;
};
