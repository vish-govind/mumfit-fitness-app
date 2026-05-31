const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const exerciseService = require('../services/exercise.service');
const { asyncHandler } = require('../utils/errorHandler');

router.use(authMiddleware);

router.get('/day', asyncHandler(async (req, res) => {
  const date = String(req.query.date || '').trim();
  const activities = await exerciseService.getActivitiesForDate({
    userId: req.user.userId,
    username: req.user.username,
  }, date);

  res.json({
    date,
    activities,
  });
}));

router.get('/week', asyncHandler(async (req, res) => {
  const weekStart = String(req.query.start || '').trim();
  const summary = await exerciseService.getWeekSummary({
    userId: req.user.userId,
    username: req.user.username,
  }, weekStart);

  res.json({
    weekStart,
    summary,
  });
}));

module.exports = router;