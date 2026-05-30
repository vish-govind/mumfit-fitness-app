const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const streakService = require('../services/streak.service');
const { sendError, validateRequired, asyncHandler } = require('../utils/errorHandler');

// GET /streak?username=
router.get('/', asyncHandler(async (req, res) => {
  const { username } = req.query;

  if (!validateRequired(username, 'username', res)) {
    return;
  }

  const user = await User.findOne({ username }).exec();
  if (user == null) {
    return sendError(res, 'user not found', 404);
  }

  return res.json({
    currentStreak: user.currentStreak || 0,
    longestStreak: user.longestStreak || 0,
    lastLoggedDate: user.lastLoggedDate,
    streakFreezeCount: user.streakFreezeCount ?? 1,
    streakFreezeDates: user.streakFreezeDates || [],
  });
}));

// POST /streak/freeze
router.post('/freeze', asyncHandler(async (req, res) => {
  const { username, date } = req.body || {};

  if (!validateRequired(username, 'username', res)) {
    return;
  }

  try {
    const updated = await streakService.freezeStreak(username, date ? new Date(date) : new Date());
    return res.json(updated);
  } catch (err) {
    if (err.message === 'user not found') {
      return sendError(res, 'user not found', 404);
    }
    throw err;
  }
}));

module.exports = router;
