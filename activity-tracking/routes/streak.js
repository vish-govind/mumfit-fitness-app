const express = require('express');
const router = express.Router();
const userProfileService = require('../services/userProfileService');
const streakService = require('../services/streak.service');
const { sendError, asyncHandler } = require('../utils/errorHandler');
const authMiddleware = require('../middleware/authMiddleware');

// Apply authentication middleware to all streak routes
router.use(authMiddleware);

// GET /streak
router.get('/', asyncHandler(async (req, res) => {
  const summary = await userProfileService.getStreakSummary({
    userId: req.user.userId,
    username: req.user.username,
  });

  return res.json({
    currentStreak: summary.currentStreak,
    bestStreak: summary.bestStreak,
    longestStreak: summary.bestStreak,
  });
}));

// POST /streak/freeze
// Now uses authenticated user from req.user.username instead of body param
router.post('/freeze', asyncHandler(async (req, res) => {
  try {
    const updated = await streakService.freezeStreak(req.user.username, req.body?.date ? new Date(req.body.date) : new Date());
    return res.json(updated);
  } catch (err) {
    return sendError(res, err.message, err.status || 500);
  }
}));

module.exports = router;
