/**
 * Shared normalization helpers for text and number processing.
 * Used by profile validation and other services.
 */

/**
 * Normalizes text input by trimming and converting to string.
 * Accepts strings, numbers, booleans, null, and undefined.
 * Objects are treated as empty strings.
 *
 * @param {unknown} value - Input value to normalize (typically string or number from form input)
 * @returns {string} Normalized text (empty string if null/undefined/object)
 */
function normalizeText(value) {
  // Type guard: if string, trim directly
  if (typeof value === 'string') {
    return value.trim();
  }
  // Handle null and undefined explicitly
  if (value === null || value === undefined) {
    return '';
  }
  // Handle numbers and booleans (safe to stringify)
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value).trim();
  }
  // For symbols, bigint, objects, functions: return empty string
  return '';
}

/**
 * Normalizes optional numeric input.
 * Returns undefined if value is not a valid number.
 *
 * @param {unknown} value - Input value to normalize
 * @returns {number|undefined} Normalized number or undefined
 */
function normalizeOptionalNumber(value) {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : undefined;
}

/**
 * Normalizes numeric input, returning a default if invalid.
 *
 * @param {unknown} value - Input value to normalize
 * @param {number} defaultValue - Default value if parsing fails
 * @returns {number} Normalized number or default
 */
function normalizeNumber(value, defaultValue = 0) {
  const normalized = normalizeOptionalNumber(value);
  return normalized === undefined ? defaultValue : normalized;
}

/**
 * Clamps a number to a minimum and maximum range.
 *
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Validates text length is within bounds.
 *
 * @param {unknown} value - Input value
 * @param {number} minLength - Minimum length
 * @param {number} maxLength - Maximum length
 * @returns {boolean} True if length is valid
 */
function isValidTextLength(value, minLength, maxLength) {
  const text = normalizeText(value);
  return text.length >= minLength && text.length <= maxLength;
}

/**
 * Validates number is within range.
 *
 * @param {unknown} value - Input value
 * @param {number} min - Minimum value (inclusive)
 * @param {number} max - Maximum value (inclusive)
 * @returns {boolean} True if number is in range
 */
function isNumberInRange(value, min, max) {
  const num = normalizeOptionalNumber(value);
  if (num === undefined) return false;
  return num >= min && num <= max;
}

/**
 * Escapes HTML special characters to prevent XSS.
 * Used when displaying user-provided content.
 *
 * @param {string} text - Text to escape
 * @returns {string} HTML-safe text
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return String(text).replace(/[&<>"']/g, (char) => map[char]);
}

module.exports = {
  normalizeText,
  normalizeOptionalNumber,
  normalizeNumber,
  clampNumber,
  isValidTextLength,
  isNumberInRange,
  escapeHtml,
};
