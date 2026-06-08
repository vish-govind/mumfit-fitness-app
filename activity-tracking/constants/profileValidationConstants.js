const RFC_5322_EMAIL_LOCAL_PART_REGEX =
  /^(?:[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[^"\\\r\n]|\\.)+")$/;

const RFC_5322_EMAIL_DOMAIN_REGEX =
  /^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

const PROFILE_VALIDATION_CONSTANTS = Object.freeze({
  FIELD_NAMES: Object.freeze({
    EMAIL: 'email',
    FIRST_NAME: 'firstName',
    LAST_NAME: 'lastName',
    BIO: 'bio',
    AGE: 'age',
    HEIGHT: 'height',
    WEIGHT: 'weight',
    GENDER: 'gender',
    ACTIVITY_LEVEL: 'activityLevel',
    PREGNANT: 'pregnant',
    BREAST_FEEDING: 'breastFeeding',
  }),
  FIELD_LABELS: Object.freeze({
    EMAIL: 'Email',
    FIRST_NAME: 'First name',
    LAST_NAME: 'Last name',
    BIO: 'Bio',
    AGE: 'Age',
    HEIGHT: 'Height',
    WEIGHT: 'Weight',
    GENDER: 'Gender',
    ACTIVITY_LEVEL: 'Activity level',
  }),
  LIMITS: Object.freeze({
    NAME_MIN_LENGTH: 2,
    NAME_MAX_LENGTH: 100,
    BIO_MAX_LENGTH: 500,
    AGE_MIN: 1,
    AGE_MAX: 120,
    HEIGHT_MIN_CM: 30,
    HEIGHT_MAX_CM: 300,
    WEIGHT_MIN_KG: 1,
    WEIGHT_MAX_KG: 500,
  }),
  MESSAGE_TEMPLATES: Object.freeze({
    REQUIRED: '{label} is required',
    INVALID_EMAIL: 'Invalid email format',
    INVALID_NAME_LENGTH: '{label} must be between 2 and 100 characters',
    INVALID_BIO_LENGTH: 'Bio must be 500 characters or fewer',
    INVALID_AGE_RANGE: 'Age must be between 1 and 120',
    INVALID_HEIGHT_RANGE: 'Height must be between 30 and 300 cm',
    INVALID_WEIGHT_RANGE: 'Weight must be between 1 and 500 kg',
    INVALID_NUMBER: '{label} must be a valid number',
  }),
  EMAIL_LOCAL_PART_REGEX: RFC_5322_EMAIL_LOCAL_PART_REGEX,
  EMAIL_DOMAIN_REGEX: RFC_5322_EMAIL_DOMAIN_REGEX,
});

module.exports = PROFILE_VALIDATION_CONSTANTS;
