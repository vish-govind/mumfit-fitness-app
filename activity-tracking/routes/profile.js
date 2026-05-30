const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const authMiddleware = require('../middleware/authMiddleware');
const profileValidationService = require('../services/profileValidationService');
const { sendError, asyncHandler } = require('../utils/errorHandler');

router.use(authMiddleware);

/**
 * Builds the default profile document for a newly authenticated user.
 *
 * @param {import('express').Request} req - Express request object.
 * @returns {Record<string, unknown>} Default profile values.
 */
function buildDefaultProfileData(req) {
  return {
    authUserId: req.user.userId,
    username: req.user.username || req.user.userId,
    firstName: '',
    lastName: '',
    email: '',
    bio: '',
    age: null,
    height: null,
    weight: null,
  };
}

/**
 * Finds an existing profile for the authenticated user without creating a new one.
 *
 * @param {import('express').Request} req - Express request object.
 * @returns {Promise<import('mongoose').HydratedDocument | null>} Matching user profile or null.
 */
async function findExistingProfileForAuthenticatedUser(req) {
  let user = await User.findOne({ authUserId: req.user.userId });

  if (!user && req.user.username) {
    user = await User.findOne({ username: req.user.username });
  }

  return user;
}

/**
 * Finds or creates the profile for the authenticated user.
 *
 * @param {import('express').Request} req - Express request object.
 * @returns {Promise<import('mongoose').HydratedDocument>} Matching or newly created user profile.
 */
async function findProfileForAuthenticatedUser(req) {
  let user = await findExistingProfileForAuthenticatedUser(req);

  if (!user) {
    user = await User.create(buildDefaultProfileData(req));
    return user;
  }

  if (!user.authUserId) {
    user.authUserId = req.user.userId;
    if (!user.username && req.user.username) {
      user.username = req.user.username;
    }
    await user.save();
  }

  return user;
}

/**
 * Returns the current authenticated user's profile.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function getCurrentProfile(req, res) {
  const user = await findProfileForAuthenticatedUser(req);
  res.json(user);
}

/**
 * Updates the current authenticated user's profile after validation.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function updateCurrentProfile(req, res) {
  const existingProfile = await findProfileForAuthenticatedUser(req);
  const normalizedPayload = profileValidationService.normalizeProfilePayload(req.body);
  const mergedProfile = { ...existingProfile.toObject(), ...normalizedPayload };
  const validationError = profileValidationService.validateProfilePayload(mergedProfile);

  if (validationError) {
    return res.status(400).json(validationError);
  }

  try {
    Object.assign(existingProfile, normalizedPayload);
    const persistedProfile = await existingProfile.save();

    return res.json(persistedProfile);
  } catch (error) {
    console.error('Profile save error:', {
      code: error?.code,
      name: error?.name,
      message: error?.message,
      errors: error?.errors,
    });

    if (error?.code === 11000) {
      return sendError(res, 'A profile with this username or account already exists.', 409);
    }

    if (error?.name === 'ValidationError') {
      return sendError(res, error.message, 400);
    }

    throw error;
  }
}

/**
 * Returns the profile for a specific legacy user identifier.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function getLegacyProfile(req, res) {
  const user = await User.findById(req.params.userId);
  if (!user) {
    return sendError(res, 'User not found', 404);
  }
  res.json(user);
}

/**
 * Updates a legacy profile by identifier.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function updateLegacyProfile(req, res) {
  const updatedUser = await User.findByIdAndUpdate(
    req.params.userId,
    req.body,
    { new: true }
  );
  if (!updatedUser) {
    return sendError(res, 'User not found', 404);
  }
  res.json(updatedUser);
}

router.get('/', asyncHandler(getCurrentProfile));
router.post('/', asyncHandler(updateCurrentProfile));
router.get('/:userId', asyncHandler(getLegacyProfile));
router.post('/:userId', asyncHandler(updateLegacyProfile));

module.exports = router;
