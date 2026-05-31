const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const userProfileService = require('../services/userProfileService');
const profileValidationService = require('../services/profileValidationService');
const { sendError, asyncHandler } = require('../utils/errorHandler');

router.use(authMiddleware);

/**
 * Returns the current authenticated user's profile.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function getCurrentProfile(req, res) {
  const profile = await userProfileService.getProfile({
    userId: req.user.userId,
    username: req.user.username,
  });
  res.json(profile);
}

/**
 * Updates the current authenticated user's profile after validation.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function updateCurrentProfile(req, res) {
  try {
    const existingProfile = await userProfileService.getProfile({
      userId: req.user.userId,
      username: req.user.username,
    });
    const normalizedPayload = profileValidationService.normalizeProfilePayload(req.body);
    const validationError = profileValidationService.validateProfilePayload({
      ...existingProfile,
      ...normalizedPayload,
    });

    if (validationError) {
      return res.status(400).json(validationError);
    }

    const updatedProfile = await userProfileService.updateProfile(
      {
        userId: req.user.userId,
        username: req.user.username,
      },
      req.body,
    );

    return res.json(updatedProfile);
  } catch (error) {
    if (error?.code === 11000) {
      return sendError(res, 'A profile with this username or account already exists.', 409);
    }

    if (error?.field) {
      return res.status(error.status || 400).json({ field: error.field, message: error.message });
    }

    return sendError(res, error.message, error.status || 500);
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
  return getCurrentProfile(req, res);
}

/**
 * Updates a legacy profile by identifier.
 *
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>}
 */
async function updateLegacyProfile(req, res) {
  return updateCurrentProfile(req, res);
}

router.get('/', asyncHandler(getCurrentProfile));
router.post('/', asyncHandler(updateCurrentProfile));
router.put('/update', asyncHandler(updateCurrentProfile));
router.get('/:userId', asyncHandler(getLegacyProfile));
router.post('/:userId', asyncHandler(updateLegacyProfile));

module.exports = router;
