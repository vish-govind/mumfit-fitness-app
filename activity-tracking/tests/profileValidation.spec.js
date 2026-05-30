const express = require('express');
const request = require('supertest');
const profileValidationService = require('../services/profileValidationService');

const mockUserModel = {
  findOne: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
};

jest.mock('../middleware/authMiddleware', () => (req, _res, next) => {
  req.user = { userId: 'user-123', username: 'alex' };
  next();
});

jest.mock('../models/user.model', () => mockUserModel);

const profileRouter = require('../routes/profile');

function createProfileDoc(overrides = {}) {
  return {
    _id: 'profile-1',
    authUserId: 'user-123',
    username: 'alex',
    firstName: 'Alex',
    lastName: 'Rivera',
    email: 'alex.rivera@example.com',
    bio: 'Runner',
    age: 30,
    height: 172,
    weight: 68,
    toObject() {
      return { ...this };
    },
    ...overrides,
  };
}

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use('/profile', profileRouter);
  return app;
}

function buildString(length) {
  return 'a'.repeat(length);
}

function expectValidationMessage(validatorName, value, expectedMessage) {
  expect(profileValidationService[validatorName](value)).toBe(expectedMessage);
}

describe('ProfileValidationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('validateEmail()', () => {
    it('accepts a valid RFC 5322-style email address', () => {
      expect(profileValidationService.validateEmail('user.name+tag@example.co.uk')).toBeNull();
    });

    it('accepts a valid email with surrounding whitespace', () => {
      expect(profileValidationService.validateEmail('  user@example.com  ')).toBeNull();
    });

    it.each([
      ['', 'Email is required'],
      [null, 'Email is required'],
      [undefined, 'Email is required'],
      ['not-an-email', 'Invalid email format'],
      ['user@example', 'Invalid email format'],
      ['user@@example.com', 'Invalid email format'],
    ])('rejects %p', (value, expectedMessage) => {
      expectValidationMessage('validateEmail', value, expectedMessage);
    });
  });

  describe.each([
    ['validateFirstName', 'First name'],
    ['validateLastName', 'Last name'],
  ])('%s()', (validatorName, label) => {
    it('accepts the minimum allowed length', () => {
      expect(profileValidationService[validatorName](buildString(2))).toBeNull();
    });

    it('accepts the maximum allowed length', () => {
      expect(profileValidationService[validatorName](buildString(100))).toBeNull();
    });

    it.each([
      ['', `${label} is required`],
      [null, `${label} is required`],
      [undefined, `${label} is required`],
      ['A', `${label} must be between 2 and 100 characters`],
      [buildString(101), `${label} must be between 2 and 100 characters`],
      ['   ', `${label} is required`],
    ])('rejects %p', (value, expectedMessage) => {
      expectValidationMessage(validatorName, value, expectedMessage);
    });
  });

  describe('validateBio()', () => {
    it('accepts an empty bio', () => {
      expect(profileValidationService.validateBio('')).toBeNull();
    });

    it('accepts a missing bio', () => {
      expect(profileValidationService.validateBio(null)).toBeNull();
    });

    it('accepts the maximum allowed bio length', () => {
      expect(profileValidationService.validateBio(buildString(500))).toBeNull();
    });

    it('rejects a bio longer than 500 characters', () => {
      expectValidationMessage(
        'validateBio',
        buildString(501),
        'Bio must be 500 characters or fewer'
      );
    });
  });

  describe.each([
    ['validateAge', 'Age', 16, 120, 'Age must be between 16 and 120'],
    ['validateHeight', 'Height', 50, 300, 'Height must be between 50 and 300 cm'],
    ['validateWeight', 'Weight', 20, 500, 'Weight must be between 20 and 500 kg'],
  ])('%s()', (validatorName, label, min, max, rangeMessage) => {
    it('accepts a missing value for optional fields', () => {
      expect(profileValidationService[validatorName](undefined)).toBeNull();
    });

    it(`accepts the minimum boundary value for ${label.toLowerCase()}`, () => {
      expect(profileValidationService[validatorName](min)).toBeNull();
    });

    it(`accepts the maximum boundary value for ${label.toLowerCase()}`, () => {
      expect(profileValidationService[validatorName](max)).toBeNull();
    });

    it.each([
      [min - 1, rangeMessage],
      [max + 1, rangeMessage],
      ['not-a-number', `${label} must be a valid number`],
      [Number.NaN, `${label} must be a valid number`],
    ])('rejects %p', (value, expectedMessage) => {
      expectValidationMessage(validatorName, value, expectedMessage);
    });
  });

  it('returns the first structured validation error from the registry', () => {
    const error = profileValidationService.validateProfilePayload({
      email: 'invalid-email',
      firstName: 'A',
      lastName: 'B',
      age: 15,
      height: 49,
      weight: 19,
      bio: buildString(501),
    });

    expect(error).toEqual({
      field: 'email',
      message: 'Invalid email format',
    });
  });
});

describe('Profile API integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns 400 with a structured error object for an invalid POST /profile body', async () => {
    const app = createTestApp();
    mockUserModel.findOne.mockResolvedValue(createProfileDoc());

    const response = await request(app)
      .post('/profile')
      .send({
        email: 'bad-email',
        firstName: 'Alex',
        lastName: 'Rivera',
        bio: 'Runner',
        age: 30,
        height: 172,
        weight: 68,
      });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      field: 'email',
      message: 'Invalid email format',
    });
    expect(mockUserModel.findByIdAndUpdate).not.toHaveBeenCalled();
    expect(mockUserModel.create).not.toHaveBeenCalled();
  });
});
