const PROFILE_VALIDATION_CONSTANTS = require('../constants/profileValidationConstants');
const {
  normalizeText,
  normalizeOptionalNumber,
  isValidTextLength,
  isNumberInRange,
} = require('../utils/normalizationHelpers');

const { FIELD_NAMES, FIELD_LABELS, LIMITS, MESSAGE_TEMPLATES } =
  PROFILE_VALIDATION_CONSTANTS;

class ProfileValidationService {
  constructor() {
    this.validatorRegistry = Object.freeze({
      [FIELD_NAMES.AGE]: this.validateAge.bind(this),
      [FIELD_NAMES.HEIGHT]: this.validateHeight.bind(this),
      [FIELD_NAMES.WEIGHT]: this.validateWeight.bind(this),
      [FIELD_NAMES.GENDER]: this.validateGender.bind(this),
      [FIELD_NAMES.ACTIVITY_LEVEL]: this.validateActivityLevel.bind(this),

      [FIELD_NAMES.FIRST_NAME]: this.validateFirstName.bind(this),
      [FIELD_NAMES.LAST_NAME]: this.validateLastName.bind(this),
      [FIELD_NAMES.EMAIL]: this.validateEmail.bind(this),

      [FIELD_NAMES.BIO]: this.validateBio.bind(this),
    });
  }

  /**
   * Validates a profile payload and returns the first structured error.
   *
   * @param {Record<string, unknown>} profileData - Submitted profile values.
   * @returns {{field: string, message: string} | null} A structured validation error or null.
   */
  validateProfilePayload(profileData) {
    const payload = profileData ?? {};

    for (const [field, validator] of Object.entries(this.validatorRegistry)) {
      // Only validate fields actually present in the payload. The update route
      // accepts partial updates (see normalizeProfilePayload), so editing a
      // single field (e.g. age) must not fail on unrelated required fields
      // (e.g. an email the user hasn't set yet).
      if (!Object.hasOwn(payload, field)) {
        continue;
      }

      const errorMessage = validator(payload[field]);
      if (errorMessage) {
        return { field, message: errorMessage };
      }
    }

    return null;
  }

  /**
   * Normalises profile values before persistence.
   *
   * @param {Record<string, unknown>} profileData - Submitted profile values.
   * @returns {Record<string, unknown>} Sanitised profile data.
   */
  normalizeProfilePayload(profileData) {
    const payload = profileData ?? {};
    const normalized = {};

    if (Object.hasOwn(payload, FIELD_NAMES.EMAIL)) {
      normalized.email = normalizeText(payload.email);
    }

    if (Object.hasOwn(payload, FIELD_NAMES.FIRST_NAME)) {
      normalized.firstName = normalizeText(payload.firstName);
    }

    if (Object.hasOwn(payload, FIELD_NAMES.LAST_NAME)) {
      normalized.lastName = normalizeText(payload.lastName);
    }

    if (Object.hasOwn(payload, FIELD_NAMES.BIO)) {
      normalized.bio = normalizeText(payload.bio);
    }

    if (Object.hasOwn(payload, FIELD_NAMES.AGE)) {
      normalized.age = normalizeOptionalNumber(payload.age);
    }

    if (Object.hasOwn(payload, FIELD_NAMES.HEIGHT)) {
      normalized.height = normalizeOptionalNumber(payload.height);
    }

    if (Object.hasOwn(payload, FIELD_NAMES.WEIGHT)) {
      normalized.weight = normalizeOptionalNumber(payload.weight);
    }

    if (Object.hasOwn(payload, FIELD_NAMES.GENDER)) {
      normalized.gender = payload.gender;
    }

    if (Object.hasOwn(payload, FIELD_NAMES.ACTIVITY_LEVEL)) {
      normalized.activityLevel = payload.activityLevel;
    }

    if (Object.hasOwn(payload, FIELD_NAMES.PREGNANT)) {
      normalized.pregnant = payload.pregnant;
    }

    if (Object.hasOwn(payload, FIELD_NAMES.BREAST_FEEDING)) {
      normalized.breastFeeding = payload.breastFeeding;
    }

    return normalized;
  }

  /**
   * Validates the email field using RFC 5322-style rules.
   *
   * @param {unknown} value - Submitted email address.
   * @returns {string | null} Validation message or null.
   */
  validateEmail(value) {
    const email = normalizeText(value);
    if (!email) {
      return this._requiredMessage(FIELD_LABELS.EMAIL);
    }

    const atIndex = email.lastIndexOf('@');
    if (atIndex <= 0 || atIndex === email.length - 1) {
      return MESSAGE_TEMPLATES.INVALID_EMAIL;
    }

    const localPart = email.slice(0, atIndex);
    const domainPart = email.slice(atIndex + 1);
    if (
      !PROFILE_VALIDATION_CONSTANTS.EMAIL_LOCAL_PART_REGEX.test(localPart) ||
      !PROFILE_VALIDATION_CONSTANTS.EMAIL_DOMAIN_REGEX.test(domainPart)
    ) {
      return MESSAGE_TEMPLATES.INVALID_EMAIL;
    }

    return null;
  }

  /**
   * Validates the first name field.
   *
   * @param {unknown} value - Submitted first name.
   * @returns {string | null} Validation message or null.
   */
  validateFirstName(value) {
    const text = normalizeText(value);
    if (!text) {
      return this._requiredMessage(FIELD_LABELS.FIRST_NAME);
    }

    if (!isValidTextLength(text, LIMITS.NAME_MIN_LENGTH, LIMITS.NAME_MAX_LENGTH)) {
      return MESSAGE_TEMPLATES.INVALID_NAME_LENGTH.replace('{label}', FIELD_LABELS.FIRST_NAME);
    }

    return null;
  }

  /**
   * Validates the last name field.
   *
   * @param {unknown} value - Submitted last name.
   * @returns {string | null} Validation message or null.
   */
  validateLastName(value) {
    const text = normalizeText(value);
    if (!text) {
      return this._requiredMessage(FIELD_LABELS.LAST_NAME);
    }

    if (!isValidTextLength(text, LIMITS.NAME_MIN_LENGTH, LIMITS.NAME_MAX_LENGTH)) {
      return MESSAGE_TEMPLATES.INVALID_NAME_LENGTH.replace('{label}', FIELD_LABELS.LAST_NAME);
    }

    return null;
  }

  /**
   * Validates the bio field.
   *
   * @param {unknown} value - Submitted bio.
   * @returns {string | null} Validation message or null.
   */
  validateBio(value) {
    if (value === null || value === undefined) {
      return null;
    }

    const bio = normalizeText(value);
    if (bio.length > LIMITS.BIO_MAX_LENGTH) {
      return MESSAGE_TEMPLATES.INVALID_BIO_LENGTH;
    }

    return null;
  }

  /**
   * Validates the age field.
   *
   * @param {unknown} value - Submitted age.
   * @returns {string | null} Validation message or null.
   */
  validateAge(value) {
    if (value === null || value === undefined || value === '') {
      return this._requiredMessage(FIELD_LABELS.AGE);
    }

    const num = normalizeOptionalNumber(value);
    if (num === undefined) {
      return MESSAGE_TEMPLATES.INVALID_NUMBER.replace('{label}', FIELD_LABELS.AGE);
    }

    if (!isNumberInRange(num, LIMITS.AGE_MIN, LIMITS.AGE_MAX)) {
      return MESSAGE_TEMPLATES.INVALID_AGE_RANGE;
    }

    return null;
  }

  /**
   * Validates the height field.
   *
   * @param {unknown} value - Submitted height in centimetres.
   * @returns {string | null} Validation message or null.
   */
  validateHeight(value) {
    if (value === null || value === undefined || value === '') {
      return this._requiredMessage(FIELD_LABELS.HEIGHT);
    }

    const num = normalizeOptionalNumber(value);
    if (num === undefined) {
      return MESSAGE_TEMPLATES.INVALID_NUMBER.replace('{label}', FIELD_LABELS.HEIGHT);
    }

    if (!isNumberInRange(num, LIMITS.HEIGHT_MIN_CM, LIMITS.HEIGHT_MAX_CM)) {
      return MESSAGE_TEMPLATES.INVALID_HEIGHT_RANGE;
    }

    return null;
  }

  /**
   * Validates the weight field.
   *
   * @param {unknown} value - Submitted weight in kilograms.
   * @returns {string | null} Validation message or null.
   */
  validateWeight(value) {
    if (value === null || value === undefined || value === '') {
      return this._requiredMessage(FIELD_LABELS.WEIGHT);
    }

    const num = normalizeOptionalNumber(value);
    if (num === undefined) {
      return MESSAGE_TEMPLATES.INVALID_NUMBER.replace('{label}', FIELD_LABELS.WEIGHT);
    }

    if (!isNumberInRange(num, LIMITS.WEIGHT_MIN_KG, LIMITS.WEIGHT_MAX_KG)) {
      return MESSAGE_TEMPLATES.INVALID_WEIGHT_RANGE;
    }

    return null;
  }

  validateGender(value) {
    if (!value) {
      return this._requiredMessage(FIELD_LABELS.GENDER);
    }

    return null;
  }

  validateActivityLevel(value) {
    if (!value) {
      return this._requiredMessage(FIELD_LABELS.ACTIVITY_LEVEL);
    }

    return null;
  }

  _requiredMessage(label) {
    return MESSAGE_TEMPLATES.REQUIRED.replace('{label}', label);
  }

  _invalidNumberMessage(label) {
    return MESSAGE_TEMPLATES.INVALID_NUMBER.replace('{label}', label);
  }
}

module.exports = new ProfileValidationService();
module.exports.ProfileValidationService = ProfileValidationService;
