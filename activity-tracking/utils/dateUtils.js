/**
 * Milliseconds per day constant.
 * Used for date calculations.
 */
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Returns the start of a given day (00:00:00 UTC).
 *
 * @param {Date|string} d - Date to convert
 * @returns {Date} Start of day in UTC
 */
const startOfDay = (d) => {
  const date = new Date(d);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

/**
 * Returns the end of a given day (23:59:59.999 UTC).
 *
 * @param {Date|string} d - Date to convert
 * @returns {Date} End of day in UTC
 */
const endOfDay = (d) => {
  const date = new Date(d);
  date.setUTCHours(23, 59, 59, 999);
  return date;
};

/**
 * Parses date from string or returns current date if invalid.
 * Safe fallback for user input.
 *
 * @param {string|Date|undefined} s - Date string or object
 * @returns {Date} Parsed date or current date
 */
const parseDateOrNow = (s) => {
  if (!s) return new Date();
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return new Date();
  return parsed;
};

/**
 * Converts a date to a day key string (YYYY-MM-DD).
 * Used for grouping dates without timezone issues.
 *
 * @param {Date|string} date - Date to convert
 * @returns {string} Day key in format YYYY-MM-DD
 */
const toDayKey = (date) => {
  return startOfDay(date).toISOString().slice(0, 10);
};

/**
 * Converts an array of dates to a Set of day keys.
 * Efficiently filters out null/undefined values.
 *
 * @param {Array<Date|string|null|undefined>} dates - Array of dates
 * @returns {Set<string>} Set of day keys
 */
const getDateKeySet = (dates = []) => {
  return new Set(
    dates
      .filter(Boolean)
      .map((date) => toDayKey(date))
  );
};

/**
 * Calculates the number of days between two dates.
 * Handles UTC conversion properly.
 *
 * @param {Date} dateA - First date
 * @param {Date} dateB - Second date
 * @returns {number} Number of days between (positive if dateB > dateA)
 */
const daysBetween = (dateA, dateB) => {
  const dayA = startOfDay(dateA);
  const dayB = startOfDay(dateB);
  const diff = dayB.getTime() - dayA.getTime();
  return Math.round(diff / MS_PER_DAY);
};

/**
 * Checks if two dates fall on the same calendar day.
 *
 * @param {Date} dateA - First date
 * @param {Date} dateB - Second date
 * @returns {boolean} True if both dates are the same day
 */
const isSameDay = (dateA, dateB) => {
  return toDayKey(dateA) === toDayKey(dateB);
};

module.exports = {
  MS_PER_DAY,
  startOfDay,
  endOfDay,
  parseDateOrNow,
  toDayKey,
  getDateKeySet,
  daysBetween,
  isSameDay,
};
